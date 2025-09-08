import { StateGraph, END, START, Annotation } from "@langchain/langgraph";
import { HybridRagOptions, QueryAnalysis } from '../shared/models';

// Define agent state annotation for LangGraph
export const AgentState = Annotation.Root({
  message: Annotation<string>,
  originalMessage: Annotation<string>(), // Original user message for caching
  hasConversationContext: Annotation<boolean>(), // Whether message includes conversation context
  route: Annotation<'hybrid-rag' | 'off-topic'>(), // Simplified routing: only RAG and off-topic
  result: Annotation<any>(),
  articleIds: Annotation<string[]>(),
  queryFingerprint: Annotation<string>(),
  retrievalMethod: Annotation<string>(),
  compressed: Annotation<boolean>(),
  routingReasoning: Annotation<string>(),
  forceRag: Annotation<boolean>(), // New field to bypass cache when needed
  queryAnalysis: Annotation<QueryAnalysis>(), // Enhanced query analysis for smart RAG configuration
  hybridRagOptions: Annotation<HybridRagOptions>() // New field for hybrid RAG configuration
});

// Simplified AI-powered router node - only routes between RAG and off-topic
export const routerNode = async (
  state: typeof AgentState.State,
  aiService: any
): Promise<Partial<typeof AgentState.State>> => {
  const query = state.message;
  const hasContext = state.hasConversationContext || false;
  
  try {
    console.log('Router node: Processing query:', query);
    console.log('Router node: Has conversation context:', hasContext);
    
    // Enhanced context awareness for routing
    const contextNote = hasContext ? 
      "\n\nIMPORTANT: This query includes conversation context from previous messages. Consider the full contextual query when routing." : 
      "";
    
    // Simplified routing prompt - only two paths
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

    // Parse LLM response - extract JSON from markdown code blocks if present
    let jsonString = response.trim();
    
    // Remove markdown code block formatting if present
    if (jsonString.startsWith('```json') && jsonString.endsWith('```')) {
      jsonString = jsonString.slice(7, -3).trim();
    } else if (jsonString.startsWith('```') && jsonString.endsWith('```')) {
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
    
  } catch (error) {
    console.error('Router LLM classification error:', error);
    
    // Fallback to simple heuristics if LLM fails
    const queryLower = query.toLowerCase();
    
    // Check for off-topic patterns first
    const offTopicKeywords = ['hello', 'hi', 'hey', 'how are you', 'what can you do', 'who are you', 'help me with', 'can you help', 'thanks', 'thank you'];
    const isOffTopic = offTopicKeywords.some(keyword => queryLower.includes(keyword)) || 
                      queryLower.length < 10; // Very short queries are likely greetings
    
    if (isOffTopic) {
      console.log('Router node: Using fallback off-topic route');
      return {
        route: 'off-topic',
        routingReasoning: 'Fallback classification - detected casual conversation or off-topic query'
      };
    }
    
    // Default to hybrid-rag for all content queries
    console.log('Router node: Using fallback hybrid-rag route (default for content questions)');
    
    // Analyze query for smart RAG configuration
    const queryAnalysis = analyzeQueryFallback(queryLower);
    
    return {
      route: 'hybrid-rag',
      queryAnalysis,
      routingReasoning: 'Fallback to hybrid RAG - handles all content queries intelligently'
    };
  }
};

// Fallback query analysis when AI classification fails
function analyzeQueryFallback(queryLower: string) {
  let queryType: 'aggregate' | 'specific' | 'comparative' | 'factual' = 'specific';
  let scope: 'broad' | 'focused' = 'focused';
  let complexity: 'simple' | 'complex' = 'simple';
  
  // Detect aggregate patterns
  if (queryLower.includes('all articles') || queryLower.includes('all documents') || 
      queryLower.includes('across all') || queryLower.includes('overall')) {
    queryType = 'aggregate';
    scope = 'broad';
  }
  
  // Detect comparative patterns
  if (queryLower.includes('compare') || queryLower.includes('difference') || 
      queryLower.includes('versus') || queryLower.includes('vs')) {
    queryType = 'comparative';
    complexity = 'complex';
  }
  
  // Detect factual patterns
  if (queryLower.startsWith('what') || queryLower.startsWith('when') || 
      queryLower.startsWith('where') || queryLower.startsWith('who') || 
      queryLower.startsWith('how') || queryLower.startsWith('why')) {
    queryType = 'factual';
  }
  
  // Detect complexity
  if (queryLower.split(' ').length > 10 || queryLower.includes('and') || queryLower.includes('also')) {
    complexity = 'complex';
  }
  
  return { queryType, scope, complexity };
}

// Off-topic node - handles queries not related to documents with AI responses
export const offTopicNode = async (
  state: typeof AgentState.State,
  aiService: any
): Promise<Partial<typeof AgentState.State>> => {
  try {
    const userQuery = state.originalMessage || state.message;
    const hasContext = state.hasConversationContext || false;
    
    console.log('Off-topic node: Processing query:', userQuery);
    console.log('Off-topic node: Has conversation context:', hasContext);
    
    // Create a context-aware, polite response using AI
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
    ], 0.7); // Slightly higher temperature for more natural conversation

    console.log('Off-topic node: Generated AI response successfully');

    return {
      result: response,
      retrievalMethod: 'off-topic-ai-response'
    };
  } catch (error) {
    console.error('Off-topic node AI error:', error);
    
    // Fallback to context-aware static response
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

// Enhanced Hybrid RAG node - handles all content queries with smart configuration
export const hybridRagNode = async (
  state: typeof AgentState.State,
  ragService: any
): Promise<Partial<typeof AgentState.State>> => {
  try {
    console.log('Enhanced Hybrid RAG node: Processing query:', state.message);
    console.log('Enhanced Hybrid RAG node: Original message:', state.originalMessage);
    console.log('Enhanced Hybrid RAG node: Query analysis:', state.queryAnalysis);
    
    // Use original message for caching if available, otherwise use current message
    const queryForCache = state.originalMessage || state.message;
    const queryForRetrieval = state.message; // Use full contextual query for retrieval
    
    // Smart configuration based on query analysis
    const smartConfig = configureRagForQuery(state.queryAnalysis, state.hybridRagOptions);
    
    console.log('Enhanced Hybrid RAG node: Smart configuration:', smartConfig);
    
    const result = await ragService.answerWithHybridRag(
      queryForRetrieval,
      smartConfig,
      queryForCache // Pass original message for cache key
    );
    
    console.log('Enhanced Hybrid RAG node: Generated result successfully');
    
    return {
      result: result.answer || result,
      retrievalMethod: result.fromCache ? 'enhanced-hybrid-rag-cached' : 'enhanced-hybrid-rag',
      compressed: smartConfig.useCompression,
      queryAnalysis: state.queryAnalysis
    };
  } catch (error) {
    console.error('Enhanced Hybrid RAG node error:', error);
    return {
      result: "I'm sorry, I couldn't process your question at the moment. The system is working but experiencing some technical difficulties.",
      retrievalMethod: 'error'
    };
  }
};

// Smart RAG configuration based on query analysis
function configureRagForQuery(queryAnalysis: QueryAnalysis, userOptions: HybridRagOptions = {}) {
  const baseConfig = {
    useCompression: true,
    maxSnippets: 6,
    denseWeight: 0.6,
    sparseWeight: 0.4,
    bypassCache: false,
    ...userOptions // Allow user overrides
  };
  
  if (!queryAnalysis) return baseConfig;
  
  // Configure based on query type
  switch (queryAnalysis.queryType) {
    case 'aggregate':
      return {
        ...baseConfig,
        maxSnippets: Math.max(baseConfig.maxSnippets, 20), // More content for comprehensive summaries
        denseWeight: 0.5, // More balanced for broad coverage
        sparseWeight: 0.5,
        useCompression: true, // Essential for coherent aggregation
        diversifyByArticle: true // Ensure broad article coverage
      };
      
    case 'comparative':
      return {
        ...baseConfig,
        maxSnippets: Math.max(baseConfig.maxSnippets, 12), // Moderate amount for comparison
        denseWeight: 0.7, // Favor semantic similarity for concepts
        sparseWeight: 0.3,
        useCompression: queryAnalysis.complexity === 'complex', // Compress only if complex
        diversifyByArticle: true
      };
      
    case 'factual':
      return {
        ...baseConfig,
        maxSnippets: Math.min(baseConfig.maxSnippets, 8), // Focused retrieval
        denseWeight: 0.8, // Heavily favor semantic matching for facts
        sparseWeight: 0.2,
        useCompression: false, // Preserve precise facts
        diversifyByArticle: false // Allow multiple results from same article
      };
      
    default: // specific
      return baseConfig;
  }
}

// Simplified conditional edge function
export const shouldUseRag = (state: typeof AgentState.State): string => {
  return state.route === 'off-topic' ? 'off_topic' : 'hybrid_rag';
};

// Build the simplified LangGraph workflow
export function buildGraph(services: {
  ragService: any;
  aiService: any;
}) {
  const workflow = new StateGraph(AgentState)
    .addNode("router", (state) => 
      routerNode(state, services.aiService)
    )
    .addNode("hybrid_rag", (state) => 
      hybridRagNode(state, services.ragService)
    )
    .addNode("off_topic", (state) => 
      offTopicNode(state, services.aiService)
    )
    .addEdge(START, "router")
    .addConditionalEdges(
      "router",
      shouldUseRag,
      {
        hybrid_rag: "hybrid_rag",
        off_topic: "off_topic"
      }
    )
    .addEdge("hybrid_rag", END)
    .addEdge("off_topic", END);

  return workflow.compile();
}