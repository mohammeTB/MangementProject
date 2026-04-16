import React from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, MessageSquare, Send, Target, Zap, Code2, 
  Paintbrush, Terminal, Layers, ShieldCheck, 
  Quote, ChevronRight, Github, 
  ExternalLink, Sparkles, Globe, MousePointer2 ,Briefcase, Rocket,
} from 'lucide-react';
import LandingProjects from './LandingProjects';
import LandingAbout from './LandingAbout';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-[#030712] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
            {/* --- NAVIGATION --- */}
            <nav className="fixed top-0 left-0 w-full z-[100] bg-[#030712]/70 backdrop-blur-xl border-b border-white/5 px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-12">
                    <Link to="/"
                        className="cursor-pointer hover:text-indigo-400 transition-colors flex items-center gap-3 group">
                        <div className="relative w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center font-black text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] group-hover:rotate-6 transition-all duration-300">
                            CS
                        </div>
                        <span className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                            Creative Studio
                        </span>
                    </Link>

                    <ul className="hidden lg:flex items-center gap-8 text-[13px] font-semibold uppercase tracking-widest text-slate-400">
                        {['About', 'Projects','Services', 'Contact', 'Join'].map((item) => (
                            <li key={item} className="hover:text-indigo-400 transition-colors cursor-pointer relative group">
                                <a href={`#${item.toLowerCase()}`}>{item}</a>
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 transition-all group-hover:w-full"></span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex items-center gap-6">
                    <Link to='/login' className="hidden sm:block text-slate-400 hover:text-white font-medium transition-colors">Sign in</Link>
                    <Link to='/register' className="relative group overflow-hidden bg-white text-black px-6 py-2.5 rounded-full font-bold transition-all hover:scale-105 active:scale-95">
                        <span className="relative z-10">Start Building</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-100 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Link>
                </div>
            </nav>

            {/* --- HERO SECTION --- */}
            <main className="relative pt-48 pb-32 flex flex-col items-center justify-center px-6">
                {/* Background Glows */}
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse"></div>
                <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-purple-600/10 blur-[140px] rounded-full"></div>

                <div className="max-w-6xl text-center z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-[11px] font-black tracking-[0.2em] mb-10 animate-bounce">
                        <Sparkles size={14} className="text-yellow-400" />
                        VERSION 4.0 PROTOCOL ACTIVE
                    </div>
                    <h1 className="text-7xl md:text-[110px] font-black tracking-tighter mb-10 leading-[0.9] text-white">
                        Design. Code. <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-500 to-fuchsia-400 animate-gradient-x">
                            Impact.
                        </span>
                    </h1>
                    
                    <p className="text-xl md:text-2xl text-slate-400 mb-14 max-w-3xl mx-auto leading-relaxed font-light">
                        We don't just build websites. We engineer <span className="text-white font-medium">digital ecosystems</span> that define the next generation of the web.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Link to={'/login'}>
                            <button className="cursor-pointer group relative px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all flex items-center gap-3 shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:-translate-y-1">
                                Launch Project
                                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </Link>
                    </div>
                </div>
                <LandingAbout/>
                <LandingProjects/>
                {/* Tech Stack Scroll */}
                <div className="w-full max-w-5xl mt-32 pt-10 border-t border-white/5">
                    <p className="text-center text-[10px] font-black tracking-[0.4em] text-slate-500 mb-8 uppercase">Powering industry leaders with</p>
                    <div className="flex flex-wrap justify-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                        {['React', 'Tailwind', 'Laravel', 'PostgreSQL', 'Docker', 'AWS'].map((tech) => (
                            <span key={tech} className="text-xl font-black italic tracking-tighter hover:text-indigo-500 cursor-default">{tech}</span>
                        ))}
                    </div>
                </div>
            </main>

            {/* --- SERVICES (BENTO GRID STYLE) --- */}
            <section id="services" className="py-32 px-6 bg-[#030712]">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                        <div className="max-w-2xl">
                            <h2 className="text-indigo-500 font-black tracking-[0.3em] uppercase text-sm mb-4">Core Capabilities</h2>
                            <h3 className="text-5xl md:text-7xl font-black text-white leading-tight">Elevate your digital presence.</h3>
                        </div>
                        <p className="text-slate-500 text-lg max-w-xs border-l border-indigo-500/30 pl-6">Focused on high-performance delivery and flawless user experience.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Big Card */}
                        <div className="md:col-span-2 group relative overflow-hidden bg-slate-900/40 border border-white/5 rounded-[40px] p-12 hover:border-indigo-500/50 transition-all duration-500">
                            <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Code2 size={200} />
                            </div>
                            <div className="relative z-10">
                                <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-indigo-500/40">
                                    <Terminal className="text-white" size={32} />
                                </div>
                                <h4 className="text-4xl font-black text-white mb-4">Engineering First</h4>
                                <p className="text-slate-400 text-lg max-w-md">We write clean, scalable, and secure code using Laravel & React. Our architecture is built to handle millions of users.</p>
                            </div>
                        </div>

                        {/* Small Card */}
                        <div className="group relative overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[40px] p-12 hover:scale-[0.98] transition-all duration-500">
                            <div className="relative z-10 text-white">
                                <Paintbrush size={48} className="mb-8" />
                                <h4 className="text-3xl font-black mb-4">Elite UI/UX</h4>
                                <p className="text-indigo-100">Design that converts. We create stunning interfaces that feel intuitive and expensive.</p>
                            </div>
                        </div>

                        {/* Grid Mini Cards */}
                        <div className="group bg-slate-900/40 border border-white/5 rounded-[40px] p-10 flex flex-col justify-center items-center text-center hover:bg-slate-800/60 transition-all">
                             <ShieldCheck size={40} className="text-emerald-400 mb-4" />
                             <h5 className="text-xl font-bold text-white mb-2">Military Grade Security</h5>
                             <p className="text-slate-500 text-sm">Encrypted logic and data protection as standard.</p>
                        </div>
                        <div className="group bg-slate-900/40 border border-white/5 rounded-[40px] p-10 flex flex-col justify-center items-center text-center hover:bg-slate-800/60 transition-all">
                             <Zap size={40} className="text-yellow-400 mb-4" />
                             <h5 className="text-xl font-bold text-white mb-2">Ultra Fast Delivery</h5>
                             <p className="text-slate-500 text-sm">From concept to MVP in record-breaking time.</p>
                        </div>
                        <div className="group bg-slate-900/40 border border-white/5 rounded-[40px] p-10 flex flex-col justify-center items-center text-center hover:bg-slate-800/60 transition-all">
                             <Globe size={40} className="text-blue-400 mb-4" />
                             <h5 className="text-xl font-bold text-white mb-2">Global Scalability</h5>
                             <p className="text-slate-500 text-sm">Cloud-native solutions ready for the world.</p>
                        </div>
                    </div>
                </div>
            </section>
                <section id="join" className="bg-[#030712] py-24 px-6 relative overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none"></div>

                    <div className="max-w-5xl mx-auto">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="relative bg-gradient-to-b from-white/[0.05] to-transparent border border-white/10 rounded-[40px] p-10 md:p-20 text-center overflow-hidden"
                        >
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-400 mb-8 border border-indigo-500/30">
                                <Briefcase size={30} />
                            </div>
                            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
                                Ready to build the <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Future with us?</span>
                            </h2>
                            <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
                                We're always looking for obsessed Designers & Developers to join our elite squad. No boring forms, just your best work.
                            </p>
                            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                                <Link to={`/hiring/design`} 
                                    href="mailto:careers@youragency.com?subject=Design Application"
                                    className="group relative px-8 py-4 bg-white text-black font-bold rounded-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                                >
                                    Join as Designer
                                    <Rocket size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </Link>
                                <Link to={`/hiring/developpment`} 
                                    href="mailto:careers@youragency.com?subject=Developer Application"
                                    className="group px-8 py-4 bg-[#0b0f1a] text-white border border-white/10 font-bold rounded-2xl transition-all hover:bg-white/5 hover:border-white/20 flex items-center gap-2"
                                >
                                    Join as Developer
                                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>

                            <div className="mt-12 text-slate-600 text-xs font-black uppercase tracking-[0.3em]">
                                Remote • Full-time • Magic
                            </div>
                        </motion.div>
                    </div>
                </section>
            <section id="contact" className="py-32 px-6">
                <div className="max-w-7xl mx-auto bg-indigo-600 rounded-[50px] p-12 md:p-24 relative overflow-hidden shadow-[0_40px_80px_rgba(79,70,229,0.4)]">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
                    
                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-5xl md:text-7xl font-black text-white mb-8 leading-none">Ready to start the journey?</h2>
                            <p className="text-indigo-100 text-xl mb-12 max-w-md">Join 50+ successful founders who trusted Creative Studio with their vision.</p>
                            <div className="flex gap-4">
                                <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                                    <Mail className="text-white" />
                                </div>
                                <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                                    <MessageSquare className="text-white" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-10 shadow-2xl">
                            <h4 className="text-slate-900 text-2xl font-black mb-8">Tell us about your project</h4>
                            <form className="space-y-4">
                                <input type="text" placeholder="Full Name" className="w-full px-6 py-4 bg-slate-100 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900" />
                                <input type="email" placeholder="Email Address" className="w-full px-6 py-4 bg-slate-100 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900" />
                                <textarea placeholder="Your Message" rows="4" className="w-full px-6 py-4 bg-slate-100 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900"></textarea>
                                <button className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-3">
                                    Send Proposal <Send size={20} />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="py-20 px-8 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
                    <div className="flex flex-col items-center md:items-start">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-black text-sm">CS</div>
                            <span className="font-black text-xl tracking-tighter text-white">Creative Studio</span>
                        </div>
                        <p className="text-slate-500 text-sm">© 2026 Crafted with passion in Morocco.</p>
                    </div>
                    
                    <div className="flex gap-12 text-sm font-bold text-slate-400 uppercase tracking-widest">
                        <a href="#" className="hover:text-indigo-400 transition-colors">Github</a>
                        <a href="#" className="hover:text-indigo-400 transition-colors">Dribbble</a>
                        <a href="#" className="hover:text-indigo-400 transition-colors">LinkedIn</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;