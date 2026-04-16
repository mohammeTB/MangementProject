import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion"; // Updated for latest motion
import { User, Mail, Lock, Save, Loader2, ShieldAlert, Fingerprint, Activity, Terminal } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ProfileUpdate = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ name: user.name, email: user.email, password: "" });
    const [errorMsg, setErrorMsg] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        try {
            const res = await api.put("/users/update", formData);
            setSuccessMsg(res.data.message);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || "System error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050508] flex items-center justify-center p-6 text-white font-sans selection:bg-indigo-500/30 overflow-hidden relative">
            {/* Ambient Background Glow */}
            <div className="absolute top-[-5%] right-[-5%] w-[400px] h-[400px] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse" />
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.98 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-xl relative z-10"
            >
                {/* --- TOP DESCRIPTION TAG --- */}
                <div className="flex items-center gap-2 mb-8 ml-1">
                    <Terminal size={12} className="text-indigo-500" />
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-indigo-500/60">
                        Creative Studio // Management Console
                    </span>
                </div>

                {/* --- CONSOLE HEADER --- */}
                <div className="mb-10 relative">
                    <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: "100%" }} 
                        className="h-[1px] bg-gradient-to-r from-indigo-500 via-indigo-500/20 to-transparent absolute -top-4" 
                    />
                    
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#0a0a0f] border border-white/5 rounded-xl shadow-2xl relative group">
                                <div className="absolute inset-0 bg-indigo-500 blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                                <Fingerprint className="text-indigo-500 relative z-10" size={22} />
                            </div>
                            <div>
                                <h2 className="text-4xl font-[1000] tracking-[-0.06em] uppercase italic leading-none">
                                    Profile <span className="text-indigo-500 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">Node</span>
                                </h2>
                                <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.4em] mt-2 opacity-70 flex items-center gap-2">
                                    <span className="h-1 w-1 bg-indigo-500 rounded-full animate-ping" />
                                    Subsystem: Identity Auth
                                </p>
                            </div>
                        </div>

                        {/* App Purpose Description */}
                        <div className="hidden sm:block text-right max-w-[180px]">
                            <p className="text-[8px] leading-relaxed text-slate-500 font-bold uppercase tracking-wider opacity-40 italic">
                                Centralized protocol for managing creative assets, financial workflows, and studio-wide operations.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleUpdate} className="space-y-8 bg-[#0a0a0f]/20 p-8 rounded-[2rem] border border-white/5 backdrop-blur-3xl">
                    <div className="space-y-6">
                        {/* Name Input */}
                        <div className="group relative">
                            <label className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500 group-focus-within:text-indigo-400">Core Identity</label>
                            <div className="relative mt-2">
                                <User className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors" size={14} />
                                <input 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full bg-transparent border-b border-white/5 p-3 pl-7 text-[11px] font-bold outline-none focus:border-indigo-500 transition-all uppercase tracking-widest"
                                />
                            </div>
                        </div>

                        {/* Email Input */}
                        <div className="group relative">
                            <label className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500 group-focus-within:text-indigo-400">Communication Gateway</label>
                            <div className="relative mt-2">
                                <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors" size={14} />
                                <input 
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className="w-full bg-transparent border-b border-white/5 p-3 pl-7 text-[11px] font-bold outline-none focus:border-indigo-500 transition-all tracking-widest"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="group relative">
                            <label className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500 group-focus-within:text-indigo-400">Security Override</label>
                            <div className="relative mt-2">
                                <Lock className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors" size={14} />
                                <input 
                                    value={formData.password}
                                    type="password"
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    placeholder="••••••••••••"
                                    className="w-full bg-transparent border-b border-white/5 p-3 pl-7 text-[11px] font-bold outline-none focus:border-indigo-500 transition-all tracking-widest placeholder:opacity-10"
                                />
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {errorMsg && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-red-500 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                                <ShieldAlert size={14} />
                                <span className="text-[9px] font-black uppercase tracking-widest">{errorMsg}</span>
                            </motion.div>
                        )}
                        {successMsg && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-indigo-400 bg-indigo-400/5 p-4 rounded-xl border border-indigo-400/10">
                                <Save size={14} />
                                <span className="text-[9px] font-black uppercase tracking-widest">{successMsg}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button 
                        type="submit" disabled={loading}
                        className="group relative w-full h-14 bg-indigo-600 overflow-hidden rounded-xl transition-all active:scale-[0.98]"
                    >
                        <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                        <span className="relative z-10 font-black uppercase text-[10px] tracking-[0.5em] flex items-center justify-center group-hover:text-black transition-colors">
                            {loading ? <Loader2 className="animate-spin" size={16} /> : "Update Protocol"}
                        </span>
                    </button>
                </form>

                {/* --- FOOTER DECO --- */}
                <div className="mt-8 flex justify-between items-center px-4 opacity-20">
                    <Activity size={14} />
                    <div className="flex gap-4">
                        <div className="h-1 w-8 bg-white/20 rounded-full" />
                        <div className="h-1 w-12 bg-indigo-500/40 rounded-full" />
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ProfileUpdate;