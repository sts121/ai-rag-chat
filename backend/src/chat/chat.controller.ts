import { Body, Controller, Post, Header } from '@nestjs/common';
import { ChatService } from './chat.service';
import { HybridRagOptions } from '../shared/models';

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post()
  @Header('Cache-Control', 'no-cache, no-store, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  async handle(@Body() body: { 
    message: string;
    forceRag?: boolean;
    bypassCache?: boolean;
    filters?: any;
    sessionId?: string;
    createNewSession?: boolean;
    hybridRagOptions?: HybridRagOptions
  }) {
    const res = await this.chat.run(
      body.message, 
      body.filters, 
      {
        forceRag: body.forceRag,
        sessionId: body.sessionId,
        createNewSession: body.createNewSession,
        hybridRagOptions: {
          ...body.hybridRagOptions,
          bypassCache: body.bypassCache ?? body.hybridRagOptions?.bypassCache
        }
      }
    );
    return res; // { answer, citations, retrievalMethod, sessionId, etc. }
  }
}