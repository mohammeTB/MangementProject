import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { 
    CreditCard, Download, CheckCircle2, Clock, BarChart3, 
    ChevronRight, Star, Search, Filter, LayoutGrid, Code, Palette, Zap, 
    Layers, Activity, Rocket
} from 'lucide-react';
import Swal from 'sweetalert2';

function ClientDashboard() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [paidFilter, setPaidFilter] = useState('all');
    // Filters State
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');

    const fetchProjects = async () => {
        try {
            const res = await api.get('/client/projects');
            setProjects(res.data.projects || []);
        } catch (err) {
            console.error("Error fetching projects", err);
            Swal.fire({
                title: 'Connection Error',
                text: 'Could not load projects. Please check your connection.',
                icon: 'error',
                background: '#0a0a0f',
                color: '#fff'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchProjects(); 
    }, []);

    // 1. Handle Rating Logic (Star System)
    const handleRateProject = async (id, name, currentRating) => {
        let selectedRating = currentRating || 0;

        const { value: rating } = await Swal.fire({
            title: `RATE: ${name.toUpperCase()}`,
            background: '#0a0a0f',
            color: '#fff',
            html: `
                <div class="flex flex-col items-center gap-4 py-6">
                    <div id="star-container" class="flex gap-2">
                        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => `
                            <span data-star="${num}" class="cursor-pointer transition-transform hover:scale-125">
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" 
                                     fill="${num <= selectedRating ? '#eab308' : 'none'}" 
                                     stroke="${num <= selectedRating ? '#eab308' : '#3f3f46'}" 
                                     stroke-width="2" class="star-icon">
                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                </svg>
                            </span>
                        `).join('')}
                    </div>
                    <div class="mt-2">
                        <span id="rating-text" class="text-4xl font-black text-yellow-500 italic">${selectedRating}</span>
                        <span class="text-zinc-600 text-xl">/10</span>
                    </div>
                </div>
            `,
            didOpen: () => {
                const stars = document.querySelectorAll('[data-star]');
                const text = document.getElementById('rating-text');
                
                stars.forEach(star => {
                    star.addEventListener('click', () => {
                        selectedRating = parseInt(star.getAttribute('data-star'));
                        text.innerText = selectedRating;
                        // Update visual stars
                        stars.forEach(s => {
                            const sNum = parseInt(s.getAttribute('data-star'));
                            const svg = s.querySelector('svg');
                            if (sNum <= selectedRating) {
                                svg.setAttribute('fill', '#eab308');
                                svg.setAttribute('stroke', '#eab308');
                            } else {
                                svg.setAttribute('fill', 'none');
                                svg.setAttribute('stroke', '#3f3f46');
                            }
                        });
                    });
                });
            },
            preConfirm: () => {
                if (selectedRating === 0) {
                    Swal.showValidationMessage('Please select at least 1 star');
                }
                return selectedRating;
            },
            showCancelButton: true,
            confirmButtonText: 'SUBMIT RATING',
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#1f1f23',
        });

        if (rating) {
            try {
                await api.post(`/client/rate/${id}`, { rating });
                Swal.fire({
                    title: 'SUCCESS',
                    text: 'Thank you for your feedback!',
                    icon: 'success',
                    background: '#0a0a0f',
                    color: '#fff'
                });
                fetchProjects();
            } catch (err) {
                Swal.fire({ title: 'Error', text: 'Failed to save rating.', icon: 'error', background: '#0a0a0f', color: '#fff' });
            }
        }
    };

    const handlePayment = async (id, name) => {
        const result = await Swal.fire({
            title: 'Confirm Payment',
            text: `Authorize payment for: ${name}?`,
            icon: 'info',
            showCancelButton: true,
            background: '#0a0a0f',
            color: '#fff',
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#1f1f23',
            confirmButtonText: 'Authorize Now'
        });

        if (result.isConfirmed) {
            try {
                const response = await api.post(`/client/payment/${id}`);
                await Swal.fire({ title: 'Success!', text: response.data.message, icon: 'success', background: '#0a0a0f', color: '#fff' });
                fetchProjects();
            } catch (err) {
                Swal.fire({ title: 'Payment Error', text: 'Payment failed.', icon: 'error', background: '#0a0a0f', color: '#fff' });
            }
        }
    };

    const handleDownload = async (id, name) => {
        try {
            const response = await api.post(`/client/download-project/${id}`, {}, { 
                responseType: 'blob',
                headers: { 'Accept': 'application/pdf' }
            });
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Project_${name}_Report.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
             Swal.fire({ title: 'Error', text: 'Download failed.', icon: 'error', background: '#0a0a0f', color: '#fff' });
        }
    };

    // Filter Logic
    const filteredProjects = projects.filter(project => {
        const statusMatch = statusFilter === 'all' || project.status === statusFilter;
        const categoryMatch = categoryFilter === 'all' || project.category === categoryFilter;
        const nameMatch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
        const paymentMatch = paidFilter === 'all' 
            ? true 
            : paidFilter === 'paid' ? project.is_paid : !project.is_paid;
        return statusMatch && categoryMatch && nameMatch && paymentMatch;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-[#020205] flex items-center justify-center text-indigo-500 animate-pulse font-black tracking-[0.5em]">
                INITIALIZING...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#020205] text-white p-8">
            {/* Header Section */}
            <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                
                {/* <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="h-[2px] w-10 bg-indigo-500 rounded-full"></span>
                        <h3 className="text-[11px] uppercase tracking-[0.4em] text-indigo-400 font-bold">Terminal Access</h3>
                    </div>
                </div> */}
                
                {/* Filters UI - Nadi Version */}
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1.5 shadow-xl">
                        <Activity size={14} className="ml-2 text-indigo-500" />
                        <div className="flex">
                            {['pending', 'in_progress', 'review', 'completed', 'all'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setStatusFilter(status)}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all cursor-pointer ${statusFilter === status ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    {status === 'completed' ? 'Done' : status === 'in_progress' ? 'In Progress' : status}
                                </button>
                            ))}
                        </div>
                        <Filter size={14} className="mr-2 text-zinc-600" />
                    </div>

                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1.5 shadow-xl">
                        <Layers size={14} className="ml-2 text-indigo-500" />
                        <div className="flex">
                            {['all', 'developpment', 'design'].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setCategoryFilter(cat)}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all cursor-pointer flex items-center gap-2 ${categoryFilter === cat ? 'bg-zinc-800 text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    {cat === 'developpment' && <Code size={12}/>}
                                    {cat === 'design' && <Palette size={12}/>}
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <Rocket size={14} className="mr-2 text-zinc-600" />
                    </div>
                </div>
                {/* Search and Payment Filter Row */}
                <div className="flex flex-wrap items-center gap-4">
                    
                    {/* Search Input */}
                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 shadow-xl flex-1 min-w-[250px]">
                        <Search size={16} className="text-indigo-500" />
                        <input 
                            type="text" 
                            placeholder="SEARCH BY PROJECT NAME..." 
                            className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest w-full text-white placeholder:text-zinc-600"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Paid Filter */}
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1.5 shadow-xl">
                        <CreditCard size={14} className="ml-2 text-indigo-500" />
                        <div className="flex">
                            {['all', 'paid', 'unpaid'].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPaidFilter(p)}
                                    className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all cursor-pointer ${paidFilter === p ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProjects.length > 0 ? (
                    filteredProjects.map((project) => {
                        const progress = (() => {
                            // 1. Ila kany pending -> 0%
                            if (project.status === 'pending') return 0;
                            
                            // 2. Ila kant f Review -> 85% fixed
                            if (project.status === 'review') return 85;
                            
                            // 3. Ila kant Completed -> 100%
                            if (project.status === 'completed') return 100;
                            
                            // 4. Ila kant In Progress -> Logic dyal tasks
                            if (project.status === 'in_progress') {
                                const calculated = project.total_tasks > 0 
                                    ? Math.round((project.completed_tasks / project.total_tasks) * 100) 
                                    : 0;
                                    
                                // Kanghaddu l-progress bin 5% (bash tban bdatha) w 90% (bash matwssalsh l-100% f status in_progress)
                                return Math.min(Math.max(calculated, 5), 90);
                            }
                            
                            // Default fallback
                            return 100;
                        })(); 

                        return (
                            <div 
                                key={project.id} 
                                onClick={() => project.status === 'completed' && handleRateProject(project.id, project.name, project.rating)}
                                className={`group relative backdrop-blur-xl bg-white/5 border border-white/10 rounded-[2.5rem] p-7 transition-all duration-500 shadow-2xl overflow-hidden cursor-pointer hover:bg-white/10 ${project.status === 'completed' ? 'hover:border-indigo-500/50' : ''}`}
                            >
                                {/* Top Badges */}
                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex items-center gap-2 bg-black/40 px-4 py-1.5 rounded-full border border-white/5">
                                        <div className={`h-1.5 w-1.5 rounded-full ${project.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-amber-500 animate-pulse'}`}></div>
                                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-300">
                                            {project.status === 'completed' ? 'All Done' : project.status === 'review' ? 'In Review' : project.status === 'in_progress' ? 'In Progress' : 'Pending'}
                                        </span>
                                    </div>
                                    
                                    {/* Project Rate Display */}
                                    <div className="flex items-center gap-1.5 text-yellow-500 bg-yellow-500/10 px-3 py-1.5 rounded-full border border-yellow-500/20">
                                        <Star size={14} fill={project.rating > 0 ? "currentColor" : "none"} />
                                        <span className="text-xs font-black italic">{project.rating || 0}<small className="text-[8px] opacity-50 ml-0.5">/10</small></span>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <div className="flex items-center gap-2 text-indigo-400 mb-2">
                                        {project.category === 'design' ? <Palette size={14}/> : <Code size={14}/>}
                                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">{project.category}</span>
                                    </div>
                                    <h2 className="text-2xl font-black mb-1 truncate group-hover:text-indigo-400 transition-colors uppercase italic tracking-tighter">
                                        {project.name}
                                    </h2>
                                    <p className="text-zinc-600 text-[9px] tracking-widest uppercase font-bold">
                                        SYS_REF: 0x{project.id.toString(16).toUpperCase()}
                                    </p>
                                </div>

                                {/* Progress Visual */}
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 italic">Progress_Level</span>
                                        <span className="text-xl font-black text-white italic">{progress}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden p-[1px] border border-white/5">
                                        <div 
                                            className={`h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-500 to-indigo-400 transition-all duration-1000 shadow-[0_0_10px_rgba(79,70,229,0.4)]`} 
                                            style={{ width: `${progress}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter italic text-zinc-500">
                                        <span>Tasks Done: {project.completed_tasks}</span>
                                        <span className="text-indigo-400 font-black">{project.budget} MAD</span>
                                    </div>
                                </div>

                                {/* Action Console */}
                                <div className="relative z-10" onClick={(e) => e.stopPropagation()}>
                                    {project.status === 'completed' && !project.is_paid ? (
                                        <button 
                                            onClick={() => handlePayment(project.id, project.name)}
                                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl shadow-indigo-600/20 active:scale-95"
                                        >
                                            <CreditCard size={16} /> Authorize Payment
                                        </button>
                                    ) : project.is_paid ? (
                                        <button 
                                            onClick={() => handleDownload(project.id, project.name)}
                                            className="w-full bg-zinc-800 hover:bg-emerald-600 text-zinc-400 hover:text-white border border-white/5 text-[11px] font-black uppercase tracking-[0.2em] py-4 rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
                                        >
                                            <Download size={16} /> Export Documentation
                                        </button>
                                    ) : (
                                        <div className="w-full bg-white/[0.02] text-zinc-700 text-[9px] font-black uppercase tracking-[0.3em] py-4 rounded-2xl flex items-center justify-center gap-2 cursor-wait italic border border-white/[0.02]">
                                            <Zap size={14} className="animate-pulse text-indigo-900" /> Pipeline Processing
                                        </div>
                                    )}
                                </div>

                                {project.status === 'completed' && (
                                    <div className="mt-4 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                        <div className="h-[1px] w-4 bg-zinc-800"></div>
                                        <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Click to Review</span>
                                        <div className="h-[1px] w-4 bg-zinc-800"></div>
                                    </div>
                                )}

                                <div className="absolute -bottom-4 -right-4 opacity-0 group-hover:opacity-10 transition-all duration-1000 pointer-events-none scale-150">
                                    <ChevronRight className="text-indigo-500" size={140} />
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full text-center py-32 bg-white/[0.01] border border-dashed border-white/5 rounded-[4rem]">
                        <div className="mb-4 flex justify-center">
                            <BarChart3 size={40} className="text-zinc-800" />
                        </div>
                        <p className="text-zinc-600 uppercase tracking-[0.8em] font-black italic text-xs">No Data Streams Found</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClientDashboard;