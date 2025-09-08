import { Module } from '@nestjs/common';
import { RetrievalService } from './retrieval.service';
import { AIService } from './ai.service';

@Module({
  providers: [RetrievalService, AIService],
  exports: [RetrievalService, AIService],
})
export class AIServicesModule {}