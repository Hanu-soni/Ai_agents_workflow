const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';
const TEST_CONVERSATION_ID = 'test-conversation-123'; // Static ID for testing

class DummyUser {
  constructor(name, useStaticId = true) {
    this.name = name;
    this.conversationId = useStaticId ? TEST_CONVERSATION_ID : null;
    
    if (useStaticId) {
      console.log(`\n🔧 Using static conversation ID: ${TEST_CONVERSATION_ID}`);
    }
  }

  async startConversation() {
    try {
      const response = await axios.post(`${API_BASE_URL}/conversation`);
      this.conversationId = response.data.conversationId;
      console.log(`\n🤖 ${this.name} started a new conversation!`);
      console.log(`Conversation ID: ${this.conversationId}\n`);
      return this.conversationId;
    } catch (error) {
      console.error('Error starting conversation:', error.message);
    }
  }

  async sendMessage(message) {
    if (!this.conversationId) {
      console.error('No active conversation. Please start one first.');
      return;
    }

    try {
      console.log(`\n👤 ${this.name}: ${message}`);
      
      const response = await axios.post(`${API_BASE_URL}/chat`, {
        conversationId: this.conversationId,
        message: message
      });

      const botReply = response.data.reply;
      const kbUsed = response.data.kbArticlesUsed;
      const functionsCalled = response.data.functionsCalled;
      const escalated = response.data.escalated;
      const escalationSignals = response.data.escalationSignals || [];
      
      console.log(`\n🤖 Bot: ${botReply}`);
      
      if (kbUsed > 0) {
        console.log(`📚 Used ${kbUsed} knowledge base article(s)`);
      }
      
      if (functionsCalled > 0) {
        console.log(`🔧 Executed ${functionsCalled} function(s):`);
        response.data.functionsDetails.forEach((fn, idx) => {
          console.log(`   ${idx + 1}. ${fn.function}(${JSON.stringify(fn.args)})`);
        });
      }
      
      if (escalationSignals.length > 0) {
        console.log(`⚠️  Escalation signals detected: ${escalationSignals.join(', ')}`);
      }
      
      if (escalated) {
        console.log(`🚨 CONVERSATION ESCALATED TO HUMAN AGENT`);
      }
      
      console.log('\n' + '-'.repeat(80));
      
      return botReply;
    } catch (error) {
      console.error('Error sending message:', error.message);
    }
  }

  async searchKB(query) {
    try {
      console.log(`\n🔍 Searching KB for: "${query}"`);
      const response = await axios.get(`${API_BASE_URL}/kb/search`, {
        params: { q: query, limit: 3 }
      });
      
      console.log(`\n📚 Found ${response.data.resultsCount} results:\n`);
      response.data.results.forEach((result, idx) => {
        console.log(`${idx + 1}. ${result.title} (Score: ${result.relevanceScore})`);
        console.log(`   Category: ${result.category}`);
        console.log(`   ${result.content.substring(0, 150)}...\n`);
      });
      
      return response.data;
    } catch (error) {
      console.error('Error searching KB:', error.message);
    }
  }

  async viewHistory() {
    if (!this.conversationId) {
      console.error('No active conversation.');
      return;
    }

    try {
      const response = await axios.get(`${API_BASE_URL}/conversation/${this.conversationId}`);
      console.log('\n📜 Conversation History:');
      console.log(JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.error('Error fetching history:', error.message);
    }
  }
}

// Simulate a conversation with static ID
async function simulateConversation() {
  // Use static conversation ID (no need to create new one)
  const user = new DummyUser('Alice', true);

  console.log(`\n💬 Starting conversation with ID: ${user.conversationId}\n`);

  console.log('\n' + '='.repeat(80));
  console.log('Testing Enhanced System Prompt with Escalation Logic');
  console.log('='.repeat(80));

  // Normal support interaction
  await user.sendMessage('Hi, can you show me my running applications?');
  await delay(2000);

  await user.sendMessage('The api-backend seems slow. Can you check its status?');
  await delay(2000);

  // Simulate frustration - should trigger escalation warning
  await user.sendMessage('This is really frustrating. My app has been down for hours!');
  await delay(2000);

  await user.sendMessage("I'm fed up with this terrible service. Nothing works!");
  await delay(2000);

  // Should trigger escalation
  await user.sendMessage('I want to speak to a real person NOW. This is unacceptable!');
  await delay(2000);

  // Test billing dispute (another escalation trigger)
  console.log('\n\n' + '='.repeat(80));
  console.log('Testing Billing Dispute Escalation');
  console.log('='.repeat(80) + '\n');

  await user.sendMessage("I was overcharged on my last invoice. I need a refund immediately.");
  
  // View full history
  await delay(1000);
  await user.viewHistory();
}

// Alternative test for normal conversation (no escalation)
async function testNormalConversation() {
  const user = new DummyUser('Bob', true);

  console.log('\n' + '='.repeat(80));
  console.log('Testing Normal Conversation (No Escalation)');
  console.log('='.repeat(80) + '\n');

  await user.sendMessage('Hello! Can you help me understand your Kubernetes pricing?');
  await delay(2000);

  await user.sendMessage('How do I scale my application to handle more traffic?');
  await delay(2000);

  await user.sendMessage('Perfect, thank you for the help!');
}

// Helper function to add delay between messages
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the simulation
console.log('🚀 Starting dummy user conversation simulation...\n');
simulateConversation()
  .then(() => console.log('\n✅ Conversation simulation completed!'))
  .catch(err => console.error('Error in simulation:', err));

// Export for manual usage
module.exports = DummyUser;
