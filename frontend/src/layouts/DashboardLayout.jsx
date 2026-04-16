import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
    return (
        <div className="flex h-screen bg-[#050508] text-white overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col relative">
                <Header />
                <main className="p-6 overflow-y-auto custom-scrollbar">
                    <Outlet /> 
                </main>
            </div>
        </div>
    );
}