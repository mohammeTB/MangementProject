import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import { 
    Users, FileText, CheckCircle, Clock, AlertCircle, 
    ChevronRight, Activity, ShieldCheck, Terminal 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        employees: { total: 0, active: 0 },
        chefs: { total: 0, active: 0 },
        requests: { hiring: 0, leave: 0, negotiation: 0 }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [empRes, chefRes, hireRes, leaveRes, negRes] = await Promise.all([
                    adminService.getAllEmployees(),
                    adminService.getAllChefs(),
                    adminService.getHireRequests(),
                    adminService.getLeaveRequests(),
                    adminService.getNegotiateRequests()
                ]);

                setStats({
                    employees: empRes.data.stats,
                    chefs: chefRes.data.stats,
                    requests: {
                        hiring: hireRes.data.hire_requests.length,
                        leave: leaveRes.data.leave_requests.length,
                        negotiation: negRes.data.negotiation_requests.length
                    }
                });
            } catch (err) {
                console.error("Dashboard Fetch Error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return (
        <div className="min-h-screen bg-[#050508] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Terminal className="text-indigo-500 animate-pulse" size={40} />
                <span className="text-xs font-mono text-indigo-500 tracking-[0.5em] animate-pulse">INITIALIZING_SYSTEM...</span>
            </div>
        </div>
    );

    return (
        <div className="p-10 bg-[#050508] min-h-screen text-slate-300 font-sans">
            {/* --- HEADER --- */}
            <header className="mb-12 flex justify-between items-end">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="h-[1px] w-8 bg-indigo-500" />
                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">System Overview</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
                        Command Center <span className="text-indigo-500 text-2xl">v4.0</span>
                    </h1>
                </div>
                <div className="hidden md:block text-right">
                    <p className="text-[10px] font-mono text-slate-500">SESSION_ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                    <p className="text-[10px] font-mono text-emerald-500">ENCRYPTION: AES-256-GCM</p>
                </div>
            </header>

            {/* --- CORE METRICS GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard 
                    label="Total Personnel" 
                    value={stats.employees.total + stats.chefs.total} 
                    icon={<Users size={20} />} 
                    color="indigo"
                />
                <StatCard 
                    label="Active Nodes" 
                    value={stats.employees.active + stats.chefs.active} 
                    icon={<Activity size={20} />} 
                    color="emerald"
                />
                <StatCard 
                    label="Hiring Pipeline" 
                    value={stats.requests.hiring} 
                    icon={<ShieldCheck size={20} />} 
                    color="amber"
                    onClick={() => navigate('/admin/hire-requests')}
                />
                <StatCard 
                    label="System Alerts" 
                    value={stats.requests.leave} 
                    icon={<AlertCircle size={20} />} 
                    color="rose"
                    onClick={() => navigate('/admin/leave-requests')}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* --- HR DISTRIBUTION --- */}
                <div className="lg:col-span-2 bg-white/[0.02] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users size={120} />
                    </div>
                    
                    <h3 className="text-white font-black text-xl mb-8 flex items-center gap-3 uppercase tracking-tight">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                        Human Resources Distribution
                    </h3>
                    
                    <div className="space-y-8 relative z-10">
                        <MetricBar 
                            label="Operational Employees" 
                            count={stats.employees.total} 
                            total={stats.employees.total + stats.chefs.total} 
                            color="bg-indigo-500" 
                            subText="Active personnel in system"
                        />
                        <MetricBar 
                            label="Project Managers" 
                            count={stats.chefs.total} 
                            total={stats.employees.total + stats.chefs.total} 
                            color="bg-purple-600" 
                            subText="Authorized project leads"
                        />
                    </div>
                </div>

                {/* --- REQUESTS PIPELINE --- */}
                <div className="bg-[#0a0a0f] border border-indigo-500/10 rounded-3xl p-8 flex flex-col">
                    <h3 className="text-white font-black text-xl mb-6 flex items-center gap-3 uppercase tracking-tight">
                        <FileText size={20} className="text-amber-500" /> 
                        Requests
                    </h3>
                    
                    <div className="flex-1 space-y-4">
                        <RequestLink 
                            label="Negotiations" 
                            count={stats.requests.negotiation} 
                            onClick={() => navigate('/admin/negotiate-requests')}
                        />
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                            <p className="text-[10px] font-bold text-slate-500 uppercase mb-2 italic">Security Protocol</p>
                            <p className="text-[11px] leading-relaxed">
                                All requests require multi-level approval before system deployment.
                            </p>
                        </div>
                    </div>

                    <button className="mt-8 w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all transform hover:scale-[1.02] active:scale-95">
                        Refresh Database
                    </button>
                </div>
            </div>
        </div>
    );
}

/* --- REUSABLE COMPONENTS WITH DYNAMIC HOVERS --- */

function StatCard({ label, value, icon, color, onClick }) {
    const theme = {
        indigo: "border-indigo-500/20 text-indigo-500 bg-indigo-500/5",
        emerald: "border-emerald-500/20 text-emerald-500 bg-emerald-500/5",
        amber: "border-amber-500/20 text-amber-500 bg-amber-500/5",
        rose: "border-rose-500/20 text-rose-500 bg-rose-500/5"
    };

    return (
        <div 
            onClick={onClick}
            className={`group p-6 rounded-[2rem] border transition-all duration-500 cursor-pointer relative overflow-hidden ${theme[color]} hover:bg-opacity-10 hover:border-opacity-40`}
        >
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity rotate-12">
                {icon}
            </div>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform`}>
                    {icon}
                </div>
                <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{label}</p>
            <p className="text-4xl font-black text-white italic tracking-tighter">{value}</p>
        </div>
    );
}

function MetricBar({ label, count, total, color, subText }) {
    const percentage = Math.min((count / total) * 100, 100);
    return (
        <div>
            <div className="flex justify-between items-end mb-3">
                <div>
                    <p className="text-white font-bold text-sm uppercase tracking-tight">{label}</p>
                    <p className="text-[10px] text-slate-500 font-mono italic">{subText}</p>
                </div>
                <span className="text-2xl font-black text-white italic">{count}<span className="text-xs text-slate-600 not-italic ml-1">/{total}</span></span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden p-[2px]">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                    className={`h-full ${color} rounded-full`} 
                />
            </div>
        </div>
    );
}

function RequestLink({ label, count, onClick }) {
    return (
        <div 
            onClick={onClick}
            className="flex justify-between items-center p-5 rounded-2xl bg-white/[0.03] border border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all cursor-pointer group"
        >
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">{label}</span>
            <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-sm border border-indigo-500/20">
                    {count}
                </span>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-indigo-500" />
            </div>
        </div>
    );
}