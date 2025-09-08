import { Body, Controller, Post, Get } from '@nestjs/common';
import { IngestService } from './ingest.service';

@Controller('articles')
export class IngestController {
  constructor(private readonly svc: IngestService) {}
  
  @Post()
  add(@Body() body: { url: string }) {
    return this.svc.ingestUrl(body.url);
  }

  @Post('startup')
  async ingestStartup() {
    return this.svc.ingestPredefinedUrls();
  }

  @Get('health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('status')
  async getIngestionStatus() {
    return this.svc.getIngestionStatus();
  }

  @Get('list')
  async getProcessedArticles() {
    return this.svc.getProcessedArticles();
  }
}