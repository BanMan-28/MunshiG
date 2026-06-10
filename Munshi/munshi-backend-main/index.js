import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import { runAgent } from './ChatAgent.js'
import {
  generateFinancialSummary,
  generateRecommendation,
  savingAdvisor
} from './expenseAnalysis.js'

const app = express()
const port = process.env.PORT || 3000

// Enable CORS for all origins
app.use(cors())

// Middleware to parse JSON bodies
app.use(express.json())

// Use morgan middleware for logging HTTP requests
app.use(morgan('dev'))

// Basic route
app.get('/', (req, res) => {
  res.send('Hello, World!')
})

function convertDataToString (data) {
  // Keys to exclude from the output
  const keysToExclude = new Set([
    'userId',
    '$id',
    '$createdAt',
    '$updatedAt',
    '$permissions',
    '$databaseId',
    '$collectionId'
  ])

  // Map each data entry to a formatted string
  const formattedEntries = data.map(entry => {
    let entryStr = ''
    for (const [key, value] of Object.entries(entry)) {
      if (!keysToExclude.has(key)) {
        entryStr += `${key}: ${value}\n`
      }
    }
    // Remove any trailing newline and return the formatted entry
    return entryStr.trim()
  })

  // Join all formatted entries with a separator for readability
  return formattedEntries.join('\n\n--------------------\n\n')
}

// POST route to receive userData and transactions
app.post('/chat', async (req, res) => {
  const { userData, transactions } = req.body.user

  const { question, chat_history, language } = req.body

  // Validate that both userData and transactions are provided
  if (!userData || !transactions) {
    return res
      .status(400)
      .json({ error: 'Missing userData or transactions in request body.' })
  }

  // Extract auth token to delegate database write access securely
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  const chatResponse = await runAgent(
    question,
    userData,
    convertDataToString(transactions),
    convertDataToString(chat_history),
    language,
    token
  )

  // Send a JSON response back to the client
  return res.status(200).json(chatResponse)
})

app.post('/summary', async (req, res) => {
  try {
    const { user, userData, transactions, stocks } = req.body.user

    const response = await generateFinancialSummary(
      user,
      userData,
      transactions,
      stocks
    )

    res.status(200).json({
      answer: response
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({
      answer: 'jdhkjfh'
    })
  }
})

app.post('/analysis', async (req, res) => {
  try {
    const { user, userData, transactions, stocks } = req.body.user

    console.log(req.body)

    const response = await generateRecommendation(
      user,
      userData,
      transactions,
      stocks
    )

    res.status(200).json({
      answer: response
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({
      answer: 'jdhkjfh'
    })
  }
})

app.post('/saving', async (req, res) => {
  try {
    const { user, userData, transactions, stocks } = req.body.user

    console.log(req.body)

    const response = await savingAdvisor(user, userData, transactions, stocks)

    res.status(200).json({
      answer: response
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({
      answer: 'jdhkjfh'
    })
  }
})

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
