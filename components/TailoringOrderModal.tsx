import React, { useState, useEffect } from 'react';
import { X, Scissors, Info, ShoppingBag } from 'lucide-react';
import { Fabric, ModelTemplate, ModelStyleType } from '../types';
import { TAILORING_BASE_FEE } from '../constants';

interface TailoringOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  fabric: Fabric | null;
  styleType: ModelStyleType;
  template?: ModelTemplate | null;
  onConfirm: (yards: number) => void;
}

const TailoringOrderModal: React.FC<TailoringOrderModalProps> = ({ 
  isOpen, onClose, fabric, styleType, template, onConfirm 
}) => {
  const [yards, setYards] = useState(5);

  if (!isOpen || !fabric) return null;

  const fabricCost = fabric.price * yards;
  const designFee = template?.price || 0;
  const total = fabricCost + TAILORING_BASE_FEE + designFee;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-brand-dark text-white">
            <div className="flex items-center gap-3">
                <div className="bg-brand-gold/20 p-2 rounded-full">
                    <Scissors className="w-5 h-5 text-brand-gold" />
                </div>
                <div>
                    <h3 className="font-bold text-lg">Book Tailoring</h3>
                    <p className="text-xs text-gray-300">Custom Fit Service</p>
                </div>
            </div>
            <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-6 space-y-6">
            {/* Style Info */}
            <div className="flex gap-4 items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-16 h-16 bg-gray-200 rounded-xl overflow-hidden shrink-0">
                    <img src={template?.thumbnailUrl || fabric.imageUrl} className="w-full h-full object-cover" />
                </div>
                <div>
                    <div className="text-[10px] font-black uppercase text-brand-gold tracking-widest mb-1">Selected Style</div>
                    <div className="font-bold text-brand-dark">{template?.name || styleType.charAt(0).toUpperCase() + styleType.slice(1)}</div>
                    <div className="text-xs text-gray-500">{template ? `Design Fee: ₦${template.price.toLocaleString()}` : 'Standard Cut'}</div>
                </div>
            </div>

            {/* Fabric Info */}
            <div>
                <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Selected Fabric</div>
                <div className="flex justify-between items-center">
                    <div className="font-bold text-brand-dark">{fabric.name}</div>
                    <div className="text-sm font-medium text-gray-500">₦{fabric.price.toLocaleString()}/yard</div>
                </div>
            </div>

            {/* Yardage Selector */}
            <div>
                <label className="flex items-center justify-between text-xs font-black text-brand-dark uppercase tracking-widest mb-3">
                    <span>Yards Needed</span>
                    <span className="text-red-500 flex items-center gap-1 normal-case"><Info className="w-3 h-3"/> Min 5 Yards for Tailoring</span>
                </label>
                <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-200">
                    <button 
                        onClick={() => setYards(Math.max(5, yards - 1))}
                        disabled={yards <= 5}
                        className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-brand-dark font-bold disabled:opacity-50 hover:bg-gray-100"
                    >
                        -
                    </button>
                    <div className="flex-1 text-center font-black text-2xl text-brand-dark">{yards}</div>
                    <button 
                        onClick={() => setYards(yards + 1)}
                        className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-brand-dark font-bold hover:bg-gray-100"
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm text-gray-500">
                    <span>Fabric ({yards} yds)</span>
                    <span>₦{fabricCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                    <span>Tailoring Service</span>
                    <span>₦{TAILORING_BASE_FEE.toLocaleString()}</span>
                </div>
                {designFee > 0 && (
                    <div className="flex justify-between text-sm text-gray-500">
                        <span>Design License</span>
                        <span>₦{designFee.toLocaleString()}</span>
                    </div>
                )}
                <div className="flex justify-between items-center pt-2">
                    <span className="font-black text-brand-dark">Total</span>
                    <span className="font-black text-2xl text-brand-dark">₦{total.toLocaleString()}</span>
                </div>
            </div>

            <button 
                onClick={() => onConfirm(yards)}
                className="w-full py-4 bg-brand-dark text-white font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2"
            >
                <ShoppingBag className="w-5 h-5 text-brand-gold" /> Add to Order
            </button>
        </div>
      </div>
    </div>
  );
};

export default TailoringOrderModal;