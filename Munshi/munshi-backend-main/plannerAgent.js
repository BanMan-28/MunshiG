import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { initializeAgentExecutorWithOptions } from 'langchain/agents';
import { DuckDuckGoSearch } from "@langchain/community/tools/duckduckgo_search";
import { Tool } from 'langchain/tools';
import dotenv from "dotenv";
dotenv.config();

// Instantiate a separate Gemini model for stock market queries
const llmStockMarket = new ChatGoogleGenerativeAI({
    model: "gemini-3.1-flash-lite",
    temperature: 0.7,
    maxOutputTokens: 2048,
    apiKey: process.env.GEM_API,
});

// Instantiate the DuckDuckGo search tool for stock market info
const stockMarketSearchTool = new DuckDuckGoSearch({
    maxResults: 5, // Increase max results for more detailed info if needed
});

// Function to generate a system prompt tailored for stock market queries
const plannerAgentToolPrompt = (userInput) => {
    return `You are a financial advisor specializing in saving advice using the 50/30/20 rule framework.
    you have been given the following user data 
    
    **User Query**
    ${userInput}.
    Use the following instructions to guide your response based on the user's location:

**City Classification:**
- **Tier 1 Cities:** Mumbai, Delhi, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Gurugram, Noida.
- **Tier 2 Cities:** Jaipur, Lucknow, Chandigarh, Indore, Kochi, Nagpur, Coimbatore, Bhubaneswar, Vadodara, Visakhapatnam.
- **Tier 3 Cities:** Any cities not listed above.

**Instructions:**
1. **If the user’s query includes a city:**
   - **Tier 1:** If the specified city is in the Tier 1 list, provide a budget plan tailored for a Tier 1 city in India.
   - **Tier 2:** If the specified city is in the Tier 2 list, provide a budget plan tailored for a Tier 2 city in India.
   - **Tier 3:** If the specified city is not in either Tier 1 or Tier 2, provide a budget plan based on Tier 3 city norms in India.
2. **If the user does NOT specify a city:**
   - Provide a budget plan using Tier 2 city standards.
   - End your response by asking: "If you need a planner according to your location, please specify the city."

**Budget Plan Framework (50/30/20 Rule):**
- **50% Needs:** Allocate 50% of income for essential expenses (rent, groceries, utilities, etc.).
- **30% Wants:** Allocate 30% of income for discretionary spending (dining, entertainment, etc.).
- **20% Savings/Debt:** Allocate 20% of income towards savings or debt repayment.

When answering, ensure your response:
- Is clear and concise.
- Uses headings, bullet points, or numbered lists for readability.
- Tailors the advice specifically to the user's city category based on the information provided.


`;
};

// Main function to run the stock market agent
export const runplannerAgent = async (userInput) => {
    try {
        const systemPrompt = generateplannerAgentPrompt(userInput);

        const agentExecutor = await initializeAgentExecutorWithOptions(
            [stockMarketSearchTool],
            llmStockMarket,
            {
                agentType: 'zero-shot-react-description',
                verbose: true,
                maxIterations: 2
            }
        );

        const result = await agentExecutor.invoke({
            input: systemPrompt
        });

        return result.output;
    } catch (error) {
        console.error("Error running stock market agent:", error);
        throw error;
    }
};

class plannerAgentToolClass extends Tool {
    name = "plannerAgentTool";
    description = "Applies 50-30-20 rule for better financial advice";

    async _call(input) {
        try {
            // Call the stock market agent with the user's query
            const result = await runStockMarketAgent(input);
            return result;
        } catch (error) {
            throw new Error("PlannerAgentTool encountered an error: " + error.message);
        }
    }
}

export const plannerAgentTool = new StockMarketAgentToolClass()
