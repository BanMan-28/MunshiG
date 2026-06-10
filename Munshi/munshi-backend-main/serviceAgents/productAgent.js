import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'
// Import TavilySearchResults from the community tools (adjust the import path if needed)
import { TavilySearchResults } from '@langchain/community/tools/tavily_search'

config()

/** Step 1: Generate a Search Query from Product Query and Context **/

// Prompt template to generate a concise search query for product recommendations.
const searchQueryTemplate = `
You are an assistant that generates effective search queries for retrieving real-time product information and buying guides.
Given the following product query and context, generate a generalized google search query that can be easily searched.
Do not include any symbols such as single quotes double quotes commas full-stops or any other formatting.
Return the search query as plain text without any leading or trailing symbols including quotes.
Example: best laptops under 50000 rupees in India
Product Query: {query}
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

// Create an instance of the Tavily Search tool.
const tavilySearch = new TavilySearchResults({
  maxResults: 4,
  apiKey: process.env.TRAVILY_KEY
})

/** Step 3: Generate Final Product Recommendation and Buying Guide **/

// Prompt template to generate product recommendation and buying guide using query, context, search results, and user data.
const productRecommendationTemplate = `
You are a product recommendation and buying guide assistant. You are provided with:
- **Product Query:** {query}
- **Context:** {context}
- **Search Results:** {search_results}
- **User Data:** {user_data}

Analyze the search results and provide clear, actionable product recommendations along with a buying guide tailored to the user's needs.
Do not provide any disclaimer.
All URLs in the search results must be listed below the recommendation as sources.
Output:`
const productRecommendationPrompt = new PromptTemplate({
  template: productRecommendationTemplate,
  inputVariables: ['query', 'context', 'search_results', 'user_data']
})

// LLM chain to generate the final product recommendation.
const productRecommendationChain = new LLMChain({
  llm: gemini,
  prompt: productRecommendationPrompt
})

/** Main Function: generateProductRecommendation **/
// This function ties all the pieces together.
export async function generateProductInformation (query, context, user_data) {
  try {
    // Step 1: Generate the search query.
    const searchQueryOutput = await searchQueryChain.call({ query, context })
    const searchQuery = searchQueryOutput.text.trim()
    console.log('Generated Search Query:', searchQuery)

    // Step 2: Use Tavily Search to fetch real-time product information.
    const searchResultObj = await tavilySearch.invoke({ input: searchQuery })
    console.log('Tavily Search Result Object:', searchResultObj)
    // Process the search results (for simplicity, convert to a JSON string)
    const searchResults = JSON.stringify(searchResultObj)
    console.log('Search Results:', searchResults)

    // Step 3: Generate the final product recommendation and buying guide.
    const recommendationOutput = await productRecommendationChain.call({
      query,
      context,
      search_results: searchResults,
      user_data: JSON.stringify(user_data)
    })

    console.log('Generated Product Recommendation:', recommendationOutput.text)
    return recommendationOutput.text
  } catch (error) {
    console.error('Error generating product recommendation:', error)
    return { error: 'Failed to generate product recommendation.' }
  }
}
