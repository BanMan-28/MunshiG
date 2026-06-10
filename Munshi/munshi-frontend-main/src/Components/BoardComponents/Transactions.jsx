import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaShoppingCart, FaHome, FaLightbulb, FaCar, FaFilm, FaUtensils, FaTshirt, FaHeartbeat, FaPiggyBank, FaChartLine, FaPlus, FaQuestionCircle } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { fetchUserTransactions, addTransaction, updateUserBalance } from "../../services/database.service";
import { setTransactions, setUserData } from "../../store/slices/userSlice";
import Loader from "../UI/Loader";
import Popup from "../UI/Popup";
import TransactionForm from "./TransactionForm";

const categoryIcons = {
    Groceries: <FaShoppingCart className="text-green-500" />,
    Rent: <FaHome className="text-blue-500" />,
    Utilities: <FaLightbulb className="text-yellow-500" />,
    Transportation: <FaCar className="text-red-500" />,
    Entertainment: <FaFilm className="text-purple-500" />,
    Dining: <FaUtensils className="text-orange-500" />,
    Shopping: <FaTshirt className="text-pink-500" />,
    Healthcare: <FaHeartbeat className="text-teal-500" />,
    Savings: <FaPiggyBank className="text-indigo-500" />,
    Investment: <FaChartLine className="text-gray-500" />,
};

const typeStyles = {
    income: "bg-green-100 text-green-700 border-green-400",
    expense: "bg-red-100 text-red-700 border-red-400",
    transfer: "bg-blue-100 text-blue-700 border-blue-400",
    refund: "bg-yellow-100 text-yellow-700 border-yellow-400",
};

function Transaction({ transaction }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className={`flex items-center justify-between p-4 border-l-4 rounded shadow ${typeStyles[transaction.type]}`}
        >
            <div className="flex items-center space-x-3">
                {categoryIcons[transaction.category] || <FaQuestionCircle className="text-gray-500" />} {/* Default icon if category is not found */}
                <div>
                    <h3 className="font-semibold">{transaction.title}</h3>
                    <p className="text-sm text-gray-600">{new Date(transaction.date).toDateString()}</p> {/* Format the date */}
                    {transaction.description && <p className="text-xs text-gray-500">{transaction.description}</p>} {/* Display description if exists */}
                </div>
            </div>
            <div className="text-right">
                <span className="font-bold">&#8377;{transaction.amount}</span>
                <p className="text-sm text-gray-500">{transaction.paymentMethod}</p> {/* Display payment method */}
            </div>
        </motion.div>
    );
}

export default function Transactions({ onAddTransaction }) {

    const user = useSelector((state) => state.user);
    const transactions = useSelector((state) => state.user?.transactions)
    const dispatch = useDispatch()
    const [isLoading, setIsLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [error, setError] = useState(null)

    const getTransactions = async () => {
        setIsLoading(true)
        const userTransactions = await fetchUserTransactions(user.user.$id);
        if (!userTransactions) { setError(true); return; }
        console.log(userTransactions)
        dispatch(setTransactions(userTransactions));
        setIsLoading(false)
    };

    useEffect(() => {
        if (user.user.$id) {
            getTransactions();
        }
    }, [user.user.$id]);


    async function handleUpdateBalance(transactionData) {
        let newBalance = 0;

        if (transactionData.type == "income" || transactionData.type == "refund") {
            newBalance = Number.parseInt(user.userData?.moneyInPocket) + Number.parseInt(transactionData.amount)
        }
        else {
            newBalance = Number.parseInt(user.userData?.moneyInPocket) - Number.parseInt(transactionData.amount)
        }

        const response = await updateUserBalance(user.userData.$id, String(newBalance));

        if (!response) return false

        return response
    }

    async function handleAddTransactions(transactionData) {
        console.table(transactionData)
        setIsLoading(true)
        const response = await addTransaction(transactionData, user.user.$id)
        if (!response) return;
        const newUserData = await handleUpdateBalance(transactionData)
        getTransactions();
        if (newUserData) dispatch(setUserData(newUserData))
        setIsLoading(false)
    }

    if (error) {
        return "Error Fetching Transactions"
    }

    if (isLoading) {
        return (
            <div className="h-full w-full flex justify-center items-center">
                <Loader fill={"black "} />
            </div>
        )
    }

    return (
        <div className="p-6 max-w-full max-h-full mx-auto relative">
            <h2 className="text-2xl font-bold mb-4">Transactions</h2>
            <div className="space-y-4 max-h-[18rem] overflow-y-auto">
                {transactions.map((txn) => (
                    <Transaction key={txn.$id} transaction={txn} />
                ))}
            </div>
            <motion.button
                onClick={() => setIsFormOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-6 flex items-center justify-center w-full bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600 transition"
            >
                <FaPlus className="mr-2" /> Add Transaction
            </motion.button>
            <div className="w-fit h-fit absolute bg-gradient-to-r from-gray-800 to-black text-white top-0 left-0" style={{
                display: isFormOpen ? "flex" : "none"
            }}>
                <TransactionForm onClose={() => setIsFormOpen(false)} onSubmit={handleAddTransactions} />
            </div>
        </div>
    );
}
