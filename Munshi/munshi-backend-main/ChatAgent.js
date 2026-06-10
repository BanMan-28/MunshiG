import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from './config/geminiConfig.js'
import { handleAnalyzeTransactions } from './serviceAgents/transactionAnalysisAgent.js'
import { generateMarkdownAnswer } from './serviceAgents/answerAgent.js'
import { handleGeneralChat } from './serviceAgents/generalChatAgent.js'
import { generateInvestmentAdvice } from './serviceAgents/investmentAgent.js'
import { generateProductInformation } from './serviceAgents/productAgent.js'
import { handleAddTransaction } from './serviceAgents/transactionAddingAgent.js'
import { handleAddStockInvestment } from './serviceAgents/stockInvestmentAgent.js'

config()
// Define the prompt template with examples and instructions.
// Literal curly braces in the JSON examples are escaped by doubling them.
const template = `
You are a financial assistance assistant for MunshiG. Your task is to analyze the provided complete chat history and the current query, determine the user's intent on the basis of query, and produce a summary of the conversation with the current query that will provide context to downstream models. The summary must include all the details. The intent must be generated on the basis of current query, if it is not deducible from the query then use chat history to determine the intent.

The possible intents are:
1. "General Chat" - When the user is engaging in a general conversation, chat summary, details from previous messages or asks any irrelevant or inappropriate query, Also use this for greetings and normal talks.
2. "Add a transaction" - When the user wants to add any transaction
3. "Analyze Transactions" - When the user wants to analyze their spending trends, asks about specific transactions, requests an account summary, budgeting or wants to improve their spending habits.
4. "Investment" - When the user asks any investment related, stocks related, taxation advice or mutual funds related information.
5. "Product Assistance" - When the user asks for help with buying a specific product or service.
6. "Add stock investment" - When the user wants to add or record a stock investment, purchase stocks, or invest money in a specific stock ticker/company.


Input Format:
{{
  "chat_history": "<Complete chat history with sender, date, and message>",
  "query": "<User Query>"
}}

Your output must be a valid JSON string with the following structure:
{{
  "intent": "<one of the possible intents>",
  "context": "<a summary of the conversation that includes all details from the chat history and query>",
  "query": "<User's Query>"
}}

Make sure to:
- Analyze the complete chat history, including sender, date, and message details.
- Determine the intent that best matches the user's request.
- While determining intent use chat history as context and determine intent on the basis of query (Give More Weightage to query).
- Summarize the conversation in the "context" field including all provided details.
- Return a valid JSON string without wrapping it in markdown.

Examples:

Example 1:
Input:
{{
  "chat_history": "2025-03-01 10:00 AM - User: Hi, I need help with my expenses. 2025-03-01 10:01 AM - Bot: Sure, can you share more details?",
  "query": "I spent $500 on groceries today. Please add this transaction."
}}
Output:
{{
  "intent": "Add a transaction",
  "context": "User mentioned needing help with expenses and provided details about a $500 grocery transaction.",
  "query": "I spent $500 on groceries today. Please add this transaction."
}}

Example 2:
Input:
{{
  "chat_history": "2025-03-02 09:00 AM - User: Tell me how my account is doing. 2025-03-02 09:01 AM - Bot: What exactly would you like to know?",
  "query": "Could you analyze my spending trends for this month?"
}}
Output:
{{
  "intent": "Analyze Transactions",
  "context": "User inquired about account performance and requested an analysis of monthly spending trends.",
  "query": "Could you analyze my spending trends for this month?"
}}

Now process the following input:
{{ "chat_history": "{chat_history}", "query": "{query}" }}
`

// Create a PromptTemplate instance
const prompt = new PromptTemplate({
  template: template,
  inputVariables: ['chat_history', 'query']
})

// Create the chain with the LLM and prompt template.
const chain = new LLMChain({
  llm: gemini,
  prompt: prompt
})

// Helper function to sanitize the response by removing markdown code fences if present.
function sanitizeResponse (responseText) {
  let text = responseText.trim()
  if (text.startsWith('```')) {
    text = text.replace(/^```(json)?\s*/, '')
  }
  if (text.endsWith('```')) {
    text = text.replace(/```$/, '')
  }
  return text.trim()
}

// Function to call the chain and parse the JSON output.
async function detectIntent (chat_history, query) {
  try {
    const input = { chat_history, query }
    const result = await chain.call(input)
    // Log the raw result for debugging.
    console.log('Raw result:', result.text)
    // Sanitize the response in case it's wrapped in markdown fences.
    const sanitized = sanitizeResponse(result.text)
    // Parse the sanitized JSON response.
    const parsedOutput = JSON.parse(sanitized)
    return parsedOutput
  } catch (error) {
    console.error('Error detecting intent:', error)
    return null
  }
}

export async function runAgent (
  question, // User's query (current query)
  userData, // Information about the user
  transactions, // User transactions data (array)
  chat_history, // Complete chat history with sender, date, and message
  language, // Language or locale settings if needed
  token // User Supabase JWT session token for database authorization
) {
  // First, detect the intent from the conversation.
  const detected = await detectIntent(chat_history, question)
  if (!detected) {
    return { answer: 'Unable to Process Query' }
  }
  console.log('Detected Intent:', detected.intent)

  // Now perform the corresponding action based on the detected intent.
  const actionResult = await performAction(
    detected,
    userData,
    transactions,
    language,
    token
  )

  console.log('Action Result:', actionResult)

  // Generate the final markdown answer using the detected intent, user data, and transactions.
  const finalAnswer = await generateMarkdownAnswer(
    detected.context,
    question,
    actionResult,
    language
  )

  console.log('Final Answer:', finalAnswer)
  const isAddition = detected.intent === 'Add a transaction' || detected.intent === 'Add stock investment'
  const isSuccess = actionResult && !actionResult.startsWith('Failed') && !actionResult.startsWith('An error') && !actionResult.includes('Could not find')

  return {
    answer: finalAnswer,
    transactionAdded: isAddition && isSuccess
  }
}

async function performAction (detected, userData, transactions, language, token) {
  switch (detected.intent) {
    case 'Add stock investment': {
      // Handle adding a stock investment directly via chat
      const answer = await handleAddStockInvestment(
        detected.query,
        detected.context,
        userData,
        userData.userId,
        token
      )
      return answer
    }
    case 'Add a transaction': {
      // Handle adding a transaction directly via chat
      const answer = await handleAddTransaction(
        detected.query,
        detected.context,
        userData,
        userData.userId,
        token
      )
      return answer
    }
    case 'Analyze Transactions': {
      // Get the preliminary answer from handleAnalyzeTransactions.
      const answer = await handleAnalyzeTransactions(
        detected,
        userData,
        transactions
      )

      return answer
    }
    case 'Investment': {
      // Placeholder function. Replace with your implementation.
      // Get the preliminary answer from handleAnalyzeTransactions.
      const answer = await generateInvestmentAdvice(
        detected.query,
        detected.context,
        userData
      )

      return answer
    }

    case 'Product Assistance': {
      // Placeholder function. Replace with your implementation.
      // Get the preliminary answer from handleAnalyzeTransactions.
      const answer = await generateProductInformation(
        detected.query,
        detected.context,
        userData
      )

      return answer
    }
    case 'General Chat': {
      const answer = await handleGeneralChat(detected)

      return answer
    }
    default:
      return 'Unknown intent detected.'
  }
}
