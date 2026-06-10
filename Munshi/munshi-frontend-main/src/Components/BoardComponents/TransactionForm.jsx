import React, { useEffect, useState } from "react";
import { FaShoppingCart, FaHome, FaLightbulb, FaCar, FaFilm, FaUtensils, FaTshirt, FaHeartbeat, FaPiggyBank, FaChartLine, FaQuestionCircle } from "react-icons/fa";

// Category Icons
const defaultPaymentMethods = ["Cash", "UPI", "CreditCard", "BankTransfer", "Check"];
const transactionTypes = ["income", "expense", "transfer"];

const TransactionForm = ({ onSubmit, onClose }) => {
    const getTodayString = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [transactionData, setTransactionData] = useState({
        title: "",
        amount: "",
        category: "Others",
        paymentMethod: "Cash",
        type: "expense",  // Default set to Expense
        description: "",
        date: getTodayString(),
    });

    const [categoryIcons, setCategoryIcons] = useState({});
    const [paymentMethods, setPaymentMethods] = useState(defaultPaymentMethods);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTransactionData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    useEffect(() => {
        if (transactionData.type === "expense") {
            setCategoryIcons({
                Groceries: <FaShoppingCart className="text-green-500" />,
                Rent: <FaHome className="text-blue-500" />,
                Utilities: <FaLightbulb className="text-yellow-500" />,
                Transportation: <FaCar className="text-red-500" />,
                Entertainment: <FaFilm className="text-purple-500" />,
                Dining: <FaUtensils className="text-orange-500" />,
                Shopping: <FaTshirt className="text-pink-500" />,
                Healthcare: <FaHeartbeat className="text-teal-500" />,
                Others: <FaQuestionCircle className="text-gray-500" />,
            });
            setPaymentMethods(["Cash", "UPI", "CreditCard", "BankTransfer", "Check"]);
        } else if (transactionData.type === "income") {
            setCategoryIcons({
                Income: <FaQuestionCircle className="text-gray-500" />,
            });
            setPaymentMethods(["Cash", "UPI", "BankTransfer", "Check"]);
        } else {
            setCategoryIcons({
                Savings: <FaPiggyBank className="text-indigo-500" />,
                Investment: <FaChartLine className="text-gray-500" />,
            });
            setPaymentMethods(["BankTransfer", "Check"]);
        }
    }, [transactionData.type]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(transactionData);
        onClose();
    };

    return (
        // Modal overlay
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
            <form onSubmit={handleSubmit} className="space-y-4 p-6 w-96 rounded-lg shadow-md tracking-wider">
                <h2 className="text-xl font-bold text-center">Add Transaction</h2>

                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm mb-2 font-medium">Transaction Title</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={transactionData.title}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                    />
                </div>

                {/* Amount */}
                <div>
                    <label htmlFor="amount" className="block mb-2 text-sm font-medium">Amount</label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        min={0}
                        value={transactionData.amount}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                    />
                </div>

                {/* Type Selector */}
                <div>
                    <label htmlFor="type" className="block mb-2 text-sm font-medium">Transaction Type</label>
                    <select
                        id="type"
                        name="type"
                        value={transactionData.type}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                    >
                        {transactionTypes.map((type) => (
                            <option key={type} value={type} className="text-black">
                                {type}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Category */}
                <div>
                    <label htmlFor="category" className="block mb-2 text-sm font-medium">Category</label>
                    <select
                        id="category"
                        name="category"
                        value={transactionData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                    >
                        {Object.keys(categoryIcons).map((category) => (
                            <option key={category} value={category} className="text-black">
                                {category}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Payment Method */}
                <div>
                    <label htmlFor="paymentMethod" className="block mb-2 text-sm font-medium">Payment Method</label>
                    <select
                        id="paymentMethod"
                        name="paymentMethod"
                        value={transactionData.paymentMethod}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                    >
                        {paymentMethods.map((method) => (
                            <option key={method} value={method} className="text-black">
                                {method}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block mb-2 text-sm font-medium">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        value={transactionData.description}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                        rows="3"
                    />
                </div>

                {/* Date */}
                <div>
                    <label htmlFor="date" className="block mb-2 text-sm font-medium">Date</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={transactionData.date}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border rounded-md"
                        required
                    />
                </div>

                {/* Submit & Close Buttons */}
                <div className="flex justify-center mt-4 gap-10">
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    >
                        Add Transaction
                    </button>
                    <button
                        type="button"
                        className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TransactionForm;
