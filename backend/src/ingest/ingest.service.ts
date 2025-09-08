import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import { AIService } from '../ai-services/ai.service';
import * as crypto from 'crypto';
import * as https from 'https';
import { PREDEFINED_URLS } from './constants';

@Injectable()
export class IngestService {
  private prisma = new PrismaClient();
  private ingestionStatus = {
    isLoading: false,
    progress: 0,
    total: PREDEFINED_URLS.length,
    startedAt: null as Date | null,
    completedAt: null as Date | null,
    lastError: null as string | null,
    currentArticle: null as string | null,
    currentStep: null as string | null,
    processedUrls: [] as string[],
    failedUrls: [] as string[],
    unchangedUrls: [] as string[],
    processingDetails: {
      fetchingContent: false,
      extractingText: false,
      generatingEmbeddings: false,
      creatingChunks: false,
      generatingInsights: false,
      savingToDatabase: false
    }
  };
  
  constructor(
    private readonly aiService: AIService
  ) {}

  async ingestUrl(url: string) {
    try {
      console.log(`Starting ingestion for: ${url}`);
      
      // Update status
      this.ingestionStatus.currentArticle = url;
      this.ingestionStatus.currentStep = 'Fetching article content';
      this.ingestionStatus.processingDetails.fetchingContent = true;
      
      // Configure fetch with SSL handling using Node.js built-in fetch
      const fetchOptions: RequestInit = {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      };

      // For Node.js 18+ built-in fetch, we need to handle SSL differently
      // If using undici-based fetch in Node 18+, it should respect process.env.NODE_TLS_REJECT_UNAUTHORIZED
      if (url.includes('cnn.com')) {
        // Temporarily disable SSL verification for CNN articles that have certificate issues
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
      }
      
      // Fetch and parse content
      const response = await fetch(url, fetchOptions);
      
      // Reset SSL verification
      if (url.includes('cnn.com')) {
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '1';
      }
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      this.ingestionStatus.currentStep = 'Extracting text content';
      this.ingestionStatus.processingDetails.fetchingContent = false;
      this.ingestionStatus.processingDetails.extractingText = true;
      
      const html = await response.text();
      const dom = new JSDOM(html, { url });
      const article = new Readability(dom.window.document).parse();
      if (!article?.textContent) throw new Error('Could not parse article content');

      const content = article.textContent;
      const contentHash = crypto.createHash('sha256').update(content).digest('hex');

      // Check if article already exists and is unchanged
      const existing = await this.prisma.article.findUnique({ where: { url } });
      if (existing && existing.contentHash === contentHash) {
        console.log(`Article unchanged: ${url}`);
        this.ingestionStatus.processingDetails.extractingText = false;
        this.ingestionStatus.unchangedUrls.push(url);
        return { status: 'unchanged', articleId: existing.id };
      }

      console.log(`Processing article: ${article.title || url}`);

      this.ingestionStatus.currentStep = 'Saving article to database';
      this.ingestionStatus.processingDetails.extractingText = false;
      this.ingestionStatus.processingDetails.savingToDatabase = true;

      // Save/update article record
      const saved = await this.prisma.article.upsert({
        where: { url },
        create: { 
          url, 
          title: article.title ?? null, 
          site: new URL(url).hostname, 
          contentHash, 
          processedAt: new Date() 
        },
        update: { 
          title: article.title ?? null, 
          site: new URL(url).hostname, 
          contentHash, 
          processedAt: new Date() 
        }
      });

      // Delete existing chunks for this article
      await this.prisma.articleChunk.deleteMany({ where: { articleId: saved.id } });

      this.ingestionStatus.currentStep = 'Creating optimized chunks';
      this.ingestionStatus.processingDetails.savingToDatabase = false;
      this.ingestionStatus.processingDetails.creatingChunks = true;

      // Create optimized chunks for hybrid retrieval
      const chunks = this.createOptimizedChunks(content);
      console.log(`Created ${chunks.length} chunks for processing`);

      this.ingestionStatus.currentStep = 'Generating AI embeddings';
      this.ingestionStatus.processingDetails.creatingChunks = false;
      this.ingestionStatus.processingDetails.generatingEmbeddings = true;

      // Process chunks with embeddings and tsvector
      let idx = 0;
      for (const chunk of chunks) {
        try {
          // Generate dense embedding
          const embedding = await this.aiService.generateEmbedding(chunk);
          
          // Insert chunk with embedding only (without tsvector for now)
          await this.prisma.$executeRaw`
            INSERT INTO "ArticleChunk" (id, "articleId", idx, text, embedding)
            VALUES (
              gen_random_uuid(), 
              ${saved.id}, 
              ${idx}, 
              ${chunk}, 
              ${JSON.stringify(embedding)}::vector
            )
          `;
          
          idx++;
        } catch (chunkError) {
          console.error(`Error processing chunk ${idx}:`, chunkError);
          // Continue with next chunk
        }
      }

      // Skip article-level search vector update for now
      // TODO: Add back when tsvector columns are properly created
      // await this.prisma.$executeRaw`
      //   UPDATE "Article" 
      //   SET search_vector = to_tsvector('english', ${content})
      //   WHERE id = ${saved.id}
      // `;

      this.ingestionStatus.currentStep = 'Completed';
      this.ingestionStatus.processingDetails.generatingEmbeddings = false;
      this.ingestionStatus.processedUrls.push(url);

      console.log(`Successfully processed: ${url}`);
      return { status: 'processed', articleId: saved.id, chunksCreated: chunks.length };
      
    } catch (error) {
      console.error(`Error ingesting ${url}:`, error);
      this.ingestionStatus.failedUrls.push(url);
      this.ingestionStatus.lastError = error.message;
      // Reset all processing details on error
      Object.keys(this.ingestionStatus.processingDetails).forEach(key => {
        this.ingestionStatus.processingDetails[key] = false;
      });
      return { status: 'error', error: error.message };
    }
  }

  private createOptimizedChunks(content: string): string[] {
    // More sophisticated chunking strategy for better retrieval
    
    // Split by paragraphs first
    const paragraphs = content.split(/\n{2,}/).filter(x => x.trim().length > 0);
    const chunks: string[] = [];
    
    let currentChunk = '';
    const maxChunkSize = 1000; // Target chunk size in characters
    const minChunkSize = 200;  // Minimum chunk size
    const overlapSize = 100;   // Overlap between chunks
    
    for (const paragraph of paragraphs) {
      const trimmedPara = paragraph.trim();
      
      // If paragraph is very long, split it by sentences
      if (trimmedPara.length > maxChunkSize) {
        // Finish current chunk if it exists
        if (currentChunk.length >= minChunkSize) {
          chunks.push(currentChunk.trim());
          currentChunk = '';
        }
        
        // Split long paragraph by sentences
        const sentences = this.splitIntoSentences(trimmedPara);
        let sentenceChunk = '';
        
        for (const sentence of sentences) {
          if (sentenceChunk.length + sentence.length > maxChunkSize && sentenceChunk.length >= minChunkSize) {
            chunks.push(sentenceChunk.trim());
            // Add overlap
            sentenceChunk = this.getLastWords(sentenceChunk, overlapSize) + ' ' + sentence;
          } else {
            sentenceChunk += (sentenceChunk ? ' ' : '') + sentence;
          }
        }
        
        if (sentenceChunk.trim()) {
          currentChunk = sentenceChunk.trim();
        }
      } else {
        // Regular paragraph handling
        if (currentChunk.length + trimmedPara.length > maxChunkSize && currentChunk.length >= minChunkSize) {
          chunks.push(currentChunk.trim());
          // Add overlap
          currentChunk = this.getLastWords(currentChunk, overlapSize) + ' ' + trimmedPara;
        } else {
          currentChunk += (currentChunk ? '\n\n' : '') + trimmedPara;
        }
      }
    }
    
    // Don't forget the last chunk
    if (currentChunk.trim() && currentChunk.length >= minChunkSize) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks.slice(0, 80); // Limit to 80 chunks max
  }

  private splitIntoSentences(text: string): string[] {
    // Simple sentence splitting - could be improved with NLP library
    return text
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 10) // Filter out very short fragments
      .map(s => s.endsWith('.') || s.endsWith('!') || s.endsWith('?') ? s : s + '.');
  }

  private getLastWords(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    
    const words = text.split(' ');
    let result = '';
    
    for (let i = words.length - 1; i >= 0; i--) {
      const candidate = words[i] + (result ? ' ' + result : '');
      if (candidate.length > maxLength) break;
      result = candidate;
    }
    
    return result;
  }

  async ingestPredefinedUrls() {
    console.log('Starting to ingest predefined URLs with hybrid RAG preprocessing...');
    
    // Set status to loading
    this.ingestionStatus.isLoading = true;
    this.ingestionStatus.progress = 0;
    this.ingestionStatus.startedAt = new Date();
    this.ingestionStatus.completedAt = null;
    this.ingestionStatus.lastError = null;
    this.ingestionStatus.processedUrls = [];
    this.ingestionStatus.failedUrls = [];
    this.ingestionStatus.unchangedUrls = [];
    
    const results = [];
    
    for (let i = 0; i < PREDEFINED_URLS.length; i++) {
      const url = PREDEFINED_URLS[i];
      console.log(`Processing ${i + 1}/${PREDEFINED_URLS.length}: ${url}`);
      
      // Update current progress
      this.ingestionStatus.currentArticle = url;
      this.ingestionStatus.currentStep = 'Starting processing';
      
      try {
        const result = await this.ingestUrl(url);
        results.push({ url, ...result });
        
        // Update progress
        this.ingestionStatus.progress = i + 1;
        
        // Add delay to avoid overwhelming servers and rate limits
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Error processing ${url}:`, error);
        this.ingestionStatus.lastError = error.message;
        this.ingestionStatus.currentStep = 'Error';
        this.ingestionStatus.failedUrls.push(url);
        results.push({ url, status: 'error', error: error.message });
      }
    }
    
    // Mark as completed
    this.ingestionStatus.isLoading = false;
    this.ingestionStatus.completedAt = new Date();
    this.ingestionStatus.currentArticle = null;
    this.ingestionStatus.currentStep = null;
    // Reset all processing details
    Object.keys(this.ingestionStatus.processingDetails).forEach(key => {
      this.ingestionStatus.processingDetails[key] = false;
    });
    
    console.log('Finished ingesting predefined URLs');
    
    // Log summary
    const processed = this.ingestionStatus.processedUrls.length;
    const unchanged = this.ingestionStatus.unchangedUrls.length;
    const errors = this.ingestionStatus.failedUrls.length;
    
    console.log(`Ingestion Summary: ${processed} processed, ${unchanged} unchanged, ${errors} errors`);
    
    return {
      summary: { processed, unchanged, errors, total: results.length },
      results
    };
  }

  // Method to regenerate all search vectors for existing articles
  async reprocessExistingArticles() {
    console.log('Reprocessing existing articles for hybrid RAG...');
    
    const articles = await this.prisma.article.findMany({
      include: { chunks: true }
    });

    const results = [];
    
    for (const article of articles) {
      try {
        console.log(`Reprocessing: ${article.title || article.url}`);
        
        // Regenerate tsvectors for existing chunks
        for (const chunk of article.chunks) {
          await this.prisma.$executeRaw`
            UPDATE "ArticleChunk" 
            SET text_vector = to_tsvector('english', text)
            WHERE id = ${chunk.id}
          `;
        }
        
        // Update article-level search vector
        const fullText = article.chunks.map(c => c.text).join('\n\n');
        await this.prisma.$executeRaw`
          UPDATE "Article" 
          SET search_vector = to_tsvector('english', ${fullText})
          WHERE id = ${article.id}
        `;
        
        // Note: Insights precomputation removed as part of architecture simplification
        // The system now relies on dynamic hybrid RAG for all content analysis
        
        results.push({ articleId: article.id, status: 'reprocessed' });
      } catch (error) {
        console.error(`Error reprocessing article ${article.id}:`, error);
        results.push({ articleId: article.id, status: 'error', error: error.message });
      }
    }
    
    console.log('Finished reprocessing existing articles');
    return results;
  }

  // Get current ingestion status
  async getIngestionStatus() {
    const articlesSummary = await this.getProcessedArticlesSummary();
    
    return {
      ...this.ingestionStatus,
      articles: articlesSummary
    };
  }

  // Get list of processed articles
  async getProcessedArticles() {
    const articles = await this.prisma.article.findMany({
      select: {
        id: true,
        title: true,
        url: true,
        site: true,
        processedAt: true,
        _count: {
          select: {
            chunks: true
          }
        }
      },
      orderBy: {
        processedAt: 'desc'
      }
    });

    return articles.map(article => ({
      id: article.id,
      title: article.title || this.extractTitleFromUrl(article.url),
      url: article.url,
      site: article.site,
      type: this.determineFileType(article.url),
      size: article._count.chunks * 800, // Approximate size based on chunks
      loadedAt: article.processedAt,
      chunksCount: article._count.chunks
    }));
  }

  // Get summary of processed articles for status
  private async getProcessedArticlesSummary() {
    const total = await this.prisma.article.count();
    const withChunks = await this.prisma.article.count({
      where: {
        chunks: {
          some: {}
        }
      }
    });

    return {
      total,
      processed: withChunks,
      pending: total - withChunks
    };
  }

  // Helper methods for article display
  private extractTitleFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      const segments = path.split('/').filter(s => s.length > 0);
      const lastSegment = segments[segments.length - 1] || 'Unknown Article';
      
      // Convert URL-style text to readable title
      return lastSegment
        .replace(/-/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
    } catch {
      return 'Unknown Article';
    }
  }

  private determineFileType(url: string): string {
    const site = new URL(url).hostname.toLowerCase();
    if (site.includes('techcrunch')) return 'Article';
    if (site.includes('cnn')) return 'News';
    if (site.includes('github')) return 'Code';
    return 'Web';
  }
}