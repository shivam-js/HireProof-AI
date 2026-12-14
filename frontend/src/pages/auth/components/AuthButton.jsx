import { motion } from "framer-motion";

const AuthButton = ({ text, type = "submit", loading = false }) => {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.01 }}
      type={type}
      disabled={loading}
      className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? "Please wait..." : text}
    </motion.button>
  );
};

export default AuthButton;