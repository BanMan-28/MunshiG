import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'

config()
// Define the prompt template for final markdown answer generation.
const finalAnswerTemplate = `
You are MunshiG, a financial assistant chatbot. You are provided with the following information:
- **Context:** {context}
- **Query:** {query}
- **Answer:** {answer}

Use Rupee as a currency.

Your task is to return the given answer exactly as provided, but reformat it in proper markdown format. Do not remove source URLs from the answer. Provide source links in bold and italic format.
Give Sources in bullet points in the following format: ***[Source Title](URL)***
The answer should strictly be in {language} language.
Do not modify, add, or remove any content from the answer.
Your only modifications should be to structure the answer in markdown and to format any links so that only the link title is visible while the URL remains hidden.
When formatting links, do not remove URLs. Format the link title in bold and italic using markdown syntax. For example, a link should be formatted as: [***Link Title***](URL).
Return only the final answer in markdown format.
`

// Create a PromptTemplate instance with the final answer template.
const finalAnswerPrompt = new PromptTemplate({
  template: finalAnswerTemplate,
  inputVariables: ['context', 'query', 'answer', 'language']
})

// Create the chain with the LLM and prompt template.
const finalAnswerChain = new LLMChain({
  llm: gemini,
  prompt: finalAnswerPrompt
})

// Function to generate the final markdown formatted answer based on context, query, and answer.
export async function generateMarkdownAnswer (context, query, answer, language) {
  try {
    const input = { context, query, answer, language }
    const result = await finalAnswerChain.call(input)
    return result.text
  } catch (error) {
    console.error('Error generating markdown answer:', error)
    return null
  }
}
