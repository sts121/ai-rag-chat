import { Component, Input, Output, EventEmitter } from '@angular/core';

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

@Component({
  selector: 'app-document-panel',
  templateUrl: './document-panel.component.html',
  styleUrls: ['./document-panel.component.css']
})
export class DocumentPanelComponent {
  @Input() documents: Document[] = [];
  @Input() isLoading: boolean = false;
  @Input() ingestionStatus: IngestionStatus | null = null;
  @Output() documentOpened = new EventEmitter<Document>();
  @Output() articleAdded = new EventEmitter<string>();
  @Output() retryIngestionRequested = new EventEmitter<void>();

  collapsed: boolean = false;
  showAddForm: boolean = false;
  newArticleUrl: string = '';
  isAddingArticle: boolean = false;
  addError: string | null = null;
  isRetrying: boolean = false;

  togglePanel(): void {
    this.collapsed = !this.collapsed;
    if (this.collapsed) {
      this.showAddForm = false;
    }
  }

  toggleAddArticle(): void {
    this.showAddForm = !this.showAddForm;
    if (this.showAddForm) {
      this.newArticleUrl = '';
      this.addError = null;
    }
  }

  addArticle(): void {
    if (!this.newArticleUrl.trim() || this.isAddingArticle) {
      return;
    }

    this.isAddingArticle = true;
    this.addError = null;

    // Emit the URL to parent component for processing
    this.articleAdded.emit(this.newArticleUrl.trim());
  }

  onArticleAdded(success: boolean, error?: string): void {
    this.isAddingArticle = false;
    if (success) {
      this.newArticleUrl = '';
      this.showAddForm = false;
    } else {
      this.addError = error || 'Failed to add article';
    }
  }

  openDocument(document: Document): void {
    this.documentOpened.emit(document);
    if (document.url) {
      window.open(document.url, '_blank');
    }
  }

  trackByDocId(index: number, doc: Document): string {
    return doc.id;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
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

  retryIngestion(): void {
    this.isRetrying = true;
    this.retryIngestionRequested.emit();
    
    // Reset retry state after a delay
    setTimeout(() => {
      this.isRetrying = false;
    }, 3000);
  }
}
