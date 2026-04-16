import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { motion } from "framer-motion";
import { 
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
    CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
    TrendingUp, Wallet, ArrowDownCircle, Percent, 
    Clock, User as UserIcon, ArrowUpRight, ArrowDownRight, Layers
} from "lucide-react";

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e'];

export default function OwnerDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/owner/finance-summary")
            .then(res => {
                setData(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Finance Error:", err);
                setLoading(false);
            });
    }, []);

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-[#050508]">
            <div className="text-indigo-500 font-black animate-pulse tracking-[0.5em] text-xs">ESTABLISHING SECURE CONNECTION...</div>
        </div>
    );

    const formatDH = (val) => `${Number(val || 0).toLocaleString()} DH`;

    const formattedChartData = data?.chartData?.labels?.map((label, index) => ({
        name: label,
        income: data.chartData.income[index] || 0,
        expense: data.chartData.expense[index] || 0,
    })) || [];

    const cleanPieData = data.expensesByCategory?.map(cat => ({
        category: cat.category,
        total: parseFloat(cat.total)
    })) || [];

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="p-6 space-y-6 max-w-[1600px] mx-auto bg-[#050508] min-h-screen text-white font-sans"
        >
            
            {/* 1. BIG HERO BAR CHART (The New Column View) */}
            <section className="bg-[#0b0d1a] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none">
                    <Layers size={200} className="text-indigo-500" />
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start mb-10 relative z-10 gap-4">
                    <div>
                        <h2 className="text-4xl font-black italic tracking-tighter uppercase text-white leading-none">Capital Analysis</h2>
                        <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mt-3 bg-indigo-500/5 py-1 px-3 rounded-full inline-block border border-indigo-500/10">
                            Monthly Performance Matrix • 2026
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                            <div className="size-2 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]" />
                            <span className="text-[10px] font-black uppercase text-gray-400">Income</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                            <div className="size-2 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e]" />
                            <span className="text-[10px] font-black uppercase text-gray-400">Expense</span>
                        </div>
                    </div>
                </div>

                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={formattedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={8}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis 
                                dataKey="name" 
                                stroke="#4b5563" 
                                fontSize={11} 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontWeight: 800 }}
                                dy={10}
                            />
                            <YAxis hide domain={[0, 'auto']} />
                            <Tooltip cursor={{fill: 'rgba(255,255,255,0.03)'}} content={<CustomTooltip />} />
                            <Bar 
                                dataKey="income" 
                                fill="#6366f1" 
                                radius={[6, 6, 0, 0]} 
                                barSize={35}
                                animationDuration={1500}
                            />
                            <Bar 
                                dataKey="expense" 
                                fill="#f43f5e" 
                                radius={[6, 6, 0, 0]} 
                                barSize={35}
                                animationDuration={2000}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>

            {/* 2. STAT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard title="Total Income" value={formatDH(data.totalIncome)} icon={TrendingUp} color="indigo" />
                <StatCard title="Total Expenses" value={formatDH(data.totalExpense)} icon={ArrowDownCircle} color="rose" />
                <StatCard title="Current Capital" value={formatDH(data.currentCapital)} icon={Wallet} color="purple" />
                <StatCard title="Profit Margin" value={`${data.profit_margin || 0}%`} icon={Percent} color="emerald" />
            </div>

            {/* 3. LOWER GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* TRANSACTIONS */}
                <div className="lg:col-span-2 bg-[#0b0d1a] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-xl">
                    <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
                        <h3 className="text-xs font-black uppercase tracking-[0.4em] text-indigo-400">Activity Stream</h3>
                        <div className="flex items-center gap-2 text-gray-500">
                            <span className="text-[9px] font-black uppercase italic">Live Feed</span>
                            <div className="size-1.5 rounded-full bg-emerald-500 animate-ping" />
                        </div>
                    </div>
                    <div className="divide-y divide-white/5 h-[420px] overflow-y-auto custom-scrollbar">
                        {data.recentTransactions?.length > 0 ? data.recentTransactions.map((tx) => (
                            <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-all group">
                                <div className="flex items-center gap-5">
                                    <div className={`size-12 rounded-2xl flex items-center justify-center border-2 shadow-lg transition-transform group-hover:scale-110 ${tx.type === 'income' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-emerald-500/5' : 'bg-rose-500/10 border-rose-500/20 text-rose-500 shadow-rose-500/5'}`}>
                                        {tx.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                                    </div>
                                    <div>
                                        <p className="text-xs font-black uppercase text-white group-hover:text-indigo-400 transition-colors tracking-widest">{tx.category || 'General'}</p>
                                        <div className="flex items-center gap-2 mt-1.5 opacity-60">
                                            <UserIcon size={12} className="text-indigo-400" />
                                            <span className="text-[10px] font-bold uppercase italic">{tx.user?.name || 'Owner'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-base font-black italic tracking-tight ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        {tx.type === 'income' ? '+' : '-'}{formatDH(tx.amount)}
                                    </p>
                                    <p className="text-[9px] text-gray-600 font-black uppercase mt-1 tracking-[0.2em]">
                                        {new Date(tx.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} • {new Date(tx.created_at).toLocaleDateString('en-GB')}
                                    </p>
                                </div>
                            </div>
                        )) : (
                            <div className="flex flex-col items-center justify-center h-full opacity-20">
                                <Clock size={48} className="mb-4" />
                                <span className="text-xs font-black uppercase tracking-[0.5em]">No Data Found</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-[#0b0d1a] border border-white/5 rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-center text-[10px] font-black uppercase tracking-[0.4em] mb-10 text-gray-500">Resource Allocation</h3>
                        
                        {/* Container ديال المبيان مع إضافة الـ Total في الوسط */}
                        <div className="h-[250px] w-full relative flex items-center justify-center">
                            {/* النص لي غيبان وسط الدائرة */}
                            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-[9px] font-black uppercase text-gray-600 tracking-widest">Spent</span>
                                <span className="text-xl font-black italic text-rose-500">
                                    {formatDH(data.totalExpense)}
                                </span>
                            </div>

                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie 
                                        data={cleanPieData} // استعمل الداتا لي حولنا لـ Numbers
                                        innerRadius={75} 
                                        outerRadius={95} 
                                        paddingAngle={10} 
                                        dataKey="total"
                                        nameKey="category"
                                        stroke="none"
                                    >
                                        {cleanPieData.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Legend: قائمة التصنيفات تحت المبيان */}
                        <div className="mt-10 space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar">
                            {cleanPieData.map((cat, i) => (
                                <div key={i} className="flex justify-between items-center bg-white/[0.03] p-3 px-5 rounded-2xl border border-white/5">
                                    <span className="text-[10px] font-black uppercase text-gray-400 flex items-center gap-3">
                                        <div className="size-2.5 rounded-sm rotate-45" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                        {cat.category}
                                    </span>
                                    <span className="text-[11px] font-black text-white italic">{formatDH(cat.total)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </motion.div>
    );
}

// --- SUB-COMPONENTS ---

function StatCard({ title, value, icon: Icon, color }) {
    const themes = {
        indigo: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5 shadow-indigo-500/5",
        rose: "text-rose-400 border-rose-500/20 bg-rose-500/5 shadow-rose-500/5",
        purple: "text-purple-400 border-purple-500/20 bg-purple-500/5 shadow-purple-500/5",
        emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5 shadow-emerald-500/5"
    };
    return (
        <div className="bg-[#0b0d1a] border border-white/5 p-7 rounded-[2rem] group hover:bg-[#0f1225] transition-all cursor-default shadow-lg">
            <div className={`size-12 rounded-2xl flex items-center justify-center mb-6 border-2 transition-transform group-hover:scale-110 ${themes[color]}`}>
                <Icon size={22} />
            </div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">{title}</p>
            <h3 className="text-2xl font-black italic mt-2 text-white group-hover:tracking-tighter transition-all">{value}</h3>
        </div>
    );
}

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) return (
        <div className="bg-[#050508] border-2 border-white/10 p-5 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <p className="text-[11px] font-black text-indigo-400 uppercase mb-3 tracking-widest border-b border-white/10 pb-2">{label || 'Details'}</p>
            <div className="space-y-2">
                {payload.map((p, i) => (
                    <div key={i} className="flex justify-between gap-8 items-center">
                        <span className="text-[10px] font-black uppercase text-gray-500">{p.name}</span>
                        <span className="text-xs font-black italic" style={{ color: p.color || p.fill }}>
                            {p.value.toLocaleString()} DH
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
    return null;
};