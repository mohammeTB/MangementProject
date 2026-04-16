import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  FolderKanban, Users, Clock, Rocket, Loader2, 
  AlertTriangle, Target, Activity, ChevronRight,
  X, UserPlus, Calendar, CheckCircle2, ShieldAlert,
  Send, ClipboardList, Briefcase, Terminal
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// --- HELPER: PROGRESS CALCULATOR ---
const getProjectProgress = (status) => {
  const s = status?.toLowerCase();
  switch (s) {
    case 'pending': return { percent: 15, color: 'from-amber-500 to-orange-600', label: 'Briefing' };
    case 'in_progress': return { percent: 50, color: 'from-indigo-500 to-blue-600', label: 'In Production' };
    case 'review': return { percent: 85, color: 'from-purple-500 to-pink-600', label: 'Chef Review' };
    case 'completed': return { percent: 100, color: 'from-emerald-500 to-teal-600', label: 'Operational' };
    default: return { percent: 5, color: 'from-gray-700 to-gray-800', label: 'Standby' };
  }
};

function ChefDashboard() {
  const { user, refreshUser } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedProject, setSelectedProject] = useState(null);
  const [step, setStep] = useState(1); 
  const [availableEmployees, setAvailableEmployees] = useState([]);
  const [fetchingEmployees, setFetchingEmployees] = useState(false);
  
  const [selectedTeam, setSelectedTeam] = useState([]); 
  const [tasks, setTasks] = useState([]);

  const fetchChefProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/chef/projects-towork');
      setProjects(res.data);
      setError(null);
    } catch (err) {
      setError("CRITICAL: DATA SYNCHRONIZATION FAILURE");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchChefProjects(); refreshUser(); }, []);

  const handleOpenControl = async (project) => {
    setSelectedProject(project);
    setSelectedTeam([]);
    setTasks([]);
    
    try {
      setFetchingEmployees(true);
      const res = await api.get(`/chef/available-employees/${project.id}`);
      setAvailableEmployees(res.data.employees);
      
      // ILA KAN L-TEAM DEJA ASSIGNÉ -> GO TO TASKS
      if (project.employees && project.employees.length > 0) {
        setStep(2);
        setTasks(project.employees.map(e => ({ 
            employee_id: e.id, 
            name: '', 
            description: '', 
            deadline: 1, 
            empName: e.name 
        })));
      } else {
        setStep(1);
      }
    } catch (err) { 
        toast.error("COMMUNICATION ERROR: DATABASE UNREACHABLE"); 
    } finally { setFetchingEmployees(false); }
  };

  const handleToggleEmployee = (emp) => {
    const exists = selectedTeam.find(e => e.id === emp.id);
    if (exists) {
      setSelectedTeam(selectedTeam.filter(e => e.id !== emp.id));
    } else {
      setSelectedTeam([...selectedTeam, { ...emp, role_in_project: '' }]);
    }
  };

  const submitTeam = async () => {
    if (selectedTeam.length === 0) return toast.error("ACCESS DENIED: SELECT AT LEAST 1 AGENT");
    if (selectedTeam.some(e => !e.role_in_project?.trim())) return toast.error("PROTOCOL ERROR: ASSIGN ALL ROLES");

    try {
      const payload = { employees: selectedTeam.map(e => ({ id: e.id, role: e.role_in_project })) };
      await api.post(`/chef/assign-team/${selectedProject.id}`, payload);
      
      setTasks(selectedTeam.map(e => ({ 
          employee_id: e.id, 
          name: '', 
          description: '', 
          deadline: 1, 
          empName: e.name 
      })));
      
      toast.success("TEAM DEPLOYED SUCCESSFULLY");
      setStep(2);
    } catch (err) {
      toast.error("DEPLOYMENT FAILED: CHECK SYSTEM LOGS");
    }
  };

  const submitTasks = async () => {
    if (tasks.some(t => !t.name.trim() || !t.description.trim())) {
        return toast.error("VALIDATION ERROR: COMPLETE ALL OBJECTIVES");
    }
    try {
      await api.post(`/chef/assign-tasks/${selectedProject.id}`, { tasks });
      toast.success("MISSION INITIALIZED");
      setSelectedProject(null);
      fetchChefProjects();
    } catch (err) {
      toast.error("TASK SYNC FAILED");
    }
  };

  const handleProjectAction = async (id, action) => {
    try {
      await api.post(`/chef/${action}-project/${id}`);
      toast.success(`PROJECT ${action.toUpperCase()}ED`);
      fetchChefProjects();
    } catch (err) { toast.error("SIGNAL INTERRUPTED"); }
  };

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorDisplay message={error} retry={fetchChefProjects} />;

  return (
    <div className="min-h-screen bg-[#020202] text-white p-6 md:p-12 font-sans selection:bg-indigo-500/40">
      <Toaster 
        toastOptions={{
            style: { background: '#0a0a0a', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', fontSize: '10px', fontWeight: '900', letterSpacing: '0.1em'}
        }} 
      />
      
      {/* --- HUD HEADER --- */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-20 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-4 text-indigo-500">
            <div className="h-[2px] w-12 bg-current opacity-50"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.8em]">Command Center v3.0</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter italic leading-none">
            OPERATIONS <span className="text-zinc-700 font-light not-italic">COMMAND</span>
          </h1>
        </div>
        
        <div className="flex gap-4">
          <StatBox icon={<Target size={18} className="text-indigo-400"/>} label="Operational Units" value={projects.length} />
          <StatBox icon={<Users size={18} className="text-blue-400"/>} label="Active Personnel" value={projects.reduce((a, p) => a + (p.employees?.length || 0), 0)} />
        </div>
      </div>

      {/* --- MAIN GRID --- */}
      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        {projects.length === 0 ? (
            <div className="py-40 text-center border-2 border-dashed border-white/5 rounded-[4rem]">
                <div className="text-zinc-600 font-black tracking-widest uppercase text-xs">No active missions found</div>
            </div>
        ) : (
            projects.map((project) => (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  onControl={() => handleOpenControl(project)}
                  onApprove={() => handleProjectAction(project.id, 'approve')}
                  onReject={() => handleProjectAction(project.id, 'reject')}
                />
            ))
        )}
      </div>

      {/* --- MASTER CONTROL MODAL --- */}
      {selectedProject && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-500" onClick={() => setSelectedProject(null)} />
          
          <div className="relative w-full max-w-5xl bg-[#080808] border border-white/10 rounded-[3rem] shadow-[0_0_100px_rgba(79,70,229,0.15)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-indigo-500/10 via-transparent to-transparent">
              <div>
                <h2 className="text-2xl font-black italic tracking-tighter uppercase">{step === 1 ? 'Personnel Allocation' : 'Mission Objectives'}</h2>
                <div className="flex items-center gap-3 mt-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Target: <span className="text-white">{selectedProject.name}</span></p>
                </div>
              </div>
              <button onClick={() => setSelectedProject(null)} className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 transition-all border border-white/5 cursor-pointer"><X size={20} /></button>
            </div>

            {/* Modal Content */}
            <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
              {step === 1 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500 mb-2">Available Agents</h4>
                    <div className="grid grid-cols-1 gap-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {fetchingEmployees ? (
                            <div className="py-20 flex flex-col items-center"><Loader2 className="animate-spin text-indigo-500 mb-4" /><span className="text-[10px] font-black text-zinc-600 uppercase">Scanning...</span></div>
                        ) : availableEmployees.map(emp => (
                          <div 
                            key={emp.id} 
                            onClick={() => handleToggleEmployee(emp)}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center group ${
                              selectedTeam.find(e => e.id === emp.id) ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-xl bg-zinc-800 flex items-center justify-center font-black text-indigo-400 group-hover:scale-110 transition-transform text-xs">{emp.name.charAt(0)}</div>
                              <div>
                                 <p className="font-black text-xs uppercase tracking-tight">{emp.name}</p>
                                 <p className="text-[9px] text-zinc-500 font-medium">{emp.email}</p>
                              </div>
                            </div>
                            {selectedTeam.find(e => e.id === emp.id) && <CheckCircle2 className="text-indigo-500 animate-in zoom-in" size={20} />}
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="bg-white/[0.01] border border-white/5 rounded-[2rem] p-6">
                     <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-6">Selected Unit & Roles</h4>
                     {selectedTeam.length === 0 ? (
                         <div className="h-40 flex items-center justify-center text-zinc-700 font-black text-[9px] uppercase tracking-widest border border-dashed border-white/5 rounded-2xl">Waiting for assignment...</div>
                     ) : (
                        <div className="space-y-4">
                            {selectedTeam.map((emp, idx) => (
                                <div key={emp.id} className="animate-in slide-in-from-right-4 duration-300">
                                    <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1 block px-1">{emp.name}</label>
                                    <input 
                                        placeholder="e.g. LEAD DEVELOPER"
                                        value={emp.role_in_project}
                                        onChange={(e) => {
                                            const newTeam = [...selectedTeam];
                                            newTeam[idx].role_in_project = e.target.value;
                                            setSelectedTeam(newTeam);
                                        }}
                                        className="w-full bg-black border border-white/5 rounded-xl px-4 py-3 text-[11px] font-bold focus:border-indigo-500 outline-none transition-all focus:ring-4 focus:ring-indigo-500/5"
                                    />
                                </div>
                            ))}
                        </div>
                     )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tasks.map((task, idx) => (
                    <div key={idx} className="bg-white/[0.02] border border-white/5 rounded-[1.5rem] p-6 space-y-4 hover:border-indigo-500/20 transition-all group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-7 w-7 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-black text-[9px]">{task.empName.charAt(0)}</div>
                            <span className="text-[10px] font-black uppercase tracking-widest">{task.empName}</span>
                        </div>
                        <ClipboardList size={16} className="text-zinc-700 group-hover:text-indigo-500 transition-colors" />
                      </div>
                      <input 
                        placeholder="MISSION OBJECTIVE NAME"
                        className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[10px] font-black outline-none focus:border-indigo-500"
                        onChange={(e) => {
                          const newTasks = [...tasks];
                          newTasks[idx].name = e.target.value;
                          setTasks(newTasks);
                        }}
                      />
                      <textarea 
                        placeholder="TECHNICAL SPECIFICATIONS..."
                        className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[10px] font-medium outline-none focus:border-indigo-500 min-h-[100px] resize-none"
                        onChange={(e) => {
                          const newTasks = [...tasks];
                          newTasks[idx].description = e.target.value;
                          setTasks(newTasks);
                        }}
                      />
                      <div className="flex items-center gap-4 bg-black/20 p-3 rounded-xl">
                        <Clock size={12} className="text-indigo-500" />
                        <input 
                          type="number"
                          className="w-12 bg-transparent text-[10px] font-black outline-none"
                          value={task.deadline}
                          onChange={(e) => {
                            const newTasks = [...tasks];
                            newTasks[idx].deadline = parseInt(e.target.value) || 1;
                            setTasks(newTasks);
                          }}
                        />
                        <span className="text-[8px] text-zinc-600 font-black uppercase tracking-widest">Days Allocation</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-6 border-t border-white/5 flex justify-between items-center bg-black/50">
              <div className="flex items-center gap-6">
                {step === 2 && (
                  <button onClick={() => setStep(1)} className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-all cursor-pointer group">
                    <ChevronRight size={14} className="rotate-180 group-hover:-translate-x-1 transition-transform" /> RECONFIGURE UNIT
                  </button>
                )}
              </div>

              <button 
                onClick={step === 1 ? submitTeam : submitTasks}
                className="group h-12 px-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase text-[10px] tracking-[0.1em] flex items-center gap-3 transition-all cursor-pointer active:scale-95 shadow-lg shadow-indigo-500/10"
              >
                {step === 1 ? 'Execute Sync' : 'Initiate Protocol'}
                <Rocket size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SUB COMPONENTS ---

const StatBox = ({ icon, label, value }) => (
  <div className="bg-white/[0.02] border border-white/5 rounded-3xl px-8 py-6 backdrop-blur-xl min-w-[200px] group hover:border-indigo-500/30 transition-all cursor-default">
    <div className="flex items-center gap-4 mb-3 opacity-40 group-hover:opacity-100 transition-opacity">
      {icon}
      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400">{label}</span>
    </div>
    <div className="text-4xl font-black italic tracking-tighter">{value}</div>
  </div>
);

const ProjectCard = ({ project, onControl, onApprove, onReject }) => {
  const progress = getProjectProgress(project.status);
  const isPending = project.status === 'pending';
  const isReview = project.status === 'review';

  const calculateDaysLeft = (deadlineDate) => {
    if (!deadlineDate) return { text: "N/A", urgent: false };
    const today = new Date();
    const deadline = new Date(deadlineDate);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { text: "EXPIRED", urgent: true };
    if (diffDays === 0) return { text: "DUE TODAY", urgent: true };
    return { text: `${diffDays} DAYS LEFT`, urgent: diffDays <= 3 };
  };

  const daysInfo = calculateDaysLeft(project.duration);

  return (
    <div className="group relative w-full transition-all duration-700">
      <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/10 via-blue-500/5 to-purple-500/10 rounded-[4rem] opacity-0 group-hover:opacity-100 blur-3xl transition duration-1000"></div>
      
      <div className="relative bg-[#0a0a0a] border border-white/10 rounded-[3.5rem] p-12 flex flex-col md:flex-row gap-12 backdrop-blur-3xl transition-all duration-500 group-hover:border-white/20 group-hover:translate-y-[-4px]">
        
        <div className="flex-grow space-y-8">
            <div className="flex items-center gap-6">
                <div className={`h-20 w-20 rounded-[2rem] flex items-center justify-center border border-white/5 shadow-2xl transition-all duration-700 group-hover:rotate-[10deg] ${
                    isReview ? 'bg-purple-500/10 text-purple-400 shadow-purple-500/10' : 'bg-indigo-500/10 text-indigo-400 shadow-indigo-500/10'
                }`}>
                    {isReview ? <ShieldAlert size={40} /> : <Briefcase size={40} />}
                </div>
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className={`h-2 w-2 rounded-full animate-pulse ${isReview ? 'bg-purple-500' : 'bg-indigo-500'}`}></div>
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]">{project.status.replace('_', ' ')}</span>
                    </div>
                    <h3 className="text-4xl font-black text-white group-hover:text-indigo-400 transition-colors tracking-tighter italic uppercase">{project.name}</h3>
                </div>
            </div>
            
            <p className="text-zinc-500 text-lg leading-relaxed max-w-2xl font-medium line-clamp-2">{project.description}</p>

            <div className="flex flex-wrap gap-8 items-center pt-4">
                <div className="flex -space-x-4">
                    {project.employees?.slice(0, 5).map((emp, i) => (
                        <div key={i} className="h-12 w-12 rounded-full border-[4px] border-[#0a0a0a] bg-zinc-900 flex items-center justify-center text-[10px] font-black uppercase ring-1 ring-white/10 text-zinc-400 hover:z-10 transition-all">
                            {emp.name.charAt(0)}
                        </div>
                    ))}
                    {project.employees?.length > 5 && (
                        <div className="h-12 w-12 rounded-full border-[4px] border-[#0a0a0a] bg-indigo-950 flex items-center justify-center text-[10px] font-black text-indigo-400">
                            +{project.employees.length - 5}
                        </div>
                    )}
                </div>
                <div className="h-8 w-[1px] bg-white/10 hidden md:block"></div>
                <div className="flex items-center gap-3">
                    <Activity size={16} className="text-zinc-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Unit Integrity Stable</span>
                </div>
            </div>
        </div>

        <div className="md:w-80 flex flex-col justify-between gap-10">
            <div className={`p-6 rounded-[2.5rem] border flex flex-col items-center justify-center text-center transition-all ${
              daysInfo.urgent ? 'bg-red-500/10 border-red-500/20 text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.1)]' : 'bg-white/[0.03] border-white/5 text-indigo-400'
            }`}>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] mb-2 opacity-50">Strategic Deadline</span>
              <span className="text-xl font-black tabular-nums tracking-widest uppercase">{daysInfo.text}</span>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between items-end px-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{progress.label}</span>
                    <span className="text-lg font-black italic">{progress.percent}%</span>
                </div>
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden p-[3px] border border-white/10">
                    <div className={`h-full rounded-full bg-gradient-to-r ${progress.color} transition-all duration-1000`} style={{ width: `${progress.percent}%` }} />
                </div>
            </div>

            <div className="flex gap-3 mt-auto">
                {(isPending || (project.status === 'in_progress' && (!project.tasks || project.tasks?.length === 0))) && (
                    <button 
                        onClick={onControl} 
                        className="flex-grow h-16 bg-white text-black hover:bg-indigo-500 hover:text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl cursor-pointer"
                    >
                        {project.status === 'in_progress' ? 'Deploy Tasks' : 'Configure Unit'}
                        <ChevronRight size={18} />
                    </button>
                )}

                {isReview && (
                    <div className="flex gap-3 w-full">
                        <button onClick={onReject} className="h-16 w-16 flex items-center justify-center bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl border border-red-500/20 transition-all active:scale-95 cursor-pointer"><X size={24}/></button>
                        <button onClick={onApprove} className="flex-grow h-16 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl shadow-emerald-500/20 cursor-pointer"><Send size={18}/> Approve Mission</button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

// --- SCREENS ---

const LoadingScreen = () => (
    <div className="h-screen bg-[#020202] flex flex-col items-center justify-center">
        <Loader2 className="text-indigo-500 animate-spin mb-6" size={40} />
        <span className="text-[10px] font-black uppercase tracking-[1em] text-zinc-500 animate-pulse">Establishing Uplink</span>
    </div>
);

const ErrorDisplay = ({ message, retry }) => (
    <div className="h-screen bg-[#020202] flex flex-col items-center justify-center p-6 text-center">
        <div className="h-24 w-24 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-8 animate-bounce">
            <Terminal size={40} />
        </div>
        <h2 className="text-2xl font-black tracking-tighter text-white mb-4 italic uppercase">{message}</h2>
        <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest mb-10 max-w-sm">The connection has been severed.</p>
        <button onClick={retry} className="px-10 py-4 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-indigo-500 hover:text-white transition-all cursor-pointer">Retry Uplink</button>
    </div>
);

export default ChefDashboard;