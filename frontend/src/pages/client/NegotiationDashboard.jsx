import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, XCircle, Clock, Search, 
  Calendar, Briefcase, Rocket,
  Loader2, Sparkles
} from 'lucide-react';
import api from '../../services/api';

const NegotiationDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/client/requests-negotiate');
      setRequests(res.data.requests || []);
    } catch (err) {
      alert("Error fetching requests", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    if (actionLoading) return;

    setActionLoading(id);
    try {
      const endpoint = action === 'accept' 
        ? `/client/negotiate-accept/${id}` 
        : `/client/negotiate-refuse/${id}`;
      
      await api.post(endpoint);
      await fetchRequests(); 
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Operation failed!";
      
      console.error("Action failed:", errorMessage);
      
      alert(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  const pendingNegotiations = requests.filter(r => r.status === 'negotiating');
  const otherRequests = requests.filter(r => r.status !== 'negotiating');

  if (loading) return (
    <div className="min-h-screen bg-[#020205] flex items-center justify-center flex-col gap-4">
      <div className="relative">
        <Loader2 className="text-indigo-500 animate-spin" size={48} />
        <div className="absolute inset-0 blur-xl bg-indigo-500/20 animate-pulse" />
      </div>
      <span className="text-[10px] font-black tracking-[0.5em] text-indigo-500/50 uppercase">Syncing_Terminal...</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020205] text-zinc-300 p-4 md:p-10 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* --- HEADER --- */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-l-2 border-indigo-600 pl-8">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">
              Negotiation <span className="text-indigo-500 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">Hub</span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold tracking-[0.5em] uppercase">Secure_Transaction_Portal_v2.0</p>
          </div>
          <div className="px-6 py-3 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl backdrop-blur-md flex items-center gap-4">
             <div className="relative">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-40" />
             </div>
             <span className="text-xs font-black uppercase tracking-widest text-white">{pendingNegotiations.length} Live Proposals</span>
          </div>
        </header>

        {/* --- SECTION: LIVE OFFERS --- */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] flex items-center gap-2">
              <Clock size={12} /> Pending_Decision
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-indigo-500/20 to-transparent" />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <AnimatePresence mode="popLayout">
              {pendingNegotiations.map((req) => (
                <motion.div
                  key={req.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white/[0.015] border border-white/5 hover:border-indigo-500/30 transition-all duration-500 backdrop-blur-2xl rounded-[2.5rem] p-10 relative overflow-hidden group"
                >
                  <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700 pointer-events-none">
                    <Rocket size={200} />
                  </div>

                  <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                           <Sparkles size={10} className="text-indigo-500" />
                           <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em]">Offer_Received</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white tracking-tight">{req.payload.name}</h3>
                      </div>
                      <div className="bg-indigo-600/10 border border-indigo-600/20 px-6 py-3 rounded-2xl">
                        <span className="text-indigo-400 font-black italic text-xl">{req.payload.admin_suggested_price} DH</span>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-500 leading-relaxed italic border-l border-white/10 pl-4">
                      "{req.payload.description}"
                    </p>

                    <div className="flex flex-wrap gap-4">
                       <div className="px-4 py-2 bg-white/[0.03] rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 border border-white/5">
                          <Calendar size={12} className="text-zinc-600"/> {req.payload.duration}
                       </div>
                       <div className="px-4 py-2 bg-white/[0.03] rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 border border-white/5">
                          <Briefcase size={12} className="text-zinc-600"/> {req.payload.type}
                       </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button 
                        disabled={actionLoading !== null} // Disable all buttons during any action
                        onClick={() => handleAction(req.id, 'accept')}
                        className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-[1.2rem] font-black text-[10px] tracking-[0.3em] transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {actionLoading === req.id ? <Loader2 className="animate-spin" size={16}/> : <><CheckCircle2 size={16}/> CONFIRM_OFFER</>}
                      </button>
                      <button 
                        disabled={actionLoading !== null}
                        onClick={() => handleAction(req.id, 'refuse')}
                        className="flex-1 bg-white/[0.03] hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 text-zinc-500 hover:text-rose-500 py-5 rounded-[1.2rem] font-black text-[10px] tracking-[0.3em] transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                         <XCircle size={16}/> DECLINE
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {pendingNegotiations.length === 0 && (
              <div className="col-span-full py-20 border-2 border-dashed border-white/5 rounded-[3rem] flex items-center justify-center text-zinc-700 font-black uppercase tracking-[0.5em] text-[10px]">
                No_Active_Signals_Detected
              </div>
            )}
          </div>
        </section>

        {/* --- SECTION: HISTORY --- */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] flex items-center gap-2">
              <Search size={12} /> Archive_Logs
            </h2>
            <div className="h-px flex-1 bg-white/5" />
          </div>

          <div className="bg-white/[0.01] border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.01]">
                    <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Project_Identity</th>
                    <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Status_Code</th>
                    <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Sector</th>
                    <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Final_Valuation</th>
                    <th className="px-10 py-8 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {otherRequests.map((req) => (
                    <tr key={req.id} className="group hover:bg-white/[0.02] transition-all duration-300">
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-5">
                          <div className={`p-3 rounded-xl transition-colors ${req.status === 'approved' ? 'bg-emerald-500/10' : 'bg-white/5'}`}>
                            <Briefcase size={16} className={req.status === 'approved' ? 'text-emerald-500' : 'text-zinc-600'} />
                          </div>
                          <span className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors tracking-tight">{req.payload.name}</span>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-lg border ${
                          req.status === 'approved' ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5 shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]' :
                          req.status === 'rejected' ? 'border-rose-500/20 text-rose-500 bg-rose-500/5' :
                          'border-white/10 text-zinc-600 bg-white/5'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-10 py-8 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                        {req.payload.type}
                      </td>
                      <td className="px-10 py-8">
                        <span className="text-sm font-black text-white/90 italic tracking-wide">
                          {req.payload.admin_suggested_price || '0.00'} DH
                        </span>
                      </td>
                      <td className="px-10 py-8 text-right">
                         <span className="text-[10px] font-bold text-zinc-600 tabular-nums">
                            {new Date(req.created_at).toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' })}
                         </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {otherRequests.length === 0 && (
              <div className="py-24 text-center text-zinc-800 text-[10px] font-black uppercase tracking-[0.8em]">
                Logs_Empty_0.0
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Background Decor */}
      <div className="fixed -bottom-20 -left-20 w-[600px] h-[600px] bg-indigo-600/[0.03] blur-[150px] rounded-full -z-10 pointer-events-none" />
      <div className="fixed top-0 right-0 w-full h-full opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
    </div>
  );
};

export default NegotiationDashboard;