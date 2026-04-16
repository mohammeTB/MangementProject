import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Send, Calendar, User, ShieldAlert, 
    Loader2, CheckCircle2, AlertTriangle, X,
    ChevronUp, ChevronDown, Terminal, Fingerprint, Activity,
    Clock, HardDrive, Cpu, ShieldCheck
} from "lucide-react";
import api from "../services/api";

// --- Custom Components: Futuristic Number Scroller ---
const DateScroller = ({ label, value, min, max, onChange, activeColor }) => {
    const increment = () => value < max && onChange(value + 1);
    const decrement = () => value > min && onChange(value - 1);

    return (
        <div className="flex-1 flex flex-col items-center gap-1 bg-white/[0.03] p-3 rounded-xl border border-white/5 group hover:border-white/20 transition-all duration-300">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-500 group-hover:text-zinc-200 transition-colors">{label}</span>
            <button type="button" onClick={increment} className="text-zinc-600 hover:text-white transition-colors cursor-pointer"><ChevronUp size={14}/></button>
            <span className="text-xl font-black font-mono tracking-tighter tabular-nums" style={{ color: activeColor }}>
                {value.toString().padStart(2, '0')}
            </span>
            <button type="button" onClick={decrement} className="text-zinc-600 hover:text-white transition-colors cursor-pointer"><ChevronDown size={14}/></button>
        </div>
    );
};

const Toast = ({ message, type, onClose }) => (
    <motion.div 
        initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
        className={`fixed top-6 right-6 z-[100] flex items-center gap-4 px-6 py-4 rounded-2xl border backdrop-blur-2xl shadow-2xl ${
            type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
        }`}
    >
        <div className={`p-1.5 rounded-lg ${type === 'success' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
            {type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
        </div>
        <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-widest opacity-50">{type === 'success' ? 'Success' : 'Error'}</span>
            <p className="text-xs font-bold tracking-tight">{message}</p>
        </div>
        <button onClick={onClose} className="ml-2 hover:bg-white/10 p-1 rounded-full transition-all cursor-pointer"><X size={14} /></button>
    </motion.div>
);

function Requests() {
    const [requestType, setRequestType] = useState("leave");
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    
    const today = new Date();
    const [startDate, setStartDate] = useState({ d: today.getDate(), m: today.getMonth() + 1, y: today.getFullYear() });
    const [endDate, setEndDate] = useState({ d: today.getDate() + 1, m: today.getMonth() + 1, y: today.getFullYear() });
    const [formData, setFormData] = useState({ name: "", reason: "" });

    useEffect(() => {
        const handleMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const showNotify = (msg, type = "success") => {
        setToast({ message: msg, type });
        setTimeout(() => setToast(null), 5000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const payload = {
            reason: formData.reason,
            payload: {
                name: formData.name,
                ...(requestType === 'leave' && {
                    start_date: `${startDate.y}-${startDate.m}-${startDate.d}`,
                    end_date: `${endDate.y}-${endDate.m}-${endDate.d}`
                })
            }
        };
        try {
            const endpoint = requestType === "leave" ? "/requests/leave" : requestType === "terminate" ? "/requests/termination" : "/requests/update-info";
            const res = await api.post(endpoint, payload);
            showNotify(res.data.message || "Protocol Transmitted");
            setFormData({ name: "", reason: "" });
        } catch (err) {
            showNotify(err.response?.data?.message || "Transmission Error", "error");
        } finally {
            setLoading(false);
        }
    };

    const configs = {
        leave: { color: "#10b981", glow: "rgba(16,185,129,0.15)", icon: <Calendar size={24}/>, label: "Leave Cycle", sub: "Temporal Absence Protocol" },
        "update-info": { color: "#6366f1", glow: "rgba(99,102,241,0.15)", icon: <User size={24}/>, label: "Identity Sync", sub: "Credential Update Node" },
        terminate: { color: "#f43f5e", glow: "rgba(244,63,94,0.15)", icon: <ShieldAlert size={24}/>, label: "Service Exit", sub: "Contract Termination Sequence" }
    };

    return (
        <div className="min-h-screen bg-[#050507] text-white p-6 flex items-center justify-center font-sans overflow-x-hidden selection:bg-white/20">
            
            <div 
                className="fixed pointer-events-none transition-all duration-1000 ease-out"
                style={{
                    background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, ${configs[requestType].glow}, transparent 70%)`,
                    inset: 0, zIndex: 0
                }}
            />

            <AnimatePresence>{toast && <Toast {...toast} onClose={() => setToast(null)} />}</AnimatePresence>

            <motion.div layout className="w-full max-w-lg relative z-10">
                
                {/* Header Section */}
                <div className="flex justify-between items-start mb-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-white/5 rounded-md border border-white/10">
                                <Terminal size={12} className="text-zinc-400" />
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-zinc-500">Core // Command</span>
                        </div>
                        <h1 className="text-5xl font-[1000] tracking-tighter leading-none">
                            {requestType === 'terminate' || requestType === 'leave' ? 'EXIT' :  'EDIT'}<span className="text-white/10">.SYS</span>
                        </h1>
                        <div className="flex items-center gap-2 text-zinc-400">
                             <Fingerprint size={14} style={{ color: configs[requestType].color }} />
                             <span className="text-[10px] font-bold uppercase tracking-widest">{configs[requestType].sub}</span>
                        </div>
                    </div>
                    <motion.div 
                        key={requestType} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="p-4 bg-zinc-900 rounded-2xl border border-white/5 shadow-xl" 
                        style={{ color: configs[requestType].color, boxShadow: `0 0 30px ${configs[requestType].glow}` }}
                    >
                        {configs[requestType].icon}
                    </motion.div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1.5 p-1.5 bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/5 mb-8">
                    {Object.keys(configs).map((type) => (
                        <button
                            key={type}
                            onClick={() => setRequestType(type)}
                            className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-500 cursor-pointer ${
                                requestType === type ? "bg-white text-black shadow-lg" : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                            }`}
                        >
                            <span className="text-[9px] font-black uppercase tracking-wider">{configs[type].label}</span>
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Input Field */}
                    <div className="group space-y-3">
                        <div className="flex justify-between items-end px-1">
                            <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 group-focus-within:text-white transition-colors">Digital Signature</label>
                            <Cpu size={12} className="text-zinc-700" />
                        </div>
                        <div className="relative">
                            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-white transition-colors" size={16} />
                            <input 
                                name="name" value={formData.name} onChange={handleChange}
                                placeholder="FULL LEGAL NAME"
                                className="w-full bg-white/[0.02] border-2 border-white/5 rounded-2xl py-4 pl-12 pr-6 text-sm font-bold tracking-tight outline-none focus:border-white/20 focus:bg-white/[0.04] transition-all placeholder:text-zinc-800 uppercase"
                            />
                        </div>
                    </div>

                    {/* Dates */}
                    <AnimatePresence mode="wait">
                        {requestType === 'leave' && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Clock size={12} className="text-zinc-500" />
                                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Start</span>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <DateScroller label="D" value={startDate.d} min={1} max={31} onChange={(v)=>setStartDate({...startDate, d:v})} activeColor={configs[requestType].color}/>
                                        <DateScroller label="M" value={startDate.m} min={1} max={12} onChange={(v)=>setStartDate({...startDate, m:v})} activeColor={configs[requestType].color}/>
                                        <DateScroller label="Y" value={startDate.y} min={2024} max={2030} onChange={(v)=>setStartDate({...startDate, y:v})} activeColor={configs[requestType].color}/>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 px-1">
                                        <Clock size={12} className="text-zinc-500" />
                                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">End</span>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <DateScroller label="D" value={endDate.d} min={1} max={31} onChange={(v)=>setEndDate({...endDate, d:v})} activeColor={configs[requestType].color}/>
                                        <DateScroller label="M" value={endDate.m} min={1} max={12} onChange={(v)=>setEndDate({...endDate, m:v})} activeColor={configs[requestType].color}/>
                                        <DateScroller label="Y" value={endDate.y} min={2024} max={2030} onChange={(v)=>setEndDate({...endDate, y:v})} activeColor={configs[requestType].color}/>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Reason */}
                    <div className="group space-y-3">
                        <div className="flex justify-between items-end px-1">
                            <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500 group-focus-within:text-white transition-colors">Justification</label>
                            <HardDrive size={12} className="text-zinc-700" />
                        </div>
                        <textarea 
                            name="reason" value={formData.reason} onChange={handleChange}
                            placeholder="EXPLAIN NECESSITY..."
                            className="w-full bg-white/[0.02] border-2 border-white/5 p-5 rounded-2xl text-sm font-bold leading-relaxed h-32 outline-none focus:border-white/20 focus:bg-white/[0.04] transition-all resize-none placeholder:text-zinc-800"
                        />
                    </div>

                    {/* Submit Button */}
                    <motion.button 
                        whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        disabled={loading}
                        className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.3em] transition-all cursor-pointer shadow-xl relative overflow-hidden ${
                            requestType === 'terminate' 
                            ? 'bg-rose-600 text-white' 
                            : 'bg-white text-black hover:bg-zinc-100'
                        }`}
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : (
                            <>Transmit Protocol <Send size={16} /></>
                        )}
                    </motion.button>
                </form>

                {/* Footer */}
                <div className="mt-12 flex justify-between items-center opacity-30 border-t border-white/5 pt-6 px-1">
                    <div className="flex items-center gap-3">
                        <Activity size={10} className="animate-pulse text-emerald-500" />
                        <span className="text-[7px] font-black tracking-[0.2em] uppercase flex items-center gap-1"><ShieldCheck size={8}/> Encrypted</span>
                    </div>
                    <span className="text-[8px] font-mono font-bold text-white uppercase tracking-tighter">TRX-0x{Math.random().toString(16).substring(2, 8).toUpperCase()}</span>
                </div>
            </motion.div>
        </div>
    );
}

export default Requests;