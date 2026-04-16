import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api'; // تأكد من مسار axios instance
import { User, Mail, Link as LinkIcon, Briefcase, Send, AlertCircle, ChevronLeft, Sparkles, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';

function HiringForm() {
    const { type } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({}); // لتخزين أخطاء Laravel
    
    const [form, setForm] = useState({
        reason: '',
        name: '',
        email: '',
        speciality: type || 'developpment',
        role_id: '4',
        cv_link: ''
    });

    useEffect(() => {
        if (type !== 'developpment' && type !== 'design') {
            navigate('/404');
        }
    }, [type, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        
        // تنظيف الخطأ بمجرد أن يبدأ المستخدم في الكتابة
        const errorKey = ['name', 'email', 'cv_link', 'speciality', 'role_id'].includes(name) 
            ? `payload.${name}` 
            : name;

        if (errors[errorKey]) {
            setErrors({ ...errors, [errorKey]: null });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({}); // ريست للأخطاء السابقة

        const dataToSend = {
            reason: form.reason,
            payload: {
                name: form.name,
                email: form.email,
                speciality: form.speciality,
                role_id: form.role_id,
                cv_link: form.cv_link
            }
        };

        try {
            const response = await api.post('/requests/hiring', dataToSend);
            await Swal.fire({
                title: 'SUCCESS!',
                text: response.data.message,
                icon: 'success',
                background: '#0a0a0f',
                color: '#fff',
                confirmButtonColor: '#6366f1',
                buttonsStyling: true,
                customClass: { popup: 'rounded-[2rem] border border-white/10' }
            });
            navigate('/'); 
        } catch (err) {
            if (err.response && err.response.status === 422) {
                // شد الأخطاء من Laravel Validation
                setErrors(err.response.data.errors);
                // تنبيه سريع للمستخدم
                const Toast = Swal.mixin({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000,
                    background: '#ef4444',
                    color: '#fff'
                });
                Toast.fire({ icon: 'error', title: 'Check the fields below' });
            } else {
                Swal.fire({
                    title: 'System Error',
                    text: 'Unable to process your request at the moment.',
                    icon: 'error',
                    background: '#0a0a0f', color: '#fff'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const ErrorMsg = ({ name }) => errors[name] ? (
        <p className="text-[10px] text-red-400 font-black mt-2 ml-1 flex items-center gap-1 uppercase tracking-tighter animate-pulse">
            <AlertCircle size={10} /> {errors[name][0]}
        </p>
    ) : null;

    return (
        <div className="min-h-screen bg-[#020205] text-white flex flex-col items-center justify-center p-4 selection:bg-indigo-500/30 font-sans">
            
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-900/10 blur-[120px] rounded-full"></div>
            </div>

            {/* Back Arrow */}
            <button onClick={() => navigate(-1)} className="absolute top-8 left-8 text-gray-600 hover:text-white flex items-center gap-2 transition-all uppercase text-[9px] font-black tracking-[0.3em] group">
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
            </button>

            <div className="w-full max-w-3xl relative group">
                {/* Neon Border Effect */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-indigo-800 rounded-[3rem] blur opacity-10 group-hover:opacity-30 transition duration-1000"></div>
                
                <div className="relative bg-[#0a0a0f]/90 border border-white/5 backdrop-blur-3xl rounded-[3.5rem] p-8 md:p-14 shadow-2xl overflow-hidden">
                    
                    {/* Header */}
                    <div className="mb-12">
                        <div className="flex items-center gap-3 mb-4">
                            <Sparkles size={16} className="text-indigo-500 animate-pulse" />
                            <h3 className="text-[10px] uppercase tracking-[0.5em] text-indigo-500 font-black italic">Onboarding Protocol</h3>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black italic tracking-tighter uppercase leading-[0.9]">
                            Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-700">Studio</span>
                        </h1>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Full Name */}
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-black ml-1">Full Name</label>
                                <div className="relative">
                                    <User className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${errors['payload.name'] ? 'text-red-500' : 'text-gray-600'}`} size={18} />
                                    <input 
                                        name="name" value={form.name} onChange={handleChange}
                                        placeholder="ALEX MORGAN"
                                        className={`w-full bg-white/[0.02] border rounded-2xl py-5 pl-14 pr-6 outline-none transition-all duration-500 font-bold text-sm tracking-tight ${errors['payload.name'] ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 focus:border-indigo-500/50 focus:bg-white/[0.06]'}`}
                                    />
                                </div>
                                <ErrorMsg name="payload.name" />
                            </div>

                            {/* Email */}
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-black ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${errors['payload.email'] ? 'text-red-500' : 'text-gray-600'}`} size={18} />
                                    <input 
                                        type="email" name="email" value={form.email} onChange={handleChange}
                                        placeholder="CONTACT@STUDIO.COM"
                                        className={`w-full bg-white/[0.02] border rounded-2xl py-5 pl-14 pr-6 outline-none transition-all duration-500 font-bold text-sm tracking-tight ${errors['payload.email'] ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 focus:border-indigo-500/50 focus:bg-white/[0.06]'}`}
                                    />
                                </div>
                                <ErrorMsg name="payload.email" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* CV Link */}
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-black ml-1">CV / Portfolio Link</label>
                                <div className="relative">
                                    <LinkIcon className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${errors['payload.cv_link'] ? 'text-red-500' : 'text-gray-600'}`} size={18} />
                                    <input 
                                        type="url" name="cv_link" value={form.cv_link} onChange={handleChange}
                                        placeholder="HTTPS://DRIVE.GOOGLE.COM/..."
                                        className={`w-full bg-white/[0.02] border rounded-2xl py-5 pl-14 pr-6 outline-none transition-all duration-500 font-bold text-sm tracking-tight ${errors['payload.cv_link'] ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 focus:border-indigo-500/50 focus:bg-white/[0.06]'}`}
                                    />
                                </div>
                                <ErrorMsg name="payload.cv_link" />
                            </div>

                            {/* Role Select */}
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-black ml-1">Target Position</label>
                                <div className="relative">
                                    <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" size={18} />
                                    <select 
                                        name="role_id" value={form.role_id} onChange={handleChange}
                                        className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none transition-all duration-500 font-bold text-sm appearance-none cursor-pointer focus:border-indigo-500/50 focus:bg-white/[0.06]"
                                    >
                                        <option value="4" className="bg-[#0a0a0f]">Task Manager (Employee)</option>
                                        <option value="3" className="bg-[#0a0a0f]">Project Manager (Chef)</option>
                                    </select>
                                </div>
                                <ErrorMsg name="payload.role_id" />
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="space-y-3">
                            <label className="text-[10px] uppercase tracking-[0.3em] text-gray-500 font-black ml-1">Professional Pitch</label>
                            <textarea 
                                name="reason" value={form.reason} onChange={handleChange}
                                rows="3" placeholder="YOUR SUPERPOWER..."
                                className={`w-full bg-white/[0.02] border rounded-[2rem] p-8 outline-none transition-all duration-500 font-bold text-sm resize-none ${errors['reason'] ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 focus:border-indigo-500/50 focus:bg-white/[0.06]'}`}
                            ></textarea>
                            <ErrorMsg name="reason" />
                        </div>

                        {/* Button */}
                        <button 
                            disabled={loading} type="submit"
                            className="w-full relative group/btn py-6 rounded-2xl overflow-hidden bg-indigo-600 font-black uppercase text-xs tracking-[0.6em] transition-all disabled:opacity-50 active:scale-[0.98]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-indigo-800 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                            <span className="relative z-10 flex items-center justify-center gap-4">
                                {loading ? "TRANSMITTING..." : <>SUBMIT APPLICATION <Send size={16} /></>}
                            </span>
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="mt-12 flex items-center justify-between border-t border-white/5 pt-8">
                        <div className="flex items-center gap-2 text-[8px] uppercase tracking-widest text-gray-600 font-black">
                            <ShieldCheck size={12} className="text-indigo-500" /> Secure Submission
                        </div>
                        <div className="text-[8px] uppercase tracking-widest text-gray-500 font-black">
                            SPECIALITY: <span className="text-indigo-500">{type}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HiringForm;