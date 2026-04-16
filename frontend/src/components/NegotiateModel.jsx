import { useState } from 'react';
import adminService from '../services/adminService';
import { toast } from 'react-hot-toast';
import { X, Send, Loader2 } from 'lucide-react';

export default function NegotiateModal({ request, onClose, refreshData }) {
    const [price, setPrice] = useState(request.payload?.budget || "");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await adminService.negotiateClient(request.id, price, reason);
            toast.success("Counter-offer sent to client!");
            refreshData();
            onClose();
        } catch (err) {
            toast.error("Failed to send offer");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-[#0b0d1a] border border-white/10 w-full max-w-md rounded-3xl p-8 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-white italic">NEGOTIATE OFFER</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={20}/></button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-2">Suggested Price ($)</label>
                        <input 
                            type="number" 
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all"
                            placeholder="Enter amount..."
                            required
                        />
                    </div>

                    <div>
                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-2">Message to Client</label>
                        <textarea 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none h-32 resize-none"
                            placeholder="Why this price?..."
                            required
                        ></textarea>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18}/> : <><Send size={18}/> Send Counter-Offer</>}
                    </button>
                </form>
            </div>
        </div>
    );
}