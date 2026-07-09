import React from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  getDoc,
  setDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch 
} from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { 
  Search, 
  LogOut, 
  Layers, 
  History, 
  Briefcase, 
  Settings as SettingsIcon, 
  Flame, 
  PhoneCall, 
  Check, 
  Copy, 
  Eye, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  RefreshCw,
  TrendingUp,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { Lead, AidosService, AppSettings, LeadStatus, ResearchProgress } from './types';
import { DEFAULT_AIDOS_SERVICES } from './defaultServices';
import LeadBriefModal from './components/LeadBriefModal';
import HistoryTab from './components/HistoryTab';
import ServicesTab from './components/ServicesTab';
import SettingsTab from './components/SettingsTab';

export default function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [authChecking, setAuthChecking] = React.useState(true);
  
  // Navigation
  const [activeTab, setActiveTab] = React.useState<'dashboard' | 'history' | 'services' | 'settings'>('dashboard');

  // Core App States
  const [settings, setSettings] = React.useState<AppSettings>({
    defaultLocation: 'Abuja, Nigeria',
    preferredCities: ['Federal Capital Territory', 'Nasarawa', 'Lagos', 'Port Harcourt'],
    minQualificationScore: 65,
    googleMapsApiKey: '',
    geminiApiKey: ''
  });
  
  const [services, setServices] = React.useState<AidosService[]>(DEFAULT_AIDOS_SERVICES);
  const [historyLeads, setHistoryLeads] = React.useState<Lead[]>([]);
  const [currentBatch, setCurrentBatch] = React.useState<Lead[]>([]);
  
  // Modals & research trackers
  const [selectedLead, setSelectedLead] = React.useState<Lead | null>(null);
  const [isBriefOpen, setIsBriefOpen] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [researchError, setResearchError] = React.useState<string | null>(null);

  // Research Progression States
  const [progress, setProgress] = React.useState<ResearchProgress>({
    status: 'idle',
    message: '',
    percentage: 0
  });

  // Track Firebase Auth Changes
  React.useEffect(() => {
    if (!auth || (auth as any).isFallback) {
      // Automatically provide a default user session so they bypass authorization entirely
      setUser({
        uid: 'default_aidos_user',
        email: 'guest@aidos.com',
        displayName: 'AIDOS Guest',
        isAnonymous: true
      } as any);
      setAuthChecking(false);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          setUser(currentUser);
        } else {
          setUser({
            uid: 'default_aidos_user',
            email: 'guest@aidos.com',
            displayName: 'AIDOS Guest',
            isAnonymous: true
          } as any);
        }
        setAuthChecking(false);
      }, (error) => {
        console.warn("Auth state change error:", error);
        setUser({
          uid: 'default_aidos_user',
          email: 'guest@aidos.com',
          displayName: 'AIDOS Guest',
          isAnonymous: true
        } as any);
        setAuthChecking(false);
      });
      return unsubscribe;
    } catch (err) {
      console.warn("Failed to subscribe to auth state changes:", err);
      setUser({
        uid: 'default_aidos_user',
        email: 'guest@aidos.com',
        displayName: 'AIDOS Guest',
        isAnonymous: true
      } as any);
      setAuthChecking(false);
    }
  }, []);

  // Fetch data on logged-in auth
  React.useEffect(() => {
    if (!user) return;

    const fetchUserData = async () => {
      // 1. Fetch User Settings
      let loadedSettings: AppSettings;
      try {
        if (db && (db as any).type !== 'mock') {
          const settingsRef = doc(db, 'settings', user.uid);
          const settingsSnap = await getDoc(settingsRef);
          
          if (settingsSnap.exists()) {
            const sData = settingsSnap.data();
            loadedSettings = {
              defaultLocation: sData.defaultLocation || 'Abuja, Nigeria',
              preferredCities: sData.preferredCities || [],
              minQualificationScore: sData.minQualificationScore || 65,
              googleMapsApiKey: sData.googleMapsApiKey || '',
              geminiApiKey: sData.geminiApiKey || ''
            };
          } else {
            loadedSettings = {
              defaultLocation: 'Abuja, Nigeria',
              preferredCities: ['Federal Capital Territory', 'Nasarawa', 'Lagos', 'Port Harcourt'],
              minQualificationScore: 65,
              googleMapsApiKey: '',
              geminiApiKey: ''
            };
            await setDoc(settingsRef, loadedSettings);
          }
        } else {
          throw new Error('Firestore is bypassed or mocked');
        }
        localStorage.setItem(`aidos_settings_${user.uid}`, JSON.stringify(loadedSettings));
        setSettings(loadedSettings);
      } catch (e) {
        console.warn("Failed to fetch settings from Firestore, loading from localStorage:", e);
        const cachedSettings = localStorage.getItem(`aidos_settings_${user.uid}`);
        if (cachedSettings) {
          try {
            setSettings(JSON.parse(cachedSettings));
          } catch (pe) {
            console.error(pe);
          }
        }
      }

      // 2. Fetch User Custom Services
      try {
        let userServices: AidosService[] = [];
        if (db && (db as any).type !== 'mock') {
          const servicesSnap = await getDocs(query(collection(db, 'services'), where('userId', '==', user.uid)));
          userServices = servicesSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as AidosService))
            .filter(s => s.isCustom);
        }
        localStorage.setItem(`aidos_services_${user.uid}`, JSON.stringify(userServices));
        setServices([...DEFAULT_AIDOS_SERVICES, ...userServices]);
      } catch (e) {
        console.warn("Failed to fetch custom services from Firestore, loading from localStorage:", e);
        const cachedServices = localStorage.getItem(`aidos_services_${user.uid}`);
        if (cachedServices) {
          try {
            setServices([...DEFAULT_AIDOS_SERVICES, ...JSON.parse(cachedServices)]);
          } catch (pe) {
            console.error(pe);
          }
        }
      }

      // 3. Fetch Historical Leads
      try {
        let userLeads: Lead[] = [];
        if (db && (db as any).type !== 'mock') {
          const leadsSnap = await getDocs(query(collection(db, 'leads'), where('userId', '==', user.uid)));
          userLeads = leadsSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as Lead))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        localStorage.setItem(`aidos_leads_${user.uid}`, JSON.stringify(userLeads));
        setHistoryLeads(userLeads);
      } catch (e) {
        console.warn("Failed to fetch leads from Firestore, loading from localStorage:", e);
        const cachedLeads = localStorage.getItem(`aidos_leads_${user.uid}`);
        if (cachedLeads) {
          try {
            setHistoryLeads(JSON.parse(cachedLeads));
          } catch (pe) {
            console.error(pe);
          }
        }
      }
    };

    fetchUserData();
  }, [user]);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E4E3E0] font-sans text-[#141414]">
        <div className="flex flex-col items-center gap-3 border-4 border-[#141414] bg-white p-8 rounded-none shadow-none">
          <RefreshCw className="w-8 h-8 text-[#141414] animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest">Authorizing system gates...</p>
        </div>
      </div>
    );
  }

  // Handle setting updates
  const handleSaveSettings = async (newSettings: AppSettings) => {
    try {
      if (db && (db as any).type !== 'mock') {
        await setDoc(doc(db, 'settings', user.uid), newSettings);
      }
    } catch (err) {
      console.warn('Failed to save settings to Firestore, caching locally:', err);
    }
    localStorage.setItem(`aidos_settings_${user.uid}`, JSON.stringify(newSettings));
    setSettings(newSettings);
  };

  // Service Management
  const handleAddService = async (newS: AidosService) => {
    let savedId = newS.id;
    try {
      if (db && (db as any).type !== 'mock') {
        const docRef = await addDoc(collection(db, 'services'), {
          ...newS,
          userId: user.uid
        });
        savedId = docRef.id;
      }
    } catch (err) {
      console.warn('Failed to add service to Firestore, caching locally:', err);
    }
    const updated = [...services, { ...newS, id: savedId }];
    localStorage.setItem(`aidos_services_${user.uid}`, JSON.stringify(updated.filter(s => s.isCustom)));
    setServices(updated);
  };

  const handleDeleteService = async (id: string) => {
    try {
      if (db && (db as any).type !== 'mock') {
        await deleteDoc(doc(db, 'services', id));
      }
    } catch (err) {
      console.warn('Failed to delete service from Firestore, caching locally:', err);
    }
    const updated = services.filter(s => s.id !== id);
    localStorage.setItem(`aidos_services_${user.uid}`, JSON.stringify(updated.filter(s => s.isCustom)));
    setServices(updated);
  };

  const handleResetServices = async () => {
    if (confirm('Reset services to default catalog? This deletes custom items.')) {
      try {
        const customItems = services.filter(s => s.isCustom);
        if (db && (db as any).type !== 'mock') {
          for (const item of customItems) {
            await deleteDoc(doc(db, 'services', item.id));
          }
        }
      } catch (err) {
        console.warn('Failed to reset services in Firestore, caching locally:', err);
      }
      localStorage.removeItem(`aidos_services_${user.uid}`);
      setServices(DEFAULT_AIDOS_SERVICES);
    }
  };

  // Lead Logs Management
  const handleUpdateLeadStatus = async (id: string, newStatus: LeadStatus) => {
    try {
      if (db && (db as any).type !== 'mock') {
        await updateDoc(doc(db, 'leads', id), { status: newStatus });
      }
    } catch (err) {
      console.warn('Failed to update lead status in Firestore, caching locally:', err);
    }
    const updatedHistory = historyLeads.map(l => l.id === id ? { ...l, status: newStatus } : l);
    localStorage.setItem(`aidos_leads_${user.uid}`, JSON.stringify(updatedHistory));
    setHistoryLeads(updatedHistory);
    setCurrentBatch(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
  };

  const handleDeleteLead = async (id: string) => {
    try {
      if (db && (db as any).type !== 'mock') {
        await deleteDoc(doc(db, 'leads', id));
      }
    } catch (err) {
      console.warn('Failed to delete lead from Firestore, caching locally:', err);
    }
    const updatedHistory = historyLeads.filter(l => l.id !== id);
    localStorage.setItem(`aidos_leads_${user.uid}`, JSON.stringify(updatedHistory));
    setHistoryLeads(updatedHistory);
    setCurrentBatch(prev => prev.filter(l => l.id !== id));
  };

  const handleClearHistory = async () => {
    try {
      if (db && (db as any).type !== 'mock') {
        for (const lead of historyLeads) {
          await deleteDoc(doc(db, 'leads', lead.id));
        }
      }
    } catch (err) {
      console.warn('Failed to purge leads in Firestore, caching locally:', err);
    }
    localStorage.removeItem(`aidos_leads_${user.uid}`);
    setHistoryLeads([]);
    setCurrentBatch([]);
  };

  // Lead Research Trigger Coordinator
  const handleInitiateLeadResearch = async () => {
    setProgress({ status: 'searching', message: 'Starting search process...', percentage: 5 });
    setResearchError(null);

    // Milestones simulator on frontend to align with Node response smoothly
    const messages = [
      { msg: 'Initiating market scanners in Abuja standard center...', pct: 15 },
      { msg: 'Evaluating active local competitors and digital footprints...', pct: 30 },
      { msg: 'Removing duplicates using historical database exclusion indices...', pct: 45 },
      { msg: 'Gemini Google Search Grounding: loading website presence & reviews...', pct: 60 },
      { msg: 'Compiling qualification pricing matrices & target alignment...', pct: 75 },
      { msg: 'Structuring individual sales briefs & 70-word cold calling scripts...', pct: 90 }
    ];

    let currentStep = 0;
    const progressInterval = setInterval(() => {
      if (currentStep < messages.length) {
        setProgress({
          status: 'searching',
          message: messages[currentStep].msg,
          percentage: messages[currentStep].pct
        });
        currentStep++;
      }
    }, 2000);

    // List of keys to exclude (duplicates)
    const exclusionData = historyLeads.map(l => ({
      id: l.id,
      phone: l.phone,
      website: l.website,
      name: l.name
    }));

    try {
      const response = await fetch('/api/leads/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: settings.defaultLocation,
          preferredCities: settings.preferredCities,
          minScore: settings.minQualificationScore,
          customServices: services,
          googleMapsApiKey: settings.googleMapsApiKey,
          geminiApiKey: settings.geminiApiKey,
          previousLeads: exclusionData
        })
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        let msg = 'Server research failure';
        try {
          const errText = await response.text();
          try {
            const errJson = JSON.parse(errText);
            msg = errJson.message || errJson.error || msg;
          } catch (e) {
            msg = `Server Error (${response.status}): ${errText.slice(0, 150)}`;
          }
        } catch (e) {
          msg = `Network error (${response.status})`;
        }
        throw new Error(msg);
      }

      const resData = await response.json();
      const freshLeads: Lead[] = resData.leads || [];

      if (freshLeads.length === 0) {
        throw new Error('No new qualified leads matching criteria could be found. Consider decreasing the minimum qualification score slider in Settings.');
      }

      // Save new leads to Firestore in bulk with try-catch and local caching fallback
      const savedLeads: Lead[] = [];
      for (const lead of freshLeads) {
        const leadWithUser = { ...lead, userId: user.uid };
        try {
          if (db && (db as any).type !== 'mock') {
            await setDoc(doc(db, 'leads', lead.id), leadWithUser);
          }
        } catch (dbErr) {
          console.warn(`Failed to save lead ${lead.id} to Firestore, saving locally instead:`, dbErr);
        }
        savedLeads.push(leadWithUser);
      }

      // Add to history and set current
      const updatedHistory = [...savedLeads, ...historyLeads];
      localStorage.setItem(`aidos_leads_${user.uid}`, JSON.stringify(updatedHistory));
      setHistoryLeads(updatedHistory);
      setCurrentBatch(savedLeads);
      setProgress({ status: 'completed', message: 'Successfully generated 10 leads!', percentage: 100 });
      
    } catch (err: any) {
      clearInterval(progressInterval);
      console.error('Research error:', err);
      setResearchError(err.message || 'Failed to complete lead qualification. Ensure your API Secret keys are correct in Settings.');
      setProgress({ status: 'failed', message: 'Research interrupted.', percentage: 0 });
    }
  };

  const handleCopyPhone = (id: string, phone: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenBrief = (lead: Lead) => {
    setSelectedLead(lead);
    setIsBriefOpen(true);
  };

  const handleLogout = async () => {
    try {
      if (auth && !(auth as any).isFallback) {
        await signOut(auth);
      } else {
        console.log("No signOut required for guest session.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] md:p-6 flex flex-col font-sans text-[#141414]" id="main-workflow-root">
      <div className="flex-1 flex flex-col bg-[#E4E3E0] text-[#141414] overflow-hidden border-none md:border-8 border-[#141414] max-w-7xl w-full mx-auto shadow-none">
        
        {/* Top Banner Header */}
        <header className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between px-6 py-4 border-b-2 border-[#141414] bg-white gap-4" id="top-nav-bar">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black uppercase tracking-tighter">AIDOS Lead Finder</h1>
            <span className="text-[10px] bg-[#141414] text-white px-2 py-1 font-bold uppercase tracking-widest font-mono hidden md:inline-block">Exclusivity Suite</span>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end gap-3 font-mono text-xs">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold uppercase opacity-50">Current Territory</p>
              <p className="font-bold">{settings.defaultLocation}</p>
            </div>
            
            <div className="h-8 w-px bg-[#141414] opacity-20 hidden sm:block" />

            <div className="text-right">
              <p className="text-[10px] font-bold uppercase opacity-50">Logged in as</p>
              <p className="font-bold text-[#141414]">{user.email?.split('@')[0] || 'admin'}</p>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 border-2 border-[#141414] bg-white hover:bg-[#141414] hover:text-white text-xs font-bold uppercase tracking-widest transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              id="logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" /> <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Primary Sub-Navigation Layout */}
        <nav className="bg-white border-b-2 border-[#141414] flex flex-wrap" id="tab-nav-bar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest border-r-2 last:border-r-0 border-[#141414] transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#141414]/5 text-[#141414]'
            }`}
          >
            <Layers className="w-4 h-4" /> Lead Desk
          </button>
          
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest border-r-2 last:border-r-0 border-[#141414] transition-all cursor-pointer ${
              activeTab === 'history' ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#141414]/5 text-[#141414]'
            }`}
          >
            <History className="w-4 h-4" /> Previous Leads ({historyLeads.length})
          </button>
          
          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest border-r-2 last:border-r-0 border-[#141414] transition-all cursor-pointer ${
              activeTab === 'services' ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#141414]/5 text-[#141414]'
            }`}
          >
            <Briefcase className="w-4 h-4" /> AIDOS Services ({services.length})
          </button>
          
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-6 py-4 text-xs font-black uppercase tracking-widest border-r-2 last:border-r-0 border-[#141414] transition-all cursor-pointer ${
              activeTab === 'settings' ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#141414]/5 text-[#141414]'
            }`}
          >
            <SettingsIcon className="w-4 h-4" /> Settings
          </button>
        </nav>

        {/* Main Container */}
        <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto" id="tab-viewport">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              
              {/* Top overview metrics deck */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border-2 border-[#141414] p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#141414]/50 font-bold uppercase tracking-widest">Center Search Location</p>
                    <p className="text-lg font-black uppercase mt-1 tracking-tight">{settings.defaultLocation}</p>
                  </div>
                  <span className="text-2xl font-mono opacity-85">🌍</span>
                </div>
                <div className="bg-white border-2 border-[#141414] p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#141414]/50 font-bold uppercase tracking-widest">Deduplicated Database</p>
                    <p className="text-lg font-black uppercase mt-1 tracking-tight">{historyLeads.length} Lead profiles</p>
                  </div>
                  <span className="text-2xl font-mono opacity-85">🗄️</span>
                </div>
                <div className="bg-white border-2 border-[#141414] p-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#141414]/50 font-bold uppercase tracking-widest">Minimum Qualification</p>
                    <p className="text-lg font-black uppercase mt-1 tracking-tight">{settings.minQualificationScore} Score matrix</p>
                  </div>
                  <span className="text-2xl font-mono opacity-85">📈</span>
                </div>
              </div>

              {/* Central CTA - Main Process Initiator */}
              <div className="bg-white border-2 border-[#141414] p-8 flex flex-col items-center text-center space-y-6 max-w-2xl mx-auto border-t-8 border-t-[#141414]">
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Live Client Prospecting Engine</h3>
                <p className="text-sm text-slate-600 max-w-md">
                  Review AIDOS service parameters, audit live websites/social structures, evaluate payment capacity, and prepare ten tailored manual call briefs.
                </p>
              </div>

              {progress.status === 'searching' ? (
                /* Research Progress and Milestone updates */
                <div className="w-full space-y-4">
                  <div className="flex justify-between items-center text-xs font-bold text-[#141414] px-1 uppercase tracking-widest">
                    <span>{progress.message}</span>
                    <span className="font-mono text-white bg-[#141414] px-2.5 py-0.5 border border-[#141414]">{progress.percentage}%</span>
                  </div>
                  
                  <div className="w-full bg-[#E4E3E0] h-3 border-2 border-[#141414] overflow-hidden">
                    <div 
                      className="bg-[#141414] h-full transition-all duration-300"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>
                  
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">This usually takes between 15-20 seconds to compile live results. Do not refresh.</p>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-3">
                  {researchError && (
                    <div className="w-full mb-2 p-4 bg-white border-2 border-[#141414] text-[#141414] text-xs font-bold leading-relaxed text-left flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-red-650 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-black uppercase tracking-wider">Lead Mining Interrupted</p>
                        <p className="font-normal mt-1">{researchError}</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleInitiateLeadResearch}
                    className="w-full sm:w-auto px-8 py-4 bg-[#141414] text-white font-black uppercase tracking-widest text-sm hover:bg-opacity-90 active:transform active:scale-95 transition-all border border-[#141414] cursor-pointer"
                    id="find-leads-primary-btn"
                  >
                    {historyLeads.length > 0 ? 'FIND ANOTHER 10 LEADS' : 'FIND 10 NEW LEADS'}
                  </button>
                  
                  <p className="text-[9px] text-[#141414]/60 uppercase font-bold tracking-widest">
                    * The AIDOS Lead Finder does not configure call automation or send automatic emails. 
                  </p>
                </div>
              )}
            </div>

            {/* Current Batch View area */}
            {currentBatch.length > 0 && (
              <div className="space-y-5" id="current-leads-batch">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-[#141414] pb-4 gap-2">
                  <h3 className="font-display font-black text-xl uppercase tracking-tighter flex items-center gap-3">
                    <span>Generated Batch ({currentBatch.length} Leads)</span>
                    <span className="text-[10px] bg-green-100 text-green-900 border-2 border-[#141414] px-2 py-0.5 font-black uppercase tracking-widest">Ready</span>
                  </h3>
                  <span className="font-mono text-xs font-bold uppercase opacity-60">Deduplicated from previous runs</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentBatch.map((lead, idx) => (
                    <div 
                      key={lead.id} 
                      className="bg-white border-2 border-[#141414] hover:bg-[#F2F2F0]/40 transition flex flex-col relative group"
                    >
                      {/* Card Header */}
                      <div className="p-5 border-b border-[#141414] bg-[#F2F2F0]/80 space-y-2">
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-widest font-black text-[#141414]/70">
                            {lead.industry}
                          </span>
                          <span className={`text-[10px] font-black border-2 border-[#141414] px-2 py-0.5 font-mono ${
                            lead.qualificationScore >= 80 
                              ? 'text-white bg-[#141414]' 
                              : 'text-[#141414] bg-white'
                          }`}>
                            {lead.qualificationScore} pts
                          </span>
                        </div>
                        
                        <h4 className="font-display font-black text-[#141414] text-lg uppercase tracking-tight truncate">
                          {idx + 1}. {lead.name}
                        </h4>
                        
                        <p className="text-xs font-bold uppercase opacity-60 truncate">📍 {lead.location}</p>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 space-y-4 text-xs font-sans">
                        {/* Recommended Offer */}
                        <div className="bg-white border border-[#141414] p-3 space-y-1 bg-[#F2F2F0]/20">
                          <p className="text-[10px] text-[#141414]/50 uppercase tracking-widest font-black">Recommended AIDOS Offer</p>
                          <p className="font-black text-sm uppercase tracking-tight">{lead.recommendedService}</p>
                          <div className="flex items-center justify-between mt-1 pt-1 border-t border-dashed border-[#141414]/20">
                            {lead.relevantPackage ? <span className="bg-[#141414] text-white text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-widest">{lead.relevantPackage}</span> : <span />}
                            <span className="font-mono font-bold text-sm">{lead.price}</span>
                          </div>
                        </div>

                        {/* Opportunity Description */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-[#141414]/50 uppercase tracking-widest font-black">Primary Gaps / Audit</p>
                          <p className="text-[#141414] leading-relaxed line-clamp-3">{lead.limitations}</p>
                        </div>

                        {/* Telephone Call Bar */}
                        <div className="bg-[#F2F2F0]/60 border border-[#141414] p-3 flex items-center justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-[#141414]/50 font-black uppercase tracking-widest block">Phone Contacts</span>
                            <span className="font-mono text-sm font-bold text-[#141414] leading-none">{lead.phone}</span>
                          </div>
                          
                          <button
                            onClick={(e) => handleCopyPhone(lead.id, lead.phone, e)}
                            className="bg-[#141414] hover:bg-opacity-90 text-white p-2 border border-[#141414] transition-all cursor-pointer"
                            title="Copy Number for Manual Phone Call"
                            id={`copy-phone-btn-${lead.id}`}
                          >
                            {copiedId === lead.id ? (
                              <Check className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Card Actions Footer */}
                      <div className="p-4 bg-[#F2F2F0]/30 border-t border-[#141414] flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase text-[#141414]/60">Status: <span className="font-black text-white bg-[#141414] px-2 py-0.5 border border-[#141414]">{lead.status}</span></span>
                        
                        <button
                          onClick={() => handleOpenBrief(lead)}
                          className="flex items-center gap-1.5 bg-white hover:bg-[#141414] hover:text-white border-2 border-[#141414] px-4 py-2 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)]"
                          id={`view-brief-btn-${lead.id}`}
                        >
                          <Eye className="w-3.5 h-3.5" /> View Brief
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {activeTab === 'history' && (
          <HistoryTab 
            leads={historyLeads} 
            onUpdateStatus={handleUpdateLeadStatus}
            onDeleteLead={handleDeleteLead}
            onClearHistory={handleClearHistory}
            onViewBrief={handleOpenBrief}
          />
        )}

        {activeTab === 'services' && (
          <ServicesTab 
            services={services}
            onAddService={handleAddService}
            onDeleteService={handleDeleteService}
            onResetServices={handleResetServices}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab 
            settings={settings}
            onSave={handleSaveSettings}
          />
        )}
      </main>

      </div> {/* Close the inner border frame container */}

      {/* Floating Detailed Modal briefing */}
      <LeadBriefModal 
        lead={selectedLead} 
        isOpen={isBriefOpen} 
        onClose={() => {
          setIsBriefOpen(false);
          setSelectedLead(null);
        }} 
      />

    </div>
  );
}
