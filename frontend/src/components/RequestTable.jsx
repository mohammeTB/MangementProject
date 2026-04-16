import { Check, X, Clock, CheckCircle2, ExternalLink, User, Mail } from "lucide-react";
import { useAdminActions } from '../services/useAdminActions';

export default function RequestTable({ requests, type, refreshData }) {
    const { performAction } = useAdminActions(refreshData);
    const safeRequests = Array.isArray(requests) ? requests : [];

    if (safeRequests.length === 0) {
        return (
            <div className="p-12 text-center bg-[#0f1121] rounded-2xl border border-white/5">
                <Clock className="mx-auto text-gray-700 mb-4" size={40} />
                <p className="text-gray-500 font-black uppercase text-[10px] tracking-[0.2em]">No records found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto bg-[#0f1121] rounded-2xl border border-white/5 shadow-2xl">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-white/5 text-gray-500 text-[10px] uppercase tracking-[0.2em] font-black">
                        <th className="px-6 py-4">Participant Info</th>
                        {type === 'hiring' && <th className="px-6 py-4">Speciality</th>}
                        <th className="px-6 py-4">Reason / Message</th>
                        {type === 'hiring' && <th className="px-6 py-4">Documents</th>}
                        <th className="px-6 py-4 text-right">Status & Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {safeRequests.map((req) => {
                        const p = req.payload || {};
                        const status = req.status?.toLowerCase().trim() || 'pending';
                        
                        return (
                            <tr 
                                key={req.id} 
                                data-id={req.id} 
                                className={`transition-colors group ${status === 'pending' ? 'hover:bg-white/[0.04] cursor-pointer' : 'hover:bg-white/[0.01]'}`}
                            >
                                <td className="px-6 py-4 text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg text-gray-400 group-hover:text-indigo-500 transition-colors">
                                            <User size={16} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-white font-bold tracking-tight">{p.name || req.sender?.name || "System User"}</span>
                                            <span className="text-[10px] text-gray-500 flex items-center gap-1">
                                                <Mail size={10} /> {p.email || req.sender?.email || "No email"}
                                            </span>
                                        </div>
                                    </div>
                                </td>

                                {type === 'hiring' && (
                                    <td className="px-6 py-4">
                                        <span className="text-indigo-400 bg-indigo-400/5 border border-indigo-400/10 px-2 py-1 rounded text-[10px] font-black uppercase italic tracking-tighter">
                                            {p.speciality || "General"}
                                        </span>
                                    </td>
                                )}

                                <td className="px-6 py-4 max-w-[250px]">
                                    <p className="text-gray-400 text-xs italic line-clamp-2">"{req.reason || 'No specific reason provided'}"</p>
                                </td>

                                {type === 'hiring' && (
                                    <td className="px-6 py-4">
                                        {p.cv_link ? (
                                            <a href={p.cv_link} target="_blank" rel="noreferrer" 
                                                onClick={(e) => e.stopPropagation()}
                                                className="flex items-center gap-2 text-indigo-500 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                                                Review CV <ExternalLink size={12} />
                                            </a>
                                        ) : <span className="text-gray-600 text-[10px]">No CV</span>}
                                    </td>
                                )}

                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end items-center gap-4">
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1.5 ${
                                            status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                                            status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/20 text-red-500'
                                        }`}>
                                            {status === 'pending' ? <Clock size={10}/> : <CheckCircle2 size={10}/>}
                                            {status}
                                        </span>

                                        {status === 'pending' && (
                                            <div className="flex gap-1 border-l border-white/5 pl-3">
                                                {type !== 'negotiate-project' && (
                                                    <button onClick={(e) => { e.stopPropagation(); performAction(req.id, type, 'approve'); }} 
                                                            className="p-1.5 text-green-500 hover:bg-green-500 hover:text-white rounded transition-all">
                                                        <Check size={14}/>
                                                    </button>
                                                )}
                                                <button onClick={(e) => { e.stopPropagation(); performAction(req.id, type, 'reject'); }} 
                                                        className="p-1.5 text-red-500 hover:bg-red-500 hover:text-white rounded transition-all">
                                                    <X size={14}/>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}