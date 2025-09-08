import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AIServicesModule } from '../ai-services/ai-services.module';

@Module({
  imports: [AIServicesModule],
  providers: [AgentService],
  exports: [AgentService],
})
export class AgentModule {}