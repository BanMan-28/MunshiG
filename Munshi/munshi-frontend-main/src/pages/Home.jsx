import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import {
    FaChartLine,
    FaMoneyBillWave,
    FaWallet,
    FaGoogle,
} from "react-icons/fa";
import Popup from "../Components/UI/Popup"; // Adjust the path as needed
import Loader from "../Components/UI/Loader";
import { loginWithGoogle, getUser } from "../services/auth.service"; // Adjust the path as needed
import { setUser } from "../store/slices/userSlice"; // Adjust the path as needed

export default function Home() {
    const [isPopupOpen, setPopupOpen] = useState(false);
    const [isLoaderPopupOpen, setIsLoaderPopup] = useState(false)
    const dispatch = useDispatch();

    const user = useSelector((state) => state.user.user);

    const openPopup = () => setPopupOpen(true);
    const closePopup = () => setPopupOpen(false);

    // Handler to trigger Google Login via Supabase and update Redux state
    const handleGoogleLogin = async () => {
        try {
            // Initiate the Google OAuth flow via Supabase
            await loginWithGoogle();
            // Optionally, close the popup.
            closePopup();
        } catch (error) {
            console.error("Error logging in with Google:", error);
        }
    };

    useEffect(() => {
        const autoLogin = async () => {
            try {
                setIsLoaderPopup(true)
                const userData = await getUser(); // Fetch user data asynchronously
                if (userData) {
                    dispatch(setUser(userData)); // Dispatch only once the data is available
                }
                setIsLoaderPopup(false)
            } catch (error) {
                console.error("Error fetching user:", error);
            }
        };

        if (!user) {
            autoLogin();
        }
    }, [dispatch, user]);

    return (
        <div className="bg-gray-50 bg-gradient-to-r from-gray-900 to-black flex flex-col items-center">
            {/* 🌟 Floating Glass Navbar */}
            <nav className="fixed w-full top-0 z-50 bg-white/10 backdrop-blur-lg shadow-md px-8 py-4 flex justify-center items-center rounded-full max-w-4xl mt-4">
                <h1 className="text-2xl font-bold text-white flex items-center">
                    <FaWallet className="mr-4 text-blue-500" /> Munshiji
                </h1>
            </nav>

            {/* 🚀 Hero Section */}
            <motion.section
                className="relative flex flex-col items-center justify-center text-center px-6 pt-16 bg-[url('/path-to-modern-bg.jpg')] bg-cover bg-center text-white"
                initial={{ height: "100vh" }}
                animate={{ height: "60vh" }}
                transition={{ duration: 1, delay: 1, ease: "easeInOut" }}
            >
                {/* Floating Animation for Hero Text */}
                <motion.div
                    initial={{ opacity: 0, y: -50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="relative z-10"
                >
                    <motion.h1
                        className="text-7xl font-extrabold mb-6 drop-shadow-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        Welcome to Munshiji
                    </motion.h1>
                    <motion.p
                        className="text-lg mb-8 max-w-2xl opacity-80 text-gray-200"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                    >
                        Your AI-powered personal finance assistant, helping you make smarter
                        investment decisions.
                    </motion.p>
                </motion.div>

                {/* Glowing Button Animation */}
                <motion.button
                    onClick={openPopup}
                    className="relative z-10 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-lg rounded-full shadow-xl transition transform hover:scale-105 hover:shadow-2xl"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5, type: "easeInOut" }}
                >
                    Get Started 🚀
                </motion.button>
            </motion.section>

            {/* 🔥 Features Section */}
            <section className="relative py-20 text-white text-center">
                <div className="relative z-10">
                    <h2 className="text-5xl font-extrabold mb-12 tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                        Why Choose Munshiji?
                    </h2>

                    {/* Staggered Animation for Features */}
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-3 gap-10 px-6"
                        initial="hidden"
                        whileInView="visible"
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.3 },
                            },
                        }}
                        viewport={{ once: true }}
                    >
                        {[
                            {
                                title: "Smart Budgeting",
                                icon: FaWallet,
                                color: "from-green-400 to-green-600",
                            },
                            {
                                title: "AI Investment Advice",
                                icon: FaChartLine,
                                color: "from-blue-400 to-blue-600",
                            },
                            {
                                title: "Expense Tracking",
                                icon: FaMoneyBillWave,
                                color: "from-red-400 to-red-600",
                            },
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                className="relative p-10 bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl flex flex-col items-center border border-gray-700 transition transform hover:scale-105 hover:shadow-2xl"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: { opacity: 1, transition: { duration: 0.6 } },
                                }}
                            >
                                {/* Icon with Glowing Effect */}
                                <div
                                    className={`p-6 rounded-full bg-gradient-to-r ${feature.color} shadow-lg animate-pulse`}
                                >
                                    <feature.icon className="text-5xl text-white" />
                                </div>

                                <h3 className="text-2xl font-semibold mt-5 bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-300">
                                    {feature.title}
                                </h3>

                                <p className="text-gray-400 mt-3">
                                    AI-powered insights to optimize your finances.
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* 🖤 Footer */}
            <footer className="py-6 text-white text-center">
                <p className="opacity-75">© 2026 Munshiji. All rights reserved.</p>
            </footer>

            {/* Popup Component */}
            <Popup isOpen={isPopupOpen} onClose={closePopup} canClose={true}>
                <div className="flex flex-col items-center px-6 py-8">
                    <h2 className="text-3xl font-bold mb-4 text-white">Welcome Back!</h2>
                    <p className="text-gray-300 mb-6 text-center">
                        Sign in to your Munshiji account to access personalized insights and manage your finances.
                    </p>
                    <button
                        onClick={handleGoogleLogin}
                        className="w-full flex items-center justify-center px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-md mb-4"
                    >
                        <FaGoogle className="mr-2" /> Continue with Google
                    </button>

                </div>
            </Popup>
            <Popup isOpen={isLoaderPopupOpen} onClose={() => setIsLoaderPopup(false)} canClose={false} className={"w-screen h-screen flex justify-center items-center"}>
                <Loader fill={"white"} />
            </Popup>
        </div>
    );
}
