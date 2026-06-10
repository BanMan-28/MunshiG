import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { FaMicrophone, FaRobot, FaUser } from "react-icons/fa";
import { IoVolumeHigh } from "react-icons/io5";
import { getChatResponse } from "../../services/chat.service";
import { useSelector, useDispatch } from "react-redux";
import MarkDownRenderer from "../UI/MarkdownRenderer";
import RemoveMarkdown from "remove-markdown";
import { addMessageToChatHistory, fetchUserTransactions, getUserData, fetchUserInvestments } from "../../services/database.service";
import { setTransactions, setUserData, setStocks } from "../../store/slices/userSlice";

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { content: "Hello! How can I help you?", sender: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isListening, setIsListening] = useState(false);

    const language = useSelector((state) => state.ui.language);
    const user = useSelector((state) => state.user);
    const dispatch = useDispatch();

    const recognitionRef = useRef(null);
    const transcriptRef = useRef("");
    const sendRef = useRef(null);

    const sendMessage = async () => {
        if (!input.trim()) return;
        const newMessage = { content: input, sender: "user", date: new Date().toISOString() };
        const added = await addMessageToChatHistory(newMessage, user.user.$id);
        if (!added) return;
        setMessages([...messages, newMessage, { content: "Thinking...", sender: "bot" }]);
        setInput("");

        try {
            const response = await getChatResponse(user, input, messages, language);
            const resMessage = { content: response.answer, sender: "bot", date: new Date().toISOString() };

            // Assuming you want to add the response to the chat history as well
            const added2 = await addMessageToChatHistory(resMessage, user.user.$id);
            if (!added2) return;

            setMessages((prev) => [...prev.slice(0, -1), resMessage]);

            if (response.transactionAdded) {
                // Fetch and update transactions list
                const updatedTransactions = await fetchUserTransactions(user.user.$id);
                if (updatedTransactions) {
                    dispatch(setTransactions(updatedTransactions));
                }
                // Fetch and update user profile (balance)
                const profileResponse = await getUserData(user.user.$id);
                if (profileResponse && profileResponse.documents.length > 0) {
                    dispatch(setUserData(profileResponse.documents[0]));
                }
                // Fetch and update stocks portfolio
                const updatedStocks = await fetchUserInvestments(user.user.$id);
                if (updatedStocks) {
                    dispatch(setStocks(updatedStocks));
                }
            }
        } catch (error) {
            console.error("Error in sendMessage:", error);
            const errorMessage = {
                content: "I'm having trouble connecting right now. Please try again in a few moments.",
                sender: "bot",
                date: new Date().toISOString()
            };
            setMessages((prev) => [...prev.slice(0, -1), errorMessage]);
        }
    };

    const toggleVoiceInput = () => {
        if (!isListening) {
            if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const recognition = new SpeechRecognition();
                recognition.lang = "en-US";
                recognition.continuous = false;
                recognition.interimResults = false;

                recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    transcriptRef.current = transcript;
                    setInput(transcript);
                };

                recognition.onerror = (event) => {
                    console.error("Speech recognition error:", event.error);
                    setIsListening(false);
                };

                recognition.onend = () => {
                    setIsListening(false);
                    if (transcriptRef.current.trim() !== "") {
                        sendRef.current.click();
                    }
                };

                recognition.start();
                recognitionRef.current = recognition;
                setIsListening(true);
            } else {
                console.error("Speech recognition not supported in this browser.");
            }
        } else {
            recognitionRef.current.stop();
        }
    };

    const speakText = (text) => {
        // Remove markdown formatting from text
        const plainText = RemoveMarkdown(text);
        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);

        let voices = window.speechSynthesis.getVoices();
        // If voices aren't immediately available, listen for the voiceschanged event
        if (!voices.length) {
            window.speechSynthesis.onvoiceschanged = () => {
                voices = window.speechSynthesis.getVoices();
                const maleVoice = voices.find(
                    (voice) => voice.name === "Microsoft Madhur Online (Natural) - Hindi (India)"
                ) || voices[0];
                utterance.voice = maleVoice;
                utterance.rate = 1.4;
                window.speechSynthesis.speak(utterance);
            };
        } else {
            const maleVoice = voices.find(
                (voice) => voice.name === "Microsoft Madhur Online (Natural) - Hindi (India)"
            ) || voices[0];
            utterance.voice = maleVoice;
            utterance.rate = 1.4;
            window.speechSynthesis.speak(utterance);
        }
    };

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    return (
        <motion.div
            className="bg-white  p-4 rounded shadow hover:shadow-lg transition-shadow duration-300 flex flex-col font-sans text-sm text-center overflow-x-hidden h-full"
        >
            <h1 className="text-3xl font-bold mb-4">Ask MunshiG</h1>

            <div className="flex-1 overflow-auto p-2 space-y-3" id="chatbot">
                {messages.map((msg, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: msg.sender === "user" ? 50 : -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className={`flex items-center text-lg font-light tracking-wide ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                        {msg.sender === "bot" && (
                            <FaRobot className="text-blue-500 mr-2" size={18} />
                        )}
                        <div
                            className={`p-2 px-5 rounded-lg ${msg.sender === "user"
                                ? "bg-blue-500 text-white text-right max-w-[60%]"
                                : "bg-gray-200 dark:bg-gray-700 text-black dark:text-white text-left max-w-[60%]"
                                }`}
                        >
                            <MarkDownRenderer message={msg.content} />
                        </div>
                        <IoVolumeHigh
                            className="ml-2 cursor-pointer text-gray-500 hover:text-gray-700"
                            size={18}
                            onClick={() => speakText(msg.content)}
                        />
                        {msg.sender === "user" && (
                            <FaUser className="text-blue-500 ml-2" size={18} />
                        )}
                    </motion.div>
                ))}
            </div>

            <div className="flex items-center gap-2 mt-3">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 border rounded p-2 text-lg bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                    onClick={sendMessage}
                    className="bg-blue-500 text-white p-2 w-[100px] rounded text-lg"
                    ref={sendRef}
                >
                    Send
                </button>
                <button
                    onClick={toggleVoiceInput}
                    className="bg-gray-200 p-4 rounded cursor-pointer"
                >
                    {isListening ? "Stop Voice Input" : <FaMicrophone className="text-blue-500" size={18} />}
                </button>
            </div>

            {isSpeaking && (
                <button
                    onClick={stopSpeaking}
                    className="mt-3 bg-red-500 text-white p-2 rounded shadow"
                >
                    Stop Speaking
                </button>
            )}
        </motion.div>
    );
};

export default Chatbot;
