import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'
// Import Tavily search tool
import { TavilySearchResults } from '@langchain/community/tools/tavily_search'

config()

/** Step 1: Generate a Search Query from Investment Query and Context **/

// Prompt template to generate a concise search query.
const searchQueryTemplate = `
You are an assistant that creates effective search queries for retrieving the latest stock market data and news.
Given the following investment query and context, generate a generalized Google search query that can be easily searched.
Do not include any symbols such as single quotes, double quotes, commas, periods, or any other formatting characters.
Investment Query: {query}
Context: {context}
Output:`

const searchQueryPrompt = new PromptTemplate({
  template: searchQueryTemplate,
  inputVariables: ['query', 'context']
})

// LLM chain to generate the search query.
const searchQueryChain = new LLMChain({
  llm: gemini,
  prompt: searchQueryPrompt
})

/** Step 2: Fetch Real-Time Data using Tavily Search Tool **/
const tavilyApiKey = process.env.TAVILY_API_KEY || process.env.TRAVILY_KEY
const tavilySearch = tavilyApiKey
  ? new TavilySearchResults({
      maxResults: 4,
      apiKey: tavilyApiKey
    })
  : null

/** Step 3: Generate Final Investment Advice **/

// Prompt template to generate investment advice using query, context, and search results.
const investmentAdviceTemplate = `
You are a financial assistant chatbot. You can provide real-time stock market and investment data by using search results and user data. Do not ask data sources from the user. If you do not have enough data give the data sources
You are provided with:
- **Investment Query:** {query}
- **Context:** {context}
- **Search Results:** {search_results}
- **User Data:** {user_data}

Analyze the search results and provide investment advice based on the query and context.
Do not give any disclaimer
All urls in the search results must be listed below the answer as sources
Output:`
const investmentAdvicePrompt = new PromptTemplate({
  template: investmentAdviceTemplate,
  inputVariables: ['query', 'context', 'search_results', 'user_data']
})

// LLM chain to generate the final investment advice.
const investmentAdviceChain = new LLMChain({
  llm: gemini,
  prompt: investmentAdvicePrompt
})

/** Main Function: generateInvestmentAdvice **/
// This function ties all the pieces together.
export async function generateInvestmentAdvice (query, context, user_data) {
  try {
    // Step 1: Generate the search query.
    const searchQueryOutput = await searchQueryChain.call({ query, context })
    const searchQuery = searchQueryOutput.text.trim()
    console.log('Generated Search Query:', searchQuery)

    // Step 2: Use Tavily Search when key is available.
    let searchResultObj = []
    if (tavilySearch) {
      searchResultObj = await tavilySearch.invoke({ input: searchQuery })
      console.log('Tavily Search Result Object:', searchResultObj)
    } else {
      console.warn(
        'TAVILY_API_KEY not set. Continuing without real-time web search results.'
      )
    }
    // Step 3: Generate the final investment advice using query, context, and search results.
    const adviceOutput = await investmentAdviceChain.call({
      query,
      context,
      search_results: JSON.stringify(searchResultObj),
      user_data: JSON.stringify(user_data)
    })

    console.log('Generated Investment Advice:', adviceOutput.text)
    return adviceOutput.text
  } catch (error) {
    console.error('Error generating investment advice:', error)
    return { error: 'Failed to generate investment advice.' }
  }
}
