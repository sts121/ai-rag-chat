import { Injectable } from '@nestjs/common';
import { AgentService } from '../agent/agent.service';
import { ConversationService } from '../conversation/conversation.service';
import { HybridRagOptions } from '../shared/models';

@Injectable()
export class ChatService {
  constructor(
    private readonly agent: AgentService,
    private readonly conversation: ConversationService
  ) {}
  
  async run(message: string, filters?: any, options?: {
    forceRag?: boolean;
    sessionId?: string;
    createNewSession?: boolean;
    hybridRagOptions?: HybridRagOptions
  }) {
    let sessionId = options?.sessionId;
    
    // Handle session creation/validation
    if (options?.createNewSession || !sessionId) {
      sessionId = await this.conversation.createSession();
      console.log('Chat: Created new conversation session:', sessionId);
    } else {
      // Verify session exists
      const sessionExists = await this.conversation.sessionExists(sessionId);
      if (!sessionExists) {
        sessionId = await this.conversation.createSession();
        console.log('Chat: Session not found, created new session:', sessionId);
      }
    }

    // Get conversation context
    const contextualPrompt = await this.conversation.getContextualPrompt(
      sessionId,
      message,
      6 // Max context messages
    );

    // Add user message to conversation
    await this.conversation.addMessage(sessionId, 'user', message);

    // Run agent with contextual prompt
    const result = await this.agent.run({ 
      message: contextualPrompt.hasContext ? contextualPrompt.contextualPrompt : message,
      originalMessage: message, // Keep original for caching
      hasConversationContext: contextualPrompt.hasContext,
      filters,
      forceRag: options?.forceRag,
      hybridRagOptions: {
        ...options?.hybridRagOptions,
        bypassCache: options?.hybridRagOptions?.bypassCache ?? options?.forceRag
      }
    });

    // Add assistant response to conversation
    await this.conversation.addMessage(sessionId, 'assistant', result.answer, {
      retrievalMethod: result.retrievalMethod,
      citations: result.citations,
      compressed: result.compressed,
      routingReasoning: result.routingReasoning,
      fromCache: result.retrievalMethod?.includes('cached'),
      timestamp: new Date().toISOString()
    });

    // Return result with session info
    return {
      ...result,
      sessionId,
      hasConversationContext: contextualPrompt.hasContext
    };
  }
}