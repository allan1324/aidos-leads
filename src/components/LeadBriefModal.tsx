import React from 'react';
import { X, Copy, Check, ExternalLink, Phone, ArrowUpRight } from 'lucide-react';
import { Lead } from '../types';

interface LeadBriefModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeadBriefModal({ lead, isOpen, onClose }: LeadBriefModalProps) {
  const [copied, setCopied] = React.useState(false);
  const [scriptCopied, setScriptCopied] = React.useState(false);

  if (!isOpen || !lead) return null;

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(lead.phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(lead.manualCallOpening);
    setScriptCopied(true);
    setTimeout(() => setScriptCopied(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 65) return 'text-teal-700 bg-teal-50 border-teal-100';
    return 'text-amber-700 bg-amber-50 border-amber-100';
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" id="lead-brief-modal">
      <div className="flex min-h-screen items-center justify-center p-4 text-center sm:p-0">
        <div 
          className="fixed inset-0 bg-[#141414]/75 backdrop-blur-xs transition-opacity" 
          onClick={onClose} 
        />
        
        <div className="relative transform overflow-hidden rounded-none bg-white text-left shadow-none transition-all sm:my-8 sm:w-full sm:max-w-3xl border-4 border-[#141414] animate-in fade-in zoom-in-95 duration-200">
          
          {/* Header */}
          <div className="flex items-start justify-between border-b-4 border-[#141414] bg-[#F2F2F0] p-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-black uppercase tracking-widest text-[#141414]/75 bg-white border border-[#141414] px-2.5 py-1">
                  {lead.industry}
                </span>
                {lead.qualificationScore >= 80 && (
                  <span className="bg-[#141414] text-white px-2 py-1 text-[10px] font-black uppercase tracking-widest border border-[#141414]">
                    ▲ Qualified Match
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 font-display text-2xl font-black uppercase text-[#141414] tracking-tight leading-none">
                {lead.name}
              </h3>
              <p className="text-xs text-[#141414]/65 mt-1.5 flex flex-wrap items-center gap-2 font-mono font-bold lowercase">
                <span>📍 {lead.location}</span>
                {lead.website && (
                  <>
                    <span className="opacity-40">•</span>
                    <a 
                      href={lead.website} 
                      target="_blank" 
                      referrerPolicy="no-referrer"
                      rel="noopener noreferrer" 
                      className="text-[#141414] hover:underline flex items-center gap-0.5 underline font-black"
                    >
                      Visit Website <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
              </p>
            </div>
            
            <button 
              onClick={onClose}
              className="text-xs font-mono font-black uppercase bg-[#141414] text-white px-2 py-1 border border-[#141414] hover:bg-white hover:text-[#141414] transition cursor-pointer"
              id="close-modal-btn"
            >
              [X] Close
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
            
            {/* Call Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F2F2F0]/80 p-4 border-2 border-[#141414]">
              <div className="flex items-center gap-3">
                <div className="bg-[#141414] p-2.5 text-white">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-[#141414]/50 font-black uppercase tracking-widest leading-none">Manual Call Lead Number</p>
                  <p className="text-lg font-mono font-black text-[#141414] mt-1 tracking-tight select-all">{lead.phone}</p>
                </div>
              </div>
              
              <button
                onClick={handleCopyPhone}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#141414] hover:bg-opacity-95 text-white px-5 py-3 font-bold uppercase tracking-widest text-xs border border-[#141414] transition duration-100 cursor-pointer shadow-[3px_3px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)]"
                id="modal-copy-phone-btn"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Number
                  </>
                )}
              </button>
            </div>

            {/* Matrix Score Breakdown */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-[#141414] uppercase tracking-widest">AIDOS Qualification Index Metrics</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono">
                <div className="border-2 border-[#141414] p-3 text-center bg-white">
                  <div className="text-[9px] font-bold uppercase text-[#141414]/65 leading-tight">Ability pay</div>
                  <div className="text-base font-black text-[#141414] mt-1">{lead.scoringDetails?.abilityToPay ?? 25}<span className="text-[11px] opacity-40">/35</span></div>
                </div>
                <div className="border-2 border-[#141414] p-3 text-center bg-white">
                  <div className="text-[9px] font-bold uppercase text-[#141414]/65 leading-tight">Need AIDOS</div>
                  <div className="text-base font-black text-[#141414] mt-1">{lead.scoringDetails?.needForAidos ?? 25}<span className="text-[11px] opacity-40">/35</span></div>
                </div>
                <div className="border-2 border-[#141414] p-3 text-center bg-white">
                  <div className="text-[9px] font-bold uppercase text-[#141414]/65 leading-tight">Urgency</div>
                  <div className="text-base font-black text-[#141414] mt-1">{lead.scoringDetails?.growthUrgency ?? 10}<span className="text-[11px] opacity-40">/15</span></div>
                </div>
                <div className="border-2 border-[#141414] p-3 text-center bg-white">
                  <div className="text-[9px] font-bold uppercase text-[#141414]/65 leading-tight">Contactable</div>
                  <div className="text-base font-black text-[#141414] mt-1">{lead.scoringDetails?.contactability ?? 8}<span className="text-[11px] opacity-40">/10</span></div>
                </div>
                <div className="border-2 border-[#141414] p-3 text-center bg-white">
                  <div className="text-[9px] font-bold uppercase text-[#141414]/65 leading-tight">Evidence</div>
                  <div className="text-base font-black text-[#141414] mt-1">{lead.scoringDetails?.evidenceQuality ?? 4}<span className="text-[11px] opacity-40">/5</span></div>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono px-1 font-bold">
                <div className="text-[#141414]">Aggregated Score: <span className="font-bold underline">{lead.qualificationScore}/100 pts</span></div>
                <div className="text-[#141414]">Capacity Score: <span className="font-bold text-[#141414] bg-[#F2F2F0] px-1.5 py-0.5 border border-[#141414]">{lead.affordabilityConfidence}</span></div>
              </div>
            </div>

            <hr className="border-2 border-dashed border-[#141414]/20" />

            {/* Sections */}
            <div className="space-y-5">
              
              {/* Company Overview */}
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#141414] mb-1.5">Company Overview</h4>
                <p className="text-sm text-[#141414] leading-relaxed bg-[#F2F2F0]/20 border border-[#141414] p-4 font-sans">
                  {lead.overview}
                </p>
              </div>

              {/* Detected Gaps & Audited Evidence */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="border-2 border-[#141414] bg-white p-4">
                  <h4 className="text-xs font-black text-[#141414] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    ⚠️ Visible Business Limitations
                  </h4>
                  <p className="text-sm text-[#141414] leading-relaxed font-sans">
                    {lead.limitations}
                  </p>
                </div>
                
                <div className="border-2 border-[#141414] bg-white p-4">
                  <h4 className="text-xs font-black text-[#141414] uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    🔍 Supporting Public Evidence
                  </h4>
                  <p className="text-sm text-[#141414] leading-relaxed font-sans">
                    {lead.evidence}
                  </p>
                </div>
              </div>

              {/* Recommended Service Core Details */}
              <div className="border-2 border-[#141414] bg-white p-5">
                <h4 className="text-[10px] font-black text-[#141414] uppercase tracking-widest mb-3">Recommended AIDOS Offer</h4>
                <div className="grid sm:grid-cols-3 gap-4 font-sans">
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Primary Offering</div>
                    <div className="text-sm font-black text-[#141414] mt-1">{lead.recommendedService}</div>
                    {lead.relevantPackage && <div className="text-[9px] text-white bg-[#141414] font-bold mt-1 px-1.5 py-0.5 inline-block uppercase tracking-widest">{lead.relevantPackage}</div>}
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Package Value</div>
                    <div className="text-sm font-mono font-bold text-[#141414] mt-1">{lead.price}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Secondary Opportunity</div>
                    <div className="text-sm font-black text-[#141414] mt-1">{lead.secondaryService || 'Not specified'}</div>
                  </div>
                </div>
                
                <div className="mt-4 pt-3.5 border-t border-dashed border-[#141414]/20">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Core Strategic Rationale</div>
                  <div className="text-sm text-[#141414] leading-relaxed mt-1 font-sans">
                    <span className="font-extrabold">Why they need AIDOS:</span> {lead.reasonsNeed}
                  </div>
                </div>
              </div>

              {/* Affordability reasoning */}
              <div className="border border-[#141414] bg-[#F2F2F0]/20 p-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#141414] mb-1.5 flex items-center gap-1.5">
                  💼 Financial Competence Indicators
                </h4>
                <p className="text-xs text-slate-500 mb-1 font-mono uppercase font-bold tracking-wider">Evidence for price tier matching:</p>
                <p className="text-sm text-[#141414] leading-relaxed font-sans">
                  {lead.reasonsAfford}
                </p>
              </div>

              {/* Inference indicators */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="border border-[#141414] bg-[#F2F2F0]/20 p-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#141414] mb-1">
                    🎯 Client Motivation Priorities
                  </h4>
                  <p className="text-[10px] text-slate-550 mb-2 font-mono uppercase font-bold">Informed Inference</p>
                  <p className="text-sm text-[#141414] leading-relaxed font-sans">
                    {lead.values}
                  </p>
                </div>
                
                <div className="border border-[#141414] bg-[#F2F2F0]/20 p-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#141414] mb-1">
                    📢 Expected Resonance Hook
                  </h4>
                  <p className="text-[10px] text-slate-550 mb-2 font-mono uppercase font-bold">Commercial Value Pitch</p>
                  <p className="text-sm text-[#141414] leading-relaxed font-sans">
                    {lead.wantHear}
                  </p>
                </div>
              </div>

              {/* Pitch Angle Focus */}
              <div className="border-2 border-[#141414] bg-[#F2F2F0]/30 p-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#141414] mb-1">
                  💡 Exclusive Strategic Pitch Angle
                </h4>
                <p className="text-sm text-[#141414] leading-relaxed mt-1 font-sans">
                  {lead.pitchAngle}
                </p>
              </div>

              {/* Manual Call Script / Opener */}
              <div className="border-2 border-[#141414] bg-[#F2F2F0]/30 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#141414] flex items-center gap-1.5">
                    📞 Suggested Call Opening Script
                  </h4>
                  <button
                    onClick={handleCopyScript}
                    className="flex items-center gap-1.5 text-xs text-[#141414] font-bold uppercase tracking-widest bg-white border-2 border-[#141414] px-3.5 py-2 hover:bg-[#141414] hover:text-white transition duration-100 cursor-pointer"
                    id="copy-script-btn"
                  >
                    {scriptCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-600" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Script
                      </>
                    )}
                  </button>
                </div>
                
                <p className="text-[10px] text-slate-500 font-mono font-bold uppercase mb-2">
                  Target Authority: ask for <span className="font-bold underline underline-offset-2 text-[#141414]">{lead.personDepartment || 'Marketing Decision Maker'}</span>
                </p>
                
                <blockquote className="bg-[#141414] text-white p-4 font-mono text-xs leading-relaxed border-l-4 border-[#141414] shadow-none select-all">
                  "{lead.manualCallOpening}"
                </blockquote>
                
                <p className="text-[10px] text-slate-500 font-mono uppercase mt-2.5">
                  Note: Always use your personal phone manually. This app does not integrate dialing features.
                </p>
              </div>

              {/* Research References */}
              {lead.sourceLinks && lead.sourceLinks.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-black text-[#141414] uppercase tracking-widest mb-2">Source Links Audited</h4>
                  <div className="flex flex-wrap gap-2">
                    {lead.sourceLinks.map((link, j) => (
                      <a
                        key={j}
                        href={link}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        rel="noopener noreferrer"
                        className="text-xs text-[#141414] hover:bg-[#141414] hover:text-white bg-white border border-[#141414] px-2.5 py-1.5 flex items-center gap-1 uppercase tracking-widest font-mono font-black"
                      >
                        Source {j + 1} <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t-4 border-[#141414] bg-[#F2F2F0] p-5 flex justify-end gap-3 rounded-none">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#141414] hover:bg-[#141414] hover:text-white bg-white border-2 border-[#141414] transition cursor-pointer"
              id="close-modal-footer-btn"
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
