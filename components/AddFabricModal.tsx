import React, { useState, useEffect } from 'react';
import { X, Upload, Loader2, DollarSign, Ruler, MapPin, AlignLeft, Image as ImageIcon, PackageCheck } from 'lucide-react';
import { Fabric } from '../types';

interface AddFabricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (fabric: Omit<Fabric, 'id' | 'sellerId' | 'rating' | 'reviewCount' | 'textureUrl'>) => void;
  initialData?: Fabric | null; // Added for Edit Mode
}

const AddFabricModal: React.FC<AddFabricModalProps> = ({ isOpen, onClose, onAdd, initialData }) => {
  const [loading, setLoading] = useState(false);
  
  const defaultForm = {
    name: '',
    type: 'Ankara',
    price: '',
    grade: 'Standard',
    description: '',
    imageUrl: '',
    origin: '',
    availableMeters: '',
    occasion: 'Casual',
    bulkThreshold: '',
    bulkDiscount: ''
  };

  const [formData, setFormData] = useState(defaultForm);

  // Populate form when initialData changes (Edit Mode)
  useEffect(() => {
    if (initialData) {
        setFormData({
            name: initialData.name,
            type: initialData.type,
            price: initialData.price.toString(),
            grade: initialData.grade,
            description: initialData.description,
            imageUrl: initialData.imageUrl,
            origin: initialData.origin,
            availableMeters: initialData.availableMeters.toString(),
            occasion: initialData.occasion || 'Casual',
            bulkThreshold: initialData.bulkThreshold ? initialData.bulkThreshold.toString() : '',
            bulkDiscount: initialData.bulkDiscount ? initialData.bulkDiscount.toString() : ''
        });
    } else {
        setFormData(defaultForm);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    onAdd({
      name: formData.name,
      type: formData.type as any,
      price: Number(formData.price),
      grade: formData.grade as any,
      description: formData.description,
      imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1622617654316-22a87a1921f6?q=80&w=800&auto=format&fit=crop',
      origin: formData.origin,
      availableMeters: Number(formData.availableMeters),
      occasion: formData.occasion as any,
      isPublished: true,
      bulkThreshold: Number(formData.bulkThreshold) || undefined,
      bulkDiscount: Number(formData.bulkDiscount) || undefined
    });
    
    setLoading(false);
    if (!initialData) setFormData(defaultForm); // Only reset if adding new
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-dark/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
            <div>
                <h2 className="text-2xl font-serif font-bold text-brand-dark">
                    {initialData ? 'Edit Fabric' : 'List New Fabric'}
                </h2>
                <p className="text-sm text-gray-500 font-medium">
                    {initialData ? 'Update product details.' : 'Add a new item to your store inventory.'}
                </p>
            </div>
            <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-brand-dark"
            >
                <X className="w-6 h-6" />
            </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
            <form id="add-fabric-form" onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Fabric Name</label>
                        <input 
                            name="name" required value={formData.name} onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold text-brand-dark"
                            placeholder="e.g. Royal Swiss Voile (Emerald)"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Category</label>
                        <select 
                            name="type" value={formData.type} onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium bg-white"
                        >
                            {['Ankara', 'Lace', 'Aso-Oke', 'George', 'Senator', 'Suiting', 'Velvet', 'Satin', 'Chiffon'].map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Quality Grade</label>
                        <select 
                            name="grade" value={formData.grade} onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium bg-white"
                        >
                            {['Premium', 'Standard', 'Economy'].map(g => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Pricing & Stock */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Price per Yard</label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                type="number" name="price" required min="0" value={formData.price} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Available Stock</label>
                        <div className="relative">
                            <Ruler className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                type="number" name="availableMeters" required min="1" value={formData.availableMeters} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold"
                                placeholder="Yards"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Origin</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                name="origin" required value={formData.origin} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold"
                                placeholder="e.g. Austria"
                            />
                        </div>
                    </div>
                </div>

                {/* Bulk Pricing Options */}
                <div className="bg-brand-cream/20 p-6 rounded-2xl border border-brand-gold/20">
                    <div className="flex items-center gap-2 mb-4 text-brand-dark">
                        <PackageCheck className="w-5 h-5 text-brand-gold" />
                        <span className="font-bold text-sm uppercase tracking-widest">Wholesale / Bulk Options</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Min. Yards for Discount</label>
                            <input 
                                type="number" name="bulkThreshold" min="2" value={formData.bulkThreshold} onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold bg-white"
                                placeholder="e.g. 10"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Discount Percentage</label>
                            <div className="relative">
                                <span className="absolute right-4 top-2.5 text-gray-400 font-bold">%</span>
                                <input 
                                    type="number" name="bulkDiscount" min="1" max="99" value={formData.bulkDiscount} onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-bold bg-white"
                                    placeholder="e.g. 15"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details */}
                <div>
                     <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Description</label>
                     <div className="relative">
                        <AlignLeft className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <textarea 
                            name="description" required rows={3} value={formData.description} onChange={handleChange}
                            className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium resize-none"
                            placeholder="Describe the texture, weight, and best use cases..."
                        />
                     </div>
                </div>

                {/* Image URL (Mock Upload) */}
                <div>
                    <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-2">Image URL</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <ImageIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <input 
                                name="imageUrl" value={formData.imageUrl} onChange={handleChange}
                                className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-gold outline-none font-medium text-sm text-gray-600"
                                placeholder="https://..."
                            />
                        </div>
                        {/* Placeholder for future file upload */}
                        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-xl text-gray-400 cursor-not-allowed" title="File upload coming soon">
                            <Upload className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1.5 font-bold">* Paste a direct image link. File uploads are disabled in this demo.</p>
                </div>
            </form>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-white flex justify-end gap-4">
            <button 
                onClick={onClose} type="button"
                className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all uppercase text-xs tracking-widest"
            >
                Cancel
            </button>
            <button 
                form="add-fabric-form"
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-brand-dark text-white rounded-xl font-black uppercase text-xs tracking-widest hover:bg-gray-800 transition-all shadow-lg flex items-center gap-2"
            >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {loading ? 'Processing...' : (initialData ? 'Update Item' : 'List Item')}
            </button>
        </div>

      </div>
    </div>
  );
};

export default AddFabricModal;