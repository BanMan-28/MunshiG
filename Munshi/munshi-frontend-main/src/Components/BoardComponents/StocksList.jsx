import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import { fetchUserInvestments } from "../../services/database.service";
import { setStocks } from "../../store/slices/userSlice";

const InvestmentList = () => {
    const investmentsData = useSelector((state) => state.user.stocks);
    const user = useSelector((state) => state.user)

    const dispatch = useDispatch()

    const getStocks = async () => {
        const response = await fetchUserInvestments(user.user.$id)
        console.log(response)
        dispatch(setStocks(response))
    }

    useEffect(() => {
        if (user.user.$id) {
            getStocks()
        }
    }, []);


    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="bg-white p-4 rounded shadow hover:shadow-lg transition-shadow duration-300 flex flex-col items-center justify-center w-full"
        >
            <h1 className="mb-5 text-2xl">Stocks Portfolio</h1>
            <div className="flex flex-row gap-8">
                {investmentsData.map((investment) => (
                    <div key={investment.code} className="flex flex-col items-center gap-2">
                        <span className="font-semibold text-3xl">{investment.code}</span>
                        <span className="text-3xl">&#8377;{investment.amount}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default InvestmentList;
