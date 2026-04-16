import { useEffect, useState, useCallback } from 'react';
import adminService from '../../services/adminService';
import RequestTable from '../../components/RequestTable';
import { motion } from 'framer-motion';

export default function HiringRequests() {
    const [allData, setAllData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const res = await adminService.getHireRequests();
            const requests = res.data?.hire_requests || res.data?.data || res.data || [];
            setAllData(requests);
            setFilteredData(requests);
        } catch (err) {
            console.error("Fetch Error:", err);
            setAllData([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'all') {
            setFilteredData(allData);
        } else {
            setFilteredData(allData.filter(r => 
                r.status?.toLowerCase().trim() === 'pending'
            ));
        }
    }, [activeTab, allData]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className="p-8 bg-[#050508] min-h-screen text-slate-200 font-sans selection:bg-indigo-500/30">
            
            {/* --- HEADER (Updated Typography & Icon) --- */}
            <div className="mb-12 group">
                <div className="flex items-center gap-4 mb-2">
                    {/* Recruitment/Talent Icon */}
                    <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.15)] ring-1 ring-white/5">
                        <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h1 className="text-4xl font-[1000] tracking-[-0.07em] uppercase italic leading-none">
                        <span className="text-white">Hiring</span>
                        <span className="text-indigo-500 ml-2">Pipeline</span>
                    </h1>
                </div>
                <div className="h-[1px] w-24 bg-gradient-to-r from-indigo-600 to-transparent mt-2 rounded-full" />
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] ml-1 mt-3 opacity-60">
                    Talent Acquisition Console
                </p>
            </div>

            {/* --- INDIGO PILL TABS --- */}
            <div className="inline-flex items-center p-1 bg-[#0a0a0f] border border-white/[0.03] rounded-[18px] mb-12 shadow-2xl shadow-black/80">
                {[
                    { id: 'all', label: 'Full Roster' },
                    { id: 'pending', label: 'Priority Action' }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-10 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 cursor-pointer z-10 ${
                            activeTab === tab.id ? 'text-white' : 'text-slate-600 hover:text-slate-400'
                        }`}
                    >
                        <span className="relative z-20">{tab.label}</span>
                        
                        {activeTab === tab.id && (
                            <motion.div
                                layoutId="pill-switch-hiring-final"
                                transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
                                className="absolute inset-0 bg-[#4f46e5] rounded-[14px] shadow-[0_0_30px_rgba(79,70,229,0.5)]"
                            />
                        )}
                    </button>
                ))}
            </div>

            {/* --- MAIN CONTENT --- */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-40 gap-4">
                    <div className="w-4 h-4 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin" />
                    <span className="text-[9px] font-black text-indigo-500/30 uppercase tracking-[0.4em]">Syncing Recruitment Cloud...</span>
                </div>
            ) : (
                <div className="relative animate-in fade-in duration-1000">
                    {/* Stats Badge */}
                    <div className="absolute -top-10 right-4 flex items-center gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_#6366f1]" />
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                             {filteredData.length} Candidates Detected
                        </span>
                    </div>
                    
                    <div className="bg-[#08080c] border border-white/[0.04] rounded-[28px] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)]">
                        <RequestTable 
                            requests={filteredData} 
                            type="hiring" 
                            refreshData={fetchData} 
                        />
                    </div>
                </div>
            )}
        </div>
    );
}