import { useState } from "react";
import { motion } from "framer-motion";

export default function ProfileForm({ onClose, onSubmit }) {
    const [dob, setDob] = useState("");
    const [monthlyIncome, setMonthlyIncome] = useState("");
    const [monthlyBudget, setMonthlyBudget] = useState("");
    const [type, setType] = useState("Student");
    const [moneyInPocket, setMoneyInPocket] = useState("");
    const [additionalInfo, setAdditionalInfo] = useState("")

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ dob, monthlyIncome, monthlyBudget, type, moneyInPocket });
        onClose();
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-lg shadow-lg w-full px-20 py-10 mx-auto"
        >
            <h2 className="text-2xl font-bold text-center mb-6 text-white">
                Complete Your Profile
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col"
                >
                    <label className="text-sm font-semibold mb-1 text-white">
                        Date of Birth
                    </label>
                    <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col"
                >
                    <label className="text-sm font-semibold mb-1">
                        Monthly Income
                    </label>
                    <input
                        type="number"
                        min={0}
                        value={monthlyIncome}
                        onChange={(e) => setMonthlyIncome(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex flex-col"
                >
                    <label className="text-sm font-semibold mb-1">
                        Monthly Budget
                    </label>
                    <input
                        type="number"
                        min={0}
                        value={monthlyBudget}
                        onChange={(e) => setMonthlyBudget(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
                    />
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex flex-col"
                >
                    <label className="text-sm font-semibold mb-1">
                        Current Balance
                    </label>
                    <input
                        type="number"
                        value={moneyInPocket}
                        min={0}
                        onChange={(e) => setMoneyInPocket(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7 }}
                    className="flex flex-col"
                >
                    <label className="text-sm font-semibold mb-1">
                        Type of Budget
                    </label>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 hover:shadow-md"
                    >
                        <option value="Student" className="text-black">Student</option>
                        <option value="Employee" className="text-black">Employee</option>
                        <option value="Businessman" className="text-black">Businessman</option>
                    </select>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mt-6 flex justify-center"
                >
                    <button
                        type="submit"
                        className="bg-blue-500 text-white px-6 py-2 rounded-full hover:bg-blue-600 transition duration-300"
                    >
                        Start
                    </button>
                </motion.div>
            </form>
        </motion.div>
    );
}
