import React, { useState, useEffect } from 'react';
import { generateStyleAdvice } from '../services/geminiService';
import { Fabric, ModelTemplate, SavedModel, User, ModelStyleType } from '../types';
import { STYLE_TEMPLATES, StyleTemplate } from '../constants';
import { StorageService } from '../services/storage';
import { Sparkles, Loader2, Send, Check, Box, Plus, Store, CheckCircle, Wand2, Layers, Search } from 'lucide-react';

interface AIStylistProps {
  fabric: Fabric;
  allFabrics: Fabric[]; // New prop for materials tab
  onSelectStyle?: (style: ModelStyleType) => void;
  onSelectTemplate?: (template: ModelTemplate | null) => void;
  onSelectFabric?: (fabric: Fabric) => void; // New prop to change fabric
  currentUser?: User | null;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

const AIStylist: React.FC<AIStylistProps> = ({ 
  fabric, allFabrics, onSelectStyle, onSelectTemplate, onSelectFabric, currentUser,
  isExpanded, onToggleExpand
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'materials' | 'collection'>('ai');
  
  // AI State
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);
  const [category, setCategory] = useState<'men' | 'women'>('men');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  // Materials State
  const [fabricSearch, setFabricSearch] = useState('');

  // Collection State
  const [userModels, setUserModels] = useState<SavedModel[]>([]);
  const [availableTemplates, setAvailableTemplates] = useState<ModelTemplate[]>([]);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);

  useEffect(() => {
     if (currentUser) {
        setUserModels(StorageService.getUserModels(currentUser.id));
     }
     setAvailableTemplates(StorageService.getAvailableTemplates());
     
     // Default selection
     if (onSelectStyle) onSelectStyle('senator');
  }, [currentUser]);

  // Filter templates based on category (AI Tab)
  const templates = STYLE_TEMPLATES.filter(t => t.category === category);

  // Filter fabrics (Materials Tab)
  const filteredFabrics = allFabrics.filter(f => 
    f.name.toLowerCase().includes(fabricSearch.toLowerCase()) || 
    f.type.toLowerCase().includes(fabricSearch.toLowerCase())
  );

  // Auto-switch prompt when template is clicked (AI Mode)
  const handleTemplateClick = (template: StyleTemplate) => {
    setSelectedTemplateId(template.id);
    setPrompt(template.basePrompt);
    setResultText(null); // Clear previous AI advice
    
    // Clear premium template selection as we are using generic AI templates
    if (onSelectTemplate) onSelectTemplate(null);

    // Update 3D viewer for any selected style
    if (onSelectStyle) {
      onSelectStyle(template.modelType);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResultText(null);
    
    // Clear premium template selection as we are using generic AI generation
    if (onSelectTemplate) onSelectTemplate(null);

    // Call AI to analyze text and get the best model type
    const response = await generateStyleAdvice(fabric.name, prompt);
    
    // Update the 3D Viewer
    if (onSelectStyle) {
      onSelectStyle(response.modelType);
    }

    setResultText(response.description);
    setLoading(false);
  };

  const handleAddModel = (template: ModelTemplate) => {
     if (!currentUser) return;
     const newSavedModel: SavedModel = {
         id: `sm-${Date.now()}`,
         templateId: template.id,
         userId: currentUser.id,
         dateAdded: new Date().toISOString(),
         customName: template.name
     };
     StorageService.saveModelToCollection(newSavedModel);
     setUserModels(StorageService.getUserModels(currentUser.id)); // Refresh
  };

  const handleSelectModel = (modelId: string, template: ModelTemplate) => {
     setSelectedModelId(modelId);
     if (onSelectStyle) onSelectStyle(template.type);
     if (onSelectTemplate) onSelectTemplate(template);
  };

  const handleContentInteraction = () => {
    if (onToggleExpand && !isExpanded) {
        onToggleExpand();
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900">
      {/* Mobile Drag Handle */}
      <div 
        className="md:hidden w-full flex justify-center pt-3 pb-2 cursor-pointer active:opacity-50"
        onClick={onToggleExpand}
      >
         <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
      </div>

      <div className="px-5 pb-5 md:pt-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900" onClick={handleContentInteraction}>
        <div className="flex items-center gap-2 mb-6 text-brand-gold">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-xl font-serif font-bold text-brand-dark dark:text-white">Studio Tools</h3>
        </div>

        {/* Main Tabs */}
        <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-4">
          <button 
            onClick={(e) => { e.stopPropagation(); setActiveTab('ai'); handleContentInteraction(); }}
            className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-tight rounded-lg transition-all flex items-center justify-center gap-1 ${activeTab === 'ai' ? 'bg-white text-brand-dark shadow-sm dark:bg-gray-700 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
          >
            <Sparkles className="w-3 h-3" /> AI Style
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setActiveTab('materials'); handleContentInteraction(); }}
            className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-tight rounded-lg transition-all flex items-center justify-center gap-1 ${activeTab === 'materials' ? 'bg-white text-brand-dark shadow-sm dark:bg-gray-700 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
          >
            <Layers className="w-3 h-3" /> Materials
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setActiveTab('collection'); handleContentInteraction(); }}
            className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-tight rounded-lg transition-all flex items-center justify-center gap-1 ${activeTab === 'collection' ? 'bg-white text-brand-dark shadow-sm dark:bg-gray-700 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
          >
            <Box className="w-3 h-3" /> Saved
          </button>
        </div>
      </div>

      {/* CONTENT: AI STYLIST */}
      {activeTab === 'ai' && (
          <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-gray-900" onClick={handleContentInteraction}>
             {/* Templates Scroll/Grid */}
             <div className="px-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
                <div className="flex gap-2 mb-4">
                   <button onClick={(e) => { e.stopPropagation(); setCategory('men'); }} className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border-2 transition-all ${category === 'men' ? 'bg-brand-dark text-white border-brand-dark dark:bg-white dark:text-brand-dark' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-400 hover:border-gray-200'}`}>Men</button>
                   <button onClick={(e) => { e.stopPropagation(); setCategory('women'); }} className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border-2 transition-all ${category === 'women' ? 'bg-brand-dark text-white border-brand-dark dark:bg-white dark:text-brand-dark' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-400 hover:border-gray-200'}`}>Women</button>
                </div>
                
                {/* Mobile: Vertical Grid (2 cols), Desktop: Horizontal Row */}
                <div className="grid grid-cols-2 gap-3 max-h-[30vh] overflow-y-auto pr-1 md:flex md:max-h-none md:overflow-y-visible md:overflow-x-auto md:pb-2 md:gap-2 scrollbar-hide">
                    {templates.map(template => (
                        <button
                            key={template.id}
                            onClick={(e) => { e.stopPropagation(); handleTemplateClick(template); }}
                            className={`flex-shrink-0 px-4 py-3 rounded-xl text-left border-2 transition-all relative w-full md:w-40 ${
                            selectedTemplateId === template.id 
                                ? 'border-brand-gold bg-brand-cream/10 dark:bg-yellow-900/20' 
                                : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-gray-200'
                            }`}
                        >
                            <div className="text-xs font-black text-brand-dark dark:text-white truncate mb-1">{template.name}</div>
                            <div className="text-[10px] text-gray-500 font-medium line-clamp-1">{template.basePrompt}</div>
                        </button>
                    ))}
                </div>
             </div>

             <div className="flex-1 overflow-y-auto p-5 space-y-5">
                <div className="min-h-[120px] border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl p-5 bg-gray-50/30 dark:bg-gray-800/30 relative flex flex-col items-center justify-center">
                {!resultText && !loading && (
                    <div className="text-gray-400 text-center text-sm font-bold px-10">
                    Pick a style above or describe your dream outfit below to update the mannequin.
                    </div>
                )}
                {loading && (
                    <div className="flex flex-col items-center justify-center text-brand-gold animate-pulse">
                      <Loader2 className="w-8 h-8 animate-spin mb-3" />
                      <span className="text-xs font-black uppercase tracking-widest">Constructing 3D Model...</span>
                    </div>
                )}
                {resultText && !loading && (
                    <div className="w-full animate-fade-in">
                      <div className="flex items-center gap-2 mb-3 text-brand-gold">
                         <Wand2 className="w-4 h-4" />
                         <span className="text-[10px] font-black uppercase tracking-widest">Visual Style Updated</span>
                      </div>
                      <div className="bg-brand-dark dark:bg-gray-800 text-white p-4 rounded-xl shadow-lg border border-gray-700">
                          <p className="text-sm leading-relaxed font-medium">{resultText}</p>
                      </div>
                    </div>
                )}
                </div>
             </div>

            {/* Input Area */}
            <div className="p-5 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 mt-auto">
                <div className="relative">
                <textarea
                    value={prompt}
                    onClick={(e) => { e.stopPropagation(); handleContentInteraction(); }}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                       if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleGenerate();
                       }
                    }}
                    rows={2}
                    placeholder={`e.g. "Long flowing red gown with mermaid tail"`}
                    className="w-full pl-5 pr-14 py-4 text-sm border-2 border-gray-200 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800 text-brand-dark dark:text-white focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none resize-none font-medium placeholder:text-gray-400"
                />
                <button
                    onClick={(e) => { e.stopPropagation(); handleGenerate(); }}
                    disabled={loading || !prompt}
                    className="absolute right-3 top-3 bottom-3 w-10 bg-brand-dark text-brand-gold rounded-xl hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95 shadow-md disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
                </div>
            </div>
          </div>
      )}

      {/* CONTENT: MATERIALS SWATCH BOOK */}
      {activeTab === 'materials' && (
          <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-gray-900" onClick={handleContentInteraction}>
              <div className="p-5 pb-2">
                  <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Search fabrics..." 
                        value={fabricSearch}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setFabricSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-brand-gold bg-white dark:bg-gray-800 text-brand-dark dark:text-white"
                      />
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-5 pt-2">
                  <div className="grid grid-cols-2 gap-3">
                      {filteredFabrics.map(f => (
                          <div 
                            key={f.id} 
                            onClick={(e) => { e.stopPropagation(); if (onSelectFabric) onSelectFabric(f); }}
                            className={`group cursor-pointer rounded-xl border-2 overflow-hidden relative aspect-square transition-all ${fabric.id === f.id ? 'border-brand-gold ring-2 ring-brand-gold/20' : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'}`}
                          >
                              <img src={f.textureUrl} className="w-full h-full object-cover" loading="lazy" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                  <div className="text-white text-[10px] font-bold leading-tight line-clamp-2">{f.name}</div>
                                  <div className="text-brand-gold text-[9px] font-black">₦{f.price.toLocaleString()}</div>
                              </div>
                              {fabric.id === f.id && (
                                  <div className="absolute top-2 right-2 bg-brand-gold text-brand-dark rounded-full p-1 shadow-md">
                                      <Check className="w-3 h-3" />
                                  </div>
                              )}
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* CONTENT: MY MODELS COLLECTION */}
      {activeTab === 'collection' && (
          <div className="flex-1 flex flex-col overflow-hidden p-5 bg-white dark:bg-gray-900" onClick={handleContentInteraction}>
              
              {!isStoreOpen ? (
                  <>
                    <div className="flex justify-between items-center mb-6">
                       <h4 className="font-black text-xs text-brand-dark dark:text-white uppercase tracking-widest">Styles Saved ({userModels.length})</h4>
                       <button 
                         onClick={(e) => { e.stopPropagation(); setIsStoreOpen(true); }}
                         className="text-[10px] font-black uppercase flex items-center gap-1 bg-brand-gold text-brand-dark px-4 py-2 rounded-full hover:bg-yellow-500 transition-all shadow-sm"
                        >
                           <Store className="w-3 h-3" /> Catalog
                       </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-6">
                        {userModels.length === 0 ? (
                            <div className="col-span-2 text-center py-16 text-gray-400 text-xs font-bold border-2 border-dashed border-gray-100 dark:border-gray-700 rounded-3xl">
                                Your style vault is empty. <br/> Add templates from the catalog.
                            </div>
                        ) : (
                            userModels.map((saved) => {
                                const template = availableTemplates.find(t => t.id === saved.templateId);
                                if (!template) return null;
                                const isSelected = selectedModelId === saved.id;
                                return (
                                    <div 
                                      key={saved.id}
                                      onClick={(e) => { e.stopPropagation(); handleSelectModel(saved.id, template); }}
                                      className={`relative group cursor-pointer rounded-2xl border-2 overflow-hidden transition-all shadow-sm ${isSelected ? 'border-brand-gold ring-4 ring-brand-gold/10' : 'border-gray-50 dark:border-gray-700 hover:border-gray-100'}`}
                                    >
                                       <img src={template.thumbnailUrl} className="w-full aspect-square object-cover bg-gray-50" />
                                       <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-4">
                                           <div className="text-white font-black text-xs uppercase mb-0.5">{saved.customName}</div>
                                           <div className="text-brand-gold text-[9px] font-black uppercase tracking-widest">{template.type.replace('-', ' ')}</div>
                                       </div>
                                       {isSelected && (
                                           <div className="absolute top-2 right-2 bg-brand-gold text-brand-dark rounded-full p-1.5 shadow-md">
                                               <Check className="w-3.5 h-3.5" />
                                           </div>
                                       )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                  </>
              ) : (
                  // MODEL STORE VIEW
                  <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-6">
                          <button onClick={(e) => { e.stopPropagation(); setIsStoreOpen(false); }} className="text-[10px] font-black uppercase text-gray-500 hover:text-brand-dark transition-colors flex items-center gap-1">
                              &larr; Return to Vault
                          </button>
                          <h4 className="font-black text-xs text-brand-dark dark:text-white uppercase tracking-widest ml-auto">Style Catalog</h4>
                      </div>
                      <div className="grid grid-cols-1 gap-4 overflow-y-auto pr-1">
                          {availableTemplates.map(tpl => {
                              const isOwned = userModels.some(m => m.templateId === tpl.id);
                              return (
                                  <div key={tpl.id} className="flex gap-4 bg-white dark:bg-gray-800 p-3 rounded-2xl border-2 border-gray-50 dark:border-gray-700 hover:border-gray-100 transition-all shadow-sm">
                                      <img src={tpl.thumbnailUrl} className="w-20 h-20 rounded-xl bg-gray-50 object-cover" />
                                      <div className="flex-1 flex flex-col justify-center">
                                          <div className="font-black text-sm text-brand-dark dark:text-white uppercase tracking-tight">{tpl.name}</div>
                                          <div className="text-[10px] text-gray-500 font-bold line-clamp-2 mt-1">{tpl.description}</div>
                                          {tpl.price > 0 && <div className="mt-1 text-xs font-black text-brand-gold">₦{tpl.price.toLocaleString()}</div>}
                                      </div>
                                      <div className="flex items-center">
                                          {isOwned ? (
                                              <span className="text-[10px] font-black uppercase text-green-700 flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                                                  <CheckCircle className="w-3 h-3" /> Owned
                                              </span>
                                          ) : (
                                              <button 
                                                onClick={(e) => { e.stopPropagation(); handleAddModel(tpl); }}
                                                className="bg-brand-dark text-white text-[10px] font-black uppercase px-4 py-2 rounded-xl flex items-center gap-1 hover:bg-gray-800 transition-all shadow-md active:scale-95"
                                              >
                                                  <Plus className="w-3 h-3" /> Add
                                              </button>
                                          )}
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
};

export default AIStylist;