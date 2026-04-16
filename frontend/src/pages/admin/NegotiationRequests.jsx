import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminService from '../../services/adminService';
import RequestTable from '../../components/RequestTable';
import { X, DollarSign, MessageSquare, Send, AlertCircle, Loader2, TrendingUp, Briefcase } from 'lucide-react';

export default function NegotiateRequests() {
    const [allData, setAllData] = useState([]); 
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending');

    const [selectedRequest, setSelectedRequest] = useState(null);
    const [suggestedPrice, setSuggestedPrice] = useState('');
    const [adminReason, setAdminReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const fetchData = async () => {
        try {
            const res = await adminService.getNegotiateRequests();
            const requests = res.data.negotiation_requests || res.data || [];
            setAllData(requests);
            filterRequests(requests, activeTab);
        } catch (err) { console.error("Error:", err); } 
        finally { setLoading(false); }
    };

    const filterRequests = (data, tab) => {
        setFilteredData(tab === 'pending' ? data.filter(r => r.status === 'pending') : data.filter(r => r.status !== 'pending'));
    };

    const handleSendOffer = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});
        
        try {
            const res = await adminService.negotiateClient(
                selectedRequest.id, 
                suggestedPrice, 
                adminReason
            );
            if (res?.success) {
                setSelectedRequest(null);
                setSuggestedPrice('');
                setAdminReason('');
                fetchData(); 
            } else if (res?.message) {
                alert(res.message); 
            }
        } catch (err) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors);
            } else if (err.response?.data?.message) {
                alert(err.response.data.message);
            } else {
                console.error("General Error:", err);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => { fetchData(); }, []);
    useEffect(() => { filterRequests(allData, activeTab); }, [activeTab, allData]);

    return (
        <div className="p-8 min-h-screen bg-[#05060f] text-white font-sans selection:bg-indigo-500/30">
            {/* Header */}
            <header className="mb-10 flex justify-between items-center">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                        <TrendingUp className="text-indigo-500 animate-pulse" size={28} />
                        Deal <span className="text-indigo-500 text-stroke-sm">Flow</span>
                    </h1>
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-[0.4em] mt-1">Management Console</p>
                </motion.div>
            </header>

            {/* Navigation Tabs */}
            <nav className="flex gap-2 bg-white/[0.02] p-1.5 rounded-2xl w-fit mb-10 border border-white/5 backdrop-blur-md">
                {['pending', 'history'].map((tab) => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)} 
                        className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all cursor-pointer ${
                            activeTab === tab 
                            ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' 
                            : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                        }`}
                    >
                        {tab === 'pending' ? 'Active Proposals' : 'Closed Archive'}
                    </button>
                ))}
            </nav>

            {/* Main Table Content */}
            <main className={`relative ${loading ? 'opacity-40 select-none' : ''}`}>
                <div 
                    className="cursor-pointer group"
                    onClick={(e) => {
                        const row = e.target.closest('tr');
                        if (row) {
                            const id = row.getAttribute('data-id');
                            const req = filteredData.find(r => r.id == id);
                            if (req && req.status === 'pending') {
                                setErrors({});
                                setSelectedRequest(req);
                            }
                        }
                    }}
                >
                    <RequestTable requests={filteredData} type="negotiate-project" refreshData={fetchData} />
                </div>
            </main>

            {/* The Professional Mini-Form Modal */}
            <AnimatePresence>
                {selectedRequest && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Smooth Backdrop */}
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedRequest(null)}
                            className="absolute inset-0 bg-black/70 backdrop-blur-xl cursor-zoom-out" 
                        />
                        
                        {/* Compact Form Card */}
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-[#0c0e1a]/90 border border-white/10 w-full max-w-[320px] rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden backdrop-blur-2xl"
                        >
                            <div className="p-8">
                                <header className="flex justify-between items-center mb-8">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
                                        <h2 className="font-black italic uppercase text-[11px] tracking-widest text-indigo-400">Offer Counter</h2>
                                    </div>
                                    <button 
                                        onClick={() => setSelectedRequest(null)} 
                                        className="text-gray-500 hover:text-white transition-colors cursor-pointer p-1 hover:bg-white/5 rounded-full"
                                    >
                                        <X size={18}/>
                                    </button>
                                </header>

                                <form onSubmit={handleSendOffer} className="space-y-6">
                                    {/* Minimalist Price Input */}
                                    <div className="space-y-2 group">
                                        <div className="relative transition-transform duration-300 group-focus-within:scale-[1.02]">
                                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-500 font-black text-sm">$</span>
                                            <input 
                                                type="number" required autoFocus
                                                value={suggestedPrice} onChange={(e) => setSuggestedPrice(e.target.value)}
                                                className={`w-full bg-white/[0.03] border ${errors['payload.suggested_price'] ? 'border-red-500/50' : 'border-white/5'} rounded-[1.5rem] py-5 pl-10 pr-6 text-white text-xl font-black outline-none focus:border-indigo-500/30 transition-all placeholder:text-gray-800 tracking-tight`}
                                                placeholder="0.00"
                                            />
                                        </div>
                                        {errors['payload.suggested_price'] && (
                                            <p className="text-red-500 text-[9px] font-bold flex items-center gap-1 px-2 uppercase tracking-tighter italic">
                                                <AlertCircle size={10}/> {errors['payload.suggested_price'][0]}
                                            </p>
                                        )}
                                    </div>

                                    {/* Minimalist Note Textarea */}
                                    <div className="relative group">
                                        <textarea 
                                            required value={adminReason} onChange={(e) => setAdminReason(e.target.value)}
                                            className="w-full bg-white/[0.03] border border-white/5 rounded-[1.5rem] p-5 text-white text-[11px] font-medium outline-none focus:border-indigo-500/30 min-h-[110px] resize-none transition-all placeholder:text-gray-700"
                                            placeholder="Write a professional note..."
                                        />
                                        <MessageSquare size={14} className="absolute bottom-4 right-5 text-gray-700 pointer-events-none" />
                                    </div>

                                    {/* Dispatch Button */}
                                    <button 
                                        disabled={isSubmitting}
                                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[10px] py-5 rounded-[1.5rem] shadow-xl shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-3 tracking-[0.3em] disabled:opacity-50 active:scale-95 group"
                                    >
                                        {isSubmitting ? (
                                            <Loader2 className="animate-spin" size={16}/>
                                        ) : (
                                            <>
                                                <Send size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"/> 
                                                Dispatch
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}