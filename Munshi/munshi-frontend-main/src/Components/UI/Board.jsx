import ProfileSummary from "../BoardComponents/ProfileSummary";
import Transactions from "../BoardComponents/Transactions";
import { motion } from "framer-motion";
import Chatbot from "../ChatBot/Chatbot";
import Analytics from "../BoardComponents/Analytics";
import InvestmentList from "../BoardComponents/StocksList";

export default function Board() {
    return (
        <div className="px-10 min-h-screen text-black">
            <motion.h1
                className="text-3xl font-bold mb-6 text-center"
            >
                Dashboard Board
            </motion.h1>

            <div className="grid grid-cols-1 row-auto md:grid-cols-6 gap-6">
                {/* Profile Summary */}
                <motion.div
                    className="rounded-xl shadow hover:shadow-lg transition-shadow duration-300 md:col-span-1 row-span-2 bg-white p-4"
                >
                    <ProfileSummary />
                </motion.div>

                {/* Transactions */}
                <motion.div
                    className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 md:col-span-2
                     h-[30rem] row-span-2
                    "
                >
                    <Transactions />
                </motion.div>

                {/* AI Suggestions */}
                <motion.div
                    className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 md:col-span-3 h-full max-h-[50rem] text-4xl text-center row-span-5"
                >
                    <Chatbot />
                </motion.div>

                {/* Analytics Section */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                    className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 hidden col-span-3 h-[20rem] lg:flex"
                >
                    <InvestmentList />
                </motion.div>

                {/* Analytics Section */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                    className="bg-white p-4 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 hidden col-span-6 lg:flex h-fit"
                >
                    <Analytics />
                </motion.div>

            </div>
        </div>
    );
}
