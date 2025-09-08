// Conversation service interfaces and models

export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  metadata?: {
    retrievalMethod?: string;
    citations?: any[];
    compressed?: boolean;
    routingReasoning?: string;
    fromCache?: boolean;
    timestamp?: string;
  };
}

export interface ConversationContext {
  sessionId: string;
  messages: ConversationMessage[];
  title?: string;
  maxContextMessages?: number; // Limit context size for performance
}