import { useEffect, useState } from "react";
import api from "../../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Mail, ShieldCheck, ExternalLink, Search, Globe, Activity } from "lucide-react";

export default function OwnerClients() {
    const [clients, setClients] = useState([]);
    const [rating, setRating] = useState(null);

    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        api.get("/owner/clients")
            .then(res => {
                setClients(res.data.clients);
                setLoading(false);
            })
            .catch(err => {
                console.error("Fetch Error:", err);
                setLoading(false);
            });
        api.get("/owner/rating")
        .then(res => {
            setRating(res.data.rating)
        })
        .catch(err => {
            console.error("Analytics Error:", err);
        });
    }, []);

    // تصفية الكليان على حساب السمية ولا الإيميل
    const filteredClients = clients.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-[#050508]">
            <div className="relative size-16">
                <div className="absolute inset-0 border-2 border-indigo-500/10 rounded-full"></div>
                <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
            </div>
            <p className="mt-6 text-indigo-500 font-black animate-pulse uppercase tracking-[0.4em] text-[9px]">Syncing Client Database...</p>
        </div>
    );

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="p-8 space-y-8 max-w-[1600px] mx-auto"
        >
            {/* Minimal Header */}
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-8">
                <div>
                    <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                        <Users className="text-indigo-500" size={32} />
                        Client Registry
                    </h1>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em] mt-2">
                        Total Records: <span className="text-indigo-400">{clients.length}</span> Identified Entities
                    </p>
                </div>

                <div className="relative group w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-indigo-500 transition-colors" size={16} />
                    <input 
                        type="text"
                        placeholder="FILTER BY IDENTITY..."
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white/[0.02] border border-white/10 rounded-xl py-4 pl-12 pr-6 text-[10px] font-black text-white outline-none focus:border-indigo-500/50 focus:bg-white/[0.04] transition-all w-full tracking-[0.2em]"
                    />
                </div>
            </div>
            
            {/* Quick Summary Cards (Calculated from Data) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MiniStat label="Total Clients" value={clients.length} icon={Users} color="text-indigo-500" />
                <MiniStat label="System Status" value="Online" icon={Globe} color="text-emerald-500" />
                <MiniStat label="Auth Level" value="Owner" icon={ShieldCheck} color="text-purple-500" />
                <MiniStat label="Data Stream" value="Live" icon={Activity} color="text-orange-500" />
            </div>

            {/* Main Registry Table */}
            <div className="bg-[#0b0d1a]/40 border border-white/5 rounded-[2rem] overflow-hidden backdrop-blur-xl shadow-2xl relative">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/[0.01] text-[9px] uppercase text-gray-500 tracking-[0.3em] border-b border-white/5">
                            <th className="px-8 py-5 font-black">Entity Profile</th>
                            <th className="px-8 py-5 font-black">Digital Reach</th>
                            <th className="px-8 py-5 font-black text-right">Access</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        <AnimatePresence>
                            {filteredClients.length > 0 ? filteredClients.map((client, index) => (
                                <motion.tr 
                                    key={client.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.03 }}
                                    className="group hover:bg-white/[0.02] transition-all"
                                >
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="size-10 rounded-xl bg-gradient-to-br from-indigo-600/20 to-indigo-600/5 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black italic shadow-inner">
                                                {client.name.charAt(0)}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-white font-black uppercase tracking-tight text-xs group-hover:text-indigo-400 transition-colors">
                                                    {client.name}
                                                </span>
                                                <span className="text-[8px] text-emerald-500/60 font-black uppercase tracking-widest mt-0.5">
                                                    {client.role?.name || 'Client'}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 text-gray-400 font-bold text-[11px] group-hover:text-white transition-colors tracking-wide">
                                            <Mail size={12} className="text-indigo-500/40" />
                                            {client.email}
                                        </div>
                                    </td>
                                    
                                    <td className="px-8 py-6 text-right">
                                        <button className="inline-flex items-center justify-center size-9 bg-white/[0.03] hover:bg-indigo-600 rounded-lg text-gray-500 hover:text-white transition-all border border-white/5 group/btn">
                                            <ExternalLink size={14} className="group-hover/btn:scale-110 transition-transform" />
                                        </button>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr>
                                    <td colSpan="3" className="px-8 py-20 text-center text-[10px] font-black text-gray-600 uppercase tracking-[0.5em]">
                                        No Records Found in Identity Core
                                    </td>
                                </tr>
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
}

function MiniStat({ label, value, icon: Icon, color }) {
    return (
        <div className="bg-white/[0.01] border border-white/5 p-5 rounded-2xl flex items-center justify-between group hover:border-white/10 transition-all">
            <div>
                <p className="text-[8px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">{label}</p>
                <p className="text-lg font-black text-white italic tracking-tighter">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-white/[0.02] border border-white/5 ${color} opacity-40 group-hover:opacity-100 transition-opacity`}>
                <Icon size={18} />
            </div>
        </div>
    );
}