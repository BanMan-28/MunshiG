
import { motion } from "framer-motion";

const Popup = ({ isOpen, onClose, children, canClose, className }) => {
    if (!isOpen) return null;

    return (
        <div className={`fixed inset-0 flex items-center justify-center z-50`}>
            {/* Semi-transparent overlay */}
            <motion.div
                className={`relative bg-to-r from:bg-gray-900 to:bg-black bg-opacity-70 backdrop-blur-lg shadow-lg shadow-gray-900 rounded-lg p-8 border border-gray-900 ${className}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {/* Close Button */}
                {canClose && <button
                    onClick={onClose}
                    className="absolute top-2 right-2 bg-opacity-20 hover:bg-opacity-30 text-white font-bold px-3 py-1 rounded-full transition"
                >
                    ✕
                </button>}

                {/* Popup Content */}
                <div className="text-white">{children}</div>
            </motion.div>
        </div>

    );
};

export default Popup;
