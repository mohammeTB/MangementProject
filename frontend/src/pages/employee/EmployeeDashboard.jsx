import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../../services/api';
import { CheckCircle2, Timer, GripVertical, Layout, AlignLeft, Loader2, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import Tasks from './Tasks';

const COLUMNS = {
  todo: { id: 'todo', title: 'To Do', color: 'text-amber-500', bg: 'bg-amber-500/5' },
  in_progress: { id: 'in_progress', title: 'In Progress', color: 'text-indigo-500', bg: 'bg-indigo-500/5' },
  done: { id: 'done', title: 'DONE', color: 'text-emerald-500', bg: 'bg-emerald-500/5' }
};

function EmployeeDashboard() {
  const [tasks, setTasks] = useState({ todo: [], in_progress: [], done: [] });
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const fetchTasks = async () => {
    try {
      const res = await api.get('/employee/tasks-towork');
      const grouped = res.data.reduce((acc, task) => {
        acc[task.status] = [...(acc[task.status] || []), task];
        return acc;
      }, { todo: [], in_progress: [], done: [] });
      setTasks(grouped);
    } catch (err) {
      toast.error("SYSTEM OFFLINE");
    } finally {
      setLoading(false);
      setIsUpdating(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    setIsUpdating(true); // كيبدا اللوادينغ هنا
    const newStatus = destination.droppableId;
    
    try {
      toast.loading("Processing Mission...", { id: 'drag' });
      await api.post(`/employee/change-status-task/${draggableId}`, { status: newStatus });
      toast.success("Status Synchronized", { id: 'drag' });
      fetchTasks();
    } catch (err) {
      setIsUpdating(false);
      toast.error(err.response?.data?.error || "PROTOCOL ERROR", { id: 'drag' });
    }
  };

  if (loading) return (
      <div className="h-screen bg-[#050507] flex flex-col items-center justify-center gap-4">
          {/* Animated Icon matching your theme */}
          <div className="relative">
              <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse" />
              <Terminal size={40} className="text-white relative z-10 animate-bounce" />
          </div>
          
          <div className="flex flex-col items-center gap-1">
              <h2 className="text-white font-[1000] italic tracking-tighter text-3xl">
                  INITIALIZING<span className="text-white/20">.SYS</span>
              </h2>
              
              <div className="flex items-center gap-2 opacity-40">
                  <div className="h-px w-8 bg-white/20" />
                  <span className="text-[8px] font-black uppercase tracking-[0.5em] text-white animate-pulse">
                      Establishing Secure Connection
                  </span>
                  <div className="h-px w-8 bg-white/20" />
              </div>
          </div>

          {/* Small terminal-like hash */}
          <div className="absolute bottom-10 font-mono text-[10px] text-white/10 uppercase tracking-widest">
              Checksum: 0x{Math.random().toString(16).substring(2, 10).toUpperCase()}
          </div>
      </div>
  );
  return (
    <div className="min-h-screen bg-[#020202] text-white p-4 md:p-8 font-sans">
      <header className="mb-10 flex justify-between items-center max-w-5xl mx-auto">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layout className="text-indigo-500" size={14} />
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-600">Operations Log</span>
          </div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Mission <span className="text-indigo-600">Control</span></h1>
        </div>
        {isUpdating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-indigo-500">
            <Loader2 className="animate-spin" size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">Updating...</span>
          </motion.div>
        )}
      </header>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {Object.values(COLUMNS).map((column) => (
            <div key={column.id} className={`relative flex flex-col rounded-[1.5rem] border border-white/5 p-3 min-h-[300px] ${column.bg} transition-opacity ${isUpdating ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              
              <div className="flex items-center justify-between mb-4 px-3">
                <h2 className={`text-[10px] font-black uppercase tracking-widest ${column.color}`}>{column.title}</h2>
                <span className="text-[9px] font-bold text-zinc-500 bg-black/40 px-2 py-0.5 rounded-full">{tasks[column.id].length}</span>
              </div>

              <Droppable droppableId={column.id}>
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="flex-grow space-y-3">
                    {tasks[column.id].map((task, index) => (
                      <TaskCard key={task.id} task={task} index={index} />
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      <Tasks/>
    </div>
  );
}

const TaskCard = ({ task, index }) => (
  <Draggable draggableId={task.id.toString()} index={index}>
    {(provided, snapshot) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        className={`bg-[#0c0c0c] border border-white/5 p-4 rounded-xl hover:border-indigo-500/40 transition-all ${snapshot.isDragging ? 'rotate-2 scale-105 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-indigo-500 z-50' : ''}`}
      >
        <div className="flex justify-between items-start mb-2">
          <span className="text-[7px] font-black text-indigo-500 uppercase tracking-[0.2em]">{task.project?.name || "Task"}</span>
          <GripVertical size={12} className="text-zinc-800" />
        </div>
        
        <h3 className="text-xs font-black uppercase mb-2 leading-tight tracking-tight text-zinc-200">{task.name}</h3>
        
        {/* DESCRIPTION FIELD */}
        {task.description && (
          <div className="flex items-start gap-2 mb-4 bg-black/20 p-2 rounded-lg border border-white/[0.02]">
            <AlignLeft size={10} className="text-zinc-600 mt-1 flex-shrink-0" />
            <p className="text-[10px] text-zinc-500 leading-relaxed font-medium line-clamp-2 italic">
              {task.description}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-zinc-600">
            <Timer size={10} />
            <span className="text-[8px] font-black uppercase tracking-tighter">{new Date(task.deadline).toLocaleDateString('en-GB')}</span>
          </div>
          {task.status === 'done' && <CheckCircle2 size={14} className="text-emerald-500" />}
        </div>
      </div>
    )}
  </Draggable>
);


export default EmployeeDashboard;