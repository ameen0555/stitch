import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2, DollarSign, AlignLeft, Image as ImageIcon, Shirt, Plus } from 'lucide-react';
import { ModelTemplate, ModelStyleType } from '../types';

interface AddStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (style: Omit<ModelTemplate, 'id' | 'designerId' | 'designerName'>) => void;
  initialData?: ModelTemplate | null;
}

const AddStyleModal: React.FC<AddStyleModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [loading, setLoading] = useState(false);
  
  const defaultForm = {
    name: '',
    category: 'Men',
    type: 'senator',
    price: '',
    description: '',
    thumbnailUrl: '',
    occasion: 'Formal'
  };

  const [formData, setFormData] = useState(defaultForm);

  useEffect(() => {
    if (initialData) {
        setFormData({
            name: initialData.name,
            category: initialData.category,
            type: initialData.type,
            price: initialData.price.toString(),
            description: initialData.description,
            thumbnailUrl: initialData.thumbnailUrl,
            occasion: initialData.occasion || 'Formal'
        });
    } else {
        setFormData(defaultForm);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    onSave({
      name: formData.name,
      category: formData.category as any,
      type: formData.type as ModelStyleType,
      price: Number(formData.price),
      description: formData.description,
      thumbnailUrl: formData.thumbnailUrl || 'https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=800&auto=format&fit=crop',
      occasion: formData.occasion as any
    });
    
    setLoading(false);
    if (!initialData) setFormData(defaultForm);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const modelTypes: { value: ModelStyleType, label: string }[] = [
      { value: 'senator', label: 'Classic Senator (Long Sleeve)' },
      { value: 'senator-short', label: 'Senator (Short Sleeve)' },
      { value: 'agbada', label: 'Agbada' },
      { value: 'kaftan', label: 'Kaftan' },
      { value: 'suit', label: 'Formal Suit' },
      { value: 'tuxedo', label: 'Tuxedo' },
      { value: 'gown', label: 'Gown / Dress' },
      { value: 'cocktail-dress', label: 'Cocktail Dress' },
      { value: 'gele', label: 'Gele (Head Tie)' },
      { value: 'native-cap', label: 'Native Cap (Fila)' },
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-dark/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div>
                <h2 className="text-2xl font-serif font-bold text-brand-dark">
                    {initialData ? 'Edit Design' : 'Create New Design'}
                </h2>
                <p className="text-sm text-gray-500 font-medium">
                    {initialData ? 'Refine your style template.' : 'Add a new style to your design portfolio.'}
                </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-brand-dark">
                <X className="w-6 h-6" />
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
            <form id="add-style-form" onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Design Name</label>
                        <input 
                            name="name" required value={formData.name} onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold text-brand-dark"
                            placeholder="e.g. The Royal Senator"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium bg-white">
                            {['Men', 'Women', 'Unisex'].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">3D Model Base</label>
                        <select name="type" value={formData.type} onChange={handleChange} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium bg-white">
                            {modelTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Digital License Price</label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                type="number" name="price" min="0" value={formData.price} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold"
                                placeholder="0.00 (0 for Free)"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Occasion</label>
                        <select name="occasion" value={formData.occasion} onChange={handleChange} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium bg-white">
                            {['Formal', 'Wedding', 'Casual', 'Everyday'].map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                     <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Description</label>
                     <div className="relative">
                        <AlignLeft className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <textarea 
                            name="description" required rows={3} value={formData.description} onChange={handleChange}
                            className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium resize-none"
                            placeholder="Describe the cut, fit, and best fabric pairings..."
                        />
                     </div>
                </div>

                <div>
                    <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Thumbnail URL</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <ImageIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                name="thumbnailUrl" value={formData.thumbnailUrl} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium text-sm text-gray-600"
                                placeholder="https://..."
                            />
                        </div>
                        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-xl text-gray-400 cursor-not-allowed" title="Upload disabled in demo">
                            <Upload className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </form>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white flex justify-end gap-4">
            <button onClick={onClose} type="button" className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all uppercase text-xs tracking-widest">
                Cancel
            </button>
            <button form="add-style-form" type="submit" disabled={loading} className="px-8 py-3 bg-brand-dark text-white rounded-xl font-black uppercase text-xs tracking-widest hover:bg-gray-800 transition-all shadow-lg flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (initialData ? <><Shirt className="w-4 h-4"/> Update</> : <><Plus className="w-4 h-4"/> Create</>)}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AddStyleModal;