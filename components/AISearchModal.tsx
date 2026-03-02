import React, { useState, useRef } from 'react';
import { X, Search, Upload, Sparkles, Loader2, Image as ImageIcon, ArrowRight, Camera } from 'lucide-react';
import { Fabric, ModelTemplate } from '../types';
import { searchInventoryWithAI, SearchResult } from '../services/geminiService';

interface AISearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  fabrics: Fabric[];
  styles: ModelTemplate[];
  onSelectFabric: (fabric: Fabric) => void;
  onSelectStyle: (style: ModelTemplate) => void;
}

const AISearchModal: React.FC<AISearchModalProps> = ({ isOpen, onClose, fabrics, styles, onSelectFabric, onSelectStyle }) => {
  const [query, setQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async () => {
    if (!query && !selectedImage) return;
    setLoading(true);
    
    try {
        const matches = await searchInventoryWithAI(query, selectedImage, fabrics, styles);
        setResults(matches);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  const handleResultClick = (match: SearchResult) => {
      if (match.type === 'fabric') {
          const fabric = fabrics.find(f => f.id === match.id);
          if (fabric) {
              onSelectFabric(fabric);
              onClose();
          }
      } else {
          const style = styles.find(s => s.id === match.id);
          if (style) {
              onSelectStyle(style);
              onClose();
          }
      }
  };

  const fabricMatches = results?.filter(r => r.type === 'fabric') || [];
  const styleMatches = results?.filter(r => r.type === 'style') || [];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-dark/90 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div className="flex items-center gap-3">
                <div className="bg-brand-gold/10 p-2.5 rounded-xl">
                    <Sparkles className="w-6 h-6 text-brand-gold" />
                </div>
                <div>
                    <h2 className="text-xl font-serif font-bold text-brand-dark">AI Smart Search</h2>
                    <p className="text-sm text-gray-500 font-medium">Find fabrics & styles using natural language or images.</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-brand-dark">
                <X className="w-6 h-6" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="p-6 md:p-8 space-y-6">
                
                {/* Search Input Area */}
                <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm focus-within:ring-4 focus-within:ring-brand-gold/10 transition-all">
                    <div className="flex items-center gap-2 px-3">
                        <Search className="w-5 h-5 text-gray-400" />
                        <input 
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="e.g. 'I need a classy outfit for a traditional wedding' or 'Blue lace'"
                            className="flex-1 py-4 bg-transparent outline-none text-brand-dark font-medium placeholder:text-gray-400"
                            autoFocus
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className={`p-2 rounded-xl transition-all ${selectedImage ? 'bg-brand-gold text-white' : 'hover:bg-gray-100 text-gray-400'}`}
                            title="Upload Image"
                        >
                            <Camera className="w-5 h-5" />
                        </button>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} />
                        
                        <button 
                            onClick={handleSearch}
                            disabled={loading || (!query && !selectedImage)}
                            className="bg-brand-dark text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Search'}
                        </button>
                    </div>
                    
                    {/* Image Preview */}
                    {selectedImage && (
                        <div className="px-3 pb-3 animate-slide-down">
                            <div className="relative inline-block">
                                <img src={selectedImage} className="h-20 w-auto rounded-lg border border-gray-200 object-cover" />
                                <button 
                                    onClick={() => setSelectedImage(null)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                            <p className="text-xs text-brand-gold font-bold mt-1 flex items-center gap-1">
                                <ImageIcon className="w-3 h-3" /> Image attached for visual analysis
                            </p>
                        </div>
                    )}
                </div>

                {/* Results Area */}
                {results && (
                    <div className="space-y-8 animate-fade-in">
                        {results.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <p className="font-bold">No matching items found.</p>
                                <p className="text-sm">Try a different description or image.</p>
                            </div>
                        ) : (
                            <>
                                {/* Fabrics Section */}
                                {fabricMatches.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-4">Recommended Fabrics</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {fabricMatches.map(match => {
                                                const item = fabrics.find(f => f.id === match.id);
                                                if (!item) return null;
                                                return (
                                                    <div key={match.id} onClick={() => handleResultClick(match)} className="flex gap-4 bg-white p-3 rounded-2xl border border-gray-100 hover:border-brand-gold cursor-pointer transition-all group">
                                                        <img src={item.imageUrl} className="w-20 h-20 rounded-xl object-cover bg-gray-100" />
                                                        <div className="flex-1">
                                                            <div className="text-[10px] font-black uppercase text-brand-gold">{item.type}</div>
                                                            <div className="font-bold text-brand-dark group-hover:text-brand-gold transition-colors">{item.name}</div>
                                                            <div className="text-xs text-gray-500 mt-1 line-clamp-1">{match.matchReason}</div>
                                                            <div className="text-sm font-black text-brand-dark mt-2">₦{item.price.toLocaleString()}</div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Styles Section */}
                                {styleMatches.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-4">Suggested Styles</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {styleMatches.map(match => {
                                                const item = styles.find(s => s.id === match.id);
                                                if (!item) return null;
                                                return (
                                                    <div key={match.id} onClick={() => handleResultClick(match)} className="flex gap-4 bg-white p-3 rounded-2xl border border-gray-100 hover:border-brand-gold cursor-pointer transition-all group">
                                                        <img src={item.thumbnailUrl} className="w-20 h-20 rounded-xl object-cover bg-gray-100" />
                                                        <div className="flex-1">
                                                            <div className="text-[10px] font-black uppercase text-brand-gold">{item.category}</div>
                                                            <div className="font-bold text-brand-dark group-hover:text-brand-gold transition-colors">{item.name}</div>
                                                            <div className="text-xs text-gray-500 mt-1 line-clamp-1">{match.matchReason}</div>
                                                            <button className="text-[10px] font-bold uppercase mt-2 bg-gray-100 px-3 py-1 rounded-full group-hover:bg-brand-gold group-hover:text-white transition-colors">Visualize</button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
                
                {!results && !loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-60">
                         <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl text-center">
                             <span className="text-xs font-bold text-gray-400 block mb-2">Try asking...</span>
                             <p className="text-sm font-medium text-gray-600">"Show me red lace fabrics for a wedding"</p>
                         </div>
                         <div className="p-4 border-2 border-dashed border-gray-200 rounded-2xl text-center">
                             <span className="text-xs font-bold text-gray-400 block mb-2">Or upload...</span>
                             <p className="text-sm font-medium text-gray-600">A photo of an outfit you love to find matches.</p>
                         </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AISearchModal;
