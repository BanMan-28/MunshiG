# 🪙 MunshiG (Munshiji) — AI Personal Finance Assistant

MunshiG is a premium, AI-powered personal finance assistant designed to help users manage their money, track transactions, analyze spending habits, and get tailored investment advice. By leveraging advanced language models (Gemini Flash) and modern database orchestration (Supabase), MunshiG provides localized, contextual, and real-time financial suggestions.

---

## 🚀 Key Features

1. **AI Chatbot ("Ask MunshiG")**:
   - **Intent Classifier**: Parses chat history and queries to determine intent (General Chat, Transactions Analysis, Add Transaction, Investment, Product Assistance).
   - **Interactive Voice Features**: Employs Speech Recognition (STT) for voice input and Web Speech Synthesis (TTS) with a localized Hindi-English audio reader.
   - **Agent Routing**: Routes queries to specialized sub-agents based on the detected intent.

2. **Smart Transaction Management**:
   - Track Income, Expenses, Transfers, and Refunds.
   - Automatic pocket balance updates upon adding transactions.
   - Configured categories (Groceries, Rent, Utilities, Dining, Shopping, Healthcare, Savings, Investments).

3. **Stocks & Investments Portfolio**:
   - Log investments in major Indian stocks (RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK, HINDUNILVR).
   - Visualize stock holdings directly within the user workspace.

4. **Multi-Dimensional Financial Analytics**:
   - **Category Distribution**: Expense proportions mapped out in real time.
   - **Income vs. Expenses**: Comparative analytics to evaluate savings margins.
   - **Expense Radar Analysis**: Radial grid tracking behavior across Rent, Groceries, Utilities, Entertainment, Transport, Healthcare, and others.
   - **Net Worth Distribution**: Donut breakdown of liquid cash vs. invested stocks.

5. **Advanced Financial Reports & City-Tier Budgeting**:
   - **50/30/20 Savings Rule**: Dynamic budgeting breaking down needs (50%), wants (30%), and savings (20%).
   - **City-Tier Classification**: Custom plans generated based on city categories (Tier 1: Mumbai, Delhi, Bengaluru, etc.; Tier 2: Jaipur, Lucknow, Indore, etc.; Tier 3: others).
   - Print-ready PDF report export layouts.

---

## 🛠️ Technology Stack & Dependencies

### Frontend (Single-Page App)
* **Framework**: React 19 (bootstrapped with Vite & ES Modules)
* **State Management**: Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
* **Styling**: TailwindCSS v4 & Custom CSS transitions
* **Animations**: Framer Motion (micro-animations, entrance effects, glassmorphic card overlays)
* **Visualization**: Chart.js (`react-chartjs-2`) & Recharts
* **Rich text**: React Markdown & remark-gfm (rendering LLM replies with inline tables, sources, and styling)
* **HTTP Client**: Axios (configured with customized default interceptors)

### Backend (API Server)
* **Runtime**: Node.js & Express
* **AI Framework**: LangChain (`@langchain/core`, `@langchain/community`)
* **LLM Engine**: Google Generative AI (Gemini 1.5 Flash / Gemini 2.0 Flash)
* **Search Tools**: Tavily API & DuckDuckGo Search (fetching real-time stock/product prices)
* **Request Logger**: Morgan (development-style HTTP logs)

### Database & Authentication
* **Platform**: Supabase (PostgreSQL engine)
* **Auth**: Google OAuth & user sessions via `@supabase/supabase-js`
* **Security**: Row Level Security (RLS) policies enforcing user isolation (users can only query/edit their own rows)

---

## 📁 Directory Structure

```text
MunshiG (Root Directory)
├── .env                              # Global/consolidated environment configuration
├── README.md                         # Project documentation
├── munshi-backend-main/              # Express backend application
│   ├── config/
│   │   └── geminiConfig.js           # Gemini model initialization
│   ├── serviceAgents/                # Specialized sub-agents (LLM chains)
│   │   ├── answerAgent.js            # Final answer formatting (Markdown & Rupee formatting)
│   │   ├── generalChatAgent.js       # Handles greetings & general conversation
│   │   ├── investmentAgent.js        # Stock market analytics (Tavily search)
│   │   ├── productAgent.js           # Product recommendations & shopping (Tavily search)
│   │   └── transactionAnalysisAgent.js # Transaction analysis (spending trends)
│   ├── ChatAgent.js                  # Primary chat coordinator (intent classifier)
│   ├── expenseAnalysis.js            # Standalone API services (financial summary, recommendation, saving advisor)
│   ├── index.js                      # Express server entry point & HTTP router
│   ├── plannerAgent.js               # Zero-shot agent using DuckDuckGo search for savings advice
│   ├── package.json                  # Backend dependencies and scripts
│   └── nodemon.json                  # nodemon configuration
├── munshi-frontend-main/             # Vite + React frontend application
│   ├── public/                       # Static assets
│   ├── src/
│   │   ├── assets/                   # Images and styles
│   │   ├── Components/               # Reusable UI elements & widgets
│   │   │   ├── BoardComponents/      # Dashboard widgets
│   │   │   │   ├── Analytics.jsx     # Financial charts (Pie charts)
│   │   │   │   ├── ProfileSummary.jsx # Current balance, budget, stock investor form
│   │   │   │   ├── StocksList.jsx    # Displays stocks portfolio
│   │   │   │   ├── TransactionForm.jsx # Add transaction form
│   │   │   │   └── Transactions.jsx  # Lists transactions, balance updater
│   │   │   ├── ChatBot/
│   │   │   │   └── Chatbot.jsx       # Chatbot interface with TTS and voice input
│   │   │   ├── UI/                   # Layout and design blocks
│   │   │   │   ├── Board.jsx         # Dashboard grid container
│   │   │   │   ├── HamburgerMenu.jsx # Responsive sidebar drawer
│   │   │   │   ├── Loader.jsx        # Stylized loader
│   │   │   │   ├── MarkdownRenderer.jsx # Markdown text formatter for Chat
│   │   │   │   ├── Popup.jsx         # Dialog modals
│   │   │   │   └── ToggleSwitch.jsx  # Configuration switches
│   │   │   ├── ProfileForm.jsx       # New user profile creation form
│   │   │   └── FinAnalytics.jsx      # Multi-dimensional analytics charts
│   │   ├── configs/                  # Service configurations (Supabase, Axios)
│   │   ├── pages/                    # React Router pages
│   │   │   ├── Home.jsx              # Google login and features introduction page
│   │   │   ├── Dashboard.jsx         # Main user workspace
│   │   │   ├── ExpenseAnalysis.jsx   # Standalone analytical report page
│   │   │   └── SavingAdvisor.jsx     # Savings advice plan view
│   │   ├── services/                 # API/DB layers (auth, chat, database)
│   │   │   ├── auth.service.js       # OAuth and session management
│   │   │   ├── chat.service.js       # Backend API calls
│   │   │   └── database.service.js   # Supabase CRUD calls
│   │   ├── store/                    # Redux Toolkit state
│   │   ├── App.jsx                   # React application router
│   │   ├── index.css                 # Main CSS file
│   │   ├── env.exports.js            # Environment exports mapping
│   │   └── main.jsx                  # React entry script
│   ├── vite.config.js                # Vite build options
│   └── package.json                  # Frontend dependencies and scripts
└── supabase/                         # Database scripts & configurations
    └── schema.sql                    # SQL migrations to initialize database tables, indexes, and RLS policies
```

---

## 🗄️ Database Schema & RLS Policies

The database is built on PostgreSQL inside **Supabase**. Security is enforced via PostgreSQL **Row Level Security (RLS)** using `auth.uid() = "userId"`.

### Tables Layout

#### 1. `users`
Tracks the personal onboarding details of users.
- `id` (uuid, Primary Key, defaults to `gen_random_uuid()`)
- `userId` (uuid, Foreign Key to `auth.users(id)` cascade)
- `dob` (date)
- `monthlyIncome` (numeric)
- `monthlyBudget` (numeric)
- `type` (text)
- `moneyInPocket` (numeric, default 0)
- `created_at` (timestamptz, default `now()`)

#### 2. `transactions`
Logs financial movements for each account.
- `id` (uuid, Primary Key, defaults to `gen_random_uuid()`)
- `userId` (uuid, Foreign Key to `auth.users(id)` cascade)
- `title` (text)
- `amount` (numeric)
- `category` (text)
- `paymentMethod` (text)
- `type` (text, checks: `income`, `expense`, `transfer`, `refund`)
- `description` (text)
- `date` (timestamptz, default `now()`)
- `created_at` (timestamptz, default `now()`)

#### 3. `chat_history`
Maintains records for chatbot context memory.
- `id` (uuid, Primary Key)
- `userId` (uuid, Foreign Key to `auth.users(id)` cascade)
- `content` (text)
- `sender` (text, checks: `user`, `bot`)
- `date` (timestamptz, default `now()`)
- `created_at` (timestamptz, default `now()`)

#### 4. `stocks`
Tracks investments.
- `id` (uuid, Primary Key)
- `userId` (uuid, Foreign Key to `auth.users(id)` cascade)
- `code` (text)
- `amount` (numeric, checks: `>= 0`)
- `created_at` (timestamptz, default `now()`)

*All tables include performance-optimized indexes targeting `userId` and sorting on `date` columns.*

---

## ⚙️ How the AI Chat Agent Works

```mermaid
graph TD
    UserQuery[User types query / sends speech] --> ChatAgent[ChatAgent.js]
    ChatAgent --> IntentDetect{Intent Detector Chain}
    
    IntentDetect -->|"General Chat"| GeneralChat[generalChatAgent.js]
    IntentDetect -->|"Analyze Transactions"| TxnAnalysis[transactionAnalysisAgent.js]
    IntentDetect -->|"Investment"| InvestAgent[investmentAgent.js]
    IntentDetect -->|"Product Assistance"| ProdAgent[productAgent.js]
    IntentDetect -->|"Add transaction"| AddTxn[Placeholder Output]
    
    InvestAgent --> SearchQuery[Generate Search Query]
    SearchQuery --> TavilySearch[Tavily Search Engine]
    TavilySearch --> LLMAdvise[LLM investment advice]
    
    ProdAgent --> ProductSearch[Generate Search Query]
    ProductSearch --> TavilyProdSearch[Tavily Product Search]
    TavilyProdSearch --> LLMProdAdvise[LLM product guide]
    
    GeneralChat --> AnswerFormatter[answerAgent.js]
    TxnAnalysis --> AnswerFormatter
    LLMAdvise --> AnswerFormatter
    LLMProdAdvise --> AnswerFormatter
    AddTxn --> AnswerFormatter
    
    AnswerFormatter --> FinalOutput[Render formatted Markdown in Rupee & language]
```

### Routing workflow:
1. **Classifier**: The system parses the context of the chat log and classifies it into one of the 5 intents.
2. **Context Passing**: User parameters, transaction records, and database variables are converted into a standardized layout.
3. **Web Search Enrichment**: For stocks and shopping items, **Tavily** retrieves web search results and compiles URLs to attach as footer sources.
4. **Answer Formatting**: The `answerAgent` uses Gemini to translate and reformat the final text. It keeps target URLs hidden inside bold-italic markdown link syntax (e.g. `[***Source***](URL)`).

---

## 🌐 API Reference

The backend runs on `http://localhost:3000` exposing the following JSON POST endpoints:

### 1. `POST /chat`
Contextual chatbot communication endpoint.
- **Request Body**:
  ```json
  {
    "user": {
      "userData": { ... },
      "transactions": [ ... ]
    },
    "question": "Can you check how much I spent on rent last month?",
    "chat_history": [ ... ],
    "language": "English"
  }
  ```
- **Response**:
  ```json
  {
    "answer": "### Monthly Summary..."
  }
  ```

### 2. `POST /summary`
Generates a structured, mathematically broken down text summary of profile assets, recent expenses, and stocks.
- **Request Body**: Same as user object structure.

### 3. `POST /analysis`
Generates pure recommendations based on transactions, detailing reasons for spending habits and optimization methods.

### 4. `POST /saving`
Generates structured savings plans using the 50/30/20 budget framework adjusted for Tier 1/2/3 Indian cities.

---

## 🛠️ Environment Configuration

Create a `.env` file at the root of the project (or copy to respective folder structures):

```env
# -------- Frontend (Vite) --------
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:3000

VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>

VITE_SUPABASE_USERS_TABLE=users
VITE_SUPABASE_TRANSACTIONS_TABLE=transactions
VITE_SUPABASE_CHAT_TABLE=chat_history
VITE_SUPABASE_STOCKS_TABLE=stocks

# -------- Backend (Node/Express) --------
PORT=3000

# Use either GEM_API or GEMINI_API_KEY
GEM_API=<your-google-gemini-api-key>
GEMINI_API_KEY=<your-google-gemini-api-key>

# Optional: enables live web results in investment advice
TAVILY_API_KEY=<your-tavily-search-api-key>
```

---

## 🏃 Setup and Installation

### 1. Database Setup
1. Log into your **Supabase Dashboard** and create a new project.
2. Under the SQL Editor, copy and run the contents of [supabase/schema.sql](file:///c:/Users/bansa/OneDrive/Desktop/MunshiG/supabase/schema.sql).
3. Enable **Google Authentication** in your Supabase Auth provider settings, and set the Redirect URL to your frontend address (e.g., `http://localhost:5173`).

### 2. Backend Installation
1. Navigate to the backend folder:
   ```bash
   cd munshi-backend-main
   ```
2. Create `.env` file using the environment keys listed above.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run in development mode (using Nodemon):
   ```bash
   npm run dev
   ```

### 3. Frontend Installation
1. Navigate to the frontend folder:
   ```bash
   cd ../munshi-frontend-main
   ```
2. Create `.env` file and set your Supabase URL, anon key, and frontend redirect variables.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and head to `http://localhost:5173`.
