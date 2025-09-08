// Shared models and types used across multiple services

// Hybrid RAG options used by chat, agent, and AI services
export interface HybridRagOptions {
  useCompression?: boolean;
  maxSnippets?: number;
  denseWeight?: number;
  sparseWeight?: number;
  bypassCache?: boolean;
}

// Query analysis types used by agent and retrieval services
export interface QueryAnalysis {
  queryType: 'aggregate' | 'specific' | 'comparative' | 'factual';
  scope: 'broad' | 'focused';
  complexity: 'simple' | 'complex';
}