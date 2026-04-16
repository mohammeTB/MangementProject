import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Swal from 'sweetalert2';
import { User, Mail, Lock, ChevronRight, ShieldCheck } from 'lucide-react';

const ClientUpdateProfile = () => {
    const { user, refreshUser } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await api.put('/client/update', formData);
            if (response.data.success) {
                await refreshUser();
                Swal.fire({
                    icon: 'success',
                    title: 'SUCCESS',
                    text: 'Profile Synchronized!',
                    background: 'rgba(10, 10, 20, 0.95)',
                    color: '#fff',
                    confirmButtonColor: '#6366f1',
                    backdrop: `rgba(0,0,123,0.1)`
                });
                setFormData(prev => ({ ...prev, password: '' }));
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'System Error',
                text: error.response?.data?.message || "Failed to link with server",
                background: 'rgba(20, 10, 10, 0.95)',
                color: '#fff'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#020205] relative flex items-center justify-center p-6 overflow-hidden">
            {/* Background Orbs - لتعزيز تأثير الـ Glassmorphism */}
            <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-purple-600/20 rounded-full blur-[100px]"></div>

            <div className="w-full max-w-lg relative">
                {/* Glass Card */}
                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-10 overflow-hidden">
                    
                    {/* Top Glow Decor */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>

                    {/* Header Section */}
                    <div className="mb-12 relative">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="h-[2px] w-8 bg-indigo-500 rounded-full"></span>
                            <h3 className="text-[11px] uppercase tracking-[0.3em] text-indigo-400 font-black">
                                Security Protocol
                            </h3>
                        </div>
                        <h2 className="text-4xl font-black text-white tracking-tight italic">
                            UPDATE <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">CORE</span>
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8 relative">
                        
                        {/* Name Field */}
                        <div className="group space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-indigo-400">
                                Identifier Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 transition-all placeholder:text-gray-700"
                                    placeholder="Entity Name"
                                />
                            </div>
                        </div>

                        {/* Email Field */}
                        <div className="group space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-indigo-400">
                                Digital Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 transition-all placeholder:text-gray-700"
                                    placeholder="mail@network.com"
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="group space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 transition-colors group-focus-within:text-indigo-400">
                                Access Key
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 transition-all placeholder:text-gray-700"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {/* Epic Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="relative w-full group overflow-hidden rounded-2xl p-[1px] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#020205] disabled:opacity-50"
                        >
                            {/* Animated Border Gradient */}
                            <div className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#4338ca_0%,#a855f7_50%,#4338ca_100%)]" />
                            
                            <div className="inline-flex h-full w-full cursor-pointer items-center justify-between rounded-2xl bg-[#0a0a0f] px-8 py-5 text-sm font-bold text-white backdrop-blur-3xl transition-all group-hover:bg-transparent">
                                <div className="flex items-center gap-3">
                                    <ShieldCheck className="text-indigo-400 group-hover:text-white" size={20} />
                                    <span className="uppercase tracking-[0.2em]">{loading ? 'Syncing...' : 'Authorize Changes'}</span>
                                </div>
                                <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>

                    </form>
                </div>

                {/* Footer Info */}
                <p className="mt-8 text-center text-gray-600 text-[10px] uppercase tracking-[0.4em]">
                    Terminal Secured &bull; Latency: 24ms
                </p>
            </div>
        </div>
    );
};

export default ClientUpdateProfile;