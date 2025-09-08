import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, interval } from 'rxjs';
import { tap, switchMap, takeWhile, startWith, catchError } from 'rxjs/operators';

export interface ChatResponse {
  answer: string;
  citations: Array<{ articleId: string; idx?: number }>;
  sessionId?: string;
  hasConversationContext?: boolean;
}

export interface Document {
  id: string;
  title: string;
  type: string;
  url?: string;
  size?: number;
  loadedAt: Date;
  chunksCount?: number;
  isProcessing?: boolean;
}

export interface IngestionStatus {
  isLoading: boolean;
  progress: number;
  total: number;
  startedAt: Date | null;
  completedAt: Date | null;
  lastError: string | null;
  currentArticle?: string | null;
  currentStep?: string | null;
  processedUrls: string[];
  failedUrls: string[];
  unchangedUrls: string[];
  processingDetails: {
    fetchingContent: boolean;
    extractingText: boolean;
    generatingEmbeddings: boolean;
    creatingChunks: boolean;
    generatingInsights: boolean;
    savingToDatabase: boolean;
  };
  articles: {
    total: number;
    processed: number;
    pending: number;
  };
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private api = 'http://localhost:3000/chat';
  private articlesApi = 'http://localhost:3000/articles';
  
  // Track document loading state
  private documentsSubject = new BehaviorSubject<Document[]>([]);
  private isLoadingDocumentsSubject = new BehaviorSubject<boolean>(false);
  private ingestionStatusSubject = new BehaviorSubject<IngestionStatus | null>(null);
  
  // Session management
  private currentSessionId: string | null = null;
  private sessionConversationMap = new Map<string, string>(); // Maps frontend conversation ID to backend session ID
  
  public documents$ = this.documentsSubject.asObservable();
  public isLoadingDocuments$ = this.isLoadingDocumentsSubject.asObservable();
  public ingestionStatus$ = this.ingestionStatusSubject.asObservable();
  
  constructor(private http: HttpClient) {
    // Start monitoring ingestion status on service initialization
    this.startIngestionStatusMonitoring();
  }
  
  ask(message: string, conversationId?: string): Observable<ChatResponse> {
    // Don't set document loading state for regular chat requests
    // Document loading should only be triggered when explicitly adding new articles
    
    // Add cache-busting headers and timestamp
    const headers = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    };
    
    // Get or create session ID for this conversation
    let sessionId = this.currentSessionId;
    if (conversationId) {
      sessionId = this.sessionConversationMap.get(conversationId) || null;
    }
    
    const body: any = { 
      message,
      timestamp: Date.now() // Cache-busting timestamp
    };
    
    // Include session ID if available
    if (sessionId) {
      body.sessionId = sessionId;
    }
    
    return this.http.post<ChatResponse>(this.api, body, { headers }).pipe(
      tap((response: any) => {
        // Store session ID if returned from backend
        if (response.sessionId) {
          this.currentSessionId = response.sessionId;
          if (conversationId) {
            this.sessionConversationMap.set(conversationId, response.sessionId);
          }
        }
        
        // Process documents from citations but don't show loading state
        this.processDocumentsFromResponse(response);
      })
    );
  }

  // Method to force fresh retrieval (bypass all caches)
  askWithFreshRetrieval(message: string, conversationId?: string): Observable<ChatResponse> {
    const headers = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    };
    
    // Get session ID for this conversation
    let sessionId = this.currentSessionId;
    if (conversationId) {
      sessionId = this.sessionConversationMap.get(conversationId) || null;
    }
    
    const body: any = { 
      message,
      forceRag: true, // Force hybrid RAG, bypass insights cache
      timestamp: Date.now()
    };
    
    // Include session ID if available
    if (sessionId) {
      body.sessionId = sessionId;
    }
    
    return this.http.post<ChatResponse>(this.api, body, { headers }).pipe(
      tap((response: any) => {
        // Store session ID if returned from backend
        if (response.sessionId) {
          this.currentSessionId = response.sessionId;
          if (conversationId) {
            this.sessionConversationMap.set(conversationId, response.sessionId);
          }
        }
        
        this.processDocumentsFromResponse(response);
      })
    );
  }
  
  private processDocumentsFromResponse(response: ChatResponse): void {
    // Only add new documents from citations if they exist
    // DO NOT replace or clear existing documents
    if (response.citations && response.citations.length > 0) {
      const newDocuments: Document[] = response.citations.map((citation, index) => ({
        id: citation.articleId,
        title: this.generateDocumentTitle(citation.articleId),
        type: this.determineDocumentType(citation.articleId),
        url: this.generateDocumentUrl(citation.articleId),
        size: Math.floor(Math.random() * 1000000) + 50000, // Simulate file size
        loadedAt: new Date()
      }));
      
      // Merge with existing documents, avoiding duplicates
      const currentDocs = this.documentsSubject.value;
      const mergedDocs = [...currentDocs];
      
      newDocuments.forEach(newDoc => {
        if (!mergedDocs.find(doc => doc.id === newDoc.id)) {
          mergedDocs.push(newDoc);
        }
      });
      
      this.documentsSubject.next(mergedDocs);
    }
    // If no citations, do nothing - preserve existing documents
  }
  
  private generateDocumentTitle(articleId: string): string {
    // Generate a more readable title from the article ID
    const titles = [
      'Understanding AI and Machine Learning',
      'Data Science Best Practices',
      'Modern Web Development Guide',
      'Cloud Computing Fundamentals',
      'Database Design Principles',
      'Software Architecture Patterns',
      'API Design Guidelines',
      'Security in Modern Applications',
      'Performance Optimization Techniques',
      'DevOps and CI/CD Strategies'
    ];
    
    // Use article ID to consistently generate the same title
    const index = Math.abs(articleId.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % titles.length;
    return titles[index];
  }
  
  private determineDocumentType(articleId: string): string {
    const types = ['PDF', 'DOC', 'TXT', 'MD', 'HTML'];
    const index = Math.abs(articleId.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % types.length;
    return types[index];
  }
  
  private generateDocumentUrl(articleId: string): string {
    // Generate a placeholder URL - in a real app, this would come from the backend
    return `https://docs.example.com/documents/${articleId}`;
  }
  
  // Method to manually clear documents (useful for new conversations)
  clearDocuments(): void {
    this.documentsSubject.next([]);
  }
  
  // Method to get current documents synchronously
  getCurrentDocuments(): Document[] {
    return this.documentsSubject.value;
  }

  // Start monitoring backend ingestion status
  private startIngestionStatusMonitoring(): void {
    // Poll every 2 seconds while ingestion is in progress
    interval(2000).pipe(
      startWith(0), // Start immediately
      switchMap(() => this.getIngestionStatus()),
      takeWhile((status) => {
        // Continue polling while loading or if we haven't gotten initial status
        return !status || status.isLoading;
      }, true) // Include the final emission when isLoading becomes false
    ).subscribe({
      next: (status) => {
        this.ingestionStatusSubject.next(status);
        
        // Update document loading state based on ingestion status
        if (status) {
          // Show loading when ingestion is active
          this.isLoadingDocumentsSubject.next(status.isLoading);
        }
        
        // Check if we need to start initial ingestion
        if (status && !status.isLoading && status.articles.total === 0 && !status.completedAt) {
          console.log('No articles found. Starting initial ingestion...');
          // Set loading state immediately when triggering ingestion
          this.isLoadingDocumentsSubject.next(true);
          this.triggerStartupIngestion();
          return; // Don't load articles yet, wait for ingestion to start
        }
        
        // Load documents if:
        // 1. Ingestion just completed (isLoading was true, now false)
        // 2. OR if articles already exist and no ingestion is happening
        if (status && !status.isLoading) {
          if (status.completedAt || status.articles.total > 0) {
            this.loadProcessedArticles();
          }
        }
      },
      error: (error) => {
        console.error('Error monitoring ingestion status:', error);
        // Stop loading state on error and try to load existing articles
        this.isLoadingDocumentsSubject.next(false);
        this.loadProcessedArticlesQuietly();
      }
    });
  }

  // Trigger startup ingestion
  private triggerStartupIngestion(): void {
    console.log('Triggering startup ingestion of predefined articles...');
    this.http.post<any>(`${this.articlesApi}/startup`, {}).subscribe({
      next: (response) => {
        console.log('Startup ingestion triggered successfully:', response);
        // The polling will detect the new ingestion status automatically
      },
      error: (error) => {
        console.error('Error triggering startup ingestion:', error);
        // Even on error, continue monitoring in case ingestion starts manually
      }
    });
  }

  // Public method to retry ingestion
  retryIngestion(): Observable<any> {
    console.log('Retrying ingestion of predefined articles...');
    return this.http.post<any>(`${this.articlesApi}/startup`, {}).pipe(
      tap({
        next: (response) => {
          console.log('Ingestion retry triggered successfully:', response);
          // Restart status monitoring
          this.startIngestionStatusMonitoring();
        },
        error: (error) => {
          console.error('Error retrying ingestion:', error);
        }
      })
    );
  }

  // Get ingestion status from backend
  private getIngestionStatus(): Observable<IngestionStatus> {
    return this.http.get<IngestionStatus>(`${this.articlesApi}/status`);
  }

  // Load processed articles from backend
  private loadProcessedArticles(): void {
    this.http.get<Document[]>(`${this.articlesApi}/list`).subscribe({
      next: (articles) => {
        // Convert dates from strings to Date objects
        const processedArticles = articles.map(article => ({
          ...article,
          loadedAt: new Date(article.loadedAt)
        }));
        
        this.documentsSubject.next(processedArticles);
        this.isLoadingDocumentsSubject.next(false);
      },
      error: (error) => {
        console.error('Error loading processed articles:', error);
        this.isLoadingDocumentsSubject.next(false);
      }
    });
  }

  // Load processed articles without changing the loading state
  private loadProcessedArticlesQuietly(): void {
    this.http.get<Document[]>(`${this.articlesApi}/list`).subscribe({
      next: (articles) => {
        // Convert dates from strings to Date objects
        const processedArticles = articles.map(article => ({
          ...article,
          loadedAt: new Date(article.loadedAt)
        }));
        
        this.documentsSubject.next(processedArticles);
        // Don't change loading state - just update the documents
      },
      error: (error) => {
        console.error('Error loading processed articles:', error);
        // Don't change loading state on error either
      }
    });
  }

  // Method to manually trigger article loading check
  checkAndLoadArticles(): void {
    this.isLoadingDocumentsSubject.next(true);
    this.loadProcessedArticles();
  }
  
  // Session management methods
  startNewSession(conversationId: string): void {
    // Clear current session and create new mapping
    this.currentSessionId = null;
    this.sessionConversationMap.delete(conversationId);
  }
  
  switchToConversation(conversationId: string): void {
    // Switch to existing session for this conversation
    const sessionId = this.sessionConversationMap.get(conversationId);
    if (sessionId) {
      this.currentSessionId = sessionId;
    } else {
      // If no session exists for this conversation, clear current session
      this.currentSessionId = null;
    }
  }
  
  getCurrentSessionId(): string | null {
    return this.currentSessionId;
  }
  
  getSessionForConversation(conversationId: string): string | null {
    return this.sessionConversationMap.get(conversationId) || null;
  }

  // Add new article by URL
  addArticle(url: string): Observable<any> {
    // Add a temporary document entry to show processing state
    const tempId = 'temp_' + Date.now();
    const tempDocument: Document = {
      id: tempId,
      title: this.extractTitleFromUrl(url),
      type: 'Article',
      url: url,
      loadedAt: new Date(),
      isProcessing: true
    };

    // Add temporary document to the list
    const currentDocs = this.documentsSubject.value;
    this.documentsSubject.next([tempDocument, ...currentDocs]);

    // Make the API call to add the article
    return this.http.post<any>(`${this.articlesApi}`, { url }).pipe(
      tap((response) => {
        // Remove temporary document and add the real one
        this.removeTempDocument(tempId);
        
        if (response.status === 'processed' || response.status === 'unchanged') {
          // Refresh the articles list to get the latest data without showing global loading
          this.loadProcessedArticlesQuietly();
        }
      }),
      tap({
        error: (error) => {
          // Remove temporary document on error
          this.removeTempDocument(tempId);
        }
      })
    );
  }

  private removeTempDocument(tempId: string): void {
    const currentDocs = this.documentsSubject.value;
    const filteredDocs = currentDocs.filter(doc => doc.id !== tempId);
    this.documentsSubject.next(filteredDocs);
  }

  private extractTitleFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      const segments = path.split('/').filter(s => s.length > 0);
      const lastSegment = segments[segments.length - 1] || 'New Article';
      
      // Convert URL-style text to readable title
      return lastSegment
        .replace(/-/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
    } catch {
      return 'New Article';
    }
  }
}