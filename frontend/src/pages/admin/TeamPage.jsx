import { useEffect, useState } from 'react';
import adminService from '../../services/adminService';
import { Users, UserCheck, Briefcase, Search, Mail, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
export default function TeamPage({ type = 'employees' }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchTeam = async () => {
            setLoading(true);
            try {
                const res = type === 'employees' 
                    ? await adminService.getAllEmployees() 
                    : await adminService.getAllChefs();
                setData(res.data);
            } catch (err) {
                console.error("Error fetching team:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTeam();
    }, [type]);

    const filteredMembers = data?.[type]?.filter(member => 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full">
        {/* --- Simple Minimalist Spinner --- */}
        <div className="relative w-10 h-10 mb-6">
            <div className="absolute inset-0 border-2 border-indigo-500/10 rounded-full" />
            <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin" />
        </div>

        {/* --- Clean Terminal Text --- */}
        <div className="text-center space-y-1.5">
            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">
                Syncing {type}
            </h2>
            <div className="flex items-center justify-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-indigo-500/40 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 rounded-full bg-indigo-500/40 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 rounded-full bg-indigo-500/40 animate-bounce" />
            </div>
        </div>
    </div>
);

    return (
        <div className="p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-black text-white italic uppercase tracking-tighter">
                        Team Management <span className="text-indigo-500">/ {type}</span>
                    </h1>
                    <p className="text-gray-500 text-sm font-medium">Overview of your professional {type} network.</p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input 
                        type="text" 
                        placeholder={`Search ${type}...`}
                        className="bg-[#0f1121] border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all w-full md:w-64"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard 
                    title="Total Pool" 
                    value={data?.stats?.total || 0} 
                    icon={<Users size={20}/>} 
                    color="indigo" 
                />
                <StatCard 
                    title="Active Now" 
                    value={data?.stats?.active || 0} 
                    icon={<UserCheck size={20}/>} 
                    color="green" 
                />
                <StatCard 
                    title="Busy / In Work" 
                    value={data?.stats?.in_work || 0} 
                    icon={<Briefcase size={20}/>} 
                    color="orange" 
                />
            </div>

            {/* Table */}
            <div className="bg-[#0f1121] rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/[0.02] text-[10px] uppercase text-gray-400 font-black tracking-widest border-b border-white/5">
                            <th className="px-6 py-5">Member Details</th>
                            <th className="px-6 py-5">Speciality</th>
                            <th className="px-6 py-5">Current Status</th>
                            <th className="px-6 py-5">Registration Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredMembers.length > 0 ? (
                            filteredMembers.map((member) => (
                                <tr key={member.id} className="group hover:bg-white/[0.03] transition-all">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-xs">
                                                {member.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-white font-bold group-hover:text-indigo-400 transition-colors">{member.name}</p>
                                                <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                                    <Mail size={10} /> {member.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs text-gray-300 font-medium px-2 py-1 bg-white/5 rounded-md border border-white/5">
                                            {member.contracts?.[0]?.speciality || 'Generalist'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${member.status === 'active' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                            <span className={`text-[10px] font-black uppercase tracking-tighter ${
                                                member.status === 'active' ? 'text-green-500' : 'text-orange-500'
                                            }`}>
                                                {member.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-xs text-gray-500">
                                            <Calendar size={12} />
                                            {member.created_at?.split('T')[0] || 'N/A'}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-20 text-center">
                                    <p className="text-gray-600 font-medium italic">No matches found for "{searchTerm}"</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    const colorClasses = {
        indigo: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
        green: "bg-green-500/10 text-green-500 border-green-500/20",
        orange: "bg-orange-500/10 text-orange-500 border-orange-500/20"
    };

    return (
        <div className={`p-6 rounded-2xl border shadow-xl transition-transform hover:scale-[1.02] duration-300 bg-[#0f1121] ${colorClasses[color].split(' ')[2]}`}>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${colorClasses[color].split(' ').slice(0,2).join(' ')}`}>
                {icon}
            </div>
            <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest">{title}</p>
            <p className="text-3xl text-white font-black mt-1 tracking-tighter">{value}</p>
        </div>
    );
}