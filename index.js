import express from "express";
import OpenAI from "openai";

configDotenv();
import {
  createConversation,
  getConversation,
  addMessage,
  initTestConversation,
  TEST_CONVERSATION_ID,
} from "./memory.js";
import { configDotenv } from "dotenv";
import { searchKnowledgeBase } from "./knowledgeBase.js";
import { tools, executeFunction } from "./tools.js";
import { SYSTEM_PROMPT_TEMPLATE, analyzeForEscalation } from "./systemPrompt.js";

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
   baseURL: "https://api.groq.com/openai/v1",
});

/**
 * 1️⃣ Create conversation
 */
app.post("/conversation", (req, res) => {
  const { userId } = req.body;

  const convo = createConversation(userId);

  res.status(201).json({
    conversationId: convo.id,
  });
});

/**
 * 2️⃣ Chat with memory
 */
app.post("/chat", async (req, res) => {
  try {
    const { conversationId, message } = req.body;

    const convo = getConversation(conversationId);
    if (!convo) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    // save user message
    addMessage(conversationId, "user", message);

    console.log(convo.messages,"...........................");

    // Analyze conversation for escalation signals
    const escalationAnalysis = analyzeForEscalation(convo.messages);
    
    if (escalationAnalysis.shouldEscalate) {
      console.log(`⚠️  ESCALATION RECOMMENDED: ${escalationAnalysis.reason}`);
      console.log(`   Signals: ${escalationAnalysis.signals.join(', ')}`);
    }

    // Search knowledge base for relevant information
    const kbResults = searchKnowledgeBase(message, 2);
    let kbContext = "";
    
    if (kbResults.length > 0) {
      kbContext = "\n\nRELEVANT KNOWLEDGE BASE ARTICLES:\n" + 
        kbResults.map((article, idx) => 
          `[${idx + 1}] ${article.title}\n${article.content}`
        ).join("\n\n---\n\n");
      
      console.log(`📚 Found ${kbResults.length} relevant KB articles`);
    }


    console.log(kbContext,"====================");
    
    // Add escalation context to prompt if needed
    let escalationNote = "";
    if (escalationAnalysis.shouldEscalate) {
      escalationNote = `\n\n⚠️ ESCALATION ALERT: ${escalationAnalysis.signals.join('. ')}
Consider using the escalate_to_human function if appropriate. Reason: ${escalationAnalysis.reason}, Urgency: ${escalationAnalysis.urgency}`;
    }
    
    // build context with enhanced system prompt
    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT_TEMPLATE(kbContext) + escalationNote,
      },
      ...convo.messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    ];

    // Initial call to GPT with function calling enabled
    let response = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages,
      tools: tools,
      tool_choice: "auto"
    });

    let responseMessage = response.choices[0].message;
    const toolCallsExecuted = [];

    // Handle function calls in a loop (max 5 iterations to prevent infinite loops)
    let iterationCount = 0;
    const maxIterations = 5;

    while (responseMessage.tool_calls && iterationCount < maxIterations) {
      iterationCount++;
      console.log(`🔄 Function call iteration ${iterationCount}`);

      // Add assistant's response to messages
      messages.push(responseMessage);

      // Execute all tool calls
      for (const toolCall of responseMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);
        
        console.log(`📞 Calling function: ${functionName}`, functionArgs);
        
        // Execute the function
        const functionResult = executeFunction(functionName, functionArgs);
        toolCallsExecuted.push({ function: functionName, args: functionArgs, result: functionResult });

        // Add function result to messages
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(functionResult),
        });
      }

      // Get next response from GPT with function results
      response = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        tools: tools,
        tool_choice: "auto"
      });

      responseMessage = response.choices[0].message;
    }

    const reply = responseMessage.content;

    // Check if conversation was escalated
    const wasEscalated = toolCallsExecuted.some(fn => fn.function === 'escalate_to_human');

    // save assistant reply
    addMessage(conversationId, "assistant", reply);

    res.json({ 
      reply,
      kbArticlesUsed: kbResults.length,
      functionsCalled: toolCallsExecuted.length,
      functionsDetails: toolCallsExecuted,
      escalated: wasEscalated,
      escalationSignals: escalationAnalysis.signals
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat failed" });
  }
});

/**
 * 3️⃣ Debug: get conversation
 */
app.get("/conversation/:id", (req, res) => {
  const convo = getConversation(req.params.id);
  if (!convo) return res.status(404).json({ error: "Not found" });

  res.json(convo);
});

/**
 * 4️⃣ Search knowledge base directly
 */
app.get("/kb/search", (req, res) => {
  const { q, limit = 5 } = req.query;
  
  if (!q) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }
  
  const results = searchKnowledgeBase(q, parseInt(limit));
  res.json({
    query: q,
    resultsCount: results.length,
    results: results.map(r => ({
      id: r.id,
      category: r.category,
      title: r.title,
      content: r.content,
      relevanceScore: r.score
    }))
  });
});

app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
  // Initialize test conversation
  initTestConversation();
  console.log(`\n📝 Use this static conversation ID for testing: ${TEST_CONVERSATION_ID}\n`);
});
