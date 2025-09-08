import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';
import { ConversationMessage, ConversationContext } from './models';

@Injectable()
export class ConversationService {
  private prisma = new PrismaClient();

  // Create a new conversation session
  async createSession(): Promise<string> {
    const sessionId = crypto.randomUUID();
    
    await this.prisma.conversation.create({
      data: {
        sessionId,
        title: null // Will be set after first message
      }
    });

    console.log('Conversation: Created new session:', sessionId);
    return sessionId;
  }

  // Get conversation context with recent messages
  async getConversationContext(
    sessionId: string, 
    maxMessages: number = 10
  ): Promise<ConversationContext | null> {
    try {
      const conversation = await this.prisma.conversation.findUnique({
        where: { sessionId },
        include: {
          messages: {
            orderBy: { createdAt: 'desc' },
            take: maxMessages
          }
        }
      });

      if (!conversation) {
        return null;
      }

      // Reverse messages to get chronological order
      const messages: ConversationMessage[] = conversation.messages
        .reverse()
        .map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          metadata: msg.metadata as any
        }));

      return {
        sessionId: conversation.sessionId,
        messages,
        title: conversation.title || undefined,
        maxContextMessages: maxMessages
      };
    } catch (error) {
      console.error('Conversation: Error getting context:', error);
      return null;
    }
  }

  // Add a message to the conversation
  async addMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string,
    metadata?: ConversationMessage['metadata']
  ): Promise<void> {
    try {
      const conversation = await this.prisma.conversation.findUnique({
        where: { sessionId },
        include: { messages: true }
      });

      if (!conversation) {
        throw new Error(`Conversation with sessionId ${sessionId} not found`);
      }

      // Add the message
      await this.prisma.conversationMessage.create({
        data: {
          conversationId: conversation.id,
          role,
          content,
          metadata: metadata || {}
        }
      });

      // Update conversation title if this is the first user message
      if (role === 'user' && !conversation.title && conversation.messages.length === 0) {
        const title = this.generateConversationTitle(content);
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { 
            title,
            updatedAt: new Date()
          }
        });
        console.log('Conversation: Set title for session:', sessionId, '→', title);
      } else {
        // Update the updatedAt timestamp
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { updatedAt: new Date() }
        });
      }

      console.log(`Conversation: Added ${role} message to session ${sessionId}`);
    } catch (error) {
      console.error('Conversation: Error adding message:', error);
      throw error;
    }
  }

  // Generate a conversation title from the first user message
  private generateConversationTitle(firstMessage: string): string {
    // Clean and truncate the message for a title
    const cleaned = firstMessage
      .replace(/[^\w\s\-.,!?]/g, '') // Remove special characters
      .trim();
    
    if (cleaned.length <= 50) {
      return cleaned;
    }
    
    // Truncate at word boundary
    const truncated = cleaned.substring(0, 47);
    const lastSpace = truncated.lastIndexOf(' ');
    
    if (lastSpace > 20) {
      return truncated.substring(0, lastSpace) + '...';
    }
    
    return truncated + '...';
  }

  // Get conversation history for context-aware prompting
  async getContextualPrompt(
    sessionId: string,
    currentMessage: string,
    maxContextMessages: number = 6
  ): Promise<{ contextualPrompt: string; hasContext: boolean }> {
    const context = await this.getConversationContext(sessionId, maxContextMessages);
    
    if (!context || context.messages.length === 0) {
      return {
        contextualPrompt: currentMessage,
        hasContext: false
      };
    }

    // Build contextual prompt with recent conversation history
    let contextualPrompt = 'Previous conversation context:\n';
    
    // Add recent messages (excluding the current one)
    const recentMessages = context.messages.slice(-Math.min(maxContextMessages - 1, context.messages.length));
    
    for (const msg of recentMessages) {
      if (msg.role === 'user') {
        contextualPrompt += `User: ${msg.content}\n`;
      } else {
        // Truncate assistant responses to keep context manageable
        const truncatedContent = msg.content.length > 300 
          ? msg.content.substring(0, 300) + '...'
          : msg.content;
        contextualPrompt += `Assistant: ${truncatedContent}\n`;
      }
    }
    
    contextualPrompt += `\nCurrent user message: ${currentMessage}\n\nPlease respond to the current message while being aware of the previous conversation context. If the user is referring to something from the previous conversation, acknowledge it and build upon it naturally.`;
    
    console.log('Conversation: Built contextual prompt with', recentMessages.length, 'previous messages');
    
    return {
      contextualPrompt,
      hasContext: true
    };
  }

  // List recent conversations
  async getRecentConversations(limit: number = 20) {
    try {
      return await this.prisma.conversation.findMany({
        orderBy: { updatedAt: 'desc' },
        take: limit,
        include: {
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' }
          }
        }
      });
    } catch (error) {
      console.error('Conversation: Error getting recent conversations:', error);
      return [];
    }
  }

  // Delete old conversations (cleanup)
  async cleanupOldConversations(daysOld: number = 30): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const result = await this.prisma.conversation.deleteMany({
        where: {
          updatedAt: {
            lt: cutoffDate
          }
        }
      });

      console.log(`Conversation: Cleaned up ${result.count} old conversations`);
      return result.count;
    } catch (error) {
      console.error('Conversation: Error during cleanup:', error);
      return 0;
    }
  }

  // Check if session exists
  async sessionExists(sessionId: string): Promise<boolean> {
    try {
      const conversation = await this.prisma.conversation.findUnique({
        where: { sessionId }
      });
      return !!conversation;
    } catch (error) {
      console.error('Conversation: Error checking session existence:', error);
      return false;
    }
  }
}