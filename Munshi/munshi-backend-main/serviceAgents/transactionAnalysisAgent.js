import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'

config()
// Define the prompt template for answer generation.
// All literal curly braces in the JSON examples are escaped by doubling them.
const answerTemplate = `
You are a financial assistance expert MunshiG. You are provided with the following information:
- User Data: {user_data}
- Transactions: {transactions}
- Context: {context}
- Query: {query}

Based on the provided details, generate a clear, concise, and personalized answer to the user's query.
The user doesnot share any information, the information is coming from the platform database.
Do not generate any answer out of context and ensure that the response is relevant to the user's financial situation.
Do not simulate any transactions or make any changes to the user's account.
Your answer should reference the conversation context and use the user data and transactions if applicable.
`

// Create a PromptTemplate instance with the answer template.
const answerPrompt = new PromptTemplate({
  template: answerTemplate,
  inputVariables: ['user_data', 'transactions', 'context', 'query']
})

// Create the chain with the LLM and prompt template.
const answerChain = new LLMChain({
  llm: gemini,
  prompt: answerPrompt
})

// Function to generate the final answer based on user_data, transactions, context, and query.
export async function generateFinalAnswer (
  user_data,
  transactions,
  context,
  query
) {
  try {
    // Convert arrays (userData and transactions) to JSON strings for clarity.
    const input = {
      user_data: user_data,
      transactions: transactions,
      context,
      query
    }
    console.log('Input to generate final answer:', input)
    const result = await answerChain.call(input)
    return result.text
  } catch (error) {
    console.error('Error generating final answer:', error)
    return null
  }
}

// Function to handle Analyze Transactions intent using LLM to generate an answer.
export async function handleAnalyzeTransactions (
  detected,
  userData,
  transactions
) {
  try {
    // Extract context and query from the detected object.
    const context = detected.context
    const query = detected.query

    // Generate a final answer using the provided userData, transactions, context, and query.
    const answer = await generateFinalAnswer(
      userData,
      transactions,
      context,
      query
    )
    console.log('Transaction Analysis Answer: ', answer)
    return answer
  } catch (error) {
    console.error('Error in handleAnalyzeTransactions:', error)
    return { error: 'Failed to analyze transactions and generate answer.' }
  }
}
