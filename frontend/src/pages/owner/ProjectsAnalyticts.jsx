import { useEffect, useState } from "react";
import api from "../../services/api";
import { motion } from "framer-motion";
import { 
    Briefcase, CheckCircle2, Clock, Trophy, BarChart2, 
    Zap, TrendingUp, Star, Activity, ShieldCheck, 
    Gem, AlertTriangle 
} from "lucide-react";

export default function ProjectInsights() {
    const [data, setData] = useState(null);
    const [rating, setRating] = useState(0); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Parallel fetching l-ga3 l-data
        Promise.all([
            api.get("/owner/succes-app"),
            api.get("/owner/rating")
        ])
        .then(([successRes, ratingRes]) => {
            setData(successRes.data);
            setRating(ratingRes.data.rating);
            setLoading(false);
        })
        .catch(err => {
            console.error("Analytics Engine Failure:", err);
            setLoading(false);
        });
    }, []);

    const getRatingVibe = (val) => {
        if (val >= 9) return { 
            color: "#FFD700", 
            label: "LEGENDARY", 
            glow: "shadow-[0_0_50px_rgba(255,215,0,0.2)]",
            bg: "bg-yellow-500/5",
            icon: Gem,
            animate: "animate-pulse" 
        };
        if (val >= 8) return { 
            color: "#facc15", 
            label: "ELITE", 
            glow: "shadow-[0_0_30px_rgba(250,204,21,0.15)]",
            bg: "bg-yellow-500/5",
            icon: Trophy,
            animate: "" 
        };
        if (val >= 7) return { 
            color: "#00f2ff", // S-phar (Cyan)
            label: "OPTIMAL", 
            glow: "shadow-[0_0_30px_rgba(0,242,255,0.15)]",
            bg: "bg-cyan-500/5",
            icon: ShieldCheck,
            animate: "" 
        };
        if (val >= 5) return { 
            color: "#22c55e", 
            label: "STABLE", 
            glow: "shadow-[0_0_20px_rgba(34,197,94,0.1)]",
            bg: "bg-emerald-500/5",
            icon: Activity,
            animate: "" 
        };
        return { 
            color: "#ef4444", 
            label: "CRITICAL", 
            glow: "shadow-[0_0_60px_rgba(239,68,68,0.3)]",
            bg: "bg-red-500/10",
            icon: AlertTriangle,
            animate: "animate-bounce" 
        };
    };

    const vibe = getRatingVibe(rating);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-[#050508]">
            <Zap className="text-indigo-500 animate-bounce mb-4" size={40} />
            <div className="text-indigo-500 font-black animate-pulse uppercase tracking-[0.6em] text-[10px]">
                Synchronizing Neural Data...
            </div>
        </div>
    );

    const completionRate = data.totalProjects > 0 
        ? Math.round((data.completedProjects / data.totalProjects) * 100) 
        : 0;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="p-8 space-y-8 bg-[#050508] min-h-screen text-white font-sans"
        >
            {/* Header */}
            <div className="flex justify-between items-start">
                <header>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="size-2 bg-emerald-500 rounded-full animate-ping"></div>
                        <h1 className="text-4xl font-black tracking-tighter italic uppercase underline decoration-indigo-500 underline-offset-8">Operational Analytics</h1>
                    </div>
                    <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mt-4">Proprietary Success Engine v3.0</p>
                </header>
                
                <motion.div 
                    initial={{ x: 20 }}
                    animate={{ x: 0 }}
                    className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-6 backdrop-blur-xl"
                >
                    <div className="text-right font-black">
                        <p className="text-[8px] text-gray-500 uppercase tracking-widest mb-1 italic">Process Efficiency</p>
                        <p className="text-2xl italic text-indigo-500 leading-none">{completionRate}%</p>
                    </div>
                </motion.div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Stat 1: Total Fleet */}
                <motion.div whileHover={{ scale: 1.01 }} className="md:col-span-2 bg-indigo-600 p-8 rounded-[3.5rem] relative overflow-hidden group">
                    <BarChart2 className="absolute right-[-20px] bottom-[-20px] size-40 text-white/10 group-hover:rotate-12 transition-transform duration-700" />
                    <div className="relative z-10">
                        <Briefcase className="text-white mb-6" size={24} />
                        <p className="text-white/60 text-[10px] font-black uppercase tracking-widest leading-none">Total Fleet Projects</p>
                        <h2 className="text-8xl font-black mt-2 italic tracking-tighter leading-none">{data.totalProjects.toString().padStart(2, '0')}</h2>
                    </div>
                </motion.div>

                {/* --- CIRCULAR RATING VISUALIZER --- */}
                <motion.div 
                    layout
                    className={`md:col-span-1 border border-white/5 p-8 rounded-[3.5rem] flex flex-col items-center justify-center transition-all duration-700 relative overflow-hidden ${vibe.bg} ${vibe.glow}`}
                >
                    {/* Background Decorative Glow */}
                    <div className="absolute inset-0 opacity-20 pointer-events-none" 
                         style={{ background: `radial-gradient(circle at center, ${vibe.color}33 0%, transparent 70%)` }} />

                    <div className="relative size-44 flex items-center justify-center">
                        <svg className="size-full -rotate-90">
                            <circle
                                cx="88" cy="88" r="80"
                                fill="transparent"
                                stroke="currentColor"
                                strokeWidth="10"
                                className="text-white/5"
                            />
                            <motion.circle
                                cx="88" cy="88" r="80"
                                fill="transparent"
                                stroke={vibe.color}
                                strokeWidth="10"
                                strokeDasharray="502.6"
                                initial={{ strokeDashoffset: 502.6 }}
                                animate={{ strokeDashoffset: 502.6 - (502.6 * rating) / 10 }}
                                transition={{ duration: 2.5, ease: "circOut" }}
                                strokeLinecap="round"
                                style={{ filter: `drop-shadow(0 0 8px ${vibe.color}aa)` }}
                            />
                        </svg>

                        <div className="absolute flex flex-col items-center justify-center text-center">
                            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity }} className="mb-1">
                                <vibe.icon style={{ color: vibe.color }} size={28} strokeWidth={2.5} />
                            </motion.div>
                            <div className="flex items-baseline justify-center">
                                <span className="text-5xl font-black italic tracking-tighter" style={{ color: vibe.color }}>{rating}</span>
                                <span className="text-gray-500 font-bold text-xs ml-0.5">/10</span>
                            </div>
                            <p className="text-[9px] font-black tracking-[0.2em] text-gray-400 uppercase mt-1 italic">{vibe.label}</p>
                        </div>
                    </div>

                    <div className="mt-6 w-full px-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Neural Quality</span>
                            <div className="size-1.5 rounded-full animate-pulse" style={{ backgroundColor: vibe.color }} />
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden relative">
                            <motion.div 
                                initial={{ x: "-100%" }}
                                animate={{ x: "100%" }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                className="w-1/2 h-full opacity-40"
                                style={{ background: `linear-gradient(90deg, transparent, ${vibe.color}, transparent)` }}
                            />
                        </div>
                    </div>
                </motion.div>

                <StatusBox title="Operational" value={data.completedProjects} icon={CheckCircle2} color="emerald" />
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <StatusBox title="In Progress" value={data.inProgressProjects} icon={Clock} color="amber" />
                 
                 <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="md:col-span-2 bg-[#0b0d1a]/60 border border-white/5 p-2 rounded-[4rem] group"
                >
                    <div className="bg-gradient-to-r from-indigo-500/10 via-transparent to-transparent p-8 rounded-[3.8rem] flex items-center justify-between backdrop-blur-xl relative overflow-hidden">
                        <div className="flex items-center gap-8 relative z-10">
                            <div className="size-24 bg-indigo-500 rounded-[2.5rem] flex items-center justify-center shadow-2xl shadow-indigo-500/40 group-hover:rotate-12 transition-transform duration-500">
                                <Trophy size={44} className="text-white" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-2">MVP Performer Identified</p>
                                <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none">{data.topChef?.name || "System Idle"}</h2>
                                <div className="flex items-center gap-3 mt-4">
                                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase flex items-center gap-2 border border-emerald-500/20">
                                        <TrendingUp size={14} /> High Performance Protocol
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right relative z-10">
                             <div className="text-indigo-500 font-black text-8xl italic leading-none opacity-20 group-hover:opacity-100 transition-all duration-700">#01</div>
                             <p className="text-gray-600 text-[9px] font-black uppercase tracking-widest mt-2">Global Network Rank</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}

function StatusBox({ title, value, icon: Icon, color }) {
    const theme = {
        emerald: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shadow-emerald-500/5",
        amber: "text-amber-400 bg-amber-400/10 border-amber-400/20 shadow-amber-500/5"
    };
    
    return (
        <motion.div 
            whileHover={{ y: -10, backgroundColor: "rgba(255,255,255,0.05)" }}
            className="bg-[#0b0d1a]/60 border border-white/5 p-8 rounded-[3.5rem] flex flex-col justify-between transition-all duration-500 shadow-xl"
        >
            <div className={`size-14 rounded-2xl flex items-center justify-center border ${theme[color]}`}>
                <Icon size={28} />
            </div>
            <div className="mt-8">
                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest leading-none mb-3">{title}</p>
                <h3 className="text-5xl font-black italic tracking-tighter leading-none">{value.toString().padStart(2, '0')}</h3>
            </div>
        </motion.div>
    );
}