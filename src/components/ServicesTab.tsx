import React from 'react';
import { Plus, Trash, Check, FolderDot } from 'lucide-react';
import { AidosService } from '../types';

interface ServicesTabProps {
  services: AidosService[];
  onAddService: (service: AidosService) => void;
  onDeleteService: (id: string) => void;
  onResetServices: () => void;
}

export default function ServicesTab({ services, onAddService, onDeleteService, onResetServices }: ServicesTabProps) {
  const [showAddForm, setShowAddForm] = React.useState(false);
  
  // Form fields
  const [category, setCategory] = React.useState('Social Media Management');
  const [name, setName] = React.useState('');
  const [price, setPrice] = React.useState('');
  const [description, setDescription] = React.useState('');
  
  const [errorMessage, setErrorMessage] = React.useState('');
  const [addSuccess, setAddSuccess] = React.useState(false);

  // Group services by category for tabular clean layouts
  const categoriesMap = services.reduce((acc, service) => {
    if (!acc[service.category]) acc[service.category] = [];
    acc[service.category].push(service);
    return acc;
  }, {} as Record<string, AidosService[]>);

  const predefinedCategories = [
    'Paid Advertising',
    'Social Media Management',
    'Studio Photography',
    'Wedding Photography',
    'Pre-Wedding, Family and Portrait Photography',
    'Reels and Short-Form Video Production',
    'Social Media Graphic Design',
    'Branding and Creative Design',
    'Website Design and Development',
    'Podcast Production',
    'Marketing Consultation'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '' || price.trim() === '') {
      setErrorMessage('Name and Pricing details are strictly required.');
      return;
    }

    const newService: AidosService = {
      id: `custom_${Date.now()}`,
      category,
      name: name.trim(),
      price: price.trim(),
      description: description.trim() || undefined,
      isCustom: true
    };

    onAddService(newService);
    
    // Reset form
    setName('');
    setPrice('');
    setDescription('');
    setErrorMessage('');
    setShowAddForm(false);
    
    setAddSuccess(true);
    setTimeout(() => setAddSuccess(false), 2000);
  };

  return (
    <div className="space-y-6" id="services-tab">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-[#141414]/25 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#141414] text-white">
            <FolderDot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-[#141414]">AIDOS Service Catalogue</h2>
            <p className="text-xs font-mono uppercase font-bold opacity-60 mt-1">View and edit official corporate offerings, pricing packages, and rates</p>
          </div>
        </div>

        <div className="flex gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => onResetServices()}
            className="flex-1 sm:flex-none bg-white border-2 border-[#141414] hover:bg-[#F2F2F0] text-[#141414] px-4 py-2.5 font-bold uppercase tracking-widest text-[11px] rounded-none transition duration-100 cursor-pointer shadow-[2px_2px_0px_0px_rgba(20,20,20,1)] active:translate-y-0.5 active:shadow-[0px_0px_0px_0px_rgba(20,20,20,1)]"
            id="reset-services-btn"
          >
            Reset Defaults
          </button>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-[#141414] hover:bg-opacity-95 text-white px-4 py-2.5 font-bold uppercase tracking-widest text-[11px] rounded-none border-2 border-[#141414] transition duration-100 cursor-pointer shadow-[2px_2px_0px_0px_rgba(20,20,20,0.2)] active:translate-y-0.5"
            id="toggle-add-service-form-btn"
          >
            <Plus className="w-4 h-4" /> Add Custom Package
          </button>
        </div>
      </div>

      {/* Add Custom Service Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white border-2 border-[#141414] p-5 space-y-4 animate-in slide-in-from-top-4 duration-200" id="add-service-form">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#141414]">Create Custom AIDOS Service Option</h3>
          
          {errorMessage && (
            <p className="text-[11px] font-mono font-bold uppercase text-rose-600">{errorMessage}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/70">Category Group</label>
              <select
                className="w-full bg-white border-2 border-[#141414] rounded-none px-2.5 py-2 text-xs font-mono font-bold uppercase outline-none focus:bg-[#F2F2F0]"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {predefinedCategories.map((cat, i) => (
                  <option key={i} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/70">Package Name / Tier</label>
              <input
                type="text"
                className="w-full bg-white border-2 border-[#141414] rounded-none px-2.5 py-2 text-xs font-mono font-bold uppercase outline-none focus:bg-[#F2F2F0]"
                placeholder="e.g. PREMIUM BUSINESS WEBSITE STARTER"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/70">Pricing / Rates</label>
              <input
                type="text"
                className="w-full bg-white border-2 border-[#141414] rounded-none px-2.5 py-2 text-xs font-mono font-bold uppercase outline-none focus:bg-[#F2F2F0]"
                placeholder="e.g. ₦600,000 one-off"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/70">Service Description / Inclusions</label>
            <textarea
              className="w-full bg-white border-2 border-[#141414] rounded-none px-2.5 py-2 text-xs font-mono font-bold uppercase outline-none focus:bg-[#F2F2F0]"
              rows={2}
              placeholder="Detail specifically what this AIDOS service handles (e.g. full layouts, copy, SEO, forms, domains...)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#141414]/70 hover:text-[#141414]/90 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#141414] text-white px-4 py-2 font-bold uppercase tracking-widest text-xs border border-[#141414] rounded-none transition flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(20,20,20,0.15)] active:translate-y-0.5 cursor-pointer"
              id="submit-new-service-btn"
            >
              <Check className="w-3.5 h-3.5" /> Save Package
            </button>
          </div>
        </form>
      )}

      {/* Render services by sections */}
      <div className="space-y-6">
        {predefinedCategories.map((cat, idx) => {
          const catServices = categoriesMap[cat] || [];
          if (catServices.length === 0) return null;

          return (
            <div key={idx} className="bg-white border-2 border-[#141414] p-5 space-y-4 rounded-none shadow-none">
              <h3 className="font-display font-black text-xs text-[#141414] tracking-widest uppercase border-b-2 border-[#141414]/10 pb-2 flex items-center justify-between">
                <span>{cat}</span>
                <span className="font-mono text-[10px] font-black text-white bg-[#141414] px-2 py-0.5 border border-[#141414]">{catServices.length} items</span>
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {catServices.map((srv, sIdx) => (
                  <div key={srv.id} className="relative group border-2 border-[#141414] p-4 bg-white hover:bg-[#F2F2F0]/20 transition-all duration-100">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap text-left">
                          <h4 className="font-extrabold text-sm text-[#141414] uppercase leading-none">{srv.name}</h4>
                          {srv.isCustom && (
                            <span className="text-[9px] font-black uppercase tracking-wider bg-white border border-[#141414] text-[#141414] px-1.5 py-0.5">Custom</span>
                          )}
                        </div>
                        <p className="font-mono text-xs font-black text-[#141414] mt-1 tracking-tight">{srv.price}</p>
                        {srv.description && (
                          <p className="text-xs text-[#141414]/70 leading-relaxed mt-1 font-sans">{srv.description}</p>
                        )}
                      </div>

                      {srv.isCustom && (
                        <button
                          onClick={() => onDeleteService(srv.id)}
                          className="text-[#141414]/50 hover:text-rose-600 rounded p-1 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition cursor-pointer"
                          title="Delete Custom Service"
                          id={`delete-service-${srv.id}`}
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
