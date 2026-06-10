import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'
import { getSupabaseClient } from '../config/supabaseConfig.js'
import crypto from 'crypto'

config()

const extractionTemplate = `
You are an AI assistant designed to extract stock investment details from the user's current query and the chat history context.
Analyze the user's request and output a valid JSON string with the following fields:
- "code": string (The stock ticker/symbol or company name being invested in, converted to uppercase, e.g., "TCS", "RELIANCE", "AAPL", "GOOGL")
- "amount": number (The amount of money being invested in the stock as a positive number, e.g., 5000)

If you cannot extract both the stock code/name and the investment amount, return a JSON object with an error field like:
{{ "error": "Could not find a valid stock name/symbol or investment amount in your message." }}

Output MUST be a valid JSON string, without any markdown code block formatting (do not wrap in \`\`\`json or similar).

Context:
{context}

Query:
{query}
`

const extractionPrompt = new PromptTemplate({
  template: extractionTemplate,
  inputVariables: ['context', 'query']
})

const extractionChain = new LLMChain({
  llm: gemini,
  prompt: extractionPrompt
})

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

export async function handleAddStockInvestment (query, context, userData, userId, token) {
  try {
    // Call the extraction chain
    const result = await extractionChain.call({
      context,
      query
    })
    
    const sanitized = sanitizeResponse(result.text)
    const stockData = JSON.parse(sanitized)
    
    if (stockData.error) {
      return stockData.error
    }

    const stocksTable = process.env.SUPABASE_STOCKS_TABLE || 'stocks'
    const transactionsTable = process.env.SUPABASE_TRANSACTIONS_TABLE || 'transactions'
    const usersTable = process.env.SUPABASE_USERS_TABLE || 'users'

    // Dynamically get authorized Supabase client
    const supabase = getSupabaseClient(token)

    // 1. Insert stock investment
    const { data: stockResponse, error: stockError } = await supabase
      .from(stocksTable)
      .insert([
        {
          id: crypto.randomUUID(),
          userId: userId,
          code: stockData.code,
          amount: Number(stockData.amount)
        }
      ])
      .select()
      .single()

    if (stockError) {
      console.error('Error inserting stock investment:', stockError)
      return `Failed to save the stock investment: ${stockError.message}`
    }

    // 2. Fetch current user profile to update balance
    const { data: userProfile, error: profileError } = await supabase
      .from(usersTable)
      .select('*')
      .eq('userId', userId)
      .single()

    if (profileError) {
      console.error('Error fetching user profile:', profileError)
      return `Stock investment added, but failed to fetch your profile to update balance: ${profileError.message}`
    }

    let currentBalance = Number(userProfile.moneyInPocket || 0)
    let newBalance = currentBalance - Number(stockData.amount)

    const { data: updateResponse, error: updateError } = await supabase
      .from(usersTable)
      .update({ moneyInPocket: String(newBalance) })
      .eq('id', userProfile.id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating user balance:', updateError)
      return `Stock investment added, but failed to deduct the amount from your wallet balance: ${updateError.message}`
    }

    // 3. Record corresponding investment transaction
    const { error: txError } = await supabase
      .from(transactionsTable)
      .insert([
        {
          id: crypto.randomUUID(),
          userId: userId,
          title: `Invested in ${stockData.code}`,
          amount: Number(stockData.amount),
          category: 'Investment',
          paymentMethod: 'BankTransfer',
          type: 'transfer',
          description: `Stock purchase of ${stockData.code} via Chatbot`,
          date: new Date().toISOString()
        }
      ])

    if (txError) {
      console.error('Error recording investment transaction:', txError)
      // We don't fail the request since the investment was already successful
    }

    return `Successfully invested in stock!
- **Stock Ticker:** ${stockData.code}
- **Amount Invested:** ₹${stockData.amount}
- **Payment Method:** BankTransfer
- **Transaction Logged:** "Invested in ${stockData.code}"

Your new wallet balance is **₹${newBalance}**.`
  } catch (error) {
    console.error('Error in handleAddStockInvestment:', error)
    return `An error occurred while adding the stock investment: ${error.message}`
  }
}
