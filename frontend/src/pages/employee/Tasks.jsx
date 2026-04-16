import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Calendar, CheckCircle2, Clock, 
  ChevronRight, Layout, AlertCircle, Hash, 
  X, Info, Target, CalendarDays
} from 'lucide-react';

function Tasks() {
  const [data, setData] = useState({ tasks: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const fetchAllTasks = async () => {
      try {
        const res = await api.get('/employee/tasks');
        setData(res.data);
      } catch (err) { console.error("Error"); }
      finally { setLoading(false); }
    };
    fetchAllTasks();
  }, []);

  const filteredTasks = data.tasks.filter(task => 
    task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.project?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateProgress = (start, end) => {
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    const now = new Date().getTime();
    if (now >= endTime) return 100;
    const progress = ((now - startTime) / (endTime - startTime)) * 100;
    return Math.max(0, Math.min(100, Math.round(progress)));
  };

  if (loading) return <div className="h-screen bg-[#020202] flex items-center justify-center text-indigo-500 font-black italic tracking-tighter text-2xl animate-pulse">SYNCING ARCHIVES...</div>;

  return (
    <div className="min-h-screen bg-[#020202] text-white p-6 md:p-12 font-sans overflow-x-hidden">
      
      {/* Mini Stats */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <div className="bg-[#0c0c0c] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between group">
            <div>
                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1">Active Missions</p>
                <h3 className="text-3xl font-black italic">{data.stats?.pending || 0}</h3>
            </div>
            <Clock className="text-zinc-800 group-hover:text-indigo-500 transition-colors" size={40} />
        </div>
        <div className="bg-[#0c0c0c] border border-white/5 p-6 rounded-[2rem] flex items-center justify-between group">
            <div>
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">Overdue Protocols</p>
                <h3 className="text-3xl font-black italic">{data.stats?.overdue || 0}</h3>
            </div>
            <AlertCircle className="text-zinc-800 group-hover:text-red-500 transition-colors" size={40} />
        </div>
      </div>

      <header className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none mb-2">Task <span className="text-indigo-600">Database</span></h1>
          <span className="flex items-center gap-2 text-[9px] font-black tracking-[0.3em] uppercase text-zinc-600"><Hash size={10} /> Records: {data.tasks.length}</span>
        </div>
        <div className="relative group w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-indigo-500 transition-colors" size={16} />
          <input type="text" placeholder="FILTER MISSIONS..." className="w-full bg-[#0c0c0c] border border-white/5 rounded-2xl py-4 pl-12 pr-6 text-xs font-black tracking-widest focus:outline-none focus:border-indigo-500/50 transition-all" onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </header>

      {/* List of Tasks */}
      <div className="max-w-6xl mx-auto space-y-4">
        {filteredTasks.map((task, index) => {
          const isOverdue = new Date(task.deadline) < new Date() && task.status !== 'done';
          return (
            <motion.div key={task.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03 }} className={`group bg-[#0c0c0c] border ${isOverdue ? 'border-red-500/20' : 'border-white/5'} p-5 rounded-2xl hover:bg-[#0e0e0e] transition-all`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center border ${task.status === 'done' ? 'text-emerald-500 bg-emerald-500/5' : 'text-indigo-500 bg-indigo-500/5'}`}>
                    {task.status === 'done' ? <CheckCircle2 size={20} /> : <Layout size={20} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-tight group-hover:text-indigo-500 transition-colors">{task.name}</h3>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mt-1">{task.project?.name || "Independent"}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-10">
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black text-zinc-600 uppercase mb-1">Deadline</span>
                    <span className={`text-xs font-bold ${isOverdue ? 'text-red-500' : 'text-zinc-400'}`}>{new Date(task.deadline).toLocaleDateString('en-GB')}</span>
                  </div>
                  {/* BUTTON TO OPEN MODAL */}
                  <button 
                    onClick={() => setSelectedTask(task)}
                    className="h-12 w-12 rounded-full bg-indigo-600 flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                  >
                    <ChevronRight size={20} className="text-white" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* --- TASK DETAIL WINDOW (MODAL) --- */}
      <AnimatePresence>
        {selectedTask && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] cursor-pointer"
            />
            
            {/* Window Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] bg-[#0c0c0c] border border-white/10 rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className="bg-indigo-600/10 p-3 rounded-2xl border border-indigo-600/20">
                  <Info className="text-indigo-500" size={24} />
                </div>
                <button onClick={() => setSelectedTask(null)} className="h-10 w-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 transition-all">
                  <X size={20} />
                </button>
              </div>

              {/* Task Title & Project */}
              <div className="px-8 mb-8">
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] mb-2 block">{selectedTask.project?.name}</span>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter leading-tight">{selectedTask.name}</h2>
              </div>

              {/* Details Grid */}
              <div className="px-8 space-y-6">
                {/* Progress Bar Area */}
                <div className="bg-white/[0.02] border border-white/5 p-5 rounded-3xl">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Temporal Progress</span>
                    <span className="text-[10px] font-black text-indigo-500 italic">
                      {calculateProgress(selectedTask.created_at, selectedTask.deadline)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${calculateProgress(selectedTask.created_at, selectedTask.deadline)}%` }}
                      className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.5)]"
                    />
                  </div>
                </div>

                {/* Additional Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/[0.02] p-4 rounded-3xl border border-white/5">
                    <CalendarDays size={14} className="text-zinc-600 mb-2" />
                    <p className="text-[9px] font-black text-zinc-500 uppercase mb-1 tracking-widest">Assigned On</p>
                    <p className="text-xs font-bold italic">{new Date(selectedTask.created_at).toLocaleDateString('en-GB')}</p>
                  </div>
                  <div className="bg-white/[0.02] p-4 rounded-3xl border border-white/5">
                    <Target size={14} className="text-red-500 mb-2" />
                    <p className="text-[9px] font-black text-zinc-500 uppercase mb-1 tracking-widest">Final Deadline</p>
                    <p className="text-xs font-bold italic text-red-500">{new Date(selectedTask.deadline).toLocaleDateString('en-GB')}</p>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-white/[0.02] p-5 rounded-3xl border border-white/5">
                  <p className="text-[9px] font-black text-zinc-500 uppercase mb-2 tracking-widest">Mission Intelligence</p>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed italic line-clamp-4">
                    "{selectedTask.description || 'No descriptive logs available for this mission entry.'}"
                  </p>
                </div>
              </div>

              {/* Status Footer */}
              <div className="p-8 mt-2">
                <div className={`w-full py-4 rounded-2xl text-center border font-black uppercase tracking-[0.2em] text-[10px] ${selectedTask.status === 'done' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 shadow-[0_10px_30px_rgba(79,70,229,0.1)]'}`}>
                   Status: {selectedTask.status.replace('_', ' ')}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Tasks;