import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { AIService } from './ai.service';
import * as crypto from 'crypto';
import { RetrievalHybridRagOptions, RetrievalQueryAnalysis } from './models';

@Injectable()
export class RetrievalService {
  private prisma = new PrismaClient();

  constructor(private readonly aiService: AIService) {}

  /**
   * Analyze the query to determine optimal retrieval parameters
   */
  private async analyzeQuery(question: string): Promise<RetrievalQueryAnalysis> {
    const analysisPrompt = `Analyze this user question and respond with a JSON object:

Question: "${question}"

Classify the query type:
- factual: Simple fact-finding (who, what, when, where)
- analytical: Requires reasoning about trends, implications
- comparative: Comparing multiple things
- summary: Asking for overview or synthesis
- specific: Looking for particular details or data

Determine complexity:
- simple: Direct factual question
- moderate: Requires some reasoning
- complex: Multi-step analysis needed

Determine scope:
- narrow: Specific topic or entity
- broad: Multiple topics or general concepts

Format: {"type": "...", "complexity": "...", "scope": "..."}`;

    try {
      const response = await this.aiService.generateChat([
        { role: 'system', content: 'You are a query analysis expert. Return only valid JSON.' },
        { role: 'user', content: analysisPrompt }
      ]);
      
      const analysis = JSON.parse(response);
      
      // Determine optimal parameters based on analysis
      let suggestedParams: RetrievalHybridRagOptions = {};
      
      switch (analysis.type) {
        case 'factual':
          suggestedParams = { 
            denseWeight: 0.7, 
            sparseWeight: 0.3, 
            maxSnippets: 4, 
            useCompression: false 
          };
          break;
        case 'analytical':
          suggestedParams = { 
            denseWeight: 0.5, 
            sparseWeight: 0.5, 
            maxSnippets: 8, 
            useCompression: true 
          };
          break;
        case 'comparative':
          suggestedParams = { 
            denseWeight: 0.4, 
            sparseWeight: 0.6, 
            maxSnippets: 10, 
            useCompression: true 
          };
          break;
        case 'summary':
          suggestedParams = { 
            denseWeight: 0.3, 
            sparseWeight: 0.7, 
            maxSnippets: 12, 
            useCompression: true 
          };
          break;
        case 'specific':
          suggestedParams = { 
            denseWeight: 0.8, 
            sparseWeight: 0.2, 
            maxSnippets: 3, 
            useCompression: false 
          };
          break;
      }
      
      // Adjust for complexity and scope
      if (analysis.complexity === 'complex') {
        suggestedParams.maxSnippets = Math.min((suggestedParams.maxSnippets || 6) + 4, 15);
        suggestedParams.useCompression = true;
      }
      
      if (analysis.scope === 'broad') {
        suggestedParams.maxSnippets = Math.min((suggestedParams.maxSnippets || 6) + 3, 12);
        suggestedParams.sparseWeight = Math.min((suggestedParams.sparseWeight || 0.4) + 0.2, 0.8);
        suggestedParams.denseWeight = 1 - (suggestedParams.sparseWeight || 0.4);
      }
      
      return { ...analysis, suggestedParams };
    } catch (error) {
      console.log('Query analysis failed, using defaults:', error.message);
      // Fallback to moderate settings
      return {
        type: 'analytical',
        complexity: 'moderate',
        scope: 'narrow',
        suggestedParams: { denseWeight: 0.6, sparseWeight: 0.4, maxSnippets: 6, useCompression: true }
      };
    }
  }

  async answerWithHybridRag(question: string, options: RetrievalHybridRagOptions = {}, cacheQuery?: string) {
    // Analyze query to get intelligent parameter suggestions
    const queryAnalysis = await this.analyzeQuery(question);
    console.log(`Query analysis: ${queryAnalysis.type} (${queryAnalysis.complexity}, ${queryAnalysis.scope})`);
    
    // Merge user options with intelligent suggestions (user options take precedence)
    const finalOptions = {
      ...queryAnalysis.suggestedParams,
      ...options // User-provided options override suggestions
    };
    
    const {
      articleIds,
      useCompression = true,
      maxSnippets = 6,
      denseWeight = 0.6,
      sparseWeight = 0.4,
      bypassCache = false
    } = finalOptions;

    // Use cacheQuery for caching if provided, otherwise use question
    const queryForCache = cacheQuery || question;

    // Check cache first (unless bypassing)
    if (!bypassCache) {
      const cachedResult = await this.getCachedQA(queryForCache, articleIds, {
        useCompression,
        maxSnippets,
        denseWeight,
        sparseWeight
      });
      
      if (cachedResult) {
        console.log('QA Cache: Returning cached result for question:', queryForCache.substring(0, 50) + '...');
        return {
          ...(cachedResult as any),
          fromCache: true,
          queryAnalysis: queryAnalysis.type // Include analysis info
        };
      }
    }

    console.log(`Starting intelligent hybrid RAG - Type: ${queryAnalysis.type}, Dense: ${denseWeight}, Sparse: ${sparseWeight}, Snippets: ${maxSnippets}`);

    // Perform both dense and sparse retrieval in parallel
    const [denseResults, sparseResults] = await Promise.all([
      this.performDenseRetrieval(question, articleIds, Math.max(maxSnippets * 2, 10)),
      this.performSparseRetrieval(question, articleIds, Math.max(maxSnippets * 2, 10))
    ]);

    console.log(`Retrieved ${denseResults.length} dense results and ${sparseResults.length} sparse results`);

    // Combine and rerank results using hybrid scoring
    const hybridResults = this.combineAndRerankResults(
      denseResults,
      sparseResults,
      denseWeight,
      sparseWeight,
      maxSnippets,
      queryAnalysis
    );

    console.log(`Final hybrid results: ${hybridResults.length} snippets selected`);

    // Optionally compress snippets to improve context efficiency
    const evidence = useCompression 
      ? await this.compressSnippets(hybridResults, question)
      : hybridResults.map(r => {
          const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
          return `Source: ${articleName}\n${r.text}`;
        }).join('\n\n');

    // Generate answer using compressed evidence
    const systemPrompt = `Answer based on the EVIDENCE provided. When referencing sources, mention the article name naturally in your response (e.g., "according to the Tesla article" or "as reported in the cybersecurity study"). 

IMPORTANT FORMATTING RULES:
- DO NOT use markdown formatting like ** for bold text
- DO NOT use technical citation formats like [#articleId/idx]
- Write in plain text with natural language
- Reference sources by their article names when needed
- If the evidence is insufficient to answer the question, clearly state this limitation
- Be concise but comprehensive in your response`;
    
    const userPrompt = `Question: ${question}\n\nEVIDENCE:\n${evidence}`;

    const answer = await this.aiService.generateChat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]);

    const result = {
      answer: answer || "No answer available from the provided evidence.",
      citations: hybridResults.map(r => ({ 
        articleId: r.articleId, 
        idx: r.idx, 
        score: r.score,
        method: r.method 
      })),
      retrievalMethod: 'hybrid-rag',
      compressed: useCompression,
      queryAnalysis: queryAnalysis.type, // Include query type for debugging/analytics
      retrievalStats: {
        denseResults: denseResults.length,
        sparseResults: sparseResults.length,
        finalResults: hybridResults.length,
        weights: { dense: denseWeight, sparse: sparseWeight },
        queryType: queryAnalysis.type,
        queryComplexity: queryAnalysis.complexity
      }
    };

    // Cache the result for future queries (unless bypassing cache)
    if (!bypassCache) {
      await this.cacheQA(queryForCache, articleIds, {
        useCompression,
        maxSnippets,
        denseWeight,
        sparseWeight
      }, result);
    }

    return result;
  }

  private async performDenseRetrieval(
    question: string, 
    articleIds?: string[], 
    limit: number = 10
  ) {
    const qEmbed = await this.aiService.generateEmbedding(question);
    
    let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             1 - (c.embedding <=> $1::vector) AS score,
             'dense' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
    `;
    
    // Convert embedding array to string format for PostgreSQL vector
    const embeddingString = `[${qEmbed.join(',')}]`;
    const params: any[] = [embeddingString];
    
    if (articleIds?.length) {
      query += ` WHERE c."articleId" = ANY($2)`;
      params.push(articleIds);
    }
    
    query += ` ORDER BY c.embedding <=> $1::vector LIMIT $${params.length + 1}`;
    params.push(limit);

    return await this.prisma.$queryRawUnsafe<{
      id: string; 
      articleId: string; 
      idx: number; 
      text: string; 
      score: number;
      method: string;
      title: string;
      url: string;
    }[]>(query, ...params);
  }

  private async performSparseRetrieval(
    question: string, 
    articleIds?: string[], 
    limit: number = 10
  ) {
    // For comparative queries, use OR logic to find content about different entities
    const isComparative = this.isComparativeQuery(question);
    
    // Convert question to tsquery format
    const tsquery = question
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2)
      .join(isComparative ? ' | ' : ' & '); // Use OR for comparative, AND for others

    console.log(`Sparse retrieval - Comparative: ${isComparative}, Query: ${tsquery}`);

    let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             ts_rank(c."textVector", to_tsquery('english', $1)) AS score,
             'sparse' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
      WHERE c."textVector" @@ to_tsquery('english', $1)
    `;
    
    const params: any[] = [tsquery];
    
    if (articleIds?.length) {
      query += ` AND c."articleId" = ANY($2)`;
      params.push(articleIds);
    }
    
    query += ` ORDER BY ts_rank(c."textVector", to_tsquery('english', $1)) DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    try {
      return await this.prisma.$queryRawUnsafe<{
        id: string; 
        articleId: string; 
        idx: number; 
        text: string; 
        score: number;
        method: string;
        title: string;
        url: string;
      }[]>(query, ...params);
    } catch (error) {
      console.warn('Sparse retrieval failed, falling back to LIKE search:', error.message);
      return this.performFallbackTextSearch(question, articleIds, limit);
    }
  }

  private async performFallbackTextSearch(
    question: string, 
    articleIds?: string[], 
    limit: number = 10
  ) {
    // For comparative queries, search for each entity separately and combine results
    const isComparative = this.isComparativeQuery(question);
    
    if (isComparative) {
      console.log('Performing multi-entity search for comparative query');
      return this.performMultiEntitySearch(question, articleIds, limit);
    }
    
    // Original fallback for non-comparative queries
    const keywords = question.toLowerCase().split(/\s+/).filter(word => word.length > 2);
    const likePattern = `%${keywords.join('%')}%`;
    
    let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             0.5 AS score,
             'fallback' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
      WHERE LOWER(c.text) LIKE $1
    `;
    
    const params: any[] = [likePattern];
    
    if (articleIds?.length) {
      query += ` AND c."articleId" = ANY($2)`;
      params.push(articleIds);
    }
    
    query += ` ORDER BY LENGTH(c.text) ASC LIMIT $${params.length + 1}`;
    params.push(limit);

    return await this.prisma.$queryRawUnsafe<{
      id: string; 
      articleId: string; 
      idx: number; 
      text: string; 
      score: number;
      method: string;
      title: string;
      url: string;
    }[]>(query, ...params);
  }

  private async performMultiEntitySearch(
    question: string,
    articleIds?: string[],
    limit: number = 10
  ) {
    // Extract potential entities (company names, products, etc.)
    const entities = this.extractEntitiesFromQuery(question);
    console.log('Extracted entities for multi-search:', entities);
    
    const results = [];
    const resultsPerEntity = Math.ceil(limit / Math.max(entities.length, 2));
    
    // Search for each entity separately
    for (const entity of entities) {
      const entityPattern = `%${entity.toLowerCase()}%`;
      
      let query = `
        SELECT c.id, c."articleId", c.idx, c.text,
               0.7 AS score,
               'multi-entity' as method,
               a.title, a.url
        FROM "ArticleChunk" c
        JOIN "Article" a ON c."articleId" = a.id
        WHERE LOWER(c.text) LIKE $1
      `;
      
      const params: any[] = [entityPattern];
      
      if (articleIds?.length) {
        query += ` AND c."articleId" = ANY($2)`;
        params.push(articleIds);
      }
      
      query += ` ORDER BY LENGTH(c.text) ASC LIMIT $${params.length + 1}`;
      params.push(resultsPerEntity);

      try {
        const entityResults = await this.prisma.$queryRawUnsafe<{
          id: string; 
          articleId: string; 
          idx: number; 
          text: string; 
          score: number;
          method: string;
          title: string;
          url: string;
        }[]>(query, ...params);
        
        console.log(`Found ${entityResults.length} results for entity: ${entity}`);
        results.push(...entityResults);
      } catch (error) {
        console.warn(`Error searching for entity ${entity}:`, error.message);
      }
    }
    
    // Remove duplicates and limit results
    const uniqueResults = [];
    const seenIds = new Set();
    
    for (const result of results) {
      if (!seenIds.has(result.id)) {
        seenIds.add(result.id);
        uniqueResults.push(result);
        
        if (uniqueResults.length >= limit) break;
      }
    }
    
    console.log(`Multi-entity search returned ${uniqueResults.length} unique results`);
    return uniqueResults;
  }

  // Simple entity extraction for multi-entity search
  private extractEntitiesFromQuery(question: string): string[] {
    // Common company/product names and capitalized words
    const commonEntities = [
      'Meta', 'Tesla', 'Apple', 'Google', 'Microsoft', 'Amazon', 'Netflix', 'Facebook',
      'OpenAI', 'ChatGPT', 'AI', 'iPhone', 'Android', 'crypto', 'Bitcoin', 'Ethereum'
    ];
    
    const words = question.split(/\s+/);
    const entities = [];
    
    // Look for common entities first
    for (const entity of commonEntities) {
      if (question.toLowerCase().includes(entity.toLowerCase())) {
        entities.push(entity);
      }
    }
    
    // Look for capitalized words (potential proper nouns)
    for (const word of words) {
      if (word.length > 2 && /^[A-Z]/.test(word)) {
        const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
        if (cleanWord.length > 2 && !entities.includes(cleanWord)) {
          entities.push(cleanWord);
        }
      }
    }
    
    // Filter out common stop words
    const stopWords = ['The', 'This', 'That', 'What', 'How', 'Why', 'When', 'Where', 'Which', 'Compare'];
    return entities.filter(entity => !stopWords.includes(entity));
  }

  private combineAndRerankResults(
    denseResults: any[],
    sparseResults: any[],
    denseWeight: number,
    sparseWeight: number,
    maxResults: number,
    queryAnalysis?: any
  ) {
    // Create a map to combine results by chunk ID
    const resultMap = new Map();

    // Normalize dense scores (since they can vary widely)
    const maxDenseScore = Math.max(...denseResults.map(r => r.score), 0.001);
    const maxSparseScore = Math.max(...sparseResults.map(r => r.score), 0.001);

    // Process dense results with normalized scores
    denseResults.forEach(result => {
      const normalizedScore = result.score / maxDenseScore;
      resultMap.set(result.id, {
        ...result,
        hybridScore: normalizedScore * denseWeight,
        denseScore: result.score,
        normalizedDenseScore: normalizedScore,
        sparseScore: 0,
        normalizedSparseScore: 0
      });
    });

    // Process sparse results and combine scores with normalization
    sparseResults.forEach(result => {
      const normalizedScore = result.score / maxSparseScore;
      if (resultMap.has(result.id)) {
        const existing = resultMap.get(result.id);
        existing.hybridScore += normalizedScore * sparseWeight;
        existing.sparseScore = result.score;
        existing.normalizedSparseScore = normalizedScore;
        existing.method = 'hybrid';
      } else {
        resultMap.set(result.id, {
          ...result,
          hybridScore: normalizedScore * sparseWeight,
          denseScore: 0,
          normalizedDenseScore: 0,
          sparseScore: result.score,
          normalizedSparseScore: normalizedScore
        });
      }
    });

    // Sort by hybrid score and return top results
    const sortedResults = Array.from(resultMap.values())
      .sort((a, b) => b.hybridScore - a.hybridScore)
      .slice(0, maxResults);

    // Add diversity by ensuring we don't get too many results from the same article
    const diversifiedResults = this.addDiversityToResults(sortedResults, maxResults, queryAnalysis);

    return diversifiedResults.map(result => ({
      ...result,
      score: result.hybridScore
    }));
  }

  private addDiversityToResults(results: any[], maxResults: number, queryAnalysis?: any) {
    const articleCounts = new Map<string, number>();
    const diversifiedResults = [];
    
    // For comparative queries, be more aggressive about ensuring multiple articles
    const isComparative = queryAnalysis?.queryType === 'comparative';
    const maxPerArticle = isComparative 
      ? Math.max(2, Math.floor(maxResults / 4)) // Allow at most 1/4 from same article for comparisons
      : Math.max(2, Math.floor(maxResults / 3)); // Allow at most 1/3 from same article normally
    
    console.log(`Diversity control - Comparative: ${isComparative}, Max per article: ${maxPerArticle}`);
    
    for (const result of results) {
      const currentCount = articleCounts.get(result.articleId) || 0;
      
      if (currentCount < maxPerArticle || diversifiedResults.length < maxResults * 0.6) {
        diversifiedResults.push(result);
        articleCounts.set(result.articleId, currentCount + 1);
        
        if (diversifiedResults.length >= maxResults) break;
      }
    }
    
    // Fill remaining slots if we have space
    if (diversifiedResults.length < maxResults) {
      for (const result of results) {
        if (!diversifiedResults.includes(result)) {
          diversifiedResults.push(result);
          if (diversifiedResults.length >= maxResults) break;
        }
      }
    }
    
    console.log(`Diversity result: ${diversifiedResults.length} chunks from ${new Set(diversifiedResults.map(r => r.articleId)).size} articles`);
    
    return diversifiedResults;
  }

  private async compressSnippets(results: any[], question: string): Promise<string> {
    if (results.length === 0) return '';

    const snippets = results.map(r => r.text).join('\n\n---\n\n');
    
    // Use AI to compress and summarize the snippets while preserving key information
    const compressionPrompt = `Compress the following text snippets while preserving all information relevant to answering: "${question}"

Replace technical citations with article names. Remove redundant information but maintain key facts, quotes, and specific details.

SNIPPETS:
${results.map(r => {
      const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
      return `Source: ${articleName}\n${r.text}`;
    }).join('\n\n---\n\n')}

COMPRESSED VERSION (use article names, not technical IDs):`;

    try {
      const compressed = await this.aiService.generateChat([
        { role: 'user', content: compressionPrompt }
      ]);
      
      return compressed || snippets;
    } catch (error) {
      console.warn('Snippet compression failed, using original snippets:', error.message);
      return results.map(r => {
        const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
        return `Source: ${articleName}\n${r.text}`;
      }).join('\n\n');
    }
  }

  // Legacy method for backward compatibility
  async answerWithRag(question: string) {
    return this.answerWithHybridRag(question, {
      useCompression: false,
      maxSnippets: 6,
      denseWeight: 1.0,
      sparseWeight: 0.0
    });
  }

  // QA Cache Management Methods
  private generateQAFingerprint(
    question: string, 
    articleIds?: string[], 
    options?: { useCompression?: boolean; maxSnippets?: number; denseWeight?: number; sparseWeight?: number }
  ): string {
    const data = {
      question: question.toLowerCase().trim(),
      articleIds: articleIds?.sort(), // Sort for consistent hashing
      options: {
        useCompression: options?.useCompression || true,
        maxSnippets: options?.maxSnippets || 6,
        denseWeight: options?.denseWeight || 0.6,
        sparseWeight: options?.sparseWeight || 0.4
      }
    };
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
  }

  private async getCachedQA(
    question: string, 
    articleIds?: string[], 
    options?: { useCompression?: boolean; maxSnippets?: number; denseWeight?: number; sparseWeight?: number },
    semanticThreshold: number = 0.75 // Lowered similarity threshold for better matching
  ) {
    try {
      // First, try exact fingerprint match (fastest)
      const fingerprint = this.generateQAFingerprint(question, articleIds, options);
      
      const exactMatch = await this.prisma.qACache.findUnique({
        where: { fingerprint }
      });

      if (exactMatch && (!exactMatch.expiresAt || exactMatch.expiresAt > new Date())) {
        console.log('QA Cache: Found exact match cached result');
        return exactMatch.answer;
      }

      // If no exact match, try semantic similarity matching
      const semanticMatch = await this.findSemanticallySimilarCache(
        question, 
        articleIds, 
        options, 
        semanticThreshold
      );

      if (semanticMatch) {
        console.log('QA Cache: Found semantically similar cached result');
        return semanticMatch.answer;
      }

      // Clean up expired exact match if found
      if (exactMatch && exactMatch.expiresAt && exactMatch.expiresAt <= new Date()) {
        console.log('QA Cache: Cleaning up expired entry');
        await this.prisma.qACache.delete({ where: { fingerprint } });
      }

      return null;
    } catch (error) {
      console.error('QA Cache: Error retrieving cached result:', error);
      return null;
    }
  }

  private async cacheQA(
    question: string, 
    articleIds?: string[], 
    options?: { useCompression?: boolean; maxSnippets?: number; denseWeight?: number; sparseWeight?: number },
    result?: any,
    cacheMinutes: number = 30 // Default 30 minutes cache for QA
  ) {
    try {
      const fingerprint = this.generateQAFingerprint(question, articleIds, options);
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + cacheMinutes);

      // Generate embedding for semantic similarity matching
      const questionEmbedding = await this.aiService.generateEmbedding(question.toLowerCase().trim());
      const embeddingString = `[${questionEmbedding.join(',')}]`;

      const scope = {
        articleIds: articleIds || [],
        options: {
          useCompression: options?.useCompression || true,
          maxSnippets: options?.maxSnippets || 6,
          denseWeight: options?.denseWeight || 0.6,
          sparseWeight: options?.sparseWeight || 0.4
        },
        questionEmbedding: embeddingString // Store embedding for semantic matching
      };

      await this.prisma.qACache.upsert({
        where: { fingerprint },
        create: {
          fingerprint,
          question: question.trim(),
          scope,
          answer: result,
          retrievalMethod: 'hybrid-rag',
          expiresAt
        },
        update: {
          answer: result,
          expiresAt
        }
      });

      console.log(`QA Cache: Cached result with semantic embedding (expires in ${cacheMinutes} minutes):`, question.substring(0, 50) + '...');
    } catch (error) {
      console.error('QA Cache: Error caching result:', error);
      // Don't throw - caching failure shouldn't break the response
    }
  }

  // Method to clear expired cache entries (can be called by a cron job)
  async cleanupExpiredQACache(): Promise<number> {
    try {
      const result = await this.prisma.qACache.deleteMany({
        where: {
          expiresAt: {
            lte: new Date()
          }
        }
      });
      
      console.log(`QA Cache: Cleaned up ${result.count} expired entries`);
      return result.count;
    } catch (error) {
      console.error('QA Cache: Error during cleanup:', error);
      return 0;
    }
  }

  // Method to force clear specific cached entries
  async clearQACache(question?: string): Promise<number> {
    try {
      const whereClause = question 
        ? { question: { contains: question.toLowerCase() } }
        : {};

      const result = await this.prisma.qACache.deleteMany({
        where: whereClause
      });
      
      console.log(`QA Cache: Cleared ${result.count} cache entries`);
      return result.count;
    } catch (error) {
      console.error('QA Cache: Error clearing cache:', error);
      return 0;
    }
  }

  // Semantic similarity matching for cache lookup
  private async findSemanticallySimilarCache(
    question: string,
    articleIds?: string[],
    options?: { useCompression?: boolean; maxSnippets?: number; denseWeight?: number; sparseWeight?: number },
    threshold: number = 0.75
  ) {
    try {
      // Generate embedding for the current question
      const questionEmbedding = await this.aiService.generateEmbedding(question.toLowerCase().trim());
      
      // Get all non-expired cache entries with similar scope (same articleIds and options)
      const scopeFilter = {
        articleIds: articleIds || [],
        options: {
          useCompression: options?.useCompression || true,
          maxSnippets: options?.maxSnippets || 6,
          denseWeight: options?.denseWeight || 0.6,
          sparseWeight: options?.sparseWeight || 0.4
        }
      };

      // For now, we'll fetch recent cache entries and check similarity in memory
      // In a production system, you might want to use a vector database for this
      const recentCacheEntries = await this.prisma.qACache.findMany({
        where: {
          expiresAt: {
            gte: new Date() // Only non-expired entries
          },
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Only entries from last 24 hours
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 50 // Limit to recent entries for performance
      });

      console.log(`QA Cache: Checking semantic similarity against ${recentCacheEntries.length} recent entries`);

      // Check each entry for semantic similarity
      for (const entry of recentCacheEntries) {
        try {
          // Check if scope matches (articleIds and options)
          const entryScope = entry.scope as any;
          if (!this.scopesMatch(entryScope, scopeFilter)) {
            continue;
          }

          // Extract stored embedding
          if (!entryScope.questionEmbedding) {
            continue; // Skip entries without embeddings (old cache format)
          }

          const storedEmbedding = this.parseEmbedding(entryScope.questionEmbedding);
          if (!storedEmbedding) {
            continue;
          }

          // Calculate cosine similarity
          const similarity = this.cosineSimilarity(questionEmbedding, storedEmbedding);
          
          console.log(`QA Cache: Similarity ${similarity.toFixed(3)} between "${question.substring(0, 50)}..." and "${entry.question.substring(0, 50)}..."`);

          if (similarity >= threshold) {
            console.log(`QA Cache: Found semantic match with similarity ${similarity.toFixed(3)}`);
            return entry;
          }
        } catch (error) {
          console.warn('QA Cache: Error checking similarity for entry:', error.message);
          continue;
        }
      }

      return null;
    } catch (error) {
      console.error('QA Cache: Error in semantic similarity search:', error);
      return null;
    }
  }

  // Utility function to check if cache scopes match
  private scopesMatch(scope1: any, scope2: any): boolean {
    try {
      // Compare articleIds
      const ids1 = scope1.articleIds || [];
      const ids2 = scope2.articleIds || [];
      if (ids1.length !== ids2.length || !ids1.every((id: string) => ids2.includes(id))) {
        return false;
      }

      // Compare options
      const opts1 = scope1.options || {};
      const opts2 = scope2.options || {};
      return (
        opts1.useCompression === opts2.useCompression &&
        opts1.maxSnippets === opts2.maxSnippets &&
        Math.abs((opts1.denseWeight || 0.6) - (opts2.denseWeight || 0.6)) < 0.01 &&
        Math.abs((opts1.sparseWeight || 0.4) - (opts2.sparseWeight || 0.4)) < 0.01
      );
    } catch (error) {
      return false;
    }
  }

  // Utility function to parse embedding string back to array
  private parseEmbedding(embeddingString: string): number[] | null {
    try {
      // Remove brackets and split by comma
      const cleaned = embeddingString.replace(/^\[|\]$/g, '');
      return cleaned.split(',').map(str => parseFloat(str.trim()));
    } catch (error) {
      return null;
    }
  }

  // Utility function to calculate cosine similarity between two embeddings
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    if (magnitude === 0) {
      return 0;
    }

    return dotProduct / magnitude;
  }

  // Helper method to detect comparative queries
  private isComparativeQuery(question: string): boolean {
    const comparativeKeywords = [
      'compare', 'comparison', 'versus', 'vs', 'difference', 'differences',
      'between', 'against', 'how do', 'which is better', 'contrast',
      'similar', 'different', 'alike', 'unlike', 'both', 'either'
    ];
    
    const questionLower = question.toLowerCase();
    return comparativeKeywords.some(keyword => questionLower.includes(keyword));
  }
}