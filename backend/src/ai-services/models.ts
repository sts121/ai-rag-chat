// AI Services related interfaces and models

export interface RetrievalHybridRagOptions {
  articleIds?: string[];
  useCompression?: boolean;
  maxSnippets?: number;
  denseWeight?: number; // Weight for dense retrieval (0-1)
  sparseWeight?: number; // Weight for sparse retrieval (0-1)
  bypassCache?: boolean; // Option to skip cache lookup and force fresh retrieval
}

export interface RetrievalQueryAnalysis {
  type: 'factual' | 'analytical' | 'comparative' | 'summary' | 'specific';
  complexity: 'simple' | 'moderate' | 'complex';
  scope: 'narrow' | 'broad';
  suggestedParams: RetrievalHybridRagOptions;
}

export interface EmbeddingResponse {
  embedding: number[];
}

export interface ChatResponse {
  content: string;
}