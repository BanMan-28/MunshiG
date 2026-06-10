import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaBars } from "react-icons/fa";
import ToggleSwitch from "./ToggleSwitch";
import { useSelector, useDispatch } from "react-redux";
import { setTheme, setLanguage, setIncognito } from "../../store/slices/uiSlice"; // Adjust the import path as needed

export default function HamburgerMenu({
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const dispatch = useDispatch();

    // Get values from Redux store
    const language = useSelector((state) => state.ui.language);
    const theme = useSelector((state) => state.ui.theme);
    const incognito = useSelector((state) => state.ui.incognito);

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative">
            {/* Hamburger Icon */}
            <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="p-2 bg-blue-600 rounded-full shadow-lg focus:outline-none"
            >
                <FaBars className="text-white text-2xl" />
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
                <motion.div
                    ref={menuRef}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 mt-2 bg-white text-black rounded-lg shadow-xl p-4 z-20"
                >
                    <div className="flex flex-col space-y-4">
                        {/* Chatbot Language Switch */}
                        <div className="flex items-center justify-between">
                            <span>Chatbot Language Switch</span>
                            <ToggleSwitch
                                option1="English"
                                option2="Hindi"
                                value={language}
                                onToggle={(newValue) => {
                                    dispatch(setLanguage(newValue));
                                }}
                            />
                        </div>
                        {/* Theme Switch */}
                        <div className="flex items-center justify-between">
                            <span>Theme Switch</span>
                            <ToggleSwitch
                                option1="Light"
                                option2="Dark"
                                value={theme === 'dark' ? 'Dark' : 'Light'}
                                onToggle={(newValue) => {
                                    dispatch(setTheme(newValue.toLowerCase()));
                                }}
                            />
                        </div>
                        {/* Incognito Chat Switch */}
                        <div className="flex items-center justify-between">
                            <span>Incognito Chat Switch</span>
                            <ToggleSwitch
                                option1="Off"
                                option2="On"
                                value={incognito ? "On" : "Off"}
                                onToggle={(newValue) => {
                                    dispatch(setIncognito(newValue === "On"));
                                }}
                            />
                        </div>
                        {/* About Page Button */}
                        <button
                            onClick={() => {
                                onAboutPage && onAboutPage();
                                setIsMenuOpen(false);
                            }}
                            className="w-full text-left text-blue-600 hover:underline"
                        >
                            About Page
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
