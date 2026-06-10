import React, { useEffect, useState } from "react";
import { Pie, Radar } from "react-chartjs-2";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import {
    Chart,
    ArcElement,
    Tooltip,
    Legend,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler
} from "chart.js";

Chart.register(ArcElement, Tooltip, Legend, RadialLinearScale, PointElement, LineElement, Filler);

const COLORS = [
    "#FF6384", "#36A2EB", "#FFCE56", "#4CAF50", "#FF9800",
    "#9C27B0", "#3F51B5", "#00BCD4", "#E91E63", "#795548",
];
const TYPE_COLORS = { expense: "#FF6384", income: "#4CAF50" };

export default function Analytics() {
    const transactions = useSelector((state) => state.user?.transactions || []);
    const stocksData = useSelector((state) => state.user?.stocks || []);
    const userCash = useSelector((state) => Number(state.user?.user?.moneyInPocket) || 0);

    const [categoryData, setCategoryData] = useState([]);
    const [typeData, setTypeData] = useState([]);
    const [investmentData, setInvestmentData] = useState([]);
    const [radarChartData, setRadarChartData] = useState(null);

    // Transaction analysis effect: compute category and type data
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

    // Investment analysis effect: group stocks data by code and sum amounts
    useEffect(() => {
        if (stocksData.length > 0) {
            const investmentMap = stocksData.reduce((acc, stock) => {
                const amount = Number(stock.amount || 0);
                acc[stock.code] = (acc[stock.code] || 0) + amount;
                return acc;
            }, {});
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

    // Radar chart effect: arrange expenses by a given list of attributes
    useEffect(() => {
        const expenseAttributes = ["Rent", "Groceries", "Utilities", "Entertainment", "Transport", "Healthcare", "Others"];
        const expenseValues = expenseAttributes.map((attribute) => {
            return transactions
                .filter((txn) => txn.type === "expense" && txn.category === attribute)
                .reduce((acc, txn) => acc + Number(txn.amount), 0);
        });
        const radarData = {
            labels: expenseAttributes,
            datasets: [
                {
                    label: "Expenses by Category",
                    data: expenseValues,
                    backgroundColor: "rgba(54, 162, 235, 0.2)",
                    borderColor: "rgba(54, 162, 235, 1)",
                    borderWidth: 1,
                },
            ],
        };
        setRadarChartData(radarData);
    }, [transactions]);

    // Prepare chart data objects for Pie charts
    const categoryChartData = {
        labels: categoryData.map((item) => item.name),
        datasets: [
            {
                data: categoryData.map((item) => item.value),
                backgroundColor: categoryData.map((item) => item.color),
                borderWidth: 1,
            },
        ],
    };

    const typeChartData = {
        labels: typeData.map((item) => item.name),
        datasets: [
            {
                data: typeData.map((item) => item.value),
                backgroundColor: typeData.map((item) => item.color),
                borderWidth: 1,
            },
        ],
    };

    const investmentChartData = {
        labels: investmentData.map((item) => item.name),
        datasets: [
            {
                data: investmentData.map((item) => item.value),
                backgroundColor: investmentData.map((item) => item.color),
                borderWidth: 1,
            },
        ],
    };

    // Compute total invested amount
    const totalInvested = investmentData.reduce((acc, curr) => acc + curr.value, 0);
    // Net worth is the sum of cash and invested amount
    // Donut chart: "Cash" and "Invested"
    const netWorthData = {
        labels: ["Cash", "Invested"],
        datasets: [
            {
                data: [(userCash - totalInvested), totalInvested],
                // Highlight invested with a bright orange, cash in muted grey
                backgroundColor: ["#B0BEC5", "#FF9800"],
                borderWidth: 1,
            },
        ],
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
                position: "bottom",
            },
        },
    };

    // Options for donut chart (net worth chart) with a cutout to achieve the donut effect
    const donutChartOptions = {
        ...chartOptions,
        cutout: "50%",
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white rounded-lg w-full mx-auto"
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
                {/* Radar Chart for Expense Analysis */}
                {radarChartData && (
                    <div className="flex flex-col items-center">
                        <h3 className="text-lg font-semibold mb-3">Expense Radar Analysis</h3>
                        <div style={{ width: 400, height: 400 }}>
                            <Radar
                                data={radarChartData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    scales: {
                                        r: { ticks: { beginAtZero: true } },
                                    },
                                    plugins: { legend: { position: "bottom" } },
                                }}
                            />
                        </div>
                    </div>
                )}
                {/* Donut Chart for Net Worth */}
                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-semibold mb-3">Net Worth Distribution</h3>
                    <div style={{ width: 400, height: 300 }}>
                        <Pie data={netWorthData} options={donutChartOptions} />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
