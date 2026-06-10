import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addStockInvestment, updateUserBalance, addTransaction, fetchUserTransactions } from "../../services/database.service";
import { setStocks, setUserData, setTransactions } from "../../store/slices/userSlice";

export default function ProfileSummary() {
    const userData = useSelector((state) => state.user.userData);
    const stocks = useSelector((state) => state.user.stocks)
    const [isInvestmentFormOpen, setIsInvestmentFormOpen] = useState(false);
    const [investment, setInvestment] = useState({
        code: "TCS", // Use "code" for the stock code
        amount: "0",
    });

    const dispatch = useDispatch()



    const getTransactions = async () => {
        const userTransactions = await fetchUserTransactions(userData.userId);
        dispatch(setTransactions(userTransactions));
    };


    const handleInvestmentChange = (e) => {
        const { name, value } = e.target;
        setInvestment((prev) => ({ ...prev, [name]: value }));
    };

    const handleInvestmentSubmit = async (e) => {
        e.preventDefault();
        console.log("Investment data:", investment);
        if (Number.parseInt(investment.amount) > 0) {
            const response = await addStockInvestment(investment, userData.userId);
            console.log("Stock Investment Response:", response);
            if (response) {
                const newBalance = Number.parseInt(userData?.moneyInPocket) - Number.parseInt(investment.amount);
                const balanceResponse = await updateUserBalance(userData.$id, String(newBalance));
                const addedTransactions = await addTransaction({
                    title: `Invested in ${investment.code}`,
                    amount: investment.amount,
                    category: "Investment",
                    paymentMethod: "BankTransfer",
                    type: "transfer",  // Default set to Expense
                    description: "",
                    date: new Date().toISOString(),
                }, userData.userId)
                getTransactions()
                dispatch(setStocks([...stocks, investment]))
                dispatch(setUserData(balanceResponse))
                console.log("Balance Update Response:", balanceResponse);
                setInvestment({
                    code: "",
                    amount: ""
                })
                setIsInvestmentFormOpen(false)
            }
        }
        // Reset form and close it
        setInvestment({ code: "", amount: "" });
        setIsInvestmentFormOpen(false);
    };

    return (
        <div className="bg-white p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-2 text-center">Profile Summary</h2>
            <div className="flex flex-col items-center gap-2">
                {/* Current Balance */}
                <div className="mb-4 md:mb-0">
                    <p className="text-sm text-gray-500">Current Balance</p>
                    <p className="text-2xl font-bold text-green-600">
                        &#8377;{userData?.moneyInPocket}
                    </p>
                </div>

                {/* Monthly Budget */}
                <div>
                    <p className="text-sm text-gray-500">Monthly Budget</p>
                    <p className="text-2xl font-bold text-blue-600">
                        &#8377;{userData?.monthlyBudget}
                    </p>
                </div>
                <div>
                    <p className="text-sm text-gray-500 text-left">Investments</p>
                    <p className="text-2xl font-bold text-yellow-7000">
                        &#8377;{stocks.length > 0 ? (stocks.reduce((sum, stock) => {
                            return sum + Number(stock.amount);
                        }, 0)) : 0}
                    </p>
                </div>

                {/* Add Investment Button */}
                <button
                    onClick={() => setIsInvestmentFormOpen(true)}
                    className="mt-4 bg-purple-600 text-white px-4 py-2 rounded"
                >
                    Add Investment
                </button>

                {/* Investment Form */}
                {isInvestmentFormOpen && (
                    <form
                        onSubmit={handleInvestmentSubmit}
                        className="mt-4 bg-gray-100 p-4 rounded w-full max-w-sm"
                    >
                        <div className="mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Stock Code / Ticker
                            </label>
                            <input
                                type="text"
                                name="code"
                                value={investment.code}
                                onChange={handleInvestmentChange}
                                placeholder="e.g. TCS, RELIANCE, GOOGL"
                                className="mt-1 block w-full border-gray-300 rounded-md p-2"
                                required
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Amount (₹)
                            </label>
                            <input
                                type="number"
                                name="amount"
                                value={investment.amount}
                                onChange={handleInvestmentChange}
                                placeholder="Enter amount"
                                className="mt-1 block w-full border-gray-300 rounded-md"
                                required
                            />
                        </div>
                        <div className="flex justify-end space-x-2">
                            <button
                                type="button"
                                onClick={() => setIsInvestmentFormOpen(false)}
                                className="bg-red-500 text-white px-3 py-1 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-3 py-1 rounded"
                            >
                                Submit
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
