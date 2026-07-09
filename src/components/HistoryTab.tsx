import React from 'react';
import { Search, Filter, Phone, Eye, Copy, Check, Trash2, CheckCircle2 } from 'lucide-react';
import { Lead, LeadStatus } from '../types';

interface HistoryTabProps {
  leads: Lead[];
  onUpdateStatus: (id: string, newStatus: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
  onClearHistory: () => void;
  onViewBrief: (lead: Lead) => void;
}

const ALL_STATUSES: LeadStatus[] = [
  'Not Called',
  'Called',
  'Interested',
  'Follow Up',
  'Not Interested',
  'Wrong Number',
  'Not a Fit',
  'Do Not Contact'
];

export default function HistoryTab({ leads, onUpdateStatus, onDeleteLead, onClearHistory, onViewBrief }: HistoryTabProps) {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('All');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  // List of unique industries from data
  const industries = React.useMemo(() => {
    const list = new Set(leads.map(l => l.industry).filter(Boolean));
    return ['All', ...Array.from(list)];
  }, [leads]);

  // Handle copied actions
  const handleCopyPhone = (id: string, phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter and search
  const filteredLeads = React.useMemo(() => {
    return leads.filter(lead => {
      const matchSearch = 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.includes(searchTerm) ||
        lead.location.toLowerCase().includes(searchTerm.toLowerCase());
        
      const matchCategory = categoryFilter === 'All' || lead.industry === categoryFilter;
      const matchStatus = statusFilter === 'All' || lead.status === statusFilter;
      
      return matchSearch && matchCategory && matchStatus;
    });
  }, [leads, searchTerm, categoryFilter, statusFilter]);

  const getStatusBadgeStyle = (status: LeadStatus) => {
    switch (status) {
      case 'Not Called':
        return 'bg-white text-[#141414] border-[#141414]';
      case 'Called':
        return 'bg-blue-100 text-[#141414] border-[#141414]';
      case 'Interested':
        return 'bg-green-100 text-[#141414] border-[#141414]';
      case 'Follow Up':
        return 'bg-yellow-100 text-[#141414] border-[#141414]';
      case 'Not Interested':
        return 'bg-red-100 text-[#141414] border-[#141414]';
      case 'Wrong Number':
        return 'bg-purple-100 text-[#141414] border-[#141414]';
      case 'Not a Fit':
        return 'bg-orange-100 text-[#141414] border-[#141414]';
      case 'Do Not Contact':
        return 'bg-red-600 text-white border-[#141414]';
      default:
        return 'bg-white text-[#141414] border-[#141414]';
    }
  };

  return (
    <div className="space-y-6" id="history-tab">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-[#141414]/20 pb-5">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[#141414]">Historical Sales Database</h2>
          <p className="text-xs font-mono uppercase font-bold opacity-60 mt-1">
            Deduplicated log of previously qualified business leads. Total records: <span className="font-extrabold text-[#141414] underline underline-offset-2 font-sans">{leads.length} leads</span>
          </p>
        </div>

        {leads.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Are you absolutely sure you want to purge all qualified historical leads? This cannot be undone.')) {
                onClearHistory();
              }
            }}
            className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#141414] bg-[#F2F2F0] hover:bg-rose-105 hover:text-red-700 border-2 border-[#141414] px-4 py-2 transition-all cursor-pointer"
            id="clear-all-history-btn"
          >
            <Trash2 className="w-3.5 h-3.5" /> Purge Database
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border-2 border-[#141414] p-4 shadow-none grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search Input */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#141414]/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none pl-9 pr-4 py-2 text-xs font-mono font-bold uppercase transition outline-none"
            placeholder="Search company, phone, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Industry Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#141414]/50">
            <Filter className="w-4 h-4" />
          </span>
          <select
            className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none pl-9 pr-4 py-2.5 text-xs font-mono font-bold uppercase transition outline-none appearance-none"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {industries.map((ind, i) => (
              <option key={i} value={ind}>{ind === 'All' ? 'All Industries' : ind}</option>
            ))}
          </select>
        </div>

        {/* State Filter */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#141414]/50">
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <select
            className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none pl-9 pr-4 py-2.5 text-xs font-mono font-bold uppercase transition outline-none appearance-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Call Statuses</option>
            {ALL_STATUSES.map((stat, i) => (
              <option key={i} value={stat}>{stat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table List */}
      <div className="bg-white border-2 border-[#141414] rounded-none overflow-hidden select-text" id="history-leads-table">
        {filteredLeads.length === 0 ? (
          <div className="text-center py-12 text-[#141414]/55 font-bold uppercase tracking-wider text-xs">
            <p>No historical leads match your search criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-sans">
              <thead className="bg-[#F2F2F0] border-b-2 border-[#141414] text-[10px] font-black uppercase tracking-widest text-[#141414]">
                <tr>
                  <th className="px-6 py-4">🏢 Company & Location</th>
                  <th className="px-6 py-4">💼 Recommended Offer</th>
                  <th className="px-6 py-4">🎯 Key Metric</th>
                  <th className="px-6 py-4">📞 Telephone Num</th>
                  <th className="px-6 py-4">📋 Action Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141414]/10">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F2F2F0]/30 transition">
                    {/* Name & Location */}
                    <td className="px-6 py-4 max-w-sm">
                      <div className="font-extrabold text-[#141414] text-sm uppercase tracking-tight leading-snug">{lead.name}</div>
                      <div className="text-[10px] font-bold opacity-60 mt-1 flex flex-wrap items-center gap-1.5 uppercase font-mono">
                        <span>📍 {lead.location}</span>
                        <span>•</span>
                        <span className="font-bold underline">{lead.industry}</span>
                      </div>
                    </td>

                    {/* Recommendation */}
                    <td className="px-6 py-4">
                      <div className="text-[#141414] font-bold uppercase tracking-tight text-xs">{lead.recommendedService}</div>
                      <div className="text-[10px] font-mono font-bold mt-0.5 opacity-70">{lead.price}</div>
                    </td>

                    {/* Score */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-black border-2 border-[#141414] px-2 py-0.5 font-mono ${
                          lead.qualificationScore >= 80 
                            ? 'text-white bg-[#141414]' 
                            : 'text-[#141414] bg-white'
                        }`}>
                          {lead.qualificationScore} pts
                        </span>
                        {lead.qualificationScore >= 80 && (
                          <span className="bg-[#141414] text-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest border border-[#141414]">Priority</span>
                        )}
                      </div>
                    </td>

                    {/* Phone - visible & easy to copy */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-[#141414] text-sm select-all">{lead.phone}</span>
                        
                        <button
                          onClick={(e) => handleCopyPhone(lead.id, lead.phone, e)}
                          className="p-1 border border-transparent hover:border-[#141414] hover:bg-[#F2F2F0] text-[#141414]/70 hover:text-[#141414] transition-all cursor-pointer"
                          title="Copy Number for Manual Dialing"
                          id={`history-copy-lead-${lead.id}`}
                        >
                          {copiedId === lead.id ? (
                            <Check className="w-3.5 h-3.5 text-green-605 font-bold" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Status Select dropdown */}
                    <td className="px-6 py-4">
                      <select
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 border-2 border-[#141414] rounded-none focus:outline-none focus:ring-0 transition cursor-pointer ${getStatusBadgeStyle(lead.status)}`}
                        value={lead.status}
                        onChange={(e) => onUpdateStatus(lead.id, e.target.value as LeadStatus)}
                        id={`status-dropdown-${lead.id}`}
                      >
                        {ALL_STATUSES.map((st, i) => (
                          <option key={i} className="text-[#141414] bg-white font-mono" value={st}>{st}</option>
                        ))}
                      </select>
                    </td>

                    {/* Actions: View Brief / Delete */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onViewBrief(lead)}
                          className="flex items-center gap-1.5 bg-white hover:bg-[#141414] hover:text-white border-2 border-[#141414] px-3 py-1.5 font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)]"
                          id={`history-view-lead-${lead.id}`}
                        >
                          <Eye className="w-3.5 h-3.5" /> View Brief
                        </button>

                        <button
                          onClick={() => {
                            if (confirm('Delete this lead from the local list?')) {
                              onDeleteLead(lead.id);
                            }
                          }}
                          className="text-[#141414]/50 hover:text-rose-600 hover:bg-rose-50 p-1.5 border border-transparent hover:border-[#141414]/10 transition cursor-pointer"
                          title="Delete Record"
                          id={`history-delete-lead-${lead.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
