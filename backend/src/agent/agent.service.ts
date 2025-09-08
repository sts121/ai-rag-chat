import { Injectable } from '@nestjs/common';
import { buildGraph, AgentState } from './graph';
import { RetrievalService } from '../ai-services/retrieval.service';
import { AIService } from '../ai-services/ai.service';
import { HybridRagOptions } from '../shared/models';

@Injectable()
export class AgentService {
  private app;

  constructor(
    private readonly retrieval: RetrievalService,
    private readonly ai: AIService
  ) {
    this.app = buildGraph({
      ragService: this.retrieval,
      aiService: this.ai
    });
  }

  async run(input: { 
    message: string; 
    filters?: any; 
    articleIds?: string[];
    forceRag?: boolean; // New option to bypass cache
    originalMessage?: string; // Original user message for caching
    hasConversationContext?: boolean; // Whether message includes conversation context
    hybridRagOptions?: HybridRagOptions
  }) {
    const state = await this.app.invoke({ 
      message: input.message,
      originalMessage: input.originalMessage || input.message, // Use original for caching if available
      hasConversationContext: input.hasConversationContext || false,
      articleIds: input.articleIds,
      forceRag: input.forceRag || false,
      hybridRagOptions: input.hybridRagOptions
    });
    
    // Handle result - all paths now return strings with optional citations
    let answer: string;
    let citations: Array<{ articleId: string; idx?: number }> = [];
    
    if (typeof state.result === 'object' && state.result !== null && 'answer' in state.result) {
      // Structured result from hybrid RAG with citations
      answer = state.result.answer || JSON.stringify(state.result);
      citations = state.result.citations || [];
    } else {
      // Simple string result (off-topic or simple RAG response)
      answer = typeof state.result === 'string' ? state.result : JSON.stringify(state.result);
    }
    
    return {
      answer, // Frontend expects 'answer' field as string
      citations, // Frontend expects citations array
      retrievalMethod: state.retrievalMethod,
      compressed: state.compressed,
      routingReasoning: state.routingReasoning
    };
  }
}