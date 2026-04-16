import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [attempts, setAttempts] = useState(0);
    const [lockoutTime, setLockoutTime] = useState(0);

    // 1. التحقق من وجود بلوك قديم عند تحميل الصفحة (On Mount)
    useEffect(() => {
        const savedExpiry = localStorage.getItem("lockout_expiry");
        if (savedExpiry) {
            const remaining = Math.ceil((parseInt(savedExpiry) - Date.now()) / 1000);
            if (remaining > 0) {
                setLockoutTime(remaining);
                setError("Security Protocol: Lock active.");
            } else {
                localStorage.removeItem("lockout_expiry");
            }
        }
    }, []);

    useEffect(() => {
        let timer;
        if (lockoutTime > 0) {
            timer = setInterval(() => {
                setLockoutTime((prev) => {
                    if (prev <= 1) {
                        localStorage.removeItem("lockout_expiry");
                        setAttempts(0);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [lockoutTime]);

    const handleChange = (e) => {
        if (error && lockoutTime === 0) setError("");
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (lockoutTime > 0) return;

        setLoading(true);
        setError("");
        
        try {
            const role = await login(formData.email, formData.password);
            navigate(`/${role}`, { replace: true });
        } catch (err) {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            
            if (newAttempts >= 3) {
                const expiry = Date.now() + 60000; // دقيقة من دابا
                localStorage.setItem("lockout_expiry", expiry.toString());
                setLockoutTime(60);
                setError("Security Protocol: Too many failed attempts. Lock active.");
            } else {
                setError(err.message || "Invalid Access Credentials");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-full bg-[#050508] text-white flex flex-col overflow-hidden font-sans">
            
            <nav className="w-full px-10 py-6 flex justify-between items-center z-20">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#6366f1] rounded-lg flex items-center justify-center font-black italic shadow-[0_0_15px_rgba(99,102,241,0.5)]">CS</div>
                    <span className="font-bold text-lg tracking-tight">Creative Studio</span>
                </div>
                <Link to={'/'} className="bg-white text-black px-6 py-2 rounded-full text-[13px] font-bold hover:bg-gray-200 transition-all">
                    Home Page
                </Link>
            </nav>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center relative px-6">
                
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none"></div>

                <div className="text-center mb-10">
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">
                        Sign in to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">Impact.</span>
                    </h1>
                    <p className="text-gray-500 text-sm tracking-wide font-medium">VERSION 4.0 PROTOCOL ACTIVE</p>
                </div>

                <div className="w-full max-w-[380px] z-10">
                    {error && (
                        <div className="mb-4 animate-shake bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-500 text-[11px] font-bold text-center uppercase tracking-widest">
                            {lockoutTime > 0 ? `LOCKED: 00:${lockoutTime < 10 ? '0' : ''}${lockoutTime}` : error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 ml-1">Email address</label>
                            <input
                                type="email"
                                name="email"
                                required
                                disabled={lockoutTime > 0}
                                className="w-full bg-[#0d0d12] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <label className="text-xs font-bold text-gray-400 ml-1">Password</label>
                            </div>
                            <input
                                type="password"
                                name="password"
                                required
                                disabled={lockoutTime > 0}
                                className="w-full bg-[#0d0d12] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || lockoutTime > 0}
                            className="cursor-pointer w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:grayscale mt-2"
                        >
                            {loading ? "Authenticating..." : lockoutTime > 0 ? "Locked" : "Sign in"}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-white/5 text-center">
                        <p className="text-xs text-gray-500 font-medium">
                            New to Creative Studio? <Link to="/register" className="text-indigo-400 hover:underline ml-1">Create an account as a Client.</Link>
                        </p>
                    </div>
                </div>
            </div>

            <footer className="py-8 text-center opacity-20 text-[10px] tracking-[0.4em] uppercase font-bold">
                Digital Ecosystems © 2026
            </footer>
        </div>
    );
}