import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from 'langchain/prompts';
import { LLMChain } from 'langchain/chains';
import dotenv from "dotenv";
dotenv.config();

// Instantiate the Gemini model
const llm = new ChatGoogleGenerativeAI({
    model: "gemini-3.1-flash-lite",
    temperature: 0.7,
    maxOutputTokens: 2048,
    apiKey: process.env.GEM_API,
});

// Define a prompt template for generating the financial summary


// Create an LLMChain with the Gemini model and prompt template

// Function to generate the financial summary
async function generateFinancialSummary(user, userData, transactions, investments) {
    const prompt = new PromptTemplate({
        inputVariables: ["user", "user_data", "transactions", "investments"],
        template: `
    # Financial Analysis Report
    
    **User Profile:**
    {user}
    {user_data}
    
    **Transactions:**
    {transactions}
    
    **Investments:**
    {investments}
    
    Do not give any word extra only your analysis and do not put any recommendations give pure analysis, try giving mathematical breakdown of each thing
    Based on the above data, provide a personalized financial summary in Markdown format. Give in points
    Do not give userId in response and also address the user as you
    `,
    });

    const chain = new LLMChain({
        llm: llm,
        prompt: prompt,
    });
    // Format the data as strings for the prompt
    const userDataStr = Object.entries(userData)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const userStr = Object.entries(user)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const transactionsStr = transactions.map((tx, index) =>
        `**Transaction ${index + 1}:**
  - **Title:** ${tx.title}
  - **Amount:** ₹${tx.amount}
  - **Category:** ${tx.category}
  - **Payment Method:** ${tx.paymentMethod}
  - **Type:** ${tx.type}
  - **Description:** ${tx.description}
  - **Date:** ${tx.date}`
    ).join("\n\n");

    const investmentsStr = investments
        .map(inv => `- **${inv.code}: ₹${inv.amount}**`)
        .join("\n");

    // Run the chain to generate the summary
    const summary = await chain.invoke({
        user: userStr,
        user_data: userDataStr,
        transactions: transactionsStr,
        investments: investmentsStr,
    });

    console.log(summary.text);
    return summary.text;
}

async function generateRecommendation(user, userData, transactions, investments) {
    const prompt = new PromptTemplate({
        inputVariables: ["user", "user_data", "transactions", "investments"],
        template: `
    # Financial Analysis Report
    
    **User Profile:**
    {user}
    {user_data}
    
    **Transactions:**
    {transactions}
    
    **Investments:**
    {investments}
    
    Do not give any word extra other than recommendation points and do not put any analysis give pure analysis, try giving reason behind your analysis.
    Based on the above data, provide a personalized financial recommendations in Markdown format. Give in points
    Do not give userId in response and also address the user as you
    `,
    });

    const chain = new LLMChain({
        llm: llm,
        prompt: prompt,
    });
    // Format the data as strings for the prompt
    const userDataStr = Object.entries(userData)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const userStr = Object.entries(user)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const transactionsStr = transactions.map((tx, index) =>
        `**Transaction ${index + 1}:**
  - **Title:** ${tx.title}
  - **Amount:** ₹${tx.amount}
  - **Category:** ${tx.category}
  - **Payment Method:** ${tx.paymentMethod}
  - **Type:** ${tx.type}
  - **Description:** ${tx.description}
  - **Date:** ${tx.date}`
    ).join("\n\n");

    const investmentsStr = investments
        .map(inv => `- **${inv.code}: ₹${inv.amount}**`)
        .join("\n");

    // Run the chain to generate the summary
    const summary = await chain.invoke({
        user: userStr,
        user_data: userDataStr,
        transactions: transactionsStr,
        investments: investmentsStr,
    });

    console.log(summary.text);
    return summary.text;
}

async function savingAdvisor(user, userData, transactions, investments) {
    const prompt = new PromptTemplate({
        inputVariables: ["user", "user_data", "transactions", "investments"],
        template: `
    # Financial Analysis Report
    
    **User Profile:**
    {user}
    {user_data}
    
    **Investments:**
    {investments}

        - Use the 50/30/20 Rule framework
      tier1_cities = [
    "Mumbai", "Delhi", "Bengaluru", "Chennai", "Kolkata",
    "Hyderabad", "Pune", "Ahmedabad", "Gurugram", "Noida"
]

tier2_cities = [
    "Jaipur", "Lucknow", "Chandigarh", "Indore", "Kochi",
    "Nagpur", "Coimbatore", "Bhubaneswar", "Vadodara", "Visakhapatnam"
]

**Do Not Use Tables in markdown**

Give a proper financial plan for user to manage their monthly finances in detail, give in markdown format using mathematical Expressions and Bullet Points

If the user asks the expenses planner specifying the city:
- If it exists in tier1_cities, give the budget plan according to a tier 1 city in India
- If it exists in tier2_cities, give the budget plan according to a tier 2 city in India
- Else give the expenses according to a tier3 city in India

If the user does not specify the city give the a planner according to the tier2 city and ask - "If you need a planner according to your location, please specify the city"


    `,
    });

    const chain = new LLMChain({
        llm: llm,
        prompt: prompt,
    });
    // Format the data as strings for the prompt
    const userDataStr = Object.entries(userData)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const userStr = Object.entries(user)
        .map(([key, value]) => `- **${key}:** ${value}`)
        .join("\n");

    const transactionsStr = transactions.map((tx, index) =>
        `**Transaction ${index + 1}:**
  - **Title:** ${tx.title}
  - **Amount:** ₹${tx.amount}
  - **Category:** ${tx.category}
  - **Payment Method:** ${tx.paymentMethod}
  - **Type:** ${tx.type}
  - **Description:** ${tx.description}
  - **Date:** ${tx.date}`
    ).join("\n\n");

    const investmentsStr = investments
        .map(inv => `- **${inv.code}: ₹${inv.amount}**`)
        .join("\n");

    // Run the chain to generate the summary
    const summary = await chain.invoke({
        user: userStr,
        user_data: userDataStr,
        transactions: transactionsStr,
        investments: investmentsStr,
    });

    console.log(summary.text);
    return summary.text;
}


export { generateFinancialSummary, generateRecommendation, savingAdvisor }