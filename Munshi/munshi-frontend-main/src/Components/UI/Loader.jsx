// Loader.jsx
import { motion } from 'framer-motion';

const Loader = ({ fill }) => {
    return (
        <div className="flex items-center justify-center">
            <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 300 200"
                className="w-72 h-48"
            >
                {/* Stylized "M" with single stroke effect and financial symbolism */}
                <motion.path
                    d="M 50 150 Q 80 50, 110 100 T 170 100 Q 200 150, 230 50"
                    stroke={fill}
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: 'easeInOut',
                    }}
                />
                <motion.text
                    x="125"
                    y="95"
                    fontSize="30"
                    fontFamily="Arial"
                    fontWeight="bold"
                    fill={fill}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatType: 'reverse',
                        ease: 'easeInOut',
                    }}
                >
                    ₹
                </motion.text>
            </motion.svg>
        </div>
    );
};

export default Loader;
