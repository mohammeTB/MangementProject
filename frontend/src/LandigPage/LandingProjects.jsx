import React from 'react';
import { ExternalLink, Github, Code2, Sparkles, Layout, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

const LandingProjects = () => {
    const projects = [
        { 
            title: "E-commerce AI", 
            tech: ["Laravel", "React", "OpenAI"], 
            desc: "Smart shopping experience with real-time AI recommendations and seamless payments.",
            icon: <Code2 size={22} />,
            color: "from-blue-500 to-cyan-400"
        },
        { 
            title: "Design System 2.0", 
            tech: ["Adobe Suite", "Figma"], 
            desc: "Complete visual identity and brand guidelines for high-growth tech startups.",
            icon: <Sparkles size={22} />,
            color: "from-purple-500 to-pink-500"
        },
        { 
            title: "Creative Portfolio", 
            tech: ["Framer Motion", "Vite"], 
            desc: "Immersive 3D portfolio experience with high-performance animations and dark mode.",
            icon: <Layout size={22} />,
            color: "from-emerald-500 to-teal-500"
        }
    ];

    return (
        <section id="projects" className="bg-[#030712] py-32 px-6 relative overflow-hidden">
            <motion.div 
                initial={{ opacity: 0, y: 50 }} // l-biday: m-khfi w hbet chwiya
                whileInView={{ opacity: 1, y: 0 }} // mlli y-ban f l-viewport: y-tle3
                viewport={{ once: true, margin: "-100px" }} // y-tra ghi mra whda
                transition={{ duration: 0.8, ease: "easeOut" }} // l-weqt dyal l-haraka
                className="max-w-7xl mx-auto"
            >
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-20">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-[10px] font-bold tracking-[0.2em] uppercase">
                            <div className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse"></div>
                            Our Portfolio
                        </div>
                        <h3 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-none">
                            Featured <span className="text-slate-500">Works.</span>
                        </h3>
                    </div>
                    <p className="hidden md:block text-slate-500 text-right max-w-[280px] text-sm font-medium leading-relaxed italic">
                        "Engineering high-performance solutions with a touch of creative magic."
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {projects.map((p, i) => (
                        <div 
                            key={i} 
                            className="group relative h-full"
                        >
                            {/* Card Container */}
                            <div className="relative h-full bg-[#0b0f1a] border border-white/5 rounded-[35px] p-8 transition-all duration-500 group-hover:border-white/20 group-hover:-translate-y-3 flex flex-col z-10 overflow-hidden shadow-2xl">
                                
                                {/* Spotlight Effect (Hover) */}
                                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                <div className="flex justify-between items-center mb-12">
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${p.color} flex items-center justify-center text-white shadow-lg transition-transform duration-500 group-hover:rotate-[10deg] group-hover:scale-110`}>
                                        {p.icon}
                                    </div>
                                    <div className="flex gap-4">
                                        <button className="p-2 text-slate-500 hover:text-white transition-colors">
                                            <Github size={18} />
                                        </button>
                                        <button className="p-2 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-white/10 transition-all group-hover:scale-110">
                                            <ArrowUpRight size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="relative z-20">
                                    <h4 className="text-2xl font-black text-white mb-4 group-hover:text-indigo-400 transition-colors">
                                        {p.title}
                                    </h4>
                                    <p className="text-slate-400 text-sm leading-relaxed mb-10">
                                        {p.desc}
                                    </p>
                                </div>

                                <div className="mt-auto pt-6 border-t border-white/5 flex flex-wrap gap-2">
                                    {p.tech.map((t, index) => (
                                        <span 
                                            key={index} 
                                            className="text-[9px] font-black tracking-widest uppercase text-slate-500 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 transition-all group-hover:border-white/10 group-hover:text-slate-300"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Outer Glow (Under the card) */}
                            <div className={`absolute -inset-1 bg-gradient-to-br ${p.color} blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-700 -z-10`}></div>
                        </div>
                    ))}
                </div>
            </div>
            </motion.div>
        </section>
    );
};

export default LandingProjects;