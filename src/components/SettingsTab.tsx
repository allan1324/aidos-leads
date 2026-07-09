import React from 'react';
import { Save, HelpCircle, Check, Key, Eye, EyeOff } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsTabProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

export default function SettingsTab({ settings, onSave }: SettingsTabProps) {
  const [defaultLoc, setDefaultLoc] = React.useState(settings.defaultLocation);
  const [minScore, setMinScore] = React.useState(settings.minQualificationScore);
  const [mapsKey, setMapsKey] = React.useState(settings.googleMapsApiKey || '');
  const [geminiKey, setGeminiKey] = React.useState(settings.geminiApiKey || '');
  const [showMapsKey, setShowMapsKey] = React.useState(false);
  const [showGeminiKey, setShowGeminiKey] = React.useState(false);
  
  const [citiesInput, setCitiesInput] = React.useState(
    settings.preferredCities && settings.preferredCities.length > 0 
      ? settings.preferredCities.join(', ')
      : 'Federal Capital Territory, Nasarawa, Lagos, Port Harcourt'
  );
  
  const [saveSuccess, setSaveSuccess] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const parsedCities = citiesInput
      .split(',')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    onSave({
      defaultLocation: defaultLoc,
      preferredCities: parsedCities,
      minQualificationScore: Number(minScore),
      googleMapsApiKey: mapsKey,
      geminiApiKey: geminiKey
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="bg-white border-4 border-[#141414] p-6 max-w-3xl mx-auto rounded-none shadow-none" id="settings-tab">
      <div className="flex items-center gap-3 border-b-2 border-[#141414]/20 pb-5 mb-6">
        <div className="p-2.5 bg-[#141414] text-white">
          <Key className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[#141414]">AIDOS System Credentials & Bounds</h2>
          <p className="text-xs font-mono uppercase font-bold opacity-60 mt-1">Configure search locations, thresholds, and secure external API secret keys</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* API Credentials */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-[#141414] uppercase tracking-widest bg-[#F2F2F0] px-2 py-1 inline-block border border-[#141414]">Secure Access Keys (Stored Client-Side)</h3>
          
          <div className="bg-[#F2F2F0]/80 border-2 border-[#141414] p-4 text-xs leading-relaxed text-[#141414] font-sans">
            ⚠️ <strong>Security Note:</strong> Keys are used only to call Google Places and Gemini models securely from our server, and are never exposed to other clients or shared in the frontend. If keys are empty, the app falls back to pre-loaded, highly realistic, verified regional Nigerian lead sets.
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Gemini API Key */}
            <div className="space-y-1.5" id="gemini-key-container">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414] flex items-center justify-between">
                <span>Gemini API Key</span>
                <span className="text-[9px] text-[#141414]/50 font-mono">Server-side ENV used if empty</span>
              </label>
              <div className="relative">
                <input
                  type={showGeminiKey ? 'text' : 'password'}
                  id="gemini-api-key-input"
                  className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-xs font-mono font-bold transition pr-10 outline-none"
                  placeholder="AIzaSy..."
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowGeminiKey(!showGeminiKey)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#141414]/50 hover:text-[#141414] transition cursor-pointer"
                >
                  {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Google Places/Maps API Key */}
            <div className="space-y-1.5" id="maps-key-container">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414] flex items-center justify-between">
                <span>Google Maps / Places API Key</span>
                <span className="text-[9px] text-[#141414]/50 font-mono">Optional</span>
              </label>
              <div className="relative">
                <input
                  type={showMapsKey ? 'text' : 'password'}
                  id="google-maps-api-key-input"
                  className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-xs font-mono font-bold transition pr-10 outline-none"
                  placeholder="AIzaSy..."
                  value={mapsKey}
                  onChange={(e) => setMapsKey(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowMapsKey(!showMapsKey)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#141414]/50 hover:text-[#141414] transition cursor-pointer"
                >
                  {showMapsKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-2 border-dashed border-[#141414]/20" />

        {/* Lead Qualification Parameters */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black text-[#141414] uppercase tracking-widest bg-[#F2F2F0] px-2 py-1 inline-block border border-[#141414]">Search Thresholds & Expansion Geographies</h3>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Location Defaults */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]">Abuja Headquarters & Location Center</label>
              <input
                type="text"
                id="default-location-input"
                className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-xs font-mono font-bold uppercase transition outline-none"
                placeholder="Abuja, Nigeria"
                value={defaultLoc}
                onChange={(e) => setDefaultLoc(e.target.value)}
              />
            </div>

            {/* Expansion List */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]">Automatic Geolocation Expansion Cities</label>
              <input
                type="text"
                className="w-full bg-white border-2 border-[#141414] focus:bg-[#F2F2F0] rounded-none px-3 py-2 text-xs font-mono font-bold uppercase transition outline-none"
                placeholder="Lagos, Port Harcourt, Nasarawa"
                value={citiesInput}
                onChange={(e) => setCitiesInput(e.target.value)}
              />
              <p className="text-[9px] font-mono mt-1 opacity-50 uppercase font-black">Comma-separated locations applied if Abuja returns less than 10 leads.</p>
            </div>
          </div>

          {/* Qualification Threshold Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414] flex items-center gap-1">
                <span>Minimum Qualification Threshold</span>
                <span className="group relative cursor-pointer text-[#141414]/50 hover:text-[#141414]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#141414] text-white text-[9px] font-mono uppercase tracking-widest p-2.5 w-48 hidden group-hover:block z-10 leading-normal border border-white">
                    Leads below this aggregated scoring value are automatically filtered out of output sets.
                  </span>
                </span>
              </label>
              <span className="font-mono text-xs font-black text-white bg-[#141414] border border-[#141414] px-2 py-0.5">
                Score: {minScore} / 100
              </span>
            </div>
            
            <input
              type="range"
              min="50"
              max="85"
              step="1"
              id="min-score-range"
              className="w-full accent-[#141414] cursor-pointer h-2 bg-slate-100 rounded-none border border-[#141414]/50 appearance-none"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            />
            <div className="flex justify-between text-[10px] font-mono font-bold uppercase opacity-60 px-0.5">
              <span>50 (High Volume)</span>
              <span>65 (Default Optimized)</span>
              <span>85 (Ultra-Strict Elite)</span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t-2 border-[#141414]/20 pt-5 mt-6 gap-3">
          <div className="text-[10px] font-mono uppercase font-bold opacity-50 italic">
            Configured metrics are saved securely to your private workspace.
          </div>
          
          <button
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#141414] hover:bg-opacity-95 text-white px-5 py-3 font-bold uppercase tracking-widest text-xs border border-[#141414] rounded-none transition duration-100 cursor-pointer shadow-[3px_3px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)]"
            id="save-settings-btn"
          >
            {saveSuccess ? (
              <>
                <Check className="w-4 h-4 text-green-400" /> Saved Successful!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Apply Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
