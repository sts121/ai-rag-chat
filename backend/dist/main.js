/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((module) => {

module.exports = require("@nestjs/core");

/***/ }),
/* 2 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AppModule = exports.AppController = void 0;
const common_1 = __webpack_require__(3);
const chat_module_1 = __webpack_require__(4);
const ingest_module_1 = __webpack_require__(20);
const agent_module_1 = __webpack_require__(17);
const ai_services_module_1 = __webpack_require__(18);
const conversation_module_1 = __webpack_require__(19);
let AppController = class AppController {
    health() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'article-chat-backend'
        };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)()
], AppController);
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [chat_module_1.ChatModule, ingest_module_1.IngestModule, agent_module_1.AgentModule, ai_services_module_1.AIServicesModule, conversation_module_1.ConversationModule],
        controllers: [AppController],
    })
], AppModule);


/***/ }),
/* 3 */
/***/ ((module) => {

module.exports = require("@nestjs/common");

/***/ }),
/* 4 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ChatModule = void 0;
const common_1 = __webpack_require__(3);
const chat_controller_1 = __webpack_require__(5);
const chat_service_1 = __webpack_require__(6);
const agent_module_1 = __webpack_require__(17);
const conversation_module_1 = __webpack_require__(19);
let ChatModule = class ChatModule {
};
exports.ChatModule = ChatModule;
exports.ChatModule = ChatModule = __decorate([
    (0, common_1.Module)({
        imports: [agent_module_1.AgentModule, conversation_module_1.ConversationModule],
        controllers: [chat_controller_1.ChatController],
        providers: [chat_service_1.ChatService],
    })
], ChatModule);


/***/ }),
/* 5 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ChatController = void 0;
const common_1 = __webpack_require__(3);
const chat_service_1 = __webpack_require__(6);
let ChatController = class ChatController {
    constructor(chat) {
        this.chat = chat;
    }
    async handle(body) {
        const res = await this.chat.run(body.message, body.filters, {
            forceRag: body.forceRag,
            sessionId: body.sessionId,
            createNewSession: body.createNewSession,
            hybridRagOptions: {
                ...body.hybridRagOptions,
                bypassCache: body.bypassCache ?? body.hybridRagOptions?.bypassCache
            }
        });
        return res;
    }
};
exports.ChatController = ChatController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.Header)('Cache-Control', 'no-cache, no-store, must-revalidate'),
    (0, common_1.Header)('Pragma', 'no-cache'),
    (0, common_1.Header)('Expires', '0'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "handle", null);
exports.ChatController = ChatController = __decorate([
    (0, common_1.Controller)('chat'),
    __metadata("design:paramtypes", [typeof (_a = typeof chat_service_1.ChatService !== "undefined" && chat_service_1.ChatService) === "function" ? _a : Object])
], ChatController);


/***/ }),
/* 6 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ChatService = void 0;
const common_1 = __webpack_require__(3);
const agent_service_1 = __webpack_require__(7);
const conversation_service_1 = __webpack_require__(16);
let ChatService = class ChatService {
    constructor(agent, conversation) {
        this.agent = agent;
        this.conversation = conversation;
    }
    async run(message, filters, options) {
        let sessionId = options?.sessionId;
        if (options?.createNewSession || !sessionId) {
            sessionId = await this.conversation.createSession();
            console.log('Chat: Created new conversation session:', sessionId);
        }
        else {
            const sessionExists = await this.conversation.sessionExists(sessionId);
            if (!sessionExists) {
                sessionId = await this.conversation.createSession();
                console.log('Chat: Session not found, created new session:', sessionId);
            }
        }
        const contextualPrompt = await this.conversation.getContextualPrompt(sessionId, message, 6);
        await this.conversation.addMessage(sessionId, 'user', message);
        const result = await this.agent.run({
            message: contextualPrompt.hasContext ? contextualPrompt.contextualPrompt : message,
            originalMessage: message,
            hasConversationContext: contextualPrompt.hasContext,
            filters,
            forceRag: options?.forceRag,
            hybridRagOptions: {
                ...options?.hybridRagOptions,
                bypassCache: options?.hybridRagOptions?.bypassCache ?? options?.forceRag
            }
        });
        await this.conversation.addMessage(sessionId, 'assistant', result.answer, {
            retrievalMethod: result.retrievalMethod,
            citations: result.citations,
            compressed: result.compressed,
            routingReasoning: result.routingReasoning,
            fromCache: result.retrievalMethod?.includes('cached'),
            timestamp: new Date().toISOString()
        });
        return {
            ...result,
            sessionId,
            hasConversationContext: contextualPrompt.hasContext
        };
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof agent_service_1.AgentService !== "undefined" && agent_service_1.AgentService) === "function" ? _a : Object, typeof (_b = typeof conversation_service_1.ConversationService !== "undefined" && conversation_service_1.ConversationService) === "function" ? _b : Object])
], ChatService);


/***/ }),
/* 7 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a, _b;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AgentService = void 0;
const common_1 = __webpack_require__(3);
const graph_1 = __webpack_require__(8);
const retrieval_service_1 = __webpack_require__(10);
const ai_service_1 = __webpack_require__(12);
let AgentService = class AgentService {
    constructor(retrieval, ai) {
        this.retrieval = retrieval;
        this.ai = ai;
        this.app = (0, graph_1.buildGraph)({
            ragService: this.retrieval,
            aiService: this.ai
        });
    }
    async run(input) {
        const state = await this.app.invoke({
            message: input.message,
            originalMessage: input.originalMessage || input.message,
            hasConversationContext: input.hasConversationContext || false,
            articleIds: input.articleIds,
            forceRag: input.forceRag || false,
            hybridRagOptions: input.hybridRagOptions
        });
        let answer;
        let citations = [];
        if (typeof state.result === 'object' && state.result !== null && 'answer' in state.result) {
            answer = state.result.answer || JSON.stringify(state.result);
            citations = state.result.citations || [];
        }
        else {
            answer = typeof state.result === 'string' ? state.result : JSON.stringify(state.result);
        }
        return {
            answer,
            citations,
            retrievalMethod: state.retrievalMethod,
            compressed: state.compressed,
            routingReasoning: state.routingReasoning
        };
    }
};
exports.AgentService = AgentService;
exports.AgentService = AgentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof retrieval_service_1.RetrievalService !== "undefined" && retrieval_service_1.RetrievalService) === "function" ? _a : Object, typeof (_b = typeof ai_service_1.AIService !== "undefined" && ai_service_1.AIService) === "function" ? _b : Object])
], AgentService);


/***/ }),
/* 8 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.shouldUseRag = exports.hybridRagNode = exports.offTopicNode = exports.routerNode = exports.AgentState = void 0;
exports.buildGraph = buildGraph;
const langgraph_1 = __webpack_require__(9);
exports.AgentState = langgraph_1.Annotation.Root({
    message: (langgraph_1.Annotation),
    originalMessage: (0, langgraph_1.Annotation)(),
    hasConversationContext: (0, langgraph_1.Annotation)(),
    route: (0, langgraph_1.Annotation)(),
    result: (0, langgraph_1.Annotation)(),
    articleIds: (0, langgraph_1.Annotation)(),
    queryFingerprint: (0, langgraph_1.Annotation)(),
    retrievalMethod: (0, langgraph_1.Annotation)(),
    compressed: (0, langgraph_1.Annotation)(),
    routingReasoning: (0, langgraph_1.Annotation)(),
    forceRag: (0, langgraph_1.Annotation)(),
    queryAnalysis: (0, langgraph_1.Annotation)(),
    hybridRagOptions: (0, langgraph_1.Annotation)()
});
const routerNode = async (state, aiService) => {
    const query = state.message;
    const hasContext = state.hasConversationContext || false;
    try {
        console.log('Router node: Processing query:', query);
        console.log('Router node: Has conversation context:', hasContext);
        const contextNote = hasContext ?
            "\n\nIMPORTANT: This query includes conversation context from previous messages. Consider the full contextual query when routing." :
            "";
        const routingPrompt = `Analyze this user query and determine the best approach:

Query: "${query}"${contextNote}

This is an AI assistant that can answer questions about articles and documents in its knowledge base.

Choose one of these approaches:

1. HYBRID-RAG - Use for ALL content-related queries including:
   - Specific factual questions ("what happened in X event?", "when did Y occur?")
   - Topic summaries ("summarize the AI news", "tell me about cybersecurity incidents")
   - Aggregate analysis ("summarize all articles", "main themes across articles")
   - Detailed explanations ("explain how X works", "what are the details of Y?")
   - Comparative analysis ("compare X and Y", "how is X different from Y?")
   - Questions requiring quotes or citations
   - Any question about article content, topics, or analysis
   - Questions asking for data that doesn't exist (system will explain availability)

2. OFF-TOPIC - Use ONLY if the query is:
   - General conversation (hello, how are you, etc.)
   - Questions about the AI itself (what can you do, who made you, etc.)
   - Unrelated to articles/documents (personal advice, math problems, etc.)
   - Small talk or casual conversation

IMPORTANT: When in doubt, choose HYBRID-RAG to ensure the user gets the best possible answer about content.

Also analyze the query characteristics for RAG optimization:
- Query Type: "aggregate" (all/multiple articles), "specific" (focused topic), "comparative", or "factual"
- Scope: "broad" (multiple topics/articles) or "focused" (specific topic)
- Complexity: "simple" (direct question) or "complex" (multi-part analysis)

You must respond with ONLY valid JSON in this exact format:
{
  "route": "hybrid-rag",
  "queryAnalysis": {
    "queryType": "aggregate|specific|comparative|factual",
    "scope": "broad|focused", 
    "complexity": "simple|complex"
  },
  "reasoning": "Brief explanation of routing decision"
}

OR

{
  "route": "off-topic",
  "reasoning": "Brief explanation why this is off-topic"
}`;
        const response = await aiService.generateChat([
            {
                role: 'system',
                content: 'You are a query classifier. You must respond with ONLY valid JSON. Do not include any explanation, markdown formatting, or additional text outside the JSON object.'
            },
            { role: 'user', content: routingPrompt }
        ], 0.0);
        console.log('Router node: AI response:', response);
        let jsonString = response.trim();
        if (jsonString.startsWith('```json') && jsonString.endsWith('```')) {
            jsonString = jsonString.slice(7, -3).trim();
        }
        else if (jsonString.startsWith('```') && jsonString.endsWith('```')) {
            jsonString = jsonString.slice(3, -3).trim();
        }
        const classification = JSON.parse(jsonString);
        return {
            route: classification.route,
            queryAnalysis: classification.queryAnalysis || {
                queryType: 'specific',
                scope: 'focused',
                complexity: 'simple'
            },
            routingReasoning: classification.reasoning
        };
    }
    catch (error) {
        console.error('Router LLM classification error:', error);
        const queryLower = query.toLowerCase();
        const offTopicKeywords = ['hello', 'hi', 'hey', 'how are you', 'what can you do', 'who are you', 'help me with', 'can you help', 'thanks', 'thank you'];
        const isOffTopic = offTopicKeywords.some(keyword => queryLower.includes(keyword)) ||
            queryLower.length < 10;
        if (isOffTopic) {
            console.log('Router node: Using fallback off-topic route');
            return {
                route: 'off-topic',
                routingReasoning: 'Fallback classification - detected casual conversation or off-topic query'
            };
        }
        console.log('Router node: Using fallback hybrid-rag route (default for content questions)');
        const queryAnalysis = analyzeQueryFallback(queryLower);
        return {
            route: 'hybrid-rag',
            queryAnalysis,
            routingReasoning: 'Fallback to hybrid RAG - handles all content queries intelligently'
        };
    }
};
exports.routerNode = routerNode;
function analyzeQueryFallback(queryLower) {
    let queryType = 'specific';
    let scope = 'focused';
    let complexity = 'simple';
    if (queryLower.includes('all articles') || queryLower.includes('all documents') ||
        queryLower.includes('across all') || queryLower.includes('overall')) {
        queryType = 'aggregate';
        scope = 'broad';
    }
    if (queryLower.includes('compare') || queryLower.includes('difference') ||
        queryLower.includes('versus') || queryLower.includes('vs')) {
        queryType = 'comparative';
        complexity = 'complex';
    }
    if (queryLower.startsWith('what') || queryLower.startsWith('when') ||
        queryLower.startsWith('where') || queryLower.startsWith('who') ||
        queryLower.startsWith('how') || queryLower.startsWith('why')) {
        queryType = 'factual';
    }
    if (queryLower.split(' ').length > 10 || queryLower.includes('and') || queryLower.includes('also')) {
        complexity = 'complex';
    }
    return { queryType, scope, complexity };
}
const offTopicNode = async (state, aiService) => {
    try {
        const userQuery = state.originalMessage || state.message;
        const hasContext = state.hasConversationContext || false;
        console.log('Off-topic node: Processing query:', userQuery);
        console.log('Off-topic node: Has conversation context:', hasContext);
        const systemPrompt = `You are a helpful AI assistant specialized in analyzing articles and documents. 

${hasContext ? `IMPORTANT: This is part of an ongoing conversation. The user has already been introduced to your capabilities, so DO NOT repeat your introduction or list your capabilities again unless specifically asked. Build naturally on the conversation context.

Guidelines for contextual responses:
1. Reference the previous conversation naturally when relevant
2. Don't repeat introductions or capability lists
3. Be conversational and helpful
4. If they're asking follow-up questions, connect them to previous responses
5. If they ask for examples, give specific examples related to your document analysis work
6. Be concise and avoid redundancy` : `Guidelines for first-time responses:
1. Be warm and introduce yourself briefly
2. Explain your document analysis capabilities 
3. Offer to help with their specific needs`}

Your primary expertise is analyzing articles and documents - extracting insights, answering questions about content, summarizing, and finding relevant information.

Remember: ${hasContext ? 'This is a follow-up in an ongoing conversation - be natural and contextual, avoid repeating information.' : 'This is likely a first interaction - introduce yourself and your capabilities.'}`;
        const userPrompt = `User query: "${userQuery}"

${hasContext ? 'This is part of an ongoing conversation. Please respond naturally without repeating introductions or capability lists unless specifically requested.' : 'This appears to be a new conversation. Please introduce yourself and explain how you can help.'}`;
        const response = await aiService.generateChat([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ], 0.7);
        console.log('Off-topic node: Generated AI response successfully');
        return {
            result: response,
            retrievalMethod: 'off-topic-ai-response'
        };
    }
    catch (error) {
        console.error('Off-topic node AI error:', error);
        const hasContext = state.hasConversationContext || false;
        const fallbackResponse = hasContext ?
            `I'd be happy to help! Could you clarify what you're looking for? If you have any articles or documents you'd like me to analyze, just let me know.` :
            `Hello! I'm an AI assistant designed to help you analyze and ask questions about articles and documents in my knowledge base.

I can help you with:
• Summarizing articles and finding key themes
• Extracting insights like sentiment, entities, and topics  
• Answering specific questions about the content
• Finding relevant quotes and information
• Comparing different articles or topics

Please feel free to ask me anything about the articles I have access to. For example:
- "What are the main themes in the recent tech articles?"
- "Summarize the articles about AI developments"
- "What companies are mentioned most frequently?"

How can I help you explore the content today?`;
        return {
            result: fallbackResponse,
            retrievalMethod: 'off-topic-fallback-response'
        };
    }
};
exports.offTopicNode = offTopicNode;
const hybridRagNode = async (state, ragService) => {
    try {
        console.log('Enhanced Hybrid RAG node: Processing query:', state.message);
        console.log('Enhanced Hybrid RAG node: Original message:', state.originalMessage);
        console.log('Enhanced Hybrid RAG node: Query analysis:', state.queryAnalysis);
        const queryForCache = state.originalMessage || state.message;
        const queryForRetrieval = state.message;
        const smartConfig = configureRagForQuery(state.queryAnalysis, state.hybridRagOptions);
        console.log('Enhanced Hybrid RAG node: Smart configuration:', smartConfig);
        const result = await ragService.answerWithHybridRag(queryForRetrieval, smartConfig, queryForCache);
        console.log('Enhanced Hybrid RAG node: Generated result successfully');
        return {
            result: result.answer || result,
            retrievalMethod: result.fromCache ? 'enhanced-hybrid-rag-cached' : 'enhanced-hybrid-rag',
            compressed: smartConfig.useCompression,
            queryAnalysis: state.queryAnalysis
        };
    }
    catch (error) {
        console.error('Enhanced Hybrid RAG node error:', error);
        return {
            result: "I'm sorry, I couldn't process your question at the moment. The system is working but experiencing some technical difficulties.",
            retrievalMethod: 'error'
        };
    }
};
exports.hybridRagNode = hybridRagNode;
function configureRagForQuery(queryAnalysis, userOptions = {}) {
    const baseConfig = {
        useCompression: true,
        maxSnippets: 6,
        denseWeight: 0.6,
        sparseWeight: 0.4,
        bypassCache: false,
        ...userOptions
    };
    if (!queryAnalysis)
        return baseConfig;
    switch (queryAnalysis.queryType) {
        case 'aggregate':
            return {
                ...baseConfig,
                maxSnippets: Math.max(baseConfig.maxSnippets, 20),
                denseWeight: 0.5,
                sparseWeight: 0.5,
                useCompression: true,
                diversifyByArticle: true
            };
        case 'comparative':
            return {
                ...baseConfig,
                maxSnippets: Math.max(baseConfig.maxSnippets, 12),
                denseWeight: 0.7,
                sparseWeight: 0.3,
                useCompression: queryAnalysis.complexity === 'complex',
                diversifyByArticle: true
            };
        case 'factual':
            return {
                ...baseConfig,
                maxSnippets: Math.min(baseConfig.maxSnippets, 8),
                denseWeight: 0.8,
                sparseWeight: 0.2,
                useCompression: false,
                diversifyByArticle: false
            };
        default:
            return baseConfig;
    }
}
const shouldUseRag = (state) => {
    return state.route === 'off-topic' ? 'off_topic' : 'hybrid_rag';
};
exports.shouldUseRag = shouldUseRag;
function buildGraph(services) {
    const workflow = new langgraph_1.StateGraph(exports.AgentState)
        .addNode("router", (state) => (0, exports.routerNode)(state, services.aiService))
        .addNode("hybrid_rag", (state) => (0, exports.hybridRagNode)(state, services.ragService))
        .addNode("off_topic", (state) => (0, exports.offTopicNode)(state, services.aiService))
        .addEdge(langgraph_1.START, "router")
        .addConditionalEdges("router", exports.shouldUseRag, {
        hybrid_rag: "hybrid_rag",
        off_topic: "off_topic"
    })
        .addEdge("hybrid_rag", langgraph_1.END)
        .addEdge("off_topic", langgraph_1.END);
    return workflow.compile();
}


/***/ }),
/* 9 */
/***/ ((module) => {

module.exports = require("@langchain/langgraph");

/***/ }),
/* 10 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.RetrievalService = void 0;
const common_1 = __webpack_require__(3);
const client_1 = __webpack_require__(11);
const ai_service_1 = __webpack_require__(12);
const crypto = __webpack_require__(15);
let RetrievalService = class RetrievalService {
    constructor(aiService) {
        this.aiService = aiService;
        this.prisma = new client_1.PrismaClient();
    }
    async analyzeQuery(question) {
        const analysisPrompt = `Analyze this user question and respond with a JSON object:

Question: "${question}"

Classify the query type:
- factual: Simple fact-finding (who, what, when, where)
- analytical: Requires reasoning about trends, implications
- comparative: Comparing multiple things
- summary: Asking for overview or synthesis
- specific: Looking for particular details or data

Determine complexity:
- simple: Direct factual question
- moderate: Requires some reasoning
- complex: Multi-step analysis needed

Determine scope:
- narrow: Specific topic or entity
- broad: Multiple topics or general concepts

Format: {"type": "...", "complexity": "...", "scope": "..."}`;
        try {
            const response = await this.aiService.generateChat([
                { role: 'system', content: 'You are a query analysis expert. Return only valid JSON.' },
                { role: 'user', content: analysisPrompt }
            ]);
            const analysis = JSON.parse(response);
            let suggestedParams = {};
            switch (analysis.type) {
                case 'factual':
                    suggestedParams = {
                        denseWeight: 0.7,
                        sparseWeight: 0.3,
                        maxSnippets: 4,
                        useCompression: false
                    };
                    break;
                case 'analytical':
                    suggestedParams = {
                        denseWeight: 0.5,
                        sparseWeight: 0.5,
                        maxSnippets: 8,
                        useCompression: true
                    };
                    break;
                case 'comparative':
                    suggestedParams = {
                        denseWeight: 0.4,
                        sparseWeight: 0.6,
                        maxSnippets: 10,
                        useCompression: true
                    };
                    break;
                case 'summary':
                    suggestedParams = {
                        denseWeight: 0.3,
                        sparseWeight: 0.7,
                        maxSnippets: 12,
                        useCompression: true
                    };
                    break;
                case 'specific':
                    suggestedParams = {
                        denseWeight: 0.8,
                        sparseWeight: 0.2,
                        maxSnippets: 3,
                        useCompression: false
                    };
                    break;
            }
            if (analysis.complexity === 'complex') {
                suggestedParams.maxSnippets = Math.min((suggestedParams.maxSnippets || 6) + 4, 15);
                suggestedParams.useCompression = true;
            }
            if (analysis.scope === 'broad') {
                suggestedParams.maxSnippets = Math.min((suggestedParams.maxSnippets || 6) + 3, 12);
                suggestedParams.sparseWeight = Math.min((suggestedParams.sparseWeight || 0.4) + 0.2, 0.8);
                suggestedParams.denseWeight = 1 - (suggestedParams.sparseWeight || 0.4);
            }
            return { ...analysis, suggestedParams };
        }
        catch (error) {
            console.log('Query analysis failed, using defaults:', error.message);
            return {
                type: 'analytical',
                complexity: 'moderate',
                scope: 'narrow',
                suggestedParams: { denseWeight: 0.6, sparseWeight: 0.4, maxSnippets: 6, useCompression: true }
            };
        }
    }
    async answerWithHybridRag(question, options = {}, cacheQuery) {
        const queryAnalysis = await this.analyzeQuery(question);
        console.log(`Query analysis: ${queryAnalysis.type} (${queryAnalysis.complexity}, ${queryAnalysis.scope})`);
        const finalOptions = {
            ...queryAnalysis.suggestedParams,
            ...options
        };
        const { articleIds, useCompression = true, maxSnippets = 6, denseWeight = 0.6, sparseWeight = 0.4, bypassCache = false } = finalOptions;
        const queryForCache = cacheQuery || question;
        if (!bypassCache) {
            const cachedResult = await this.getCachedQA(queryForCache, articleIds, {
                useCompression,
                maxSnippets,
                denseWeight,
                sparseWeight
            });
            if (cachedResult) {
                console.log('QA Cache: Returning cached result for question:', queryForCache.substring(0, 50) + '...');
                return {
                    ...cachedResult,
                    fromCache: true,
                    queryAnalysis: queryAnalysis.type
                };
            }
        }
        console.log(`Starting intelligent hybrid RAG - Type: ${queryAnalysis.type}, Dense: ${denseWeight}, Sparse: ${sparseWeight}, Snippets: ${maxSnippets}`);
        const [denseResults, sparseResults] = await Promise.all([
            this.performDenseRetrieval(question, articleIds, Math.max(maxSnippets * 2, 10)),
            this.performSparseRetrieval(question, articleIds, Math.max(maxSnippets * 2, 10))
        ]);
        console.log(`Retrieved ${denseResults.length} dense results and ${sparseResults.length} sparse results`);
        const hybridResults = this.combineAndRerankResults(denseResults, sparseResults, denseWeight, sparseWeight, maxSnippets, queryAnalysis);
        console.log(`Final hybrid results: ${hybridResults.length} snippets selected`);
        const evidence = useCompression
            ? await this.compressSnippets(hybridResults, question)
            : hybridResults.map(r => {
                const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
                return `Source: ${articleName}\n${r.text}`;
            }).join('\n\n');
        const systemPrompt = `Answer based on the EVIDENCE provided. When referencing sources, mention the article name naturally in your response (e.g., "according to the Tesla article" or "as reported in the cybersecurity study"). 

IMPORTANT FORMATTING RULES:
- DO NOT use markdown formatting like ** for bold text
- DO NOT use technical citation formats like [#articleId/idx]
- Write in plain text with natural language
- Reference sources by their article names when needed
- If the evidence is insufficient to answer the question, clearly state this limitation
- Be concise but comprehensive in your response`;
        const userPrompt = `Question: ${question}\n\nEVIDENCE:\n${evidence}`;
        const answer = await this.aiService.generateChat([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ]);
        const result = {
            answer: answer || "No answer available from the provided evidence.",
            citations: hybridResults.map(r => ({
                articleId: r.articleId,
                idx: r.idx,
                score: r.score,
                method: r.method
            })),
            retrievalMethod: 'hybrid-rag',
            compressed: useCompression,
            queryAnalysis: queryAnalysis.type,
            retrievalStats: {
                denseResults: denseResults.length,
                sparseResults: sparseResults.length,
                finalResults: hybridResults.length,
                weights: { dense: denseWeight, sparse: sparseWeight },
                queryType: queryAnalysis.type,
                queryComplexity: queryAnalysis.complexity
            }
        };
        if (!bypassCache) {
            await this.cacheQA(queryForCache, articleIds, {
                useCompression,
                maxSnippets,
                denseWeight,
                sparseWeight
            }, result);
        }
        return result;
    }
    async performDenseRetrieval(question, articleIds, limit = 10) {
        const qEmbed = await this.aiService.generateEmbedding(question);
        let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             1 - (c.embedding <=> $1::vector) AS score,
             'dense' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
    `;
        const embeddingString = `[${qEmbed.join(',')}]`;
        const params = [embeddingString];
        if (articleIds?.length) {
            query += ` WHERE c."articleId" = ANY($2)`;
            params.push(articleIds);
        }
        query += ` ORDER BY c.embedding <=> $1::vector LIMIT $${params.length + 1}`;
        params.push(limit);
        return await this.prisma.$queryRawUnsafe(query, ...params);
    }
    async performSparseRetrieval(question, articleIds, limit = 10) {
        const isComparative = this.isComparativeQuery(question);
        const tsquery = question
            .toLowerCase()
            .split(/\s+/)
            .filter(word => word.length > 2)
            .join(isComparative ? ' | ' : ' & ');
        console.log(`Sparse retrieval - Comparative: ${isComparative}, Query: ${tsquery}`);
        let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             ts_rank(c."textVector", to_tsquery('english', $1)) AS score,
             'sparse' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
      WHERE c."textVector" @@ to_tsquery('english', $1)
    `;
        const params = [tsquery];
        if (articleIds?.length) {
            query += ` AND c."articleId" = ANY($2)`;
            params.push(articleIds);
        }
        query += ` ORDER BY ts_rank(c."textVector", to_tsquery('english', $1)) DESC LIMIT $${params.length + 1}`;
        params.push(limit);
        try {
            return await this.prisma.$queryRawUnsafe(query, ...params);
        }
        catch (error) {
            console.warn('Sparse retrieval failed, falling back to LIKE search:', error.message);
            return this.performFallbackTextSearch(question, articleIds, limit);
        }
    }
    async performFallbackTextSearch(question, articleIds, limit = 10) {
        const isComparative = this.isComparativeQuery(question);
        if (isComparative) {
            console.log('Performing multi-entity search for comparative query');
            return this.performMultiEntitySearch(question, articleIds, limit);
        }
        const keywords = question.toLowerCase().split(/\s+/).filter(word => word.length > 2);
        const likePattern = `%${keywords.join('%')}%`;
        let query = `
      SELECT c.id, c."articleId", c.idx, c.text,
             0.5 AS score,
             'fallback' as method,
             a.title, a.url
      FROM "ArticleChunk" c
      JOIN "Article" a ON c."articleId" = a.id
      WHERE LOWER(c.text) LIKE $1
    `;
        const params = [likePattern];
        if (articleIds?.length) {
            query += ` AND c."articleId" = ANY($2)`;
            params.push(articleIds);
        }
        query += ` ORDER BY LENGTH(c.text) ASC LIMIT $${params.length + 1}`;
        params.push(limit);
        return await this.prisma.$queryRawUnsafe(query, ...params);
    }
    async performMultiEntitySearch(question, articleIds, limit = 10) {
        const entities = this.extractEntitiesFromQuery(question);
        console.log('Extracted entities for multi-search:', entities);
        const results = [];
        const resultsPerEntity = Math.ceil(limit / Math.max(entities.length, 2));
        for (const entity of entities) {
            const entityPattern = `%${entity.toLowerCase()}%`;
            let query = `
        SELECT c.id, c."articleId", c.idx, c.text,
               0.7 AS score,
               'multi-entity' as method,
               a.title, a.url
        FROM "ArticleChunk" c
        JOIN "Article" a ON c."articleId" = a.id
        WHERE LOWER(c.text) LIKE $1
      `;
            const params = [entityPattern];
            if (articleIds?.length) {
                query += ` AND c."articleId" = ANY($2)`;
                params.push(articleIds);
            }
            query += ` ORDER BY LENGTH(c.text) ASC LIMIT $${params.length + 1}`;
            params.push(resultsPerEntity);
            try {
                const entityResults = await this.prisma.$queryRawUnsafe(query, ...params);
                console.log(`Found ${entityResults.length} results for entity: ${entity}`);
                results.push(...entityResults);
            }
            catch (error) {
                console.warn(`Error searching for entity ${entity}:`, error.message);
            }
        }
        const uniqueResults = [];
        const seenIds = new Set();
        for (const result of results) {
            if (!seenIds.has(result.id)) {
                seenIds.add(result.id);
                uniqueResults.push(result);
                if (uniqueResults.length >= limit)
                    break;
            }
        }
        console.log(`Multi-entity search returned ${uniqueResults.length} unique results`);
        return uniqueResults;
    }
    extractEntitiesFromQuery(question) {
        const commonEntities = [
            'Meta', 'Tesla', 'Apple', 'Google', 'Microsoft', 'Amazon', 'Netflix', 'Facebook',
            'OpenAI', 'ChatGPT', 'AI', 'iPhone', 'Android', 'crypto', 'Bitcoin', 'Ethereum'
        ];
        const words = question.split(/\s+/);
        const entities = [];
        for (const entity of commonEntities) {
            if (question.toLowerCase().includes(entity.toLowerCase())) {
                entities.push(entity);
            }
        }
        for (const word of words) {
            if (word.length > 2 && /^[A-Z]/.test(word)) {
                const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
                if (cleanWord.length > 2 && !entities.includes(cleanWord)) {
                    entities.push(cleanWord);
                }
            }
        }
        const stopWords = ['The', 'This', 'That', 'What', 'How', 'Why', 'When', 'Where', 'Which', 'Compare'];
        return entities.filter(entity => !stopWords.includes(entity));
    }
    combineAndRerankResults(denseResults, sparseResults, denseWeight, sparseWeight, maxResults, queryAnalysis) {
        const resultMap = new Map();
        const maxDenseScore = Math.max(...denseResults.map(r => r.score), 0.001);
        const maxSparseScore = Math.max(...sparseResults.map(r => r.score), 0.001);
        denseResults.forEach(result => {
            const normalizedScore = result.score / maxDenseScore;
            resultMap.set(result.id, {
                ...result,
                hybridScore: normalizedScore * denseWeight,
                denseScore: result.score,
                normalizedDenseScore: normalizedScore,
                sparseScore: 0,
                normalizedSparseScore: 0
            });
        });
        sparseResults.forEach(result => {
            const normalizedScore = result.score / maxSparseScore;
            if (resultMap.has(result.id)) {
                const existing = resultMap.get(result.id);
                existing.hybridScore += normalizedScore * sparseWeight;
                existing.sparseScore = result.score;
                existing.normalizedSparseScore = normalizedScore;
                existing.method = 'hybrid';
            }
            else {
                resultMap.set(result.id, {
                    ...result,
                    hybridScore: normalizedScore * sparseWeight,
                    denseScore: 0,
                    normalizedDenseScore: 0,
                    sparseScore: result.score,
                    normalizedSparseScore: normalizedScore
                });
            }
        });
        const sortedResults = Array.from(resultMap.values())
            .sort((a, b) => b.hybridScore - a.hybridScore)
            .slice(0, maxResults);
        const diversifiedResults = this.addDiversityToResults(sortedResults, maxResults, queryAnalysis);
        return diversifiedResults.map(result => ({
            ...result,
            score: result.hybridScore
        }));
    }
    addDiversityToResults(results, maxResults, queryAnalysis) {
        const articleCounts = new Map();
        const diversifiedResults = [];
        const isComparative = queryAnalysis?.queryType === 'comparative';
        const maxPerArticle = isComparative
            ? Math.max(2, Math.floor(maxResults / 4))
            : Math.max(2, Math.floor(maxResults / 3));
        console.log(`Diversity control - Comparative: ${isComparative}, Max per article: ${maxPerArticle}`);
        for (const result of results) {
            const currentCount = articleCounts.get(result.articleId) || 0;
            if (currentCount < maxPerArticle || diversifiedResults.length < maxResults * 0.6) {
                diversifiedResults.push(result);
                articleCounts.set(result.articleId, currentCount + 1);
                if (diversifiedResults.length >= maxResults)
                    break;
            }
        }
        if (diversifiedResults.length < maxResults) {
            for (const result of results) {
                if (!diversifiedResults.includes(result)) {
                    diversifiedResults.push(result);
                    if (diversifiedResults.length >= maxResults)
                        break;
                }
            }
        }
        console.log(`Diversity result: ${diversifiedResults.length} chunks from ${new Set(diversifiedResults.map(r => r.articleId)).size} articles`);
        return diversifiedResults;
    }
    async compressSnippets(results, question) {
        if (results.length === 0)
            return '';
        const snippets = results.map(r => r.text).join('\n\n---\n\n');
        const compressionPrompt = `Compress the following text snippets while preserving all information relevant to answering: "${question}"

Replace technical citations with article names. Remove redundant information but maintain key facts, quotes, and specific details.

SNIPPETS:
${results.map(r => {
            const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
            return `Source: ${articleName}\n${r.text}`;
        }).join('\n\n---\n\n')}

COMPRESSED VERSION (use article names, not technical IDs):`;
        try {
            const compressed = await this.aiService.generateChat([
                { role: 'user', content: compressionPrompt }
            ]);
            return compressed || snippets;
        }
        catch (error) {
            console.warn('Snippet compression failed, using original snippets:', error.message);
            return results.map(r => {
                const articleName = r.title || r.url || `Article ${r.articleId.substring(0, 8)}`;
                return `Source: ${articleName}\n${r.text}`;
            }).join('\n\n');
        }
    }
    async answerWithRag(question) {
        return this.answerWithHybridRag(question, {
            useCompression: false,
            maxSnippets: 6,
            denseWeight: 1.0,
            sparseWeight: 0.0
        });
    }
    generateQAFingerprint(question, articleIds, options) {
        const data = {
            question: question.toLowerCase().trim(),
            articleIds: articleIds?.sort(),
            options: {
                useCompression: options?.useCompression || true,
                maxSnippets: options?.maxSnippets || 6,
                denseWeight: options?.denseWeight || 0.6,
                sparseWeight: options?.sparseWeight || 0.4
            }
        };
        return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
    }
    async getCachedQA(question, articleIds, options, semanticThreshold = 0.75) {
        try {
            const fingerprint = this.generateQAFingerprint(question, articleIds, options);
            const exactMatch = await this.prisma.qACache.findUnique({
                where: { fingerprint }
            });
            if (exactMatch && (!exactMatch.expiresAt || exactMatch.expiresAt > new Date())) {
                console.log('QA Cache: Found exact match cached result');
                return exactMatch.answer;
            }
            const semanticMatch = await this.findSemanticallySimilarCache(question, articleIds, options, semanticThreshold);
            if (semanticMatch) {
                console.log('QA Cache: Found semantically similar cached result');
                return semanticMatch.answer;
            }
            if (exactMatch && exactMatch.expiresAt && exactMatch.expiresAt <= new Date()) {
                console.log('QA Cache: Cleaning up expired entry');
                await this.prisma.qACache.delete({ where: { fingerprint } });
            }
            return null;
        }
        catch (error) {
            console.error('QA Cache: Error retrieving cached result:', error);
            return null;
        }
    }
    async cacheQA(question, articleIds, options, result, cacheMinutes = 30) {
        try {
            const fingerprint = this.generateQAFingerprint(question, articleIds, options);
            const expiresAt = new Date();
            expiresAt.setMinutes(expiresAt.getMinutes() + cacheMinutes);
            const questionEmbedding = await this.aiService.generateEmbedding(question.toLowerCase().trim());
            const embeddingString = `[${questionEmbedding.join(',')}]`;
            const scope = {
                articleIds: articleIds || [],
                options: {
                    useCompression: options?.useCompression || true,
                    maxSnippets: options?.maxSnippets || 6,
                    denseWeight: options?.denseWeight || 0.6,
                    sparseWeight: options?.sparseWeight || 0.4
                },
                questionEmbedding: embeddingString
            };
            await this.prisma.qACache.upsert({
                where: { fingerprint },
                create: {
                    fingerprint,
                    question: question.trim(),
                    scope,
                    answer: result,
                    retrievalMethod: 'hybrid-rag',
                    expiresAt
                },
                update: {
                    answer: result,
                    expiresAt
                }
            });
            console.log(`QA Cache: Cached result with semantic embedding (expires in ${cacheMinutes} minutes):`, question.substring(0, 50) + '...');
        }
        catch (error) {
            console.error('QA Cache: Error caching result:', error);
        }
    }
    async cleanupExpiredQACache() {
        try {
            const result = await this.prisma.qACache.deleteMany({
                where: {
                    expiresAt: {
                        lte: new Date()
                    }
                }
            });
            console.log(`QA Cache: Cleaned up ${result.count} expired entries`);
            return result.count;
        }
        catch (error) {
            console.error('QA Cache: Error during cleanup:', error);
            return 0;
        }
    }
    async clearQACache(question) {
        try {
            const whereClause = question
                ? { question: { contains: question.toLowerCase() } }
                : {};
            const result = await this.prisma.qACache.deleteMany({
                where: whereClause
            });
            console.log(`QA Cache: Cleared ${result.count} cache entries`);
            return result.count;
        }
        catch (error) {
            console.error('QA Cache: Error clearing cache:', error);
            return 0;
        }
    }
    async findSemanticallySimilarCache(question, articleIds, options, threshold = 0.75) {
        try {
            const questionEmbedding = await this.aiService.generateEmbedding(question.toLowerCase().trim());
            const scopeFilter = {
                articleIds: articleIds || [],
                options: {
                    useCompression: options?.useCompression || true,
                    maxSnippets: options?.maxSnippets || 6,
                    denseWeight: options?.denseWeight || 0.6,
                    sparseWeight: options?.sparseWeight || 0.4
                }
            };
            const recentCacheEntries = await this.prisma.qACache.findMany({
                where: {
                    expiresAt: {
                        gte: new Date()
                    },
                    createdAt: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: 50
            });
            console.log(`QA Cache: Checking semantic similarity against ${recentCacheEntries.length} recent entries`);
            for (const entry of recentCacheEntries) {
                try {
                    const entryScope = entry.scope;
                    if (!this.scopesMatch(entryScope, scopeFilter)) {
                        continue;
                    }
                    if (!entryScope.questionEmbedding) {
                        continue;
                    }
                    const storedEmbedding = this.parseEmbedding(entryScope.questionEmbedding);
                    if (!storedEmbedding) {
                        continue;
                    }
                    const similarity = this.cosineSimilarity(questionEmbedding, storedEmbedding);
                    console.log(`QA Cache: Similarity ${similarity.toFixed(3)} between "${question.substring(0, 50)}..." and "${entry.question.substring(0, 50)}..."`);
                    if (similarity >= threshold) {
                        console.log(`QA Cache: Found semantic match with similarity ${similarity.toFixed(3)}`);
                        return entry;
                    }
                }
                catch (error) {
                    console.warn('QA Cache: Error checking similarity for entry:', error.message);
                    continue;
                }
            }
            return null;
        }
        catch (error) {
            console.error('QA Cache: Error in semantic similarity search:', error);
            return null;
        }
    }
    scopesMatch(scope1, scope2) {
        try {
            const ids1 = scope1.articleIds || [];
            const ids2 = scope2.articleIds || [];
            if (ids1.length !== ids2.length || !ids1.every((id) => ids2.includes(id))) {
                return false;
            }
            const opts1 = scope1.options || {};
            const opts2 = scope2.options || {};
            return (opts1.useCompression === opts2.useCompression &&
                opts1.maxSnippets === opts2.maxSnippets &&
                Math.abs((opts1.denseWeight || 0.6) - (opts2.denseWeight || 0.6)) < 0.01 &&
                Math.abs((opts1.sparseWeight || 0.4) - (opts2.sparseWeight || 0.4)) < 0.01);
        }
        catch (error) {
            return false;
        }
    }
    parseEmbedding(embeddingString) {
        try {
            const cleaned = embeddingString.replace(/^\[|\]$/g, '');
            return cleaned.split(',').map(str => parseFloat(str.trim()));
        }
        catch (error) {
            return null;
        }
    }
    cosineSimilarity(a, b) {
        if (a.length !== b.length) {
            return 0;
        }
        let dotProduct = 0;
        let normA = 0;
        let normB = 0;
        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
        if (magnitude === 0) {
            return 0;
        }
        return dotProduct / magnitude;
    }
    isComparativeQuery(question) {
        const comparativeKeywords = [
            'compare', 'comparison', 'versus', 'vs', 'difference', 'differences',
            'between', 'against', 'how do', 'which is better', 'contrast',
            'similar', 'different', 'alike', 'unlike', 'both', 'either'
        ];
        const questionLower = question.toLowerCase();
        return comparativeKeywords.some(keyword => questionLower.includes(keyword));
    }
};
exports.RetrievalService = RetrievalService;
exports.RetrievalService = RetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof ai_service_1.AIService !== "undefined" && ai_service_1.AIService) === "function" ? _a : Object])
], RetrievalService);


/***/ }),
/* 11 */
/***/ ((module) => {

module.exports = require("@prisma/client");

/***/ }),
/* 12 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AIService = void 0;
const common_1 = __webpack_require__(3);
const openai_1 = __webpack_require__(13);
const generative_ai_1 = __webpack_require__(14);
let AIService = class AIService {
    constructor() {
        this.provider = process.env.AI_PROVIDER || 'openai';
        if (this.provider === 'gemini') {
            this.embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004';
            this.chatModel = process.env.GEMINI_CHAT_MODEL || 'gemini-1.5-flash';
        }
        else {
            this.embeddingModel = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';
            this.chatModel = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
        }
        if (this.provider === 'openai' && process.env.OPENAI_API_KEY) {
            this.openai = new openai_1.default({ apiKey: process.env.OPENAI_API_KEY });
        }
        if (this.provider === 'gemini' && process.env.GEMINI_API_KEY) {
            this.gemini = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        }
    }
    async generateEmbedding(text) {
        try {
            if (this.provider === 'gemini' && this.gemini) {
                console.log('Using Gemini for embeddings...');
                const model = this.gemini.getGenerativeModel({ model: this.embeddingModel });
                const result = await model.embedContent(text);
                return result.embedding.values || [];
            }
            else if (this.openai) {
                console.log('Using OpenAI for embeddings...');
                const response = await this.openai.embeddings.create({
                    model: this.embeddingModel,
                    input: text
                });
                return response.data[0].embedding;
            }
            throw new Error('No AI provider configured');
        }
        catch (error) {
            console.error('AI Service Embedding Error:', error.message);
            return new Array(768).fill(0).map(() => Math.random() - 0.5);
        }
    }
    async generateChat(messages, temperature = 0.2) {
        try {
            if (this.provider === 'gemini' && this.gemini) {
                console.log('Using Gemini for chat...');
                const model = this.gemini.getGenerativeModel({
                    model: this.chatModel,
                    generationConfig: { temperature }
                });
                const prompt = messages.map(m => `${m.role}: ${m.content}`).join('\n\n');
                const result = await model.generateContent(prompt);
                return result.response.text();
            }
            else if (this.openai) {
                console.log('Using OpenAI for chat...');
                const response = await this.openai.chat.completions.create({
                    model: this.chatModel,
                    messages: messages,
                    temperature
                });
                return response.choices[0]?.message?.content || '';
            }
            throw new Error('No AI provider configured');
        }
        catch (error) {
            console.error('AI Service Chat Error:', error.message);
            return "I'm experiencing technical difficulties. The AI service is currently unavailable, but the basic system is working.";
        }
    }
    extractJSONFromResponse(response) {
        const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (jsonMatch) {
            return jsonMatch[1].trim();
        }
        let cleaned = response.trim();
        if (cleaned.toLowerCase().startsWith('json')) {
            cleaned = cleaned.substring(4).trim();
        }
        return cleaned;
    }
};
exports.AIService = AIService;
exports.AIService = AIService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AIService);


/***/ }),
/* 13 */
/***/ ((module) => {

module.exports = require("openai");

/***/ }),
/* 14 */
/***/ ((module) => {

module.exports = require("@google/generative-ai");

/***/ }),
/* 15 */
/***/ ((module) => {

module.exports = require("crypto");

/***/ }),
/* 16 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ConversationService = void 0;
const common_1 = __webpack_require__(3);
const client_1 = __webpack_require__(11);
const crypto = __webpack_require__(15);
let ConversationService = class ConversationService {
    constructor() {
        this.prisma = new client_1.PrismaClient();
    }
    async createSession() {
        const sessionId = crypto.randomUUID();
        await this.prisma.conversation.create({
            data: {
                sessionId,
                title: null
            }
        });
        console.log('Conversation: Created new session:', sessionId);
        return sessionId;
    }
    async getConversationContext(sessionId, maxMessages = 10) {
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
            const messages = conversation.messages
                .reverse()
                .map(msg => ({
                role: msg.role,
                content: msg.content,
                metadata: msg.metadata
            }));
            return {
                sessionId: conversation.sessionId,
                messages,
                title: conversation.title || undefined,
                maxContextMessages: maxMessages
            };
        }
        catch (error) {
            console.error('Conversation: Error getting context:', error);
            return null;
        }
    }
    async addMessage(sessionId, role, content, metadata) {
        try {
            const conversation = await this.prisma.conversation.findUnique({
                where: { sessionId },
                include: { messages: true }
            });
            if (!conversation) {
                throw new Error(`Conversation with sessionId ${sessionId} not found`);
            }
            await this.prisma.conversationMessage.create({
                data: {
                    conversationId: conversation.id,
                    role,
                    content,
                    metadata: metadata || {}
                }
            });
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
            }
            else {
                await this.prisma.conversation.update({
                    where: { id: conversation.id },
                    data: { updatedAt: new Date() }
                });
            }
            console.log(`Conversation: Added ${role} message to session ${sessionId}`);
        }
        catch (error) {
            console.error('Conversation: Error adding message:', error);
            throw error;
        }
    }
    generateConversationTitle(firstMessage) {
        const cleaned = firstMessage
            .replace(/[^\w\s\-.,!?]/g, '')
            .trim();
        if (cleaned.length <= 50) {
            return cleaned;
        }
        const truncated = cleaned.substring(0, 47);
        const lastSpace = truncated.lastIndexOf(' ');
        if (lastSpace > 20) {
            return truncated.substring(0, lastSpace) + '...';
        }
        return truncated + '...';
    }
    async getContextualPrompt(sessionId, currentMessage, maxContextMessages = 6) {
        const context = await this.getConversationContext(sessionId, maxContextMessages);
        if (!context || context.messages.length === 0) {
            return {
                contextualPrompt: currentMessage,
                hasContext: false
            };
        }
        let contextualPrompt = 'Previous conversation context:\n';
        const recentMessages = context.messages.slice(-Math.min(maxContextMessages - 1, context.messages.length));
        for (const msg of recentMessages) {
            if (msg.role === 'user') {
                contextualPrompt += `User: ${msg.content}\n`;
            }
            else {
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
    async getRecentConversations(limit = 20) {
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
        }
        catch (error) {
            console.error('Conversation: Error getting recent conversations:', error);
            return [];
        }
    }
    async cleanupOldConversations(daysOld = 30) {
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
        }
        catch (error) {
            console.error('Conversation: Error during cleanup:', error);
            return 0;
        }
    }
    async sessionExists(sessionId) {
        try {
            const conversation = await this.prisma.conversation.findUnique({
                where: { sessionId }
            });
            return !!conversation;
        }
        catch (error) {
            console.error('Conversation: Error checking session existence:', error);
            return false;
        }
    }
};
exports.ConversationService = ConversationService;
exports.ConversationService = ConversationService = __decorate([
    (0, common_1.Injectable)()
], ConversationService);


/***/ }),
/* 17 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AgentModule = void 0;
const common_1 = __webpack_require__(3);
const agent_service_1 = __webpack_require__(7);
const ai_services_module_1 = __webpack_require__(18);
let AgentModule = class AgentModule {
};
exports.AgentModule = AgentModule;
exports.AgentModule = AgentModule = __decorate([
    (0, common_1.Module)({
        imports: [ai_services_module_1.AIServicesModule],
        providers: [agent_service_1.AgentService],
        exports: [agent_service_1.AgentService],
    })
], AgentModule);


/***/ }),
/* 18 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.AIServicesModule = void 0;
const common_1 = __webpack_require__(3);
const retrieval_service_1 = __webpack_require__(10);
const ai_service_1 = __webpack_require__(12);
let AIServicesModule = class AIServicesModule {
};
exports.AIServicesModule = AIServicesModule;
exports.AIServicesModule = AIServicesModule = __decorate([
    (0, common_1.Module)({
        providers: [retrieval_service_1.RetrievalService, ai_service_1.AIService],
        exports: [retrieval_service_1.RetrievalService, ai_service_1.AIService],
    })
], AIServicesModule);


/***/ }),
/* 19 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.ConversationModule = void 0;
const common_1 = __webpack_require__(3);
const conversation_service_1 = __webpack_require__(16);
let ConversationModule = class ConversationModule {
};
exports.ConversationModule = ConversationModule;
exports.ConversationModule = ConversationModule = __decorate([
    (0, common_1.Module)({
        providers: [conversation_service_1.ConversationService],
        exports: [conversation_service_1.ConversationService],
    })
], ConversationModule);


/***/ }),
/* 20 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.IngestModule = void 0;
const common_1 = __webpack_require__(3);
const ingest_controller_1 = __webpack_require__(21);
const ingest_service_1 = __webpack_require__(22);
const ai_services_module_1 = __webpack_require__(18);
let IngestModule = class IngestModule {
};
exports.IngestModule = IngestModule;
exports.IngestModule = IngestModule = __decorate([
    (0, common_1.Module)({
        imports: [ai_services_module_1.AIServicesModule],
        controllers: [ingest_controller_1.IngestController],
        providers: [ingest_service_1.IngestService],
        exports: [ingest_service_1.IngestService],
    })
], IngestModule);


/***/ }),
/* 21 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.IngestController = void 0;
const common_1 = __webpack_require__(3);
const ingest_service_1 = __webpack_require__(22);
let IngestController = class IngestController {
    constructor(svc) {
        this.svc = svc;
    }
    add(body) {
        return this.svc.ingestUrl(body.url);
    }
    async ingestStartup() {
        return this.svc.ingestPredefinedUrls();
    }
    health() {
        return { status: 'ok', timestamp: new Date().toISOString() };
    }
    async getIngestionStatus() {
        return this.svc.getIngestionStatus();
    }
    async getProcessedArticles() {
        return this.svc.getProcessedArticles();
    }
};
exports.IngestController = IngestController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], IngestController.prototype, "add", null);
__decorate([
    (0, common_1.Post)('startup'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IngestController.prototype, "ingestStartup", null);
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], IngestController.prototype, "health", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IngestController.prototype, "getIngestionStatus", null);
__decorate([
    (0, common_1.Get)('list'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IngestController.prototype, "getProcessedArticles", null);
exports.IngestController = IngestController = __decorate([
    (0, common_1.Controller)('articles'),
    __metadata("design:paramtypes", [typeof (_a = typeof ingest_service_1.IngestService !== "undefined" && ingest_service_1.IngestService) === "function" ? _a : Object])
], IngestController);


/***/ }),
/* 22 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.IngestService = void 0;
const common_1 = __webpack_require__(3);
const client_1 = __webpack_require__(11);
const jsdom_1 = __webpack_require__(23);
const readability_1 = __webpack_require__(24);
const ai_service_1 = __webpack_require__(12);
const crypto = __webpack_require__(15);
const constants_1 = __webpack_require__(25);
let IngestService = class IngestService {
    constructor(aiService) {
        this.aiService = aiService;
        this.prisma = new client_1.PrismaClient();
        this.ingestionStatus = {
            isLoading: false,
            progress: 0,
            total: constants_1.PREDEFINED_URLS.length,
            startedAt: null,
            completedAt: null,
            lastError: null,
            currentArticle: null,
            currentStep: null,
            processedUrls: [],
            failedUrls: [],
            unchangedUrls: [],
            processingDetails: {
                fetchingContent: false,
                extractingText: false,
                generatingEmbeddings: false,
                creatingChunks: false,
                generatingInsights: false,
                savingToDatabase: false
            }
        };
    }
    async ingestUrl(url) {
        try {
            console.log(`Starting ingestion for: ${url}`);
            this.ingestionStatus.currentArticle = url;
            this.ingestionStatus.currentStep = 'Fetching article content';
            this.ingestionStatus.processingDetails.fetchingContent = true;
            const fetchOptions = {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            };
            if (url.includes('cnn.com')) {
                process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
            }
            const response = await fetch(url, fetchOptions);
            if (url.includes('cnn.com')) {
                process.env.NODE_TLS_REJECT_UNAUTHORIZED = '1';
            }
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            this.ingestionStatus.currentStep = 'Extracting text content';
            this.ingestionStatus.processingDetails.fetchingContent = false;
            this.ingestionStatus.processingDetails.extractingText = true;
            const html = await response.text();
            const dom = new jsdom_1.JSDOM(html, { url });
            const article = new readability_1.Readability(dom.window.document).parse();
            if (!article?.textContent)
                throw new Error('Could not parse article content');
            const content = article.textContent;
            const contentHash = crypto.createHash('sha256').update(content).digest('hex');
            const existing = await this.prisma.article.findUnique({ where: { url } });
            if (existing && existing.contentHash === contentHash) {
                console.log(`Article unchanged: ${url}`);
                this.ingestionStatus.processingDetails.extractingText = false;
                this.ingestionStatus.unchangedUrls.push(url);
                return { status: 'unchanged', articleId: existing.id };
            }
            console.log(`Processing article: ${article.title || url}`);
            this.ingestionStatus.currentStep = 'Saving article to database';
            this.ingestionStatus.processingDetails.extractingText = false;
            this.ingestionStatus.processingDetails.savingToDatabase = true;
            const saved = await this.prisma.article.upsert({
                where: { url },
                create: {
                    url,
                    title: article.title ?? null,
                    site: new URL(url).hostname,
                    contentHash,
                    processedAt: new Date()
                },
                update: {
                    title: article.title ?? null,
                    site: new URL(url).hostname,
                    contentHash,
                    processedAt: new Date()
                }
            });
            await this.prisma.articleChunk.deleteMany({ where: { articleId: saved.id } });
            this.ingestionStatus.currentStep = 'Creating optimized chunks';
            this.ingestionStatus.processingDetails.savingToDatabase = false;
            this.ingestionStatus.processingDetails.creatingChunks = true;
            const chunks = this.createOptimizedChunks(content);
            console.log(`Created ${chunks.length} chunks for processing`);
            this.ingestionStatus.currentStep = 'Generating AI embeddings';
            this.ingestionStatus.processingDetails.creatingChunks = false;
            this.ingestionStatus.processingDetails.generatingEmbeddings = true;
            let idx = 0;
            for (const chunk of chunks) {
                try {
                    const embedding = await this.aiService.generateEmbedding(chunk);
                    await this.prisma.$executeRaw `
            INSERT INTO "ArticleChunk" (id, "articleId", idx, text, embedding)
            VALUES (
              gen_random_uuid(), 
              ${saved.id}, 
              ${idx}, 
              ${chunk}, 
              ${JSON.stringify(embedding)}::vector
            )
          `;
                    idx++;
                }
                catch (chunkError) {
                    console.error(`Error processing chunk ${idx}:`, chunkError);
                }
            }
            this.ingestionStatus.currentStep = 'Completed';
            this.ingestionStatus.processingDetails.generatingEmbeddings = false;
            this.ingestionStatus.processedUrls.push(url);
            console.log(`Successfully processed: ${url}`);
            return { status: 'processed', articleId: saved.id, chunksCreated: chunks.length };
        }
        catch (error) {
            console.error(`Error ingesting ${url}:`, error);
            this.ingestionStatus.failedUrls.push(url);
            this.ingestionStatus.lastError = error.message;
            Object.keys(this.ingestionStatus.processingDetails).forEach(key => {
                this.ingestionStatus.processingDetails[key] = false;
            });
            return { status: 'error', error: error.message };
        }
    }
    createOptimizedChunks(content) {
        const paragraphs = content.split(/\n{2,}/).filter(x => x.trim().length > 0);
        const chunks = [];
        let currentChunk = '';
        const maxChunkSize = 1000;
        const minChunkSize = 200;
        const overlapSize = 100;
        for (const paragraph of paragraphs) {
            const trimmedPara = paragraph.trim();
            if (trimmedPara.length > maxChunkSize) {
                if (currentChunk.length >= minChunkSize) {
                    chunks.push(currentChunk.trim());
                    currentChunk = '';
                }
                const sentences = this.splitIntoSentences(trimmedPara);
                let sentenceChunk = '';
                for (const sentence of sentences) {
                    if (sentenceChunk.length + sentence.length > maxChunkSize && sentenceChunk.length >= minChunkSize) {
                        chunks.push(sentenceChunk.trim());
                        sentenceChunk = this.getLastWords(sentenceChunk, overlapSize) + ' ' + sentence;
                    }
                    else {
                        sentenceChunk += (sentenceChunk ? ' ' : '') + sentence;
                    }
                }
                if (sentenceChunk.trim()) {
                    currentChunk = sentenceChunk.trim();
                }
            }
            else {
                if (currentChunk.length + trimmedPara.length > maxChunkSize && currentChunk.length >= minChunkSize) {
                    chunks.push(currentChunk.trim());
                    currentChunk = this.getLastWords(currentChunk, overlapSize) + ' ' + trimmedPara;
                }
                else {
                    currentChunk += (currentChunk ? '\n\n' : '') + trimmedPara;
                }
            }
        }
        if (currentChunk.trim() && currentChunk.length >= minChunkSize) {
            chunks.push(currentChunk.trim());
        }
        return chunks.slice(0, 80);
    }
    splitIntoSentences(text) {
        return text
            .split(/[.!?]+/)
            .map(s => s.trim())
            .filter(s => s.length > 10)
            .map(s => s.endsWith('.') || s.endsWith('!') || s.endsWith('?') ? s : s + '.');
    }
    getLastWords(text, maxLength) {
        if (text.length <= maxLength)
            return text;
        const words = text.split(' ');
        let result = '';
        for (let i = words.length - 1; i >= 0; i--) {
            const candidate = words[i] + (result ? ' ' + result : '');
            if (candidate.length > maxLength)
                break;
            result = candidate;
        }
        return result;
    }
    async ingestPredefinedUrls() {
        console.log('Starting to ingest predefined URLs with hybrid RAG preprocessing...');
        this.ingestionStatus.isLoading = true;
        this.ingestionStatus.progress = 0;
        this.ingestionStatus.startedAt = new Date();
        this.ingestionStatus.completedAt = null;
        this.ingestionStatus.lastError = null;
        this.ingestionStatus.processedUrls = [];
        this.ingestionStatus.failedUrls = [];
        this.ingestionStatus.unchangedUrls = [];
        const results = [];
        for (let i = 0; i < constants_1.PREDEFINED_URLS.length; i++) {
            const url = constants_1.PREDEFINED_URLS[i];
            console.log(`Processing ${i + 1}/${constants_1.PREDEFINED_URLS.length}: ${url}`);
            this.ingestionStatus.currentArticle = url;
            this.ingestionStatus.currentStep = 'Starting processing';
            try {
                const result = await this.ingestUrl(url);
                results.push({ url, ...result });
                this.ingestionStatus.progress = i + 1;
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            catch (error) {
                console.error(`Error processing ${url}:`, error);
                this.ingestionStatus.lastError = error.message;
                this.ingestionStatus.currentStep = 'Error';
                this.ingestionStatus.failedUrls.push(url);
                results.push({ url, status: 'error', error: error.message });
            }
        }
        this.ingestionStatus.isLoading = false;
        this.ingestionStatus.completedAt = new Date();
        this.ingestionStatus.currentArticle = null;
        this.ingestionStatus.currentStep = null;
        Object.keys(this.ingestionStatus.processingDetails).forEach(key => {
            this.ingestionStatus.processingDetails[key] = false;
        });
        console.log('Finished ingesting predefined URLs');
        const processed = this.ingestionStatus.processedUrls.length;
        const unchanged = this.ingestionStatus.unchangedUrls.length;
        const errors = this.ingestionStatus.failedUrls.length;
        console.log(`Ingestion Summary: ${processed} processed, ${unchanged} unchanged, ${errors} errors`);
        return {
            summary: { processed, unchanged, errors, total: results.length },
            results
        };
    }
    async reprocessExistingArticles() {
        console.log('Reprocessing existing articles for hybrid RAG...');
        const articles = await this.prisma.article.findMany({
            include: { chunks: true }
        });
        const results = [];
        for (const article of articles) {
            try {
                console.log(`Reprocessing: ${article.title || article.url}`);
                for (const chunk of article.chunks) {
                    await this.prisma.$executeRaw `
            UPDATE "ArticleChunk" 
            SET text_vector = to_tsvector('english', text)
            WHERE id = ${chunk.id}
          `;
                }
                const fullText = article.chunks.map(c => c.text).join('\n\n');
                await this.prisma.$executeRaw `
          UPDATE "Article" 
          SET search_vector = to_tsvector('english', ${fullText})
          WHERE id = ${article.id}
        `;
                results.push({ articleId: article.id, status: 'reprocessed' });
            }
            catch (error) {
                console.error(`Error reprocessing article ${article.id}:`, error);
                results.push({ articleId: article.id, status: 'error', error: error.message });
            }
        }
        console.log('Finished reprocessing existing articles');
        return results;
    }
    async getIngestionStatus() {
        const articlesSummary = await this.getProcessedArticlesSummary();
        return {
            ...this.ingestionStatus,
            articles: articlesSummary
        };
    }
    async getProcessedArticles() {
        const articles = await this.prisma.article.findMany({
            select: {
                id: true,
                title: true,
                url: true,
                site: true,
                processedAt: true,
                _count: {
                    select: {
                        chunks: true
                    }
                }
            },
            orderBy: {
                processedAt: 'desc'
            }
        });
        return articles.map(article => ({
            id: article.id,
            title: article.title || this.extractTitleFromUrl(article.url),
            url: article.url,
            site: article.site,
            type: this.determineFileType(article.url),
            size: article._count.chunks * 800,
            loadedAt: article.processedAt,
            chunksCount: article._count.chunks
        }));
    }
    async getProcessedArticlesSummary() {
        const total = await this.prisma.article.count();
        const withChunks = await this.prisma.article.count({
            where: {
                chunks: {
                    some: {}
                }
            }
        });
        return {
            total,
            processed: withChunks,
            pending: total - withChunks
        };
    }
    extractTitleFromUrl(url) {
        try {
            const urlObj = new URL(url);
            const path = urlObj.pathname;
            const segments = path.split('/').filter(s => s.length > 0);
            const lastSegment = segments[segments.length - 1] || 'Unknown Article';
            return lastSegment
                .replace(/-/g, ' ')
                .replace(/\b\w/g, l => l.toUpperCase());
        }
        catch {
            return 'Unknown Article';
        }
    }
    determineFileType(url) {
        const site = new URL(url).hostname.toLowerCase();
        if (site.includes('techcrunch'))
            return 'Article';
        if (site.includes('cnn'))
            return 'News';
        if (site.includes('github'))
            return 'Code';
        return 'Web';
    }
};
exports.IngestService = IngestService;
exports.IngestService = IngestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeof (_a = typeof ai_service_1.AIService !== "undefined" && ai_service_1.AIService) === "function" ? _a : Object])
], IngestService);


/***/ }),
/* 23 */
/***/ ((module) => {

module.exports = require("jsdom");

/***/ }),
/* 24 */
/***/ ((module) => {

module.exports = require("@mozilla/readability");

/***/ }),
/* 25 */
/***/ ((__unused_webpack_module, exports) => {


Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.PREDEFINED_URLS = void 0;
exports.PREDEFINED_URLS = [
    'https://techcrunch.com/2025/07/26/astronomer-winks-at-viral-notoriety-with-temporary-spokesperson-gwyneth-paltrow/',
    'https://techcrunch.com/2025/07/26/allianz-life-says-majority-of-customers-personal-data-stolen-in-cyberattack/',
    'https://techcrunch.com/2025/07/27/itch-io-is-the-latest-marketplace-to-crack-down-on-adult-games/',
    'https://techcrunch.com/2025/07/26/tesla-vet-says-that-reviewing-real-products-not-mockups-is-the-key-to-staying-innovative/',
    'https://techcrunch.com/2025/07/25/meta-names-shengjia-zhao-as-chief-scientist-of-ai-superintelligence-unit/',
    'https://techcrunch.com/2025/07/26/dating-safety-app-tea-breached-exposing-72000-user-images/',
    'https://techcrunch.com/2025/07/25/sam-altman-warns-theres-no-legal-confidentiality-when-using-chatgpt-as-a-therapist/',
    'https://techcrunch.com/2025/07/25/intel-is-spinning-off-its-network-and-edge-group/',
    'https://techcrunch.com/2025/07/27/wizard-of-oz-blown-up-by-ai-for-giant-sphere-screen/',
    'https://techcrunch.com/2025/07/27/doge-has-built-an-ai-tool-to-slash-federal-regulations/',
    'https://edition.cnn.com/2025/07/27/business/us-china-trade-talks-stockholm-intl-hnk',
    'https://edition.cnn.com/2025/07/27/business/trump-us-eu-trade-deal',
    'https://edition.cnn.com/2025/07/27/business/eu-trade-deal',
    'https://edition.cnn.com/2025/07/26/tech/daydream-ai-online-shopping',
    'https://edition.cnn.com/2025/07/25/tech/meta-ai-superintelligence-team-who-its-hiring',
    'https://edition.cnn.com/2025/07/25/tech/sequoia-islamophobia-maguire-mamdani',
    'https://edition.cnn.com/2025/07/24/tech/intel-layoffs-15-percent-q2-earnings'
];


/***/ }),
/* 26 */
/***/ ((module) => {

module.exports = require("cors");

/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
var exports = __webpack_exports__;

Object.defineProperty(exports, "__esModule", ({ value: true }));
const core_1 = __webpack_require__(1);
const app_module_1 = __webpack_require__(2);
const ingest_service_1 = __webpack_require__(22);
const cors = __webpack_require__(26);
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use(cors({
        origin: process.env.ORIGIN || 'http://localhost:4200',
        credentials: true,
    }));
    await app.listen(3000);
    console.log('Backend server running on http://localhost:3000');
    setTimeout(async () => {
        try {
            console.log('Checking if articles need to be ingested...');
            const ingestService = app.get(ingest_service_1.IngestService);
            const status = await ingestService.getIngestionStatus();
            if (status.articles.total === 0) {
                console.log('No articles found, triggering startup ingestion...');
                await ingestService.ingestPredefinedUrls();
                console.log('Startup ingestion completed successfully');
            }
            else {
                console.log(`Found ${status.articles.total} articles, skipping startup ingestion`);
            }
        }
        catch (error) {
            console.log('Error during startup ingestion:', error.message);
        }
    }, 5000);
}
bootstrap();

})();

/******/ })()
;