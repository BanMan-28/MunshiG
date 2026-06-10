import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useSelector } from "react-redux";
import { getAnalysis, getAdvice } from "../services/chat.service";
import FinAnalytics from "../Components/FinAnalytics";
import Popup from "../Components/UI/Popup";
import Loader from "../Components/UI/Loader";

const FinancialAnalysisPage = () => {
    // Retrieve user data from Redux state
    const user = useSelector((state) => state.user);
    const [markdownContent1, setMarkdownContent1] = useState("");
    const [markdownContent2, setMarkdownContent2] = useState("");
    const [isLoaderPopupOpen, setIsLoaderPopup] = useState(false);

    useEffect(() => {
        const fetchAnalysis = async () => {
            try {
                setIsLoaderPopup(true);
                const analysis = await getAnalysis(user);
                // Set the markdown content with the answer from the analysis
                setMarkdownContent1(analysis.answer);

                const advice = await getAdvice(user);
                setMarkdownContent2(advice.answer);
                setIsLoaderPopup(false);
            } catch (error) {
                console.error("Error fetching analysis:", error);
                setIsLoaderPopup(false);
            }
        };

        fetchAnalysis();
    }, [user]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen p-8 bg-gray-100">
            <div className="max-w-[80%] mx-auto bg-white shadow-lg p-8 rounded leading-loose">
                <h1 className="text-2xl text-center tracking-wide mb-4">
                    Financial Analysis for {user.user.name}
                </h1>
                {/* Print Button */}
                <div className="flex justify-end mb-4">
                    <button
                        onClick={handlePrint}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Print as PDF
                    </button>
                </div>
                <ReactMarkdown>{markdownContent1}</ReactMarkdown>
                <FinAnalytics />
                <ReactMarkdown>{markdownContent2}</ReactMarkdown>
                <p className="w-full italic text-right">- Munshi : Nobody Does It Better</p>
            </div>
            <Popup
                isOpen={isLoaderPopupOpen}
                onClose={() => setIsLoaderPopup(false)}
                canClose={false}
                className={"w-screen h-screen flex justify-center items-center"}
            >
                <Loader fill={"black"} />
            </Popup>
        </div>
    );
};

export default FinancialAnalysisPage;
