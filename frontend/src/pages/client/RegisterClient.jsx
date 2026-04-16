import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api'; // تأكد من المسار
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Mail, Lock, ArrowRight, CheckCircle2, 
  Sparkles, Rocket, ShieldCheck 
} from 'lucide-react';

function RegisterClient() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const res = await api.post('/client/register', formData);
      localStorage.setItem('token', res.data.token);
      navigate('/client');
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col md:flex-row font-sans overflow-hidden">
      
      {/* Left Side: Branding & Marketing */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-indigo-900/20 to-black p-16 flex-col justify-between relative border-r border-white/5">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[120px]" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          <Link to="/" className="group relative flex items-center gap-2 mb-5">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)] group-hover:rotate-[10deg] transition-transform duration-300">
              <span className="text-white font-black text-sm tracking-tighter">CS</span>
            </div>

            <div className="flex flex-col">
              <span className="text-lg font-black italic leading-none tracking-tighter uppercase text-white group-hover:text-indigo-500 transition-colors">
                Creative<span className="text-indigo-600 group-hover:text-white">Systems</span>
              </span>
              <span className="text-[7px] font-bold uppercase tracking-[0.4em] text-zinc-600 group-hover:text-zinc-400 transition-colors">
                Next-Gen Solutions
              </span>
            </div>

              <motion.div 
                className="absolute -bottom-1 left-0 h-[2px] bg-indigo-600 rounded-full"
                initial={{ width: 0 }}
                whileHover={{ width: '100%' }}
                transition={{ duration: 0.3 }}
              />
            </Link>
          <h1 className="text-6xl font-black italic uppercase tracking-tighter leading-[0.9] mb-6">
            Transform your <br />
            <span className="text-indigo-500 underline decoration-indigo-500/30">Ideas</span> into <br />
            Real Projects.
          </h1>
          <p className="text-zinc-500 text-lg font-medium max-w-md italic">
            Join our elite platform and collaborate with expert teams to bring your vision to life.
          </p>
        </motion.div>

        <div className="space-y-6 relative z-10">
          {[
            { icon: <CheckCircle2 size={18}/>, text: "High-end Project Tracking" },
            { icon: <ShieldCheck size={18}/>, text: "Secure Payment Systems" },
            { icon: <Sparkles size={18}/>, text: "Direct Expert Communication" }
          ].map((item, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              key={i} 
              className="flex items-center gap-4 text-zinc-400 font-bold tracking-widest text-[10px] uppercase"
            >
              <span className="text-indigo-500">{item.icon}</span>
              {item.text}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right Side: Register Form */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-24 relative">
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2 text-white">
                Create <span className="text-indigo-600">Account</span>
            </h2>
            <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">Start your journey today</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Name Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  className={`w-full bg-white/[0.03] border ${errors.name ? 'border-red-500/50' : 'border-white/5'} rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:border-indigo-500/50 transition-all`}
                  placeholder="John Doe"
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              {errors.name && <p className="text-red-500 text-[10px] font-bold ml-2 uppercase italic">{errors.name[0]}</p>}
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  className={`w-full bg-white/[0.03] border ${errors.email ? 'border-red-500/50' : 'border-white/5'} rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:border-indigo-500/50 transition-all`}
                  placeholder="name@company.com"
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              {errors.email && <p className="text-red-500 text-[10px] font-bold ml-2 uppercase italic">{errors.email[0]}</p>}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">Secure Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input 
                  type="password" 
                  className={`w-full bg-white/[0.03] border ${errors.password ? 'border-red-500/50' : 'border-white/5'} rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:outline-none focus:border-indigo-500/50 transition-all`}
                  placeholder="••••••••"
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
              {errors.password && <p className="text-red-500 text-[10px] font-bold ml-2 uppercase italic">{errors.password[0]}</p>}
            </div>

            {/* Submit Button */}
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 py-4 rounded-2xl font-black uppercase italic tracking-widest text-xs flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(79,70,229,0.3)] transition-all mt-4"
            >
              {loading ? "INITIALIZING..." : (
                <>
                  Register Mission <ArrowRight size={16} />
                </>
              )}
            </motion.button>
          </form>

          <p className="mt-8 text-center text-zinc-600 text-[10px] font-bold uppercase tracking-widest">
            Already a partner? <Link to="/login" className="text-white hover:text-indigo-500 transition-colors underline decoration-indigo-500/30">Login here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default RegisterClient;