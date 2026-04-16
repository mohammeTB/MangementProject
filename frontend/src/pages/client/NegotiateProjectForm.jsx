import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    AlertCircle, X, Calendar, Fingerprint, 
    ChevronUp, ChevronDown, Rocket, Target, Sparkles, Send 
} from 'lucide-react';
import api from '../../services/api';

const NegotiateProjectForm = () => {
  const [formData, setFormData] = useState({
    reason: '',
    payload: { name: '', type: 'developpment', description: '', day: '28', month: '03', year: '2026' }
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: '', text: '' }), 6000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const adjustDate = (field, delta) => {
    let newVal = parseInt(formData.payload[field]) + delta;
    if (field === 'day') newVal = newVal > 31 ? 1 : newVal < 1 ? 31 : newVal;
    if (field === 'month') newVal = newVal > 12 ? 1 : newVal < 1 ? 12 : newVal;
    if (field === 'year') newVal = newVal < 2026 ? 2026 : newVal;

    setFormData(prev => ({
      ...prev,
      payload: { ...prev.payload, [field]: newVal.toString().padStart(field === 'year' ? 4 : 2, '0') }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    setErrors({});

    const submissionData = {
      reason: formData.reason,
      payload: { 
        ...formData.payload, 
        duration: `${formData.payload.year}-${formData.payload.month}-${formData.payload.day}` 
      }
    };

    try {
      const res = await api.post('/client/negotiate-project', submissionData);
      setMessage({ type: 'success', text: res.data.message || "Proposal Transmitted" });
      setFormData({ reason: '', payload: { name: '', type: 'developpment', description: '', day: '28', month: '03', year: '2026' } });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors);
        setMessage({ type: 'error', text: "Data Validation Failed" });
      } else {
        setMessage({ type: 'error', text: err.response?.data?.message || "Transmission Error" });
      }
    } finally {
      setLoading(false);
    }
  };

  const ErrorMessage = ({ field }) => (
    <AnimatePresence mode="wait">
      {errors[field] && (
        <motion.div 
          initial={{ opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          className="text-[9px] text-rose-500 font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 mt-2 ml-1"
        >
          <div className="w-1 h-1 bg-rose-500 rounded-full animate-ping" />
          {errors[field][0]}
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Common Input Style
  const inputBaseStyle = `w-full bg-white/[0.015] px-5 py-4 rounded-xl border transition-all duration-300 outline-none text-[13px] font-medium cursor-text
    border-white/5 focus:border-indigo-500/30 focus:bg-white/[0.03] focus:shadow-[0_0_20px_-5px_rgba(79,70,229,0.1)]`;

  return (
    <div className="min-h-screen bg-[#020205] flex items-center justify-center p-6 font-sans text-white relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-900/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[440px] w-full relative z-10"
      >
        <header className="mb-12 text-left border-l-2 border-indigo-600 pl-6">
          <h1 className="text-3xl font-black italic tracking-tighter uppercase leading-none">
            Project <span className="text-indigo-500">Negotiation</span>
          </h1>
          <p className="text-[10px] text-zinc-600 uppercase font-black tracking-[0.5em] mt-3 flex items-center gap-2">
            <Fingerprint size={12} className="text-indigo-600/40" /> Unit_Access_Level_01
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="space-y-6">
            {/* Project Name */}
            <div className="group space-y-2">
              <label className="flex items-center gap-2 text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] group-focus-within:text-indigo-500 transition-colors">
                <Target size={11} /> Project_ID
              </label>
              <textarea
                name="payload.name"
                value={formData.payload.name}
                onChange={handleChange}
                rows="1"
                className={`${inputBaseStyle} font-bold tracking-tight ${errors['payload.name'] ? 'border-rose-500/40 bg-rose-500/[0.01]' : ''}`}
                placeholder="X-Project-Alpha"
              />
              <ErrorMessage field="payload.name" />
            </div>

            {/* Type Sector */}
            <div className="grid grid-cols-2 bg-white/[0.01] p-1 rounded-xl border border-white/5 gap-1.5 shadow-inner">
              {['developpment', 'design'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormData(p => ({...p, payload: {...p.payload, type: t}}))}
                  className={`py-3 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] transition-all cursor-pointer ${
                    formData.payload.type === t 
                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 scale-[1.02]' 
                    : 'text-zinc-600 hover:text-zinc-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Timeline Selection */}
            <div className="space-y-2">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] flex items-center gap-2">
                  <Calendar size={11} /> Deadline_Schedule
                </label>
                <div className="grid grid-cols-3 bg-white/[0.015] rounded-xl border border-white/5 divide-x divide-white/5 overflow-hidden transition-colors focus-within:border-indigo-500/30">
                  {['day', 'month', 'year'].map((item) => (
                    <div key={item} className="flex items-center justify-between px-5 py-4 group/item">
                       <span className="text-sm font-black italic tabular-nums text-white/80 group-hover/item:text-indigo-500 transition-colors">{formData.payload[item]}</span>
                       <div className="flex flex-col gap-1">
                          <button type="button" onClick={() => adjustDate(item, 1)} className="text-zinc-700 hover:text-indigo-500 cursor-pointer transition-colors"><ChevronUp size={14}/></button>
                          <button type="button" onClick={() => adjustDate(item, -1)} className="text-zinc-700 hover:text-indigo-500 cursor-pointer transition-colors"><ChevronDown size={14}/></button>
                       </div>
                    </div>
                  ))}
                </div>
                <ErrorMessage field="payload.duration" />
            </div>

            {/* Strategic Reason */}
            <div className="space-y-2 group">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] group-focus-within:text-indigo-500 transition-colors">Strategic_Objective</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="2"
                className={`${inputBaseStyle} leading-relaxed ${errors.reason ? 'border-rose-500/40 bg-rose-500/[0.01]' : ''}`}
                placeholder="Specify the purpose of this proposal..."
              />
              <ErrorMessage field="reason" />
            </div>

            {/* Briefing Textarea */}
            <div className="space-y-2 group">
              <label className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] group-focus-within:text-indigo-500 transition-colors">Full_Briefing</label>
              <textarea
                rows="4"
                name="payload.description"
                value={formData.payload.description}
                onChange={handleChange}
                className={`${inputBaseStyle} leading-relaxed resize-none ${errors['payload.description'] ? 'border-rose-500/40 bg-rose-500/[0.01]' : ''}`}
                placeholder="Technical architecture, core features, and data flow expectations..."
              />
              <ErrorMessage field="payload.description" />
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={!loading ? { scale: 1.01, backgroundColor: '#4f46e5' } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
            className={`w-full py-5 rounded-xl font-black text-[10px] tracking-[0.6em] transition-all flex items-center justify-center gap-3 cursor-pointer ${
              loading ? 'bg-zinc-900 text-zinc-800 cursor-wait border border-white/5' : 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/10'
            }`}
          >
            {loading ? (
              <div className="flex items-center gap-3 scale-110">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:0.8s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.15s]" />
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.3s]" />
              </div>
            ) : (
              <><Send size={14} className="opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all"/> TRANSMIT_PROPOSAL</>
            )}
          </motion.button>
        </form>

        <footer className="mt-20 pt-8 border-t border-white/[0.03] flex items-center justify-between opacity-10 text-[8px] font-black tracking-[0.4em] uppercase select-none">
             <div className="flex items-center gap-2"><Rocket size={12}/> Orbital_Ready</div>
             <span>Build_v2.0.4</span>
        </footer>
      </motion.div>

      {/* Toast Notification */}
      <AnimatePresence>
        {message.text && (
          <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-12 z-[100]"
          >
            <div className={`px-10 py-5 rounded-full border border-white/10 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-4 ${
              message.type === 'success' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              <div className="p-1.5 rounded-lg bg-white/5">
                {message.type === 'success' ? <Sparkles size={14} /> : <AlertCircle size={14} />}
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">{message.text}</span>
              <button 
                onClick={() => setMessage({type:'', text:''})}
                className="ml-4 hover:rotate-90 transition-transform cursor-pointer opacity-30 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NegotiateProjectForm;