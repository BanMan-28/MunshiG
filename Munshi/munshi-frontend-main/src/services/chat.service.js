// fetchUserData.js
import axiosInstance from "../configs/axios.config";
import { supabase } from "../configs/supabase.config";

export const getChatResponse = async (user, input, messages, language) => {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        const response = await axiosInstance.post(
            "/chat", 
            { user, question: input, chat_history: messages, language },
            {
                headers: {
                    Authorization: token ? `Bearer ${token}` : ""
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};

export const getAnalysis = async (user) => {
    try {
        const response = await axiosInstance.post("/summary", { user });
        return response.data;
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};

export const getAdvice = async (user) => {
    try {
        const response = await axiosInstance.post("/analysis", { user });
        return response.data;
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};

export const getSavingAdvice = async (user) => {
    try {
        const response = await axiosInstance.post("/saving", { user });
        return response.data;
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};
