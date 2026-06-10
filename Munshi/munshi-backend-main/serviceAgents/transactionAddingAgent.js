import { PromptTemplate } from 'langchain/prompts'
import { LLMChain } from 'langchain/chains'
import { config } from 'dotenv'
import { gemini } from '../config/geminiConfig.js'
import { getSupabaseClient } from '../config/supabaseConfig.js'
import crypto from 'crypto'

config()

const extractionTemplate = `
You are an AI assistant designed to extract transaction details from the user's current query and the chat history context.
Analyze the user's request and output a valid JSON string with the following fields:
- "title": string (A short, descriptive name/title for the transaction, e.g., "Grocery shopping", "Uber ride", "Salary credit")
- "amount": number (The transaction amount as a positive number, e.g., 500)
- "category": string (Select the most appropriate category: "Groceries", "Rent", "Utilities", "Transportation", "Entertainment", "Dining", "Shopping", "Savings", "Investment", "Others")
- "paymentMethod": string (Select one: "Cash", "Card", "UPI", "Net Banking", or "Others" if unknown)
- "type": string (Select either "expense" or "income")
- "description": string (A short explanation, or empty string if not detailed)
- "date": string (The transaction date in YYYY-MM-DD format. Use the current date if not specified. Today's date is: {today})

If you cannot find a valid transaction details or amount, return a JSON object with an error field like:
{{ "error": "Could not find a valid transaction details or amount in your message." }}

Output MUST be a valid JSON string, without any markdown code block formatting (do not wrap in \`\`\`json or similar).

Context:
{context}

Query:
{query}
`

const extractionPrompt = new PromptTemplate({
  template: extractionTemplate,
  inputVariables: ['context', 'query', 'today']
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

export async function handleAddTransaction (query, context, userData, userId, token) {
  try {
    const todayStr = new Date().toISOString().split('T')[0]
    
    // Call the extraction chain
    const result = await extractionChain.call({
      context,
      query,
      today: todayStr
    })
    
    const sanitized = sanitizeResponse(result.text)
    const txData = JSON.parse(sanitized)
    
    if (txData.error) {
      return txData.error
    }

    const transactionsTable = process.env.SUPABASE_TRANSACTIONS_TABLE || 'transactions'
    const usersTable = process.env.SUPABASE_USERS_TABLE || 'users'

    // Dynamically get authorized Supabase client
    const supabase = getSupabaseClient(token)

    // Insert transaction
    const { data: txResponse, error: txError } = await supabase
      .from(transactionsTable)
      .insert([
        {
          id: crypto.randomUUID(),
          userId: userId,
          title: txData.title,
          amount: Number(txData.amount),
          category: txData.category,
          paymentMethod: txData.paymentMethod,
          type: txData.type,
          description: txData.description,
          date: txData.date
        }
      ])
      .select()
      .single()

    if (txError) {
      console.error('Error inserting transaction:', txError)
      return `Failed to save the transaction to the database: ${txError.message}`
    }

    // Get latest profile and update balance
    const { data: userProfile, error: profileError } = await supabase
      .from(usersTable)
      .select('*')
      .eq('userId', userId)
      .single()

    if (profileError) {
      console.error('Error fetching user profile:', profileError)
      return `Transaction added, but failed to fetch user profile to update the balance: ${profileError.message}`
    }

    let currentBalance = Number(userProfile.moneyInPocket || 0)
    let newBalance = currentBalance
    if (txData.type === 'income') {
      newBalance = currentBalance + Number(txData.amount)
    } else {
      newBalance = currentBalance - Number(txData.amount)
    }

    const { data: updateResponse, error: updateError } = await supabase
      .from(usersTable)
      .update({ moneyInPocket: String(newBalance) })
      .eq('id', userProfile.id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating user balance:', updateError)
      return `Transaction added, but failed to update your wallet balance: ${updateError.message}`
    }

    return `Successfully added ${txData.type} transaction:
- **Title:** ${txData.title}
- **Amount:** ₹${txData.amount}
- **Category:** ${txData.category}
- **Payment Method:** ${txData.paymentMethod}
- **Date:** ${txData.date}
- **Description:** ${txData.description || 'N/A'}

Your new wallet balance is **₹${newBalance}**.`
  } catch (error) {
    console.error('Error in handleAddTransaction:', error)
    return `An error occurred while adding the transaction: ${error.message}`
  }
}
