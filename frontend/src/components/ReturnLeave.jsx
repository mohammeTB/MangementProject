import React, { useState } from "react";
import { motion } from "framer-motion";
import { LogIn, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../services/api";
import {useAuth} from "../context/AuthContext";

const ReturnFromLeave = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const { refreshUser } = useAuth();
    const handleReturn = async () => {
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const res = await api.post("/users/return-from-leave");
                await refreshUser();
            // Success Message من الـ Backend
            setMessage({ 
                type: "success", 
                text: res.data.message 
            });
        } catch (err) {
            const errorText = err.response?.data?.message || "System error occurred.";
            setMessage({ 
                type: "error", 
                text: errorText 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center p-4">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-[#0b0d1a] border border-white/5 rounded-[2rem] p-8 shadow-2xl text-center"
            >
                <div className="mb-6 flex justify-center">
                    <div className="p-4 bg-emerald-500/10 rounded-full">
                        <LogIn className="text-emerald-500" size={32} />
                    </div>
                </div>

                <h2 className="text-xl font-black uppercase italic tracking-tighter text-white mb-2">
                    Duty <span className="text-emerald-500">Resumption</span>
                </h2>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-8">
                    Confirm your return to synchronize your active status
                </p>

                {/* Display Messages */}
                {message.text && (
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-left ${
                            message.type === "success" 
                            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-200" 
                            : "bg-red-500/10 border border-red-500/20 text-red-200"
                        }`}
                    >
                        {message.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                        <span className="text-[10px] font-bold uppercase tracking-tight">
                            {message.text}
                        </span>
                    </motion.div>
                )}

                <button
                    onClick={handleReturn}
                    disabled={loading}
                    className="w-full py-5 rounded-2xl bg-white text-black font-black uppercase text-[10px] tracking-[0.3em] flex items-center justify-center gap-2 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50"
                >
                    {loading ? (
                        <Loader2 className="animate-spin" size={16} />
                    ) : (
                        "Confirm Return to Work"
                    )}
                </button>
                
                <p className="mt-6 text-[8px] text-gray-600 uppercase tracking-[0.2em]">
                    Note: This action will update your status to 'Active' in the database.
                </p>
            </motion.div>
        </div>
    );
};

export default ReturnFromLeave;