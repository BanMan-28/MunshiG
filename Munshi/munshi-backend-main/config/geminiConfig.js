import { config } from 'dotenv'
config()
import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
export const gemini = new ChatGoogleGenerativeAI({
  model: 'gemini-3.1-flash-lite',
  apiKey: process.env.GEM_API || process.env.GEMINI_API_KEY
})

