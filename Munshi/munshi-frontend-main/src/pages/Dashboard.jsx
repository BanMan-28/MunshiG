import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import { FaWallet, FaSignOutAlt } from "react-icons/fa";
import { logout } from "../services/auth.service";
import { getUserData, saveUserData } from "../services/database.service"; // Import the functions
import Popup from "../Components/UI/Popup";
import Loader from "../Components/UI/Loader";
import { useState, useEffect } from "react";
import ProfileForm from "../Components/ProfileForm";
import { setUserData } from "../store/slices/userSlice";
import Board from "../Components/UI/Board";
import HamburgerMenu from "../Components/UI/HamburgerMenu"; // Import the separate hamburger menu

export default function Dashboard() {
    const user = useSelector((state) => state.user);
    const dispatch = useDispatch();

    const [isLoaderPopupOpen, setIsLoaderPopupOpen] = useState(false);
    const [isProfileComplete, setIsProfileComplete] = useState(false);
    const [isProfileFormOpen, setIsProfileFormOpen] = useState(false);

    // Handle logout action
    const handleLogout = async () => {
        if (user) {
            setIsLoaderPopupOpen(true);
            await logout();
            setIsLoaderPopupOpen(false);
            window.location.reload();
        }
    };

    // Fetch user's profile data from the database
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                setIsLoaderPopupOpen(true);
                const response = await getUserData(user?.user?.$id); // Fetch user data from the database using userId

                if (response.documents.length > 0) {
                    dispatch(setUserData(response.documents[0]));
                    setIsProfileComplete(true); // Assuming profile exists and is complete
                } else {
                    setIsProfileComplete(false); // First-time user or incomplete profile
                }

                setIsLoaderPopupOpen(false);
            } catch (error) {
                setIsLoaderPopupOpen(false);
                console.error("Error fetching user profile:", error);
            }
        };

        if (!user.userData) {
            fetchUserProfile();
        }
    }, []);

    async function saveUserToDB({ dob, monthlyIncome, monthlyBudget, type, moneyInPocket }) {
        try {
            // Call the saveUserData function with the full data object
            const data = {
                userId: user.user.$id,
                dob,
                monthlyIncome,
                monthlyBudget,
                type,
                moneyInPocket,
            };
            setIsLoaderPopupOpen(true);
            await saveUserData(data);
            setIsLoaderPopupOpen(false);
        } catch (error) {
            console.error("Error saving user to database:", error);
        }
    }

    // Handlers for HamburgerMenu toggle actions
    const handleLanguageToggle = (value) => {
        console.log("Chatbot Language switched to:", value);
        // Add language switching logic here
    };

    const handleThemeToggle = (value) => {
        console.log("Theme switched to:", value);
        // Add theme switching logic here
    };

    const handleIncognitoToggle = (value) => {
        console.log("Incognito Chat switched to:", value);
        // Add incognito chat logic here
    };

    const handleAboutPage = () => {
        console.log("Navigating to About Page");
        // Add about page navigation logic (e.g., using React Router)
    };

    return (
        <div className="bg-gradient-to-r from-gray-900 to-black min-h-screen text-white py-10">
            {/* Glass Navbar */}
            <nav className="w-full top-0 z-50 bg-white/10 backdrop-blur-lg shadow-md px-8 py-4 flex justify-center items-center rounded-full max-w-4xl mx-auto mt-4 relative">
                {/* Render the separate HamburgerMenu */}
                <div className="absolute left-8 top-1/2 transform -translate-y-1/2">
                    <HamburgerMenu
                        onLanguageToggle={handleLanguageToggle}
                        onThemeToggle={handleThemeToggle}
                        onIncognitoToggle={handleIncognitoToggle}
                        onAboutPage={handleAboutPage}
                    />
                </div>

                <div className="flex items-center">
                    <FaWallet className="mr-4 text-blue-500 text-2xl" />
                    <h1 className="text-2xl font-bold">Munshiji Dashboard</h1>
                </div>

                <button
                    onClick={handleLogout}
                    className="absolute right-8 top-1/2 transform -translate-y-1/2 flex items-center bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full"
                >
                    <FaSignOutAlt className="mr-2" />
                    <span>Logout</span>
                </button>
            </nav>

            {/* Main Content */}
            <div className="pt-10 flex flex-col items-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                >
                    <h2 className="text-4xl font-bold mb-0 text-center tracking-wider">
                        Hey, {user?.user?.name.split(" ")[0] || "User"}!
                    </h2>
                </motion.div>
                {!isProfileComplete && (
                    <motion.button
                        onClick={() => setIsProfileFormOpen(true)}
                        className="relative z-10 px-8 mt-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-lg rounded-full shadow-xl transition transform hover:scale-105 hover:shadow-2xl"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5, duration: 0.5, type: "easeInOut" }}
                    >
                        Get Started 🚀
                    </motion.button>
                )}
            </div>
            {isProfileFormOpen && (
                <Popup isOpen={isProfileFormOpen} onClose={() => setIsProfileFormOpen(false)} canClose={true} className="px-44">
                    <ProfileForm onClose={() => setIsProfileFormOpen(false)} onSubmit={saveUserToDB} />
                </Popup>
            )}
            {isProfileComplete && <Board />}
            <Popup isOpen={isLoaderPopupOpen} onClose={() => setIsLoaderPopupOpen(false)} canClose={false} className="w-screen h-screen flex justify-center items-center">
                <Loader fill="white" />
            </Popup>
        </div>
    );
}
