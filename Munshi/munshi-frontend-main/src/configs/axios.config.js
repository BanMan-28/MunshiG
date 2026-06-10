// axiosConfig.js
import axios from "axios";
import { backendUrl } from "../env.exports";

const axiosInstance = axios.create({
    baseURL: backendUrl, // Replace with your backend URL
    headers: {
        "Content-Type": "application/json",
    },
});

export default axiosInstance;
