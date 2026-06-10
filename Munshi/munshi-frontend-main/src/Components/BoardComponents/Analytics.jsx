import React, { useEffect, useState } from "react";
import { Pie } from "react-chartjs-2";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";
import { Link } from "react-router-dom";

Chart.register(ArcElement, Tooltip, Legend);

const COLORS = [
    "#FF6384",
    "#36A2EB",
    "#FFCE56",
    "#4CAF50",
    "#FF9800",
    "#9C27B0",
    "#3F51B5",
    "#00BCD4",
    "#E91E63",
    "#795548",
];
const TYPE_COLORS = { expense: "#FF6384", income: "#4CAF50" };

export default function Analytics() {
    const transactions = useSelector((state) => state.user?.transactions || []);
    const stocksData = useSelector((state) => state.user?.stocks || []);

    const [categoryData, setCategoryData] = useState([]);
    const [typeData, setTypeData] = useState([]);
    const [investmentData, setInvestmentData] = useState([]);

    // Transaction analysis effect
    useEffect(() => {
        if (transactions.length) {
            // Category-wise breakdown (only for expenses)
            const categoryMap = transactions.reduce((acc, txn) => {
                if (txn.type === "expense") {
                    acc[txn.category] = (acc[txn.category] || 0) + Number(txn.amount);
                }
                return acc;
            }, {});

            const formattedCategoryData = Object.keys(categoryMap).map((category, index) => ({
                name: category,
                value: categoryMap[category],
                color: COLORS[index % COLORS.length],
            }));
            setCategoryData(formattedCategoryData);

            // Expense vs Income breakdown
            const typeMap = transactions.reduce(
                (acc, txn) => {
                    acc[txn.type] += Number(txn.amount);
                    return acc;
                },
                { expense: 0, income: 0 }
            );

            const formattedTypeData = Object.keys(typeMap).map((type) => ({
                name: type.charAt(0).toUpperCase() + type.slice(1),
                value: typeMap[type],
                color: TYPE_COLORS[type],
            }));
            setTypeData(formattedTypeData);
        }
    }, [transactions]);

    // Investment analysis effect
    useEffect(() => {
        if (stocksData.length > 0) {
            // Group investments by stock code and calculate total value
            const investmentMap = stocksData.reduce((acc, stock) => {
                const amount = Number(stock.amount || 0);
                acc[stock.code] = (acc[stock.code] || 0) + amount;
                return acc;
            }, {});

            // Format investment data for pie chart
            const formattedInvestmentData = Object.entries(investmentMap)
                .filter(([_, value]) => value > 0)
                .map(([code, value], index) => ({
                    name: code,
                    value: value,
                    color: COLORS[index % COLORS.length],
                }));
            setInvestmentData(formattedInvestmentData);
        }
    }, [stocksData]);

    // Prepare chart data objects for Chart.js
    const categoryChartData = {
        labels: categoryData.map(item => item.name),
        datasets: [{
            data: categoryData.map(item => item.value),
            backgroundColor: categoryData.map(item => item.color),
            borderWidth: 1,
        }],
    };

    const typeChartData = {
        labels: typeData.map(item => item.name),
        datasets: [{
            data: typeData.map(item => item.value),
            backgroundColor: typeData.map(item => item.color),
            borderWidth: 1,
        }],
    };

    const investmentChartData = {
        labels: investmentData.map(item => item.name),
        datasets: [{
            data: investmentData.map(item => item.value),
            backgroundColor: investmentData.map(item => item.color),
            borderWidth: 1,
        }],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const label = context.label || "";
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(0);
                        return `${label}: ${percentage}%`;
                    },
                },
            },
            legend: {
                position: 'bottom',
            },
        },
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white shadow-lg rounded-lg w-full mx-auto"
        >
            <h2 className="text-xl font-bold text-center mb-6">Expense Analytics 📊</h2>
            <div className="flex justify-center gap-10 flex-wrap">
                {/* Category Distribution Chart */}
                {categoryData.length > 0 && (
                    <div className="flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-3">Category Distribution</h3>
                        <div style={{ width: 400, height: 300 }}>
                            <Pie data={categoryChartData} options={chartOptions} />
                        </div>
                    </div>
                )}
                {/* Expense vs Income Chart */}
                {typeData.length > 0 && (
                    <div className="flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-3">Expense vs Income</h3>
                        <div style={{ width: 400, height: 300 }}>
                            <Pie data={typeChartData} options={chartOptions} />
                        </div>
                    </div>
                )}
                {/* Investment Distribution Chart */}
                {investmentData.length > 0 && (
                    <div className="flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-3">Investment Distribution</h3>
                        <div style={{ width: 400, height: 300 }}>
                            <Pie data={investmentChartData} options={chartOptions} />
                        </div>
                    </div>
                )}
            </div>
            {/* Buttons at the bottom */}
            <div className="flex justify-center gap-4 mt-8">
                <Link to={"/expense-analysis"} className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 cursor-pointer">
                    Analyze Expenses
                </Link>
                <Link to={"/saving-advice"} className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 cursor-pointer">
                    Create Financial Plan
                </Link>
            </div>
        </motion.div>
    );
}
