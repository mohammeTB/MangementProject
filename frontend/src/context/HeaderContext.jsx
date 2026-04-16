import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../services/api";

const HeaderContext = createContext()

export default function HeaderProvider({children}){
    const { user, logout } = useAuth();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [markingRead, setMarkingRead] = useState(null);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);
    const notifRef = useRef(null);
    
    const toggleProfile = async () => {
        if (!isProfileOpen) {
            setLoading(true);
            setIsProfileOpen(true);
            setIsNotifOpen(false);
            try {
                const res = await api.get("/profile");
                setProfileData(res.data.user);
            } catch (err) { console.error("Profile Fetch Error", err); } finally { setLoading(false); }
        } else { setIsProfileOpen(false); }
    };
    const markAsRead = async (id) => {
        setMarkingRead(id);
            try {
                await api.post(`/notifications/${id}/read`);
                setTimeout(() => {
                    fetchNotifications();
                    setMarkingRead(null);
                }, 500);
            } catch (err) { 
                console.error(err); 
                setMarkingRead(null); 
            }
    };
    const markAllRead = async () => {
        try {
            await api.post("/notifications/read-all");
            fetchNotifications();
        } catch (err) { console.error(err); }
    };
    const fetchNotifications = async () => {
        const token = localStorage.getItem("token");

    if (!token) {
        console.log("No token found, skipping notifications fetch.");
        return; 
    }
            try {
                const res = await api.get("/notifications/unread");
                setNotifications(res.data.data);
                setUnreadCount(res.data.count);
            } catch (err) { console.error("Notif Error", err); }
    };
    const handleAction = async (requestId, type, action) => {
        try {
            // تأكد من هاد الـ URL واش صحيح 100% في api.php
            // مثلا واش هي: /requests/{id}/approve-update
            const apiAction = action === 'approve' ? 'approve-update' : 'reject-update';
            
            const res = await api.post(`/admin/requests/${requestId}/${apiAction}`);
            
            if (res.data.success) {
                // 1. جيب النوتيفيكايشن اللي خدمنا عليها
                const processedNotif = notifications.find(n => n.data.request_id === requestId);
                
                // 2. ماركيها مقروءة باش تحيد من الـ list ف البلاصة
                if (processedNotif) {
                    await markAsRead(processedNotif.id);
                }
                
                // 3. ريفريشي القائمة
                await fetchNotifications();
            }
        } catch (err) {
            console.error("Action Error Details:", err.response?.data);
            alert("Route not found! Check your Laravel api.php for: " + action + "-update");
        }
    };
    useEffect(() => {
        // 1. فحص أولي قبل ما نبداو أي حاجة
        const token = localStorage.getItem("token");
        if (!token) return;

        // 2. جيب النوتيفيكايشن أول مرة
        fetchNotifications();

        // 3. التكرار (Interval) مع فحص مستمر للتوكن
        const interval = setInterval(() => {
            const currentToken = localStorage.getItem("token");
            
            // إيلا التوكن تمسح (وقع Logout مثلاً)، حبس الـ Interval ف البلاصة
            if (!currentToken) {
                clearInterval(interval);
                return;
            }

            fetchNotifications();
        }, 10000); // نصيحة: 10 ثواني كافية باش ما تتقليش السيرفر

        return () => clearInterval(interval);
    }, [user]);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsProfileOpen(false);
            if (notifRef.current && !notifRef.current.contains(event.target)) setIsNotifOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    return (
        <HeaderContext.Provider value={{handleAction,setIsProfileOpen,setIsNotifOpen,user,logout,markAllRead,markAsRead,
        toggleProfile,isNotifOpen,profileData,isProfileOpen,
        notifications,unreadCount,markingRead,loading,
        dropdownRef,notifRef}}>
            {children}
        </HeaderContext.Provider>
    )
}

export const useHeader = () => useContext(HeaderContext);