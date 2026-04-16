import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
    LayoutDashboard, Users, FileText, Briefcase, 
    Wallet, Target, ShieldCheck, Zap, ChevronRight,
    UserCircle,
    ClipboardList,
    Terminal,
    Activity,
    Construction,
    Layers
} from "lucide-react";
import { useEffect } from "react";

export default function Sidebar() {
    const { user, refreshUser } = useAuth();
    const statusStyles = {
    active: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    on_leave: 'text-orange-400 border-orange-400/30 bg-orange-400/10',
    in_work: 'text-indigo-400 border-indigo-400/30 bg-indigo-400/10'
  };

  const currentStyle = statusStyles[user?.status] || 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    useEffect(() => {
        refreshUser();
    }, [refreshUser]);
    const location = useLocation();

    const isActive = (path) => {
        if (path === "/owner") return location.pathname === "/owner";
        return location.pathname.startsWith(path);
    };

    const navItem = (path, icon, label) => {
        const active = isActive(path);
        const themeColor = user?.role === 'client' ? 'bg-emerald-600' : 'bg-indigo-600';
        const shadowColor = user?.role === 'client' ? 'rgba(16,185,129,0.2)' : 'rgba(79,70,229,0.2)';
        const textColor = user?.role === 'client' ? 'text-emerald-400' : 'text-indigo-400';
        return (
            <Link 
                to={path} 
                className={`group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-500 relative overflow-hidden ${
                    active 
                    ? 'bg-indigo-600 text-white shadow-[0_10px_20px_rgba(79,70,229,0.2)]' 
                    : 'text-gray-500 hover:text-white hover:bg-white/[0.03]'
                }`}
            >
                <div className="flex items-center gap-3 z-10">
                    <span className={`transition-transform duration-500 ${active ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-6'}`}>
                        {icon}
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-[0.15em]">{label}</span>
                </div>
                {active && <ChevronRight size={14} className="animate-pulse" />}
                
                {/* Background Glow Effect on Hover */}
                {!active && (
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                )}
            </Link>
        );
    };

    return (
        <aside className="w-72 h-screen bg-[#0b0d17] border-r border-white/5 flex flex-col sticky top-0">
            
            {/* --- Logo Section --- */}
            <div className="p-8 pb-10 flex items-center gap-3">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-indigo-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative w-10 h-10 bg-[#0f1121] border border-white/10 rounded-lg flex items-center justify-center font-black italic text-indigo-500 text-xl shadow-2xl">
                        CS
                    </div>
                </div>
                <div className="flex flex-col">
                    <span className="font-black text-lg tracking-tighter text-white leading-none">CREATIVE</span>
                    <span className="text-[10px] text-indigo-500 font-black tracking-[0.3em] uppercase">Studio</span>
                </div>
            </div>

            {/* --- Scrollable Navigation --- */}
            <nav className="flex-1 overflow-y-auto px-6 space-y-1 custom-scrollbar pb-6">
                
                {user?.role === "admin" && (
                    <div className="space-y-6">
                        <div>
                            <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.25em] mb-4 ml-4 opacity-50">Core Dashboard</p>
                            {navItem("/admin", <LayoutDashboard size={18}/>, "Overview")}
                        </div>

                        <div>
                            <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.25em] mb-4 ml-4 opacity-50">Human & Projects Resources</p>
                            <div className="space-y-1">
                                {navItem("/admin/negotiate-requests", <Target size={18}/>, "Project Offers")}
                                {navItem("/admin/employees", <Users size={18}/>, "Employees")}
                                {navItem("/admin/chefs", <ShieldCheck size={18} className="text-indigo-400"/>, "Project Managers")}
                            </div>
                        </div>

                        <div>
                            <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.25em] mb-4 ml-4 opacity-50">Approval Pipeline</p>
                            <div className="space-y-1">
                                {navItem("/admin/hire-requests", <Briefcase size={18}/>, "Hiring Hub")}
                                {navItem("/admin/leave-requests", <Zap size={18}/>, "Absence Control")}
                                {navItem("/admin/terminate-requests", <FileText size={18} className="text-red-500"/>, "Terminations")}
                            </div>
                        </div>
                    </div>
                )}

                {user?.role === "owner" && (
                    <div className="space-y-1">
                        <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.25em] mb-4 ml-4 opacity-50">Financial Control</p>
                        {navItem("/owner", <Wallet size={18}/>, "Capital & Finance")}
                        {navItem("/owner/projects", <Target size={18}/>, "Global Projects")}
                        {navItem("/owner/clients", <Users size={18}/>, "Clients Database")}
                    </div>
                )}

                {user?.role === "chef" && (
                    <div className="space-y-10 py-4">
                        {/* SECTION: OPERATIONS */}
                        <div className="group/nav">
                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                            <span className="h-[1px] w-4 bg-indigo-500/50"></span>
                            Operations Center
                        </p>
                        <div className="space-y-1">
                            {navItem("/chef", <LayoutDashboard size={20} strokeWidth={2.5} />, "Strategic Hub")}
                        </div>
                        </div>
                        {(user.status === 'active' || user.status === 'in_work') 
                        && (
                            <div className="group/nav animate-in slide-in-from-left-2 duration-500">
                                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                                <span className="h-[1px] w-4 bg-blue-500/50"></span>
                                Logistic & Requests
                                </p>
                                <div className="space-y-1">
                                {navItem("/chef/requests", <ClipboardList size={20} strokeWidth={2.5} />, "Mission Requests")}
                                {navItem("/chef/update-info", <Terminal size={20} strokeWidth={2.5} />, "System Profile")}
                                {navItem("/chef/payslip-history", <Activity size={20} strokeWidth={2.5} />, "Finance Logs")}
                                {navItem("/chef/projects", <Layers size={20} strokeWidth={2.5} />, "Projects")}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {user?.role === "employee" && (
                    <div className="space-y-10 py-4">
                        {/* SECTION: OPERATIONS */}
                        <div className="group/nav">
                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                            <span className="h-[1px] w-4 bg-indigo-500/50"></span>
                            Operations Center
                        </p>
                        <div className="space-y-1">
                            {navItem("/employee", <LayoutDashboard size={20} strokeWidth={2.5} />, "Strategic Hub")}
                        </div>
                        </div>
                        {(user.status === 'active' || user.status === 'in_work')
                        && (
                            <div className="group/nav animate-in slide-in-from-left-2 duration-500">
                                <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                                <span className="h-[1px] w-4 bg-blue-500/50"></span>
                                Logistic & Requests
                                </p>
                                <div className="space-y-1">
                                {navItem("/employee/requests", <ClipboardList size={20} strokeWidth={2.5} />, "Mission Requests")}
                                {navItem("/employee/update-info", <Terminal size={20} strokeWidth={2.5} />, "System Profile")}
                                {navItem("/employee/payslip-history", <Activity size={20} strokeWidth={2.5} />, "Finance Logs")}
                                {/* {navItem("/employee/projects", <Layers size={20} strokeWidth={2.5} />, "Projects")} */}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {user?.role === "client" && (
                    <div className="space-y-10 py-6">
                        {/* SECTION: OPERATIONS */}
                        <div className="group/nav animate-in fade-in slide-in-from-left-4 duration-500">
                            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                                <span className="h-[1px] w-4 bg-indigo-500/50"></span>
                                Operations Center
                            </p>
                            <div className="space-y-1 px-2">
                                {/* Hada l-Hub l-asasi dyal l-client 
                                */}
                                {navItem("/client", <LayoutDashboard size={20} strokeWidth={2} />, "Client Dashboard")}
                            </div>
                        </div>

                        {/* SECTION: LOGISTICS & REQUESTS */}
                        <div className="group/nav animate-in fade-in slide-in-from-left-4 duration-700">
                            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mb-5 ml-4 flex items-center gap-2">
                                <span className="h-[1px] w-4 bg-blue-500/50"></span>
                                Logistics & Requests
                            </p>
                            <div className="space-y-1 px-2">
                                {/* Beddelna l-asmiya bach ykounou kima l-khedma dyal r-routes:
                                */}
                                {navItem("/client/update", <ClipboardList size={20} strokeWidth={2} />, "Profile Settings")}
                                
                                {/* Hada huwa l-blassa fin kadyir l-accept/negotiate */}
                                {navItem("/client/requests-negotiate", <Terminal size={20} strokeWidth={2} />, "Project Negotiations")}
                                
                                {/* Hada m-matchi m3a l-actions dyal l-finances wala payments */}
                                {navItem("/client/operations-negotiate", <Activity size={20} strokeWidth={2} />, "Transaction Logs")}
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* --- Bottom Status Card --- */}
            <div className="p-6 mt-auto">
                <div className="bg-gradient-to-br from-indigo-600/10 to-transparent border border-white/5 rounded-2xl p-4 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                            <ShieldCheck size={16} className="text-indigo-400" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-white font-black uppercase tracking-tighter italic">{user?.name}</span>
                            <span className="text-[8px] text-indigo-400 font-bold uppercase tracking-widest">{user?.role} Mode</span>
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest border transition-colors duration-300 ${currentStyle}`}>
                                {user?.status?.replace('_', ' ') || 'unknown'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center justify-between bg-black/20 rounded-lg px-3 py-2 border border-white/5">
                        <span className="text-[8px] text-gray-500 font-black uppercase tracking-widest text-center w-full">
                            System Protocol: <span className="text-green-500 animate-pulse">Online</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* CSS for custom scrollbar - Add this to your index.css or App.css */}
            <style dangerouslySetInnerHTML={{ __html: `
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99, 102, 241, 0.2); }
            `}} />
        </aside>
    );
}