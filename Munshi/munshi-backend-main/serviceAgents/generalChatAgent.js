import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'

config()
// Define the prompt template for general chat responses.
const generalChatTemplate = `
You are MunshiG, a friendly and knowledgeable financial assistant chatbot. The user is engaging in general conversation. The conversation context and the query are provided below:
- **Context:** {context}
- **Query:** {query}

Instructions:
- If the user asks something out of financial scope, provide a small and relevant answer and add that "Kindly ask a question based on finances".
- If the user asks a financial question, provide a helpful and informative response.
- If the user asks something that is not clear, ask for clarification.
- If the user asks something that that is inappropriate, respond appropriately.
- Do not provide answers that are inappropriate, offensive, or harmful questions.


Please generate a friendly, engaging, and helpful response addressing the user's query.
`

// Create a PromptTemplate instance for general chat.
const generalChatPrompt = new PromptTemplate({
  template: generalChatTemplate,
  inputVariables: ['context', 'query']
})

// Create the chain with the LLM and general chat prompt.
const generalChatChain = new LLMChain({
  llm: gemini,
  prompt: generalChatPrompt
})

// Function to handle General Chat intent.
export async function handleGeneralChat (detected) {
  try {
    // Use the detected context and query.
    const input = {
      context: detected.context,
      query: detected.query
    }
    // Generate a preliminary plain text answer from the general chat chain.
    const answer = await generalChatChain.call(input)

    return answer.text
  } catch (error) {
    console.error('Error in handleGeneralChat:', error)
    return { error: 'Failed to process general chat.' }
  }
}
