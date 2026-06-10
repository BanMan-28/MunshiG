// ToggleSwitch.jsx
import React from "react";

export default function ToggleSwitch({ option1, option2, value, onToggle }) {
    const isOption1 = value === option1;
    return (
        <button
            onClick={() => onToggle(isOption1 ? option2 : option1)}
            className="relative inline-flex items-center justify-center w-55 h-8 rounded-full border border-gray-300 cursor-pointer focus:outline-none"
        >
            {/* Background highlight */}
            <span
                className={`absolute top-0 left-0 h-full w-1/2 bg-blue-500 rounded-full transition-transform duration-200 ease-in-out transform ${isOption1 ? "translate-x-0" : "translate-x-full"
                    }`}
            />
            {/* Option labels */}
            <span className="relative z-10 w-1/2 text-center text-sm font-medium" style={{ color: isOption1 ? "white" : "gray" }}>
                {option1}
            </span>
            <span className="relative z-10 w-1/2 text-center text-sm font-medium" style={{ color: !isOption1 ? "white" : "gray" }}>
                {option2}
            </span>
        </button>
    );
}
