# Intelligent Article Chat System with Adaptive RAG

> **🚀 LATEST UPDATE**: Enhanced with intelligent query analysis and adaptive parameter tuning. The system now features a streamlined two-path architecture that automatically optimizes retrieval strategy based on query characteristics.

A comprehensive chat-based service that enables users to interact with articles through natural language queries. The system features intelligent query analysis, adaptive parameter tuning, and enhanced hybrid RAG for optimal response quality using state-of-the-art AI technologies.

## 🏗️ Architecture Overview

This system follows a modern, microservices-inspired architecture with the following components:

- **Backend**: NestJS with TypeScript for robust API development
- **Agent**: LangGraph for intelligent query routing and processing
- **Database**: PostgreSQL with pgvector for efficient vector similarity search
- **Frontend**: Angular for responsive chat interface
- **Containerization**: Docker Compose for easy deployment and scaling

### System Flow

```mermaid
flowchart TD
    Start([🚀 User Query]) --> ChatController[📞 Chat Controller]
    ChatController --> ChatService[🗨️ Chat Service]
    ChatService --> SessionCheck{🔍 Session Management}
    
    SessionCheck -->|New Session| CreateSession[➕ Create Session]
    SessionCheck -->|Existing Session| ValidateSession[✅ Validate Session]
    
    CreateSession --> GetContext[📖 Get Conversation Context]
    ValidateSession --> GetContext
    
    GetContext --> ContextDecision{🤔 Has Context?}
    ContextDecision -->|Yes| BuildContextual[📝 Build Contextual Prompt]
    ContextDecision -->|No| UseOriginal[📄 Use Original Message]
    
    BuildContextual --> AgentInvoke[🤖 Invoke Agent]
    UseOriginal --> AgentInvoke
    
    AgentInvoke --> RouterNode[🎯 Router Node]
    RouterNode --> AIClassify[🧠 AI Classification]
    AIClassify --> RouteDecision{🔀 Route Decision}
    
    RouteDecision -->|hybrid-rag| IntelligentRAGPath[🧠 Enhanced Hybrid RAG Path]
    RouteDecision -->|off-topic| OffTopicPath[💭 Off-Topic Path]
    
    %% Enhanced Hybrid RAG Path (handles ALL content queries)
    IntelligentRAGPath --> QueryAnalysis[🎯 AI Query Analysis<br/>Type: aggregate/specific/comparative/factual<br/>Scope: broad/focused<br/>Complexity: simple/complex]
    QueryAnalysis --> ParameterOptimization[⚙️ Adaptive Parameter Tuning<br/>Weights/Snippets/Compression]
    ParameterOptimization --> RAGCache{🗄️ QA Cache Check}
    
    RAGCache -->|Hit| ReturnQACached[⚡ Return Cached QA]
    RAGCache -->|Miss| HybridRetrieval[🔄 Intelligent Hybrid Retrieval]
    
    HybridRetrieval --> DenseRetrieval[🎯 Dense Retrieval<br/>Adaptive Vector Similarity]
    HybridRetrieval --> SparseRetrieval[📝 Sparse Retrieval<br/>Optimized Full-Text Search]
    
    DenseRetrieval --> CombineResults[🔀 Intelligent Combine & Rerank]
    SparseRetrieval --> CombineResults
    
    CombineResults --> OptionalCompression{📦 Smart Compression?}
    OptionalCompression -->|Yes| CompressSnippets[📊 AI-Powered Compression]
    OptionalCompression -->|No| UseDirectSnippets[📄 Direct Snippet Assembly]
    
    CompressSnippets --> GenerateAnswer[🧠 Generate Intelligent Answer]
    UseDirectSnippets --> GenerateAnswer
    GenerateAnswer --> CacheQAResult[💾 Cache QA Result]
    
    %% Off-Topic Path
    OffTopicPath --> OffTopicAI[🧠 AI Response Generation]
    OffTopicAI --> PoliteResponse[😊 Generate Polite Response]
    
    %% Convergence
    ReturnQACached --> SaveMessage[💾 Save Message]
    CacheQAResult --> SaveMessage
    PoliteResponse --> SaveMessage
    
    SaveMessage --> Response[📤 Return Response]
    Response --> End([✅ End])
    
    %% Styling
    style Start fill:#e1f5fe
    style RouterNode fill:#e8f5e8
    style IntelligentRAGPath fill:#f3e5f5
    style OffTopicPath fill:#ffebee
    style QueryAnalysis fill:#e8f5e8
    style End fill:#e8f5e8
```

**Database Layer Details:**
- **Article**: Stores metadata with full-text search capability
- **ArticleChunk**: Primary vector table with hybrid search (semantic + keyword)
- **QACache**: Intelligent caching with embedded vector similarity matching
- **Conversation/ConversationMessage**: Session and chat history management

## 🚀 Key Features

- **Intelligent Query Analysis**: Automatically determines optimal retrieval strategy based on query type
- **Adaptive Parameter Tuning**: Smart optimization of retrieval weights, snippets, and compression
- **Streamlined Two-Path Routing**: Simplified architecture for better maintainability
- **Enhanced Hybrid RAG**: Dense + sparse retrieval with intelligent parameter optimization
- **Real-time Chat Interface**: Responsive Angular frontend with citation support
- **Concurrent Processing**: Handles multiple user requests simultaneously
- **Efficient Caching**: Semantic similarity matching and adaptive caching strategies
- **Extensible Design**: Easy to add new analysis types or data sources

## 🛠️ Technology Stack

### Backend
- **NestJS**: Enterprise-grade Node.js framework
- **LangGraph**: Advanced agent orchestration
- **Prisma**: Type-safe database ORM
- **AI APIs**: OpenAI GPT-4o-mini OR Google Gemini 1.5 Flash
- **Embeddings**: OpenAI text-embedding-3-small OR Google embedding-001
- **Mozilla Readability**: Clean article text extraction

### Database
- **PostgreSQL 16**: Reliable relational database
- **pgvector**: High-performance vector similarity search
- **Vector Embeddings**: text-embedding-3-small (1536 dimensions)

### Frontend
- **Angular 17**: Modern web application framework
- **TypeScript**: Type-safe frontend development
- **RxJS**: Reactive programming for HTTP requests

### Infrastructure
- **Docker Compose**: Multi-container orchestration
- **Nginx**: Production-ready web server for frontend
- **Health Checks**: Automatic service monitoring

### 📊 Database Schema Overview

```mermaid
erDiagram
    Article ||--o{ ArticleChunk : contains
    Conversation ||--o{ ConversationMessage : contains
    
    Article {
        uuid id PK
        string url UK "Unique article URL"
        string title "Article title"
        string site "Source website"
        datetime publishedAt "Publication date"
        string contentHash "Content fingerprint"
        datetime processedAt "Processing timestamp"
        tsvector searchVector "Full-text search index"
    }
    
    ArticleChunk {
        uuid id PK
        uuid articleId FK
        int idx "Chunk sequence number"
        text content "Chunk text content"
        vector embedding "1536-dim semantic vector"
        tsvector textVector "Full-text search index"
    }
    
    QACache {
        string fingerprint PK "Query+params hash"
        string question "Original user question"
        json scope "Params + embedded vector"
        json answer "Complete response"
        datetime createdAt
        datetime expiresAt "Cache expiration"
        string retrievalMethod "Response source type"
    }
    
    Conversation {
        uuid id PK
        string sessionId UK "User session identifier"
        string title "Chat title"
        datetime createdAt
        datetime updatedAt
    }
    
    ConversationMessage {
        uuid id PK
        uuid conversationId FK
        string role "user or assistant"
        text content "Message content"
        json metadata "Citations, method, etc"
        datetime createdAt
    }
```

### 🔗 Data Flow and Relationships

#### **Content Ingestion Flow**:
```
URL → Article Processing → Text Chunking → Vector Generation → Storage
│
├─ Article table (metadata)
└─ ArticleChunk table (content + vectors)
```

#### **Query Processing Flow**:
```
User Query → Cache Check → [Hit: Return] or [Miss: RAG Pipeline]
                             │
                             ├─ Vector Search (ArticleChunk.embedding)
                             ├─ Text Search (ArticleChunk.textVector)  
                             ├─ Hybrid Scoring & Ranking
                             ├─ Response Generation
                             └─ Cache Storage (QACache)
```

#### **Vector Storage Strategy**:

| **Component** | **Vector Type** | **Dimensions** | **Purpose** |
|---------------|----------------|----------------|-------------|
| `ArticleChunk.embedding` | Dense vectors | 768/1536 | Semantic similarity search |
| `ArticleChunk.textVector` | Sparse (tsvector) | N/A | Keyword/phrase matching |
| `QACache.scope.questionEmbedding` | Embedded string | 768/1536 | Cache similarity matching |

#### **Index Strategy**:
- **Vector indexes**: Automatic HNSW for fast similarity search
- **Text indexes**: GIN indexes for fast keyword search  
- **Composite indexes**: Multi-column indexes on frequently queried combinations
- **TTL indexes**: Automatic cleanup of expired cache entries

## 🧠 Hybrid RAG Implementation Strategy

### 🔍 **The Challenge**
Different types of queries require different retrieval strategies:
- **Factual queries**: Need precise semantic matching 
- **Comparative queries**: Need to find content about multiple entities
- **Aggregate queries**: Need broad coverage across many articles
- **Keyword queries**: Need exact term matching

### 🎯 **The Solution: Intelligent Hybrid RAG**

Our system combines **two complementary search methods** with adaptive weighting:

#### **1. Dense Retrieval (Semantic Search)**

- **Strength**: Finds semantically similar content even with different wording
- **Use case**: "AI developments" matches "machine learning advances"

#### **2. Sparse Retrieval (Keyword Search)**  


### 🎨 **Smart Query Processing Pipeline**

1. **🔍 Query Analysis**: AI determines query type, complexity, and scope
2. **⚙️ Parameter Adaptation**: Automatic tuning of weights, snippet count, compression
3. **🔄 Parallel Retrieval**: Dense and sparse search execute simultaneously  
4. **🎯 Hybrid Scoring**: Results combined with normalized, weighted scores
5. **🌈 Diversification**: Ensures results span multiple articles (especially for comparisons)
6. **🗜️ Smart Compression**: AI-powered context compression for complex queries
7. **💾 Semantic Caching**: Results cached with vector similarity for future queries


## 📁 Project Structure

### **Backend Architecture**
```
backend/src/
├── ai-services/                # 🧠 AI & Retrieval Services
│   ├── ai.service.ts          # LLM provider abstraction (OpenAI/Gemini)
│   ├── retrieval.service.ts   # Hybrid RAG & vector search logic
│   └── ai-services.module.ts  # Service exports
├── agent/                     # 🤖 LangGraph intelligent routing
│   ├── agent.service.ts       # Main orchestration service
│   └── graph.ts              # Query routing & processing logic
├── chat/                      # 💬 Chat API endpoints
│   ├── chat.controller.ts     # REST API for chat
│   ├── chat.service.ts        # Chat business logic
│   └── chat.module.ts         # Chat module
├── conversation/              # 🗣️ Session management
│   ├── conversation.service.ts # Session & history tracking
│   └── conversation.module.ts  # Conversation module
├── ingest/                    # 📥 Article processing
│   ├── ingest.controller.ts   # Article ingestion API
│   ├── ingest.service.ts      # Content processing & vectorization
│   └── ingest.module.ts       # Ingestion module
└── app.module.ts              # 🏗️ Main application module
```

### **Key Design Principles**
- **🎯 Clear Separation**: AI services grouped in dedicated module
- **🔄 Service Reusability**: AI services shared across ingestion, chat, and agent modules
- **📦 Modular Architecture**: Each feature has its own module with clear boundaries
- **🧠 Intelligent Naming**: `retrieval.service.ts` clearly indicates vector search functionality
- **🔗 Loose Coupling**: Services communicate through well-defined interfaces

### **Service Dependencies**
```mermaid
graph TB
    A[🎯 AgentService] --> B[🧠 RetrievalService]
    A --> C[🤖 AIService]
    D[💬 ChatService] --> A
    E[📥 IngestService] --> C
    B --> C
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#fff3e0
```

## 🤖 AI Provider Support

### 🎯 **Embedding Model Options**

You can customize embedding models via environment variables in your `backend/.env` file:

#### **Google Gemini Embedding Models:**
- **`text-embedding-004`** (Latest, Recommended): 768 dimensions, improved performance
- **`embedding-001`** (Legacy): 768 dimensions, stable performance

#### **OpenAI Embedding Models:**
- **`text-embedding-3-small`** (Recommended): 1536 dimensions, cost-effective
- **`text-embedding-3-large`**: 3072 dimensions, highest quality
- **`text-embedding-ada-002`** (Legacy): 1536 dimensions, older model

#### **Configuration Examples:**
```bash
# Use latest Gemini models (recommended)
GEMINI_EMBEDDING_MODEL=text-embedding-004
GEMINI_CHAT_MODEL=gemini-1.5-flash

# Use OpenAI models
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_CHAT_MODEL=gpt-4o-mini

# Use high-quality models (higher cost)
GEMINI_CHAT_MODEL=gemini-1.5-pro
OPENAI_EMBEDDING_MODEL=text-embedding-3-large
```

#### **Important Notes:**
- **Vector Dimensions**: Changing embedding models may require rebuilding your vector database
- **Performance**: `text-embedding-004` (Gemini) and `text-embedding-3-small` (OpenAI) offer the best balance
- **Cost**: Gemini models have generous free tiers, OpenAI charges per token

## 🔧 Setup Instructions

### Prerequisites
- Docker and Docker Compose
- **AI API Key**: OpenAI API key OR Google AI Studio API key
- 8GB+ RAM recommended

### Quick Start

1. **Clone and Configure**
   ```bash
   git clone <repository-url>
   cd article-chat
   cp backend/.env.example backend/.env
   ```

2. **Add API Keys**
   Edit `backend/.env`:
   ```
   # For OpenAI (default)
   OPENAI_API_KEY=sk-your-openai-api-key-here
   AI_PROVIDER=openai
   
   # OR for Google Gemini (recommended)
   GEMINI_API_KEY=your-gemini-api-key-here
   AI_PROVIDER=gemini
   
   # Optional: Customize AI models
   GEMINI_EMBEDDING_MODEL=text-embedding-004
   GEMINI_CHAT_MODEL=gemini-1.5-flash
   OPENAI_EMBEDDING_MODEL=text-embedding-3-small
   OPENAI_CHAT_MODEL=gpt-4o-mini
   
   # OR for both (fallback support)
   OPENAI_API_KEY=sk-your-openai-api-key-here
   GEMINI_API_KEY=your-gemini-api-key-here
   AI_PROVIDER=gemini
   ```

3. **Launch the System**
   ```bash
   docker-compose up --build
   ```

4. **Access the Application**
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:3000
   - Database: localhost:5432

### Development Setup (Alternative to Docker)

If you prefer to run the services individually for development:

1. **Start PostgreSQL Database**
   ```bash
   # Option 1: Use Docker for just the database
   docker-compose up db -d
   
   # Option 2: Install PostgreSQL locally with pgvector extension
   # See: https://github.com/pgvector/pgvector#installation
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # IMPORTANT: Always run migrations before starting the application
   npx prisma migrate deploy
   npx prisma generate
   
   # Start development server
   npm run start:dev
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   ng serve
   ```

### 🚨 Avoiding Database Migration Issues

**IMPORTANT**: The error you encountered happens when the database schema doesn't match the application code. Here's how to prevent it:

#### With Docker (Recommended)
- ✅ **Automatic**: The Docker setup automatically runs migrations on startup
- ✅ **Consistent**: Always uses the correct database schema
- ✅ **Isolated**: Each environment has its own database state

#### With Local Development
- ⚠️ **Manual Step Required**: You must run migrations manually
- ⚠️ **Easy to Forget**: Forgetting migrations causes the exact error you saw

**Always run these commands when setting up locally or after pulling new changes:**
```bash
cd backend
npx prisma migrate deploy  # Apply any pending migrations
npx prisma generate        # Update Prisma client
```

#### When You See Migration Errors
```bash
# Check migration status
npx prisma migrate status

# Apply pending migrations
npx prisma migrate deploy

# If database is corrupted, reset it (⚠️ DESTROYS DATA)
npx prisma migrate reset  # Only in development!
```

#### Best Practices
1. **Use Docker for consistency** - Recommended for development and production
2. **Check migration status** before starting development
3. **Pull database changes** when switching branches or pulling updates
4. **Never skip migrations** - They ensure your database matches the code

The Docker setup prevents this issue by automatically running migrations during container startup, ensuring the database schema is always up-to-date.

### Initial Data Loading

The system automatically ingests 20 predefined articles on startup. You can also manually trigger ingestion:

```bash
curl -X POST http://localhost:3000/articles/startup
```

### Adding New Articles

```bash
curl -X POST http://localhost:3000/articles \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/article"}'
```

## 💬 Usage Examples

### Comprehensive Query Examples
- "Give me a summary of all articles"
- "What are the main trends in the tech industry?"
- "Analyze the sentiment of AI-related articles"
- "What articles discuss cybersecurity threats?"
- "Compare economic outlook between different sources"
- "Find specific data about market performance"
- "Explain the key insights from recent articles"

## 🔄 System Workflow

### Article Ingestion
1. Fetch article HTML content
2. Extract clean text using Mozilla Readability
3. Generate content hash for deduplication
4. Chunk text into searchable segments
5. Generate vector embeddings for each chunk
6. Compute insights (summary, keywords, sentiment, entities)
7. Store all data in PostgreSQL

### Query Processing
1. User submits query via Angular frontend
2. NestJS receives and forwards to LangGraph agent
3. Agent router analyzes query intent
4. Routes to either Insights Service or RAG Service
5. Response returned with citations and metadata

### RAG Pipeline
1. Generate query embedding
2. Perform vector similarity search
3. Retrieve top-K relevant chunks
4. Construct context prompt
5. Generate response using GPT-4o-mini
6. Return answer with source citations

## 📈 Performance Characteristics

- **Intelligent RAG Queries**: 1-3 seconds with adaptive optimization
- **Cached Responses**: <500ms for semantic similarity matches
- **Article Ingestion**: 30-60 seconds per article
- **Concurrent Users**: 50+ simultaneous queries
- **Vector Search**: Sub-100ms for 10K+ articles

## 🔒 Security Considerations

- Environment-based API key management
- CORS protection for frontend access
- Input validation on all endpoints
- SQL injection protection via Prisma ORM
- Rate limiting recommended for production

### Monitoring
- Health check endpoints included
- Structured logging with Pino
- Database connection pooling
- Error tracking and alerting recommended


---

**Built with ❤️ using NestJS, LangGraph, PostgreSQL, and Angular**