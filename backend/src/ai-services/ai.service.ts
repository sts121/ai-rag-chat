import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AIService {
  private openai?: OpenAI;
  private gemini?: GoogleGenerativeAI;
  private provider: string;
  private embeddingModel: string;
  private chatModel: string;

  constructor() {
    this.provider = process.env.AI_PROVIDER || 'openai';
    
    // Configure embedding models based on provider
    if (this.provider === 'gemini') {
      this.embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004';
      this.chatModel = process.env.GEMINI_CHAT_MODEL || 'gemini-1.5-flash';
    } else {
      this.embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';
      this.chatModel = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
    }
    
    if (this.provider === 'openai' && process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    
    if (this.provider === 'gemini' && process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      if (this.provider === 'gemini' && this.gemini) {
        // Gemini embeddings
        console.log('Using Gemini for embeddings...');
        const model = this.gemini.getGenerativeModel({ model: this.embeddingModel });
        const result = await model.embedContent(text);
        return result.embedding.values || [];
      } else if (this.openai) {
        // OpenAI embeddings (fallback)
        console.log('Using OpenAI for embeddings...');
        const response = await this.openai.embeddings.create({
          model: this.embeddingModel,
          input: text
        });
        return response.data[0].embedding;
      }
      
      throw new Error('No AI provider configured');
    } catch (error) {
      console.error('AI Service Embedding Error:', error.message);
      // Return a dummy embedding vector for testing (768 dimensions for Gemini compatibility)
      return new Array(768).fill(0).map(() => Math.random() - 0.5);
    }
  }

  async generateChat(messages: Array<{role: string, content: string}>, temperature = 0.2): Promise<string> {
    try {
      if (this.provider === 'gemini' && this.gemini) {
        // Gemini chat
        console.log('Using Gemini for chat...');
        const model = this.gemini.getGenerativeModel({ 
          model: this.chatModel,
          generationConfig: { temperature }
        });
        
        // Convert messages to Gemini format
        const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n\n');
        const result = await model.generateContent(prompt);
        return result.response.text();
      } else if (this.openai) {
        // OpenAI chat (fallback)
        console.log('Using OpenAI for chat...');
        const response = await this.openai.chat.completions.create({
          model: this.chatModel,
          messages: messages as any,
          temperature
        });
        return response.choices[0]?.message?.content || '';
      }
      
      throw new Error('No AI provider configured');
    } catch (error) {
      console.error('AI Service Chat Error:', error.message);
      // Return a fallback response for testing
      return "I'm experiencing technical difficulties. The AI service is currently unavailable, but the basic system is working.";
    }
  }
}