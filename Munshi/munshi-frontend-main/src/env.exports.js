export const frontendUrl = import.meta.env.VITE_FRONTEND_URL;
export const backendUrl = import.meta.env.VITE_BACKEND_URL;

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Table names are configurable so existing schema names can be reused.
export const usersTable = import.meta.env.VITE_SUPABASE_USERS_TABLE || "users";
export const transactionsTable = import.meta.env.VITE_SUPABASE_TRANSACTIONS_TABLE || "transactions";
export const chatHistoryTable = import.meta.env.VITE_SUPABASE_CHAT_TABLE || "chat_history";
export const stocksTable = import.meta.env.VITE_SUPABASE_STOCKS_TABLE || "stocks";
