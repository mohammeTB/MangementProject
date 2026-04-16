import React from "react";
import { 
    Bell, User, LogOut, Shield, Calendar, DollarSign, Zap, 
    Target, Star, CheckCheck, Clock, Inbox, Edit3, Check, X,
    FilePlus, Trash2,
    MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useHeader } from "../context/HeaderContext";
import { Link } from "react-router-dom";

export default function Header() {
    const {
        logout, user, setIsProfileOpen, setIsNotifOpen, markAllRead, markAsRead, 
        toggleProfile, isProfileOpen, isNotifOpen, profileData, notifications, 
        unreadCount, markingRead, loading, notifRef, dropdownRef, handleAction 
    } = useHeader();

    // Configuration dyal icons o colors 3la hsab type dyal notification
    const getTypeStyles = (type) => {
        const types = {
            'update_info': { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Edit3, label: 'Update Request' },
            'update': { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Zap, label: 'System Update' },
            'create': { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: FilePlus, label: 'Creation' },
            'delete': { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: Trash2, label: 'Removal' }
        };
        return types[type] || { color: 'text-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', icon: Bell, label: 'System' };
    };

    return (
        <header className="h-20 border-b border-white/5 bg-[#050508] px-12 py-8 flex justify-between items-center sticky top-0 z-[100]">
            {/* Logo Section */}
            <div className="flex items-center gap-4 select-none group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white italic shadow-lg shadow-indigo-500/20 group-hover:rotate-12 transition-transform">CP</div>
                <div className="flex flex-col">
                    <h1 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em]">Creative Protocol</h1>
                    <span className="text-white font-black text-lg tracking-tighter italic uppercase underline decoration-indigo-500 decoration-2 underline-offset-4">
                        {profileData?.role ? `${profileData.role} Portal` : "Operational Intelligence"}
                    </span>
                </div>
                
            </div>
            <div className="flex-1 flex justify-center">
                <Link 
                    to="/chat" 
                    className="group relative flex items-center gap-4 px-6 py-2 rounded-2xl border border-white/5 bg-[#0a0a0f] hover:border-indigo-500/40 transition-all duration-500 cursor-pointer overflow-hidden"
                >
                    {/* Animated Scanning Beam (Hover only) */}
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] transition-transform" />

                    {/* System Metadata (Left side) */}
                    <div className="hidden xl:flex flex-col items-end border-r border-white/10 pr-4 opacity-40 group-hover:opacity-100 transition-opacity">
                        <span className="text-[6px] font-black text-gray-500 uppercase tracking-tighter leading-none">Status</span>
                        <span className="text-[8px] font-black text-emerald-500 uppercase leading-none mt-1">Active</span>
                    </div>

                    {/* Main Icon Section */}
                    <div className="relative">
                        <div className="p-2 rounded-lg bg-indigo-500/5 border border-white/5 group-hover:border-indigo-500/30 group-hover:bg-indigo-500/10 transition-all">
                            <MessageSquare size={18} className="text-gray-400 group-hover:text-indigo-400 transition-colors" />
                        </div>
                        {/* Static Dot (No Animation until hover) */}
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-[#0a0a0f] scale-0 group-hover:scale-100 transition-transform duration-300" />
                    </div>

                    {/* Info Container */}
                    <div className="flex flex-col relative z-10">
                        <div className="flex items-center gap-2">
                            <span className="text-[7px] font-black text-indigo-500 uppercase tracking-[0.3em] leading-none">
                                Protocol_09
                            </span>
                            <span className="w-1 h-1 bg-white/20 rounded-full" />
                            <span className="text-[6px] font-mono text-gray-600 group-hover:text-indigo-300 transition-colors">
                                v2.4.0
                            </span>
                        </div>
                        <span className="text-[11px] font-black text-gray-300 group-hover:text-white transition-colors uppercase tracking-tight mt-1">
                            Neural Messaging Node
                        </span>
                    </div>

                    {/* Right Decorator: System Load */}
                    <div className="flex gap-0.5 items-end h-3 ml-2 opacity-30 group-hover:opacity-100 transition-all">
                        <div className="w-[2px] h-[40%] bg-indigo-500/40 group-hover:h-[60%] transition-all duration-300" />
                        <div className="w-[2px] h-[70%] bg-indigo-500/40 group-hover:h-[100%] transition-all duration-500" />
                        <div className="w-[2px] h-[30%] bg-indigo-500/40 group-hover:h-[80%] transition-all duration-400" />
                    </div>
                </Link>
            </div>
            <div className="flex items-center gap-8">
                {/* Notifications Dropdown */}
                <div className="relative" ref={notifRef}>
                    <button 
                        onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                        className={`relative p-2.5 rounded-xl transition-all duration-300 hover:scale-110 border cursor-pointer ${isNotifOpen ? 'bg-indigo-500/20 border-indigo-500/50 text-white' : 'text-gray-400 border-transparent hover:text-white'}`}
                    >
                        <Bell size={22} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-indigo-500 text-white text-[9px] font-black rounded-full border-2 border-[#050508] flex items-center justify-center animate-pulse">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    <AnimatePresence>
                        {isNotifOpen && (
                            <motion.div 
                                initial={{ opacity: 0, y: 15, scale: 0.95 }} 
                                animate={{ opacity: 1, y: 0, scale: 1 }} 
                                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                                className="absolute right-0 mt-4 w-[380px] bg-[#0b0d1a] border border-white/10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden z-[110]"
                            >
                                <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                    <h3 className="text-white font-black uppercase text-[10px] tracking-widest flex items-center gap-2">
                                        <Inbox size={14} className="text-indigo-500" /> Notifications
                                    </h3>
                                    {unreadCount > 0 && (
                                        <button onClick={markAllRead} className="text-[9px] font-black uppercase text-indigo-400 hover:text-white transition-colors cursor-pointer hover:underline">
                                            Mark All Read
                                        </button>
                                    )}
                                </div>

                                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                    {notifications.length > 0 ? notifications.map((n) => {
                                        const config = getTypeStyles(n.data?.type);
                                        const IconComponent = config.icon;

                                        return (
                                            <div key={n.id} className={`p-4 border-b border-white/5 hover:bg-white/[0.03] transition-all group ${!n.read_at ? 'bg-indigo-500/[0.02]' : ''}`}>
                                                <div className="flex gap-3">
                                                    <div className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${config.bg} ${config.color} border ${config.border}`}>
                                                        <IconComponent size={14} />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <span className={`text-[7px] font-black uppercase tracking-widest ${config.color} mb-1 block`}>
                                                            {config.label}
                                                        </span>
                                                        <p className="text-[11px] text-gray-300 font-bold mb-3 leading-tight">
                                                            {n.data?.message || 'New System Alert'}
                                                        </p>

                                                        {/* Actions Logic: Only show for update_info type */}
                                                        {n.data?.request_id && !n.read_at && n.data?.type === 'update_info' && (
                                                            <div className="flex gap-2 mb-3">
                                                                <button 
                                                                    onClick={() => handleAction(n.data.request_id, n.data.type, 'approve')}
                                                                    className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500 border border-emerald-500/20 text-emerald-500 hover:text-white rounded-xl text-[9px] font-black uppercase transition-all flex items-center justify-center gap-1 cursor-pointer"
                                                                >
                                                                    <Check size={12} /> Approve
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleAction(n.data.request_id, n.data.type, 'reject')}
                                                                    className="px-3 py-2 bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-500 hover:text-white rounded-xl text-[9px] font-black uppercase transition-all cursor-pointer flex items-center justify-center"
                                                                >
                                                                    <X size={12} />
                                                                </button>
                                                            </div>
                                                        )}

                                                        <div className="flex justify-between items-center mt-2">
                                                            <span className="text-[8px] text-gray-600 font-black uppercase flex items-center gap-1 group-hover:text-gray-400 transition-colors">
                                                                <Clock size={10} /> {new Date(n.created_at).toLocaleTimeString()}
                                                            </span>
                                                            {!n.read_at && (
                                                                <button 
                                                                    onClick={() => markAsRead(n.id)} 
                                                                    disabled={markingRead === n.id}
                                                                    className="text-indigo-500 hover:text-white transition-all cursor-pointer disabled:opacity-30"
                                                                >
                                                                    {markingRead === n.id ? (
                                                                        <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                                                    ) : (
                                                                        <CheckCheck size={16} className="group-hover:scale-125 transition-transform" />
                                                                    )}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }) : (
                                        <div className="p-10 text-center opacity-20 select-none">
                                            <Inbox size={30} className="mx-auto mb-2" />
                                            <p className="text-[9px] font-black uppercase tracking-widest">Database Clear</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Profile Section */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={toggleProfile}
                        className="flex items-center gap-3 pl-6 border-l border-white/10 hover:opacity-80 transition-all group cursor-pointer"
                    >
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-black text-white uppercase tracking-wider">{user?.name}</span>
                            <span className="text-[9px] text-indigo-400 font-black uppercase px-2 py-0.5 bg-indigo-500/10 rounded-full border border-indigo-500/20">
                                {user?.role}
                            </span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center border border-white/10 shadow-lg group-hover:shadow-indigo-500/20 transition-all">
                            <User size={20} className="text-white" />
                        </div>
                    </button>

                    <AnimatePresence>
                        {isProfileOpen && (
                            <motion.div 
                                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                                className="absolute right-0 mt-4 w-[400px] bg-[#0b0d1a] border border-white/10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden z-[110]"
                            >
                                {loading ? (
                                    <div className="p-16 text-center">
                                        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                        <p className="font-black text-indigo-500 text-[9px] uppercase tracking-[0.3em]">Accessing Core...</p>
                                    </div>
                                ) : profileData && (
                                    <div className="p-8">
                                        <div className="flex items-center gap-4 mb-8 select-none">
                                            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center relative">
                                                <Shield size={28} className="text-indigo-400" />
                                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0b0d1a] shadow-lg" />
                                            </div>
                                            <div>
                                                <h3 className="text-white font-black uppercase text-xl italic leading-none">{profileData.name}</h3>
                                                <p className="text-gray-500 text-[10px] font-bold mt-1 uppercase tracking-tight opacity-60">{profileData.email}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 mb-6">
                                            <InfoBox label="Designation" value={profileData.role} icon={Star} color="text-yellow-500" />
                                            <InfoBox label="Registry Date" value={new Date(profileData.created_at).toLocaleDateString()} icon={Calendar} color="text-indigo-400" />
                                        </div>

                                        <div className="space-y-4">
                                            {profileData.salary && (
                                                <div className="grid grid-cols-2 gap-3">
                                                    <InfoBox label="Salary Allocation" value={`${profileData.salary} DH`} icon={DollarSign} color="text-emerald-500" />
                                                    {profileData.speciality && <InfoBox label="Field of Expertise" value={profileData.speciality} icon={Target} color="text-purple-500" />}
                                                </div>
                                            )}
                                            
                                            
                                            {profileData.my_projects?.length > 0 && (
                                                <div className="bg-white/[0.03] border border-white/5 rounded-[1.8rem] p-5">
                                                    <div className="flex justify-between items-center mb-4">
                                                        <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Investment Summary</p>
                                                        <span className="text-emerald-500 font-black text-xs">{profileData.total_invested?.toLocaleString()} DHJ</span>
                                                    </div>
                                                    <div className="max-h-[100px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                                        {profileData.my_projects.map(proj => (
                                                            <div key={proj.id} className="flex justify-between items-center bg-white/[0.02] p-2 rounded-lg border border-white/5 hover:bg-white/[0.05] transition-colors cursor-default">
                                                                <span className="text-[10px] text-white font-bold truncate w-24">{proj.name}</span>
                                                                <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase ${proj.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'}`}>
                                                                    {proj.status}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <button onClick={logout} className="w-full mt-8 py-4 bg-red-500/5 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 border border-red-500/10 group/btn cursor-pointer shadow-lg hover:shadow-red-500/20">
                                            <LogOut size={16} className="group-hover/btn:-translate-x-1 transition-transform" /> 
                                            Terminate System Session
                                        </button>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
}

function InfoBox({ label, value, icon: Icon, color }) {
    return (
        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl hover:bg-white/[0.04] transition-colors group cursor-default">
            <div className="flex items-center gap-2 mb-1.5 opacity-50 group-hover:opacity-100 transition-opacity">
                <Icon size={12} className={color} />
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{label}</span>
            </div>
            <div className="text-white font-bold text-xs truncate uppercase tracking-tight">{value || "---"}</div>
        </div>
    );
}