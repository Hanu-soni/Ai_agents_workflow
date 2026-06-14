import { v4 as uuid } from "uuid";

const conversations = new Map();

// Static test conversation ID
export const TEST_CONVERSATION_ID = 'test-conversation-123';

// Initialize test conversation
export function initTestConversation() {
  if (!conversations.has(TEST_CONVERSATION_ID)) {
    conversations.set(TEST_CONVERSATION_ID, {
      id: TEST_CONVERSATION_ID,
      userId: 'test-user',
      messages: [],
      createdAt: new Date(),
    });
    console.log(`✅ Test conversation initialized: ${TEST_CONVERSATION_ID}`);
  }
  return conversations.get(TEST_CONVERSATION_ID);
}

export function createConversation(userId = null) {
  const id = uuid();

  conversations.set(id, {
    id,
    userId,
    messages: [],
    createdAt: new Date(),
  });

  return conversations.get(id);
}

export function getConversation(id) {
    console.log(conversations.get(id));
  return conversations.get(id);
}

export function addMessage(conversationId, role, content) {
  const convo = conversations.get(conversationId);
  if (!convo) throw new Error("Conversation not found");

  convo.messages.push({
    role,
    content,
    timestamp: new Date(),
  });
}
