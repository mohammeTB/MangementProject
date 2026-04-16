import { createContext, useContext, useState, useCallback, useEffect } from "react";
import api from "../services/api";
import Swal from 'sweetalert2';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (e) {
            return null;
        }
    });
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");
        
        if (savedUser && token) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                localStorage.clear();
            }
        }
    }, []);
    const refreshUser = useCallback(async () => {
        try {
            if (Swal.isVisible()) return;
            const audio = new Audio('https://www.soundjay.com/buttons/beep-01a.mp3'); 
            audio.play().catch(e => console.log("Audio play blocked"));
            const res = await api.get("/profile");
            const updatedUser = res.data.user || res.data;
            if (updatedUser.status === 'terminate') {

                Swal.fire({
                    title: '🛑 ACCOUNT TERMINATED',
                    html: `
                        <div class="text-sm space-y-2">
                            <p class="font-mono text-red-500 animate-pulse">SECURITY BREACH DETECTED</p>
                            <p>Your access has been revoked by the Administrator.</p>
                            <p class="text-[10px] opacity-50">Closing session in 5 seconds...</p>
                        </div>
                    `,
                    icon: 'error',
                    background: '#0a0a0a',
                    color: '#ff4d4d',
                    showConfirmButton: false,
                    timer: 5000,
                    timerProgressBar: true,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showClass: {
                        popup: 'animate__animated animate__headShake' 
                    },
                    willClose: () => {
                        localStorage.clear();
                        window.location.href = "/login";
                    },
                    customClass: {
                        popup: 'border-2 border-red-600 shadow-[0_0_50px_rgba(220,38,38,0.5)]',
                        timerProgressBar: 'bg-red-600'
                    }
                });
                return;
            }
            setUser(updatedUser);
            localStorage.setItem("user", JSON.stringify(updatedUser));
            localStorage.setItem("role", updatedUser.role);
            return updatedUser;
        } catch (error) {
            console.error("Global refresh failed:", error);
            if (error.response?.status === 401) logout();
        }
    }, []);
    const login = async (email, password) => {
        try {
            const res = await api.post("/login", { email, password });
            const { token, user: loggedUser } = res.data;

            localStorage.setItem("token", token);
            localStorage.setItem("role", loggedUser.role);
            localStorage.setItem("user", JSON.stringify(loggedUser));

            setUser(loggedUser);
            return loggedUser.role;
        } catch (error) {
            if (error.response?.status === 429) {
                throw new Error("Too many attempts, please wait.");
            }
            const message = error.response?.data?.message || "Wrong login!";
            throw new Error(message);
        }
    };

    const logout = () => {
        localStorage.clear();
        setUser(null);
        window.location.href = "/login";
    };

    return (
        <AuthContext.Provider value={{ user, setUser, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};