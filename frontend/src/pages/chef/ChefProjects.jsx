import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { 
  Briefcase, Search, LayoutGrid, List, ArrowUpRight, 
  Target, Activity, X, CheckCircle2, Circle, Calendar, Clock, BarChart3, User,
  Star, DollarSign, AlertCircle, ShieldCheck
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

function ChefProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProject, setSelectedProject] = useState(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/chef/projects');
      setProjects(res.data.projects || []);
    } catch (err) {
      toast.error("SYSTEM ERROR: ARCHIVE ACCESS DENIED");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  console.log(filteredProjects)

  const formatLimit = (isoDate) => {
    if (!isoDate) return "N/A";
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
  };

  if (loading) return <LoadingPulse />;

  return (
    <div className="min-h-screen bg-[#020202] text-white p-6 md:p-10 font-sans selection:bg-indigo-500/30">
      <Toaster position="bottom-right" />

      {/* HEADER */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="h-[1px] w-8 bg-indigo-500"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500">Management Console</span>
            </div>
            <h1 className="text-5xl font-black italic tracking-tighter uppercase underline-offset-8 decoration-indigo-500/50">
              Active <span className="text-zinc-800 not-italic">Missions</span>
            </h1>
          </div>

          <div className="flex items-center gap-4 bg-zinc-900/50 p-2 rounded-2xl border border-white/5 shadow-2xl backdrop-blur-md">
            <div className="relative border-r border-white/10 pr-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text" 
                placeholder="SEARCH PROJECTS..."
                className="bg-black/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-[10px] font-black tracking-widest outline-none focus:border-indigo-500 transition-all w-64"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-1 pl-2">
              <button onClick={() => setViewMode('grid')} className={`p-3 rounded-xl transition-all cursor-pointer ${viewMode === 'grid' ? 'bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]' : 'text-zinc-500 hover:bg-white/5'}`}><LayoutGrid size={18}/></button>
              <button onClick={() => setViewMode('list')} className={`p-3 rounded-xl transition-all cursor-pointer ${viewMode === 'list' ? 'bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]' : 'text-zinc-500 hover:bg-white/5'}`}><List size={18}/></button>
            </div>
          </div>
        </div>
      </div>

      <div className={`max-w-7xl mx-auto ${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'flex flex-col gap-4'}`}>
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} viewMode={viewMode} onOpenDetails={() => setSelectedProject(project)} />
        ))}
      </div>

      {selectedProject && (
        <ProjectModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
          formatLimit={formatLimit} 
        />
      )}
    </div>
  );
}

const ProjectCard = ({ project, viewMode, onOpenDetails }) => {
  const isGrid = viewMode === 'grid';
  const completedTasks = project.tasks?.filter(t => t.status === 'done').length || 0;
  const totalTasks = project.tasks?.length || 0;

  return (
    <div 
      onClick={onOpenDetails}
      className={`group relative bg-[#080808] border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-indigo-500/40 transition-all duration-700 cursor-pointer ${!isGrid && 'flex items-center p-6 gap-8'}`}
    >
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
        <Briefcase size={120} />
      </div>

      <div className="p-8 w-full flex flex-col h-full relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div className="h-12 w-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
            <Target size={20} />
          </div>
          <div className="flex flex-col items-end gap-2">
              <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full border tracking-[0.2em] ${
                project.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                project.status === 'in_progress' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 
                'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
              }`}>
                {project.status}
              </span>
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={10} fill="currentColor" />
                <span className="text-[10px] font-black">{project.rating || 0}</span>
              </div>
          </div>
        </div>
        
        <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2 group-hover:text-indigo-400 transition-colors line-clamp-1">{project.name}</h3>
        <p className="text-zinc-500 text-[10px] font-medium leading-relaxed mb-6 line-clamp-2 uppercase tracking-tighter">
          {project.description}
        </p>

        <div className="flex items-center gap-4 mb-8">
           <div className="flex -space-x-2">
              {project.employees?.slice(0, 3).map((emp, i) => (
                <div key={i} className="h-7 w-7 rounded-full bg-zinc-800 border-2 border-[#080808] flex items-center justify-center text-[10px] font-black text-indigo-400">
                  {emp.name.charAt(0)}
                </div>
              ))}
              {project.employees?.length > 3 && (
                <div className="h-7 w-7 rounded-full bg-indigo-600 border-2 border-[#080808] flex items-center justify-center text-[8px] font-black">
                  +{project.employees.length - 3}
                </div>
              )}
           </div>
           <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{project.category || 'GENERAL'}</span>
        </div>

        <div className="flex items-center justify-between pt-6 mt-auto border-t border-white/5">
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-zinc-600 uppercase mb-1">Budget Allocation</span>
            <span className="text-sm font-black italic text-white flex items-center gap-1">
              <DollarSign size={14} className="text-emerald-500" /> {project.budget} <span className="text-[10px] not-italic text-zinc-500">MAD</span>
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[8px] font-black text-zinc-600 uppercase mb-1">Progress</span>
            <span className="text-xs font-black text-indigo-400">{completedTasks}/{totalTasks} TASKS</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectModal = ({ project, onClose, formatLimit }) => {
  const getStatusStyle = (status) => {
    const styles = {
      done: { color: 'text-green-500', bg: 'bg-green-500', icon: <CheckCircle2 size={20}/>, percent: '100%' },
      in_progress: { color: 'text-indigo-400', bg: 'bg-indigo-500', icon: <Activity size={20} className="animate-pulse"/>, percent: '65%' },
      failed: { color: 'text-red-500', bg: 'bg-red-500', icon: <AlertCircle size={20}/>, percent: '100%' },
      todo: { color: 'text-amber-500', bg: 'bg-amber-500', icon: <Circle size={20}/>, percent: '25%' },
      pending: { color: 'text-zinc-500', bg: 'bg-zinc-700', icon: <Clock size={20}/>, percent: '10%' }
    };
    return styles[status] || styles.pending;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-xl bg-black/90">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative bg-[#0c0c0c] border border-white/10 w-full max-w-5xl max-h-[90vh] rounded-[3rem] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(0,0,0,1)] animate-in zoom-in duration-300">
        
        {/* MODAL HEADER */}
        <div className="p-8 border-b border-white/5 bg-zinc-900/20 flex flex-wrap justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="h-16 w-16 rounded-[2rem] bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
              <Briefcase size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-1">{project.name}</h2>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] bg-indigo-500/10 px-3 py-1 rounded-full">ID: #{project.id}</span>
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Calendar size={12} /> Deadline: {project.duration}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 transition-all border border-white/10 cursor-pointer">
            <X size={24} />
          </button>
        </div>

        {/* MODAL CONTENT */}
        <div className="p-8 overflow-y-auto custom-scrollbar flex-grow space-y-12">
          
          {/* TEAM SECTION */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <User size={18} className="text-indigo-500" />
              <h4 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400">Deployed Personnel</h4>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {project.employees?.map((emp, i) => (
                <div key={i} className="group p-4 bg-zinc-900/40 border border-white/5 rounded-2xl flex items-center gap-4 hover:border-indigo-500/50 transition-all">
                   <div className="h-10 w-10 rounded-xl bg-black border border-white/10 flex items-center justify-center text-xs font-black text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                     {emp.name.charAt(0)}
                   </div>
                   <div className="overflow-hidden">
                     <p className="text-[10px] font-black uppercase truncate text-zinc-200">{emp.name}</p>
                     <p className="text-[8px] font-bold text-zinc-600 truncate uppercase">{emp.email}</p>
                   </div>
                </div>
              ))}
            </div>
          </section>

          {/* TASKS SECTION */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Activity size={18} className="text-indigo-500" />
              <h4 className="text-xs font-black uppercase tracking-[0.4em] text-zinc-400">Operational Log</h4>
            </div>
            <div className="space-y-4">
              {project.tasks?.map((task, i) => {
                const style = getStatusStyle(task.status);
                return (
                  <div key={i} className="p-6 rounded-[2rem] bg-zinc-900/20 border border-white/5 hover:bg-zinc-900/40 transition-all group">
                    <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                      <div className="flex gap-5">
                         <div className={style.color}>{style.icon}</div>
                         <div>
                            <h5 className={`text-lg font-black uppercase tracking-tight mb-2 ${task.status === 'done' ? 'text-zinc-600' : 'text-zinc-100'}`}>
                              {task.name}
                            </h5>
                            <p className="text-[10px] font-medium text-zinc-500 uppercase leading-relaxed max-w-2xl">
                              {task.description}
                            </p>
                         </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                         <div className="bg-black/40 px-4 py-2 rounded-xl border border-white/5 flex items-center gap-3">
                            <Clock size={14} className="text-indigo-500" />
                            <span className="text-[10px] font-black text-zinc-300 uppercase">LIMIT: {formatLimit(task.deadline)}</span>
                         </div>
                         <span className={`text-[9px] font-black uppercase tracking-widest mt-3 ${style.color}`}>
                           {task.status.replace('_', ' ')}
                         </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-zinc-600">
                            <span>Phase Progress</span>
                            <span className={style.color}>{style.percent}</span>
                      </div>
                      <div className="h-2 w-full bg-black rounded-full overflow-hidden p-[2px] border border-white/5">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${style.bg} shadow-[0_0_15px_rgba(99,102,241,0.3)]`}
                          style={{ width: style.percent }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* MODAL FOOTER */}
        <div className="p-6 bg-indigo-600 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-white" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white">Project Authorization: Secured</span>
            </div>
            <div className="flex gap-2">
               <div className="px-4 py-2 bg-black/20 rounded-lg text-[10px] font-black uppercase">Actual End: {project.actual_end_date || 'TBD'}</div>
            </div>
        </div>
      </div>
    </div>
  );
};

const LoadingPulse = () => (
  <div className="h-screen bg-[#020202] flex items-center justify-center">
    <div className="relative">
      <div className="h-40 w-40 rounded-full border-t-2 border-indigo-500 animate-spin" />
      <Activity className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={40} />
      <p className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500 whitespace-nowrap">Decrypting Data...</p>
    </div>
  </div>
);

export default ChefProjects;