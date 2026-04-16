import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Download, FileText, Calendar, Wallet, Loader2, AlertCircle } from 'lucide-react';

function PayslipHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(null);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await api.get("/payslip-history");
                setHistory(res.data.history || []);
            } catch (err) {
                console.error("Fetch error", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const handleDownload = async (monthName, year, index) => {
        // تحويل سمية الشهر لرقم (مثلا January -> 01) حيت الـ API كيتسنى رقم
        const monthMap = {
            January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
            July: '07', August: '08', September: '09', October: '10', November: '11', December: '12'
        };
        const monthNum = monthMap[monthName];

        setDownloading(index);
        try {
            const response = await api.get(`/download-payslip?month=${monthNum}&year=${year}`, {
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Payslip_${monthName}_${year}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert("Error: Salary not processed or documentation missing for this period.");
        } finally {
            setDownloading(null);
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-[#020617]">
            <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#020617] bg-[radial-gradient(ellipse_at_top,_#1e1b4b_0%,_#020617_100%)] p-6 md:p-12 text-slate-100">
            <div className="max-w-4xl mx-auto">
                
                {/* Header Section */}
                <div className="mb-10 flex flex-col gap-2">
                    <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-b from-white to-slate-500 bg-clip-text text-transparent">
                        PAYSLIP ARCHIVES
                    </h1>
                    <div className="h-1 w-12 bg-blue-600 rounded-full"></div>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Financial records tracking</p>
                </div>

                {history.length === 0 ? (
                    <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-3xl p-16 text-center shadow-2xl">
                        <AlertCircle className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                        <p className="text-slate-400 font-semibold italic text-lg tracking-tight">Your payment history is currently empty.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {history.map((item, index) => (
                            <div 
                                key={index}
                                className="group relative overflow-hidden backdrop-blur-lg bg-white/[0.03] border border-white/10 rounded-2xl p-5 transition-all duration-300 hover:bg-white/[0.08] hover:border-blue-500/40"
                            >
                                {/* Inner glow animation */}
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 -translate-x-full group-hover:translate-x-full duration-1000 transition-transform"></div>

                                <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
                                    <div className="flex items-center gap-5 w-full md:w-auto">
                                        <div className="p-3 bg-blue-600/20 rounded-xl border border-blue-500/30">
                                            <FileText className="h-6 w-6 text-blue-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{item.month}</h3>
                                            <p className="text-slate-500 text-xs font-black uppercase tracking-tighter">{item.year}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 px-4 py-2 bg-slate-950/50 rounded-full border border-white/5 shadow-inner">
                                        <Wallet className="h-4 w-4 text-emerald-400" />
                                        <span className="font-mono text-emerald-400 font-bold leading-none">{item.amount} MAD</span>
                                    </div>

                                    <button 
                                        onClick={() => handleDownload(item.month, item.year, index)}
                                        disabled={downloading === index}
                                        className="w-full md:w-auto flex items-center justify-center gap-2 bg-white text-black px-6 py-3 rounded-xl font-black text-xs transition-all hover:bg-blue-500 hover:text-white active:scale-95 disabled:opacity-50"
                                    >
                                        {downloading === index ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <>
                                                <Download className="h-4 w-4" />
                                                DOWNLOAD PDF
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PayslipHistory;