import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IngestService } from './ingest/ingest.service';
import * as cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS
  app.use(cors({
    origin: process.env.ORIGIN || 'http://localhost:4200',
    credentials: true,
  }));

  await app.listen(3000);
  console.log('Backend server running on http://localhost:3000');
  
  // Trigger startup ingestion after server is ready (only if no articles exist)
  setTimeout(async () => {
    try {
      console.log('Checking if articles need to be ingested...');
      
      // Get the IngestService instance from the application context
      const ingestService = app.get(IngestService);
      
      // Check if articles exist
      const status = await ingestService.getIngestionStatus();
      
      if (status.articles.total === 0) {
        console.log('No articles found, triggering startup ingestion...');
        await ingestService.ingestPredefinedUrls();
        console.log('Startup ingestion completed successfully');
      } else {
        console.log(`Found ${status.articles.total} articles, skipping startup ingestion`);
      }
    } catch (error) {
      console.log('Error during startup ingestion:', error.message);
    }
  }, 5000); // Wait 5 seconds for the server to be fully ready
}
bootstrap();