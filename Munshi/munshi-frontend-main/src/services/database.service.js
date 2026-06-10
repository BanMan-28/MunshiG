import { supabase } from "../configs/supabase.config";
import { usersTable, transactionsTable, chatHistoryTable, stocksTable } from "../env.exports";

function normalizeRow(row) {
    if (!row) return row;
    return {
        ...row,
        $id: row.id,
    };
}

async function saveUserData(data) {
    try {
        const { data: response, error } = await supabase
            .from(usersTable)
            .insert([
                {
                    id: crypto.randomUUID(),
                    userId: data.userId,
                    dob: data.dob,
                    monthlyIncome: data.monthlyIncome,
                    monthlyBudget: data.monthlyBudget,
                    type: data.type,
                    moneyInPocket: data.moneyInPocket,
                },
            ])
            .select()
            .single();

        if (error) throw error;
        console.log("User saved successfully:", response);
    } catch (error) {
        console.error("Error saving user:", error);
    }
}

async function getUserData(userId) {
    try {
        const { data: response, error } = await supabase
            .from(usersTable)
            .select("*")
            .eq("userId", userId);

        if (error) throw error;
        console.log("User retrieved successfully:", response);
        return {
            documents: (response || []).map(normalizeRow),
        };
    } catch (error) {
        console.error("Error retrieving user:", error);
        return false;
    }
}

export async function fetchUserTransactions(userId) {
    try {
        const { data: response, error } = await supabase
            .from(transactionsTable)
            .select("*")
            .eq("userId", userId)
            .order("date", { ascending: false });

        if (error) throw error;
        return (response || []).map(normalizeRow);
    } catch (error) {
        console.error("Error fetching transactions:", error);
        return false;
    }
}

export const addTransaction = async (transactionData, userId) => {
    try {
        const { data: response, error } = await supabase
            .from(transactionsTable)
            .insert([
                {
                    id: crypto.randomUUID(),
                    ...transactionData,
                    userId,
                },
            ])
            .select()
            .single();

        if (error) throw error;
        return normalizeRow(response);
    } catch (error) {
        console.error("Error adding transaction:", error);
        return false;
    }
};

export const updateUserBalance = async (documentId, balance) => {
    try {
        const { data: response, error } = await supabase
            .from(usersTable)
            .update({
                moneyInPocket: balance,
            })
            .eq("id", documentId)
            .select()
            .single();

        if (error) throw error;
        console.log(`Balance updated successfully. New Balance: ${balance}`);
        return normalizeRow(response);
    } catch (error) {
        console.error("Error updating balance:", error);
        return error;
    }
};

export const addMessageToChatHistory = async (messageData, userId) => {
    try {
        const { data: response, error } = await supabase
            .from(chatHistoryTable)
            .insert([
                {
                    id: crypto.randomUUID(),
                    ...messageData,
                    userId,
                },
            ])
            .select()
            .single();

        if (error) throw error;
        return normalizeRow(response);
    } catch (error) {
        console.error("Error adding message to chatHistory:", error);
        return false;
    }
};

export const addStockInvestment = async (stockData, userId) => {
    try {
        const { data: response, error } = await supabase
            .from(stocksTable)
            .insert([
                {
                    id: crypto.randomUUID(),
                    userId,
                    code: stockData.code,
                    amount: Number(stockData.amount),
                },
            ])
            .select()
            .single();

        if (error) throw error;
        return normalizeRow(response);
    } catch (error) {
        console.error("Error adding stock investment:", error);
        return false;
    }
};

export async function fetchUserInvestments(userId) {
    try {
        console.log("User ID" + userId);
        const { data: response, error } = await supabase
            .from(stocksTable)
            .select("*")
            .eq("userId", userId);

        if (error) throw error;
        return (response || []).map(normalizeRow);
    } catch (error) {
        console.error("Error fetching transactions:", error);
        return false;
    }
}

export { saveUserData, getUserData };