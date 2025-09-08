import { Module, Controller, Get } from '@nestjs/common';
import { ChatModule } from './chat/chat.module';
import { IngestModule } from './ingest/ingest.module';
import { AgentModule } from './agent/agent.module';
import { AIServicesModule } from './ai-services/ai-services.module';
import { ConversationModule } from './conversation/conversation.module';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return { 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      service: 'article-chat-backend'
    };
  }
}

@Module({
  imports: [ChatModule, IngestModule, AgentModule, AIServicesModule, ConversationModule],
  controllers: [AppController],
})
export class AppModule {}