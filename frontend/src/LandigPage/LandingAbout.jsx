import React from 'react';
import { Target, Zap, Shield, Award, Sparkles, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

const LandingAbout = () => {
    const stats = [
        { label: "Projects Delivered", value: "40+", icon: <Rocket size={16} /> },
        { label: "Success Rate", value: "99%", icon: <Target size={16} /> },
        { label: "Happy Clients", value: "25+", icon: <Award size={16} /> },
    ];

    return (
        <section id="about" className="bg-[#030712] py-32 px-6 relative overflow-hidden">
            {/* Ambient Background */}
            <motion.div 
                initial={{ opacity: 0, y: 50 }} // l-biday: m-khfi w hbet chwiya
                whileInView={{ opacity: 1, y: 0 }} // mlli y-ban f l-viewport: y-tle3
                viewport={{ once: true, margin: "-100px" }} // y-tra ghi mra whda
                transition={{ duration: 0.8, ease: "easeOut" }} // l-weqt dyal l-haraka
                className="max-w-7xl mx-auto"
            >
            <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Column: The Narrative (5 cols) */}
                    <div className="lg:col-span-5 flex flex-col justify-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black tracking-[0.2em] uppercase mb-6 w-fit">
                            <Sparkles size={12} />
                            Who We Are
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-white leading-[1.1] mb-8">
                            We build <span className="text-indigo-500">Digital</span> Iron Man Suits.
                        </h2>
                        <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-md">
                            We don't just "code". We engineer high-performance digital ecosystems that scale. Our mission is to bridge the gap between complex backend logic and breathtaking frontend experiences.
                        </p>
                        
                        {/* Stats Row */}
                        <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-10">
                            {stats.map((s, i) => (
                                <div key={i} className="group">
                                    <div className="text-2xl font-black text-white group-hover:text-indigo-400 transition-colors">{s.value}</div>
                                    <div className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Column: The Bento Grid (7 cols) */}
                    <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Big Card - Strategy */}
                        <div className="md:col-span-2 group relative bg-white/[0.02] border border-white/5 rounded-[32px] p-8 overflow-hidden hover:border-indigo-500/30 transition-all duration-500">
                            <div className="relative z-10">
                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6">
                                    <Target size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Strategic Architecture</h3>
                                <p className="text-slate-400 text-sm max-w-sm">
                                    Every line of code is planned. We focus on role-based access, security, and scalability from day one.
                                </p>
                            </div>
                            <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Target size={200} />
                            </div>
                        </div>

                        {/* Small Card 1 - Speed */}
                        <div className="group bg-white/[0.02] border border-white/5 rounded-[32px] p-8 hover:border-emerald-500/30 transition-all duration-500">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 font-bold">
                                <Zap size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Lightning Fast</h3>
                            <p className="text-slate-400 text-sm">
                                Optimized performance and seamless animations using the latest tech stacks.
                            </p>
                        </div>

                        {/* Small Card 2 - Security */}
                        <div className="group bg-white/[0.02] border border-white/5 rounded-[32px] p-8 hover:border-purple-500/30 transition-all duration-500">
                            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                                <Shield size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Rock Solid</h3>
                            <p className="text-slate-400 text-sm">
                                Bulletproof security protocols to keep your data and users safe 24/7.
                            </p>
                        </div>

                    </div>
                </div>
            </div>
            </motion.div>
        </section>
    );
};

export default LandingAbout;