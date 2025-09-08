import { Component, ViewChild, ElementRef, AfterViewChecked, OnInit, OnDestroy } from '@angular/core';
import { ChatService, ChatResponse, Document, IngestionStatus } from './chat.service';
import { DocumentPanelComponent } from './document-panel/document-panel.component';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface Message {
  role: 'You' | 'Bot';
  content: string;
  timestamp: Date;
  citations?: Array<{ articleId: string; idx?: number }>;
}

interface DataCard {
  id: string;
  title: string;
  description?: string;
  value?: string;
  type: 'metric' | 'analysis' | 'data';
  icon?: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  lastMessage: Date;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewChecked, OnInit, OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef;
  @ViewChild(DocumentPanelComponent) private documentPanel?: DocumentPanelComponent;
  
  searchQuery = '';
  messages: Message[] = [];
  isLoading = false;
  sidebarCollapsed = false;
  documentPanelCollapsed = false;
  
  // Document panel data
  documents: Document[] = [];
  isLoadingDocuments = false;
  ingestionStatus: IngestionStatus | null = null;
  showInitialLoading = true;
  
  // Conversation management
  conversations: Conversation[] = [];
  currentConversationId: string | null = null;
  
  private shouldScrollToBottom = false;
  private destroy$ = new Subject<void>();
  
  dataCards: DataCard[] = [
    {
      id: 'summary',
      title: 'Summarize Latest Articles',
      description: 'Get a comprehensive summary of the most recent articles',
      type: 'analysis'
    },
    {
      id: 'compare',
      title: 'Compare Two Articles',
      description: 'Analyze differences in tone, perspective, or content between articles',
      type: 'analysis'
    },
    {
      id: 'keywords',
      title: 'Extract Key Topics',
      description: 'Identify main themes and keywords across multiple articles',
      type: 'data'
    },
    {
      id: 'sentiment',
      title: 'Analyze Sentiment',
      description: 'Determine the overall sentiment and tone of the articles',
      type: 'metric'
    }
  ];

  constructor(private chat: ChatService) {
    // Load conversations from localStorage
    this.loadConversations();
  }

  ngOnInit() {
    // Subscribe to document updates from the chat service
    this.chat.documents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(documents => {
        this.documents = documents;
      });

    this.chat.isLoadingDocuments$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isLoading => {
        this.isLoadingDocuments = isLoading;
      });

    // Subscribe to ingestion status updates
    this.chat.ingestionStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.ingestionStatus = status;
        
        // Hide initial loading when:
        // 1. Ingestion is complete (status.completedAt exists)
        // 2. OR if articles already exist and no ingestion is happening
        if (status && (!status.isLoading || status.completedAt || status.articles.total > 0)) {
          this.showInitialLoading = false;
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  search() {
    const q = this.searchQuery.trim();
    if (!q || this.isLoading) return;
    
    // If no current conversation, create a new one
    if (!this.currentConversationId) {
      this.startNewChat();
    }
    
    // Add user message
    const userMessage: Message = { 
      role: 'You', 
      content: q, 
      timestamp: new Date() 
    };
    
    this.messages.push(userMessage);
    this.updateCurrentConversation();
    
    this.searchQuery = '';
    this.isLoading = true;
    this.shouldScrollToBottom = true;
    
    this.chat.ask(q, this.currentConversationId || undefined).subscribe({
      next: (res: ChatResponse) => {
        const botMessage: Message = { 
          role: 'Bot', 
          content: res.answer,
          timestamp: new Date(),
          citations: res.citations
        };
        
        this.messages.push(botMessage);
        this.updateCurrentConversation();
        this.isLoading = false;
        this.shouldScrollToBottom = true;
      },
      error: (error) => {
        const errorMessage: Message = { 
          role: 'Bot', 
          content: 'Sorry, there was an error processing your request. Please try again.',
          timestamp: new Date()
        };
        
        this.messages.push(errorMessage);
        this.updateCurrentConversation();
        this.isLoading = false;
        this.shouldScrollToBottom = true;
        console.error('Chat error:', error);
      }
    });
  }

  selectCard(card: DataCard) {
    // Set search query based on card type
    let query = '';
    switch (card.id) {
      case 'summary':
        query = 'Please provide a comprehensive summary of the latest articles in the knowledge base';
        break;
      case 'compare':
        query = 'Compare the tone, perspective, and key arguments between two articles on similar topics';
        break;
      case 'keywords':
        query = 'Extract the main keywords, topics, and themes discussed across multiple articles';
        break;
      case 'sentiment':
        query = 'Analyze the overall sentiment and emotional tone of the articles - are they positive, negative, or neutral?';
        break;
      default:
        query = `Tell me about ${card.title.toLowerCase()}`;
    }
    
    this.searchQuery = query;
    this.search();
  }

  startNewChat() {
    const newConversation: Conversation = {
      id: this.generateId(),
      title: 'New chat',
      messages: [],
      lastMessage: new Date()
    };
    
    this.conversations.unshift(newConversation);
    this.currentConversationId = newConversation.id;
    this.messages = [];
    this.saveConversations();
    
    // Initialize new session for this conversation
    this.chat.startNewSession(newConversation.id);
    
    // Don't clear documents when starting a new chat
    // Keep the documents that were loaded from the backend during initialization
  }

  selectConversation(id: string) {
    const conversation = this.conversations.find(c => c.id === id);
    if (conversation) {
      this.currentConversationId = id;
      this.messages = [...conversation.messages];
      this.shouldScrollToBottom = true;
      
      // Switch to the session for this conversation
      this.chat.switchToConversation(id);
      
      // Don't clear documents when switching conversations
      // Keep the documents that were loaded from the backend
    }
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  onDocumentOpened(document: Document) {
    console.log('Document opened:', document);
    // Handle document opening - this could show a preview, navigate to the document, etc.
  }

  get isSystemLoading(): boolean {
    return this.showInitialLoading && this.ingestionStatus?.isLoading === true;
  }

  get ingestionProgress(): { current: number; total: number; percentage: number } {
    if (!this.ingestionStatus) {
      return { current: 0, total: 0, percentage: 0 };
    }
    
    const percentage = this.ingestionStatus.total > 0 
      ? Math.round((this.ingestionStatus.progress / this.ingestionStatus.total) * 100)
      : 0;
      
    return {
      current: this.ingestionStatus.progress,
      total: this.ingestionStatus.total,
      percentage
    };
  }

  getTimeElapsed(): string {
    if (!this.ingestionStatus?.startedAt) {
      return '';
    }
    
    const startTime = new Date(this.ingestionStatus.startedAt);
    const now = new Date();
    const diffMs = now.getTime() - startTime.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffSeconds = Math.floor((diffMs % 60000) / 1000);
    
    if (diffMinutes > 0) {
      return `${diffMinutes}m ${diffSeconds}s ago`;
    } else {
      return `${diffSeconds}s ago`;
    }
  }

  getShortUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.replace('www.', '');
      const path = urlObj.pathname;
      
      // Get the last meaningful part of the path
      const segments = path.split('/').filter(s => s.length > 0);
      const lastSegment = segments[segments.length - 1] || '';
      
      if (lastSegment.length > 40) {
        return `${hostname}/...${lastSegment.slice(-30)}`;
      }
      
      return `${hostname}${lastSegment ? '/' + lastSegment : ''}`;
    } catch {
      return url.length > 50 ? url.slice(0, 47) + '...' : url;
    }
  }

  hasStepCompleted(step: string): boolean {
    if (!this.ingestionStatus?.processingDetails) return false;
    
    const details = this.ingestionStatus.processingDetails;
    const stepOrder = ['fetchingContent', 'extractingText', 'savingToDatabase', 'creatingChunks', 'generatingEmbeddings', 'generatingInsights'];
    const currentStepIndex = stepOrder.findIndex(s => details[s as keyof typeof details]);
    const targetStepIndex = stepOrder.indexOf(step);
    
    // Step is completed if we're past it or if processing is finished
    return currentStepIndex > targetStepIndex || 
           (!this.ingestionStatus.isLoading && this.ingestionStatus.currentStep === 'Completed');
  }

  retryIngestion(): void {
    console.log('Retrying ingestion...');
    this.chat.retryIngestion().subscribe({
      next: (response) => {
        console.log('Ingestion retry triggered:', response);
        // Reset error state
        if (this.ingestionStatus) {
          this.ingestionStatus.lastError = null;
        }
      },
      error: (error) => {
        console.error('Failed to retry ingestion:', error);
      }
    });
  }

  onArticleAdded(url: string): void {
    this.chat.addArticle(url).subscribe({
      next: (response) => {
        console.log('Article added successfully:', response);
        // Notify the document panel of success
        if (this.documentPanel) {
          this.documentPanel.onArticleAdded(true);
        }
      },
      error: (error) => {
        console.error('Error adding article:', error);
        // Notify the document panel of failure
        if (this.documentPanel) {
          const errorMessage = error.error?.message || error.message || 'Failed to add article';
          this.documentPanel.onArticleAdded(false, errorMessage);
        }
      }
    });
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.search();
    }
  }

  formatCitations(citations: Array<{ articleId: string; idx?: number }>): string {
    return citations.map(c => c.idx !== undefined ? `#${c.articleId}/${c.idx}` : `#${c.articleId}`).join(', ');
  }

  private updateCurrentConversation() {
    if (!this.currentConversationId) return;
    
    const conversation = this.conversations.find(c => c.id === this.currentConversationId);
    if (conversation) {
      conversation.messages = [...this.messages];
      conversation.lastMessage = new Date();
      
      // Update title based on first user message
      if (conversation.title === 'New chat' && this.messages.length > 0) {
        const firstUserMessage = this.messages.find(m => m.role === 'You');
        if (firstUserMessage) {
          conversation.title = firstUserMessage.content.substring(0, 50) + 
            (firstUserMessage.content.length > 50 ? '...' : '');
        }
      }
      
      this.saveConversations();
    }
  }

  private scrollToBottom() {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private saveConversations() {
    localStorage.setItem('chat-conversations', JSON.stringify(this.conversations));
  }

  private loadConversations() {
    const saved = localStorage.getItem('chat-conversations');
    if (saved) {
      try {
        this.conversations = JSON.parse(saved);
        // Convert date strings back to Date objects
        this.conversations.forEach(conv => {
          conv.lastMessage = new Date(conv.lastMessage);
          conv.messages.forEach(msg => {
            msg.timestamp = new Date(msg.timestamp);
          });
        });
      } catch (error) {
        console.error('Error loading conversations:', error);
        this.conversations = [];
      }
    }
  }
}