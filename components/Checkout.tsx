import React from 'react';
import { CartItem, Fabric, ViewState } from '../types';
import { ShoppingBag, Trash2, ArrowLeft, Plus, Minus, CreditCard, Scissors, Ruler, ShieldCheck, PenTool, PackageCheck } from 'lucide-react';
import { TAILORING_BASE_FEE } from '../constants';

interface CheckoutProps {
  cart: CartItem[];
  fabrics: Fabric[];
  onRemove: (index: number) => void;
  onUpdateYardage: (index: number, yards: number) => void;
  onBack: () => void;
  onProceedToPayment: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ cart, fabrics, onRemove, onUpdateYardage, onBack, onProceedToPayment }) => {
  const getFabric = (id: string) => fabrics.find(f => f.id === id);

  const subtotal = cart.reduce((total, item) => {
    const fabric = getFabric(item.fabricId);
    if (!fabric) return total;
    
    let fabricCost = fabric.price * item.meters;
    
    // Calculate Bulk Discount
    if (fabric.bulkThreshold && fabric.bulkDiscount && item.meters >= fabric.bulkThreshold) {
        const discount = fabricCost * (fabric.bulkDiscount / 100);
        fabricCost -= discount;
    }

    let itemTotal = fabricCost;
    if (item.serviceType === 'tailoring') {
      itemTotal += TAILORING_BASE_FEE;
    }
    if (item.designPrice && item.designPrice > 0) {
        itemTotal += item.designPrice;
    }
    return total + itemTotal;
  }, 0);

  const deliveryFee = 2500;
  const grandTotal = subtotal + (cart.length > 0 ? deliveryFee : 0);

  if (cart.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-fade-in">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-brand-dark mb-3">Your Bag is Empty</h2>
        <p className="text-gray-500 max-w-xs mb-8 font-medium">Looks like you haven't added any premium fabrics to your collection yet.</p>
        <button 
          onClick={onBack}
          className="bg-brand-gold text-brand-dark px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-yellow-500 transition-all shadow-xl shadow-brand-gold/20 flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" /> Browse Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 md:p-16 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-12">
        <button onClick={onBack} className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-500 hover:text-brand-dark transition-all shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-4xl font-serif font-bold text-brand-dark">Shopping Bag</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-6">
          {cart.map((item, index) => {
            const fabric = getFabric(item.fabricId);
            if (!fabric) return null;

            // Individual item calculation for display
            const isBulk = fabric.bulkThreshold && fabric.bulkDiscount && item.meters >= fabric.bulkThreshold;
            const originalFabricPrice = fabric.price * item.meters;
            const discount = isBulk ? originalFabricPrice * ((fabric.bulkDiscount || 0) / 100) : 0;
            const finalFabricPrice = originalFabricPrice - discount;
            const itemTotal = finalFabricPrice + (item.serviceType === 'tailoring' ? TAILORING_BASE_FEE : 0) + (item.designPrice || 0);

            return (
              <div key={`${item.fabricId}-${index}`} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 group hover:shadow-md transition-shadow">
                <div className="w-full md:w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0">
                  <img src={fabric.imageUrl} className="w-full h-full object-cover" alt={fabric.name} />
                </div>
                
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black text-brand-gold uppercase tracking-widest">{fabric.type}</span>
                      <h3 className="font-bold text-lg text-brand-dark">{fabric.name}</h3>
                      <p className="text-xs text-gray-400 font-medium">Origin: {fabric.origin}</p>
                    </div>
                    <button 
                      onClick={() => onRemove(index)}
                      className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-4">
                    <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                      <button 
                        onClick={() => onUpdateYardage(index, Math.max(item.serviceType === 'tailoring' ? 5 : 1, item.meters - 1))} 
                        className="text-gray-400 hover:text-brand-dark transition-colors disabled:opacity-30"
                        disabled={item.meters <= (item.serviceType === 'tailoring' ? 5 : 1)}
                      >
                        <Minus className="w-4 h-4"/>
                      </button>
                      <span className="font-black text-brand-dark w-4 text-center">{item.meters}</span>
                      <button onClick={() => onUpdateYardage(index, item.meters + 1)} className="text-gray-400 hover:text-brand-dark transition-colors"><Plus className="w-4 h-4"/></button>
                      <span className="text-[10px] font-black text-gray-400 uppercase">Yards</span>
                    </div>

                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${item.serviceType === 'tailoring' ? 'bg-brand-gold/10 border-brand-gold/20 text-brand-gold' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                      <Scissors className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase">{item.serviceType === 'tailoring' ? 'Tailoring Included' : 'Fabric Only'}</span>
                    </div>
                  </div>
                  {item.serviceType === 'tailoring' && item.meters < 5 && (
                    <div className="text-[10px] text-red-500 font-bold mt-1">Minimum 5 yards required for tailoring</div>
                  )}
                  {isBulk && (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-green-600 mt-2">
                          <PackageCheck className="w-3 h-3" /> Bulk Discount Applied (-{fabric.bulkDiscount}%)
                      </div>
                  )}
                </div>

                <div className="md:text-right flex flex-col justify-end space-y-2">
                   <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Item Subtotal</div>
                   <div className="text-xl font-black text-brand-dark">₦{itemTotal.toLocaleString()}</div>
                   {isBulk && (
                        <div className="text-[10px] text-gray-400 line-through">
                            ₦{((fabric.price * item.meters) + (item.serviceType === 'tailoring' ? TAILORING_BASE_FEE : 0) + (item.designPrice || 0)).toLocaleString()}
                        </div>
                   )}
                   {item.designPrice && item.designPrice > 0 && (
                        <div className="flex items-center justify-end gap-1 text-[9px] font-bold text-brand-gold bg-brand-gold/5 px-2 py-1 rounded-lg">
                            <PenTool className="w-3 h-3" /> +₦{item.designPrice.toLocaleString()} (Design License)
                        </div>
                   )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-brand-dark text-white p-8 rounded-[2.5rem] shadow-2xl space-y-8 sticky top-24">
            <h3 className="text-2xl font-serif font-bold border-b border-white/10 pb-6">Summary</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium">Subtotal</span>
                <span className="font-bold">₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 font-medium">Delivery Fee</span>
                <span className="font-bold">₦{deliveryFee.toLocaleString()}</span>
              </div>
              <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                <span className="text-gray-400 font-black uppercase text-xs tracking-widest">Grand Total</span>
                <span className="text-3xl font-black text-brand-gold">₦{grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <button 
              onClick={onProceedToPayment}
              className="w-full py-5 bg-brand-gold text-brand-dark font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-yellow-500 transition-all shadow-xl shadow-brand-gold/20 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              <CreditCard className="w-5 h-5" /> Pay Now
            </button>

            <div className="pt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4 text-brand-gold" /> SSL Encrypted Checkout
              </div>
              <div className="flex items-center gap-3 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                <Ruler className="w-4 h-4 text-brand-gold" /> Precise Measurement Policy
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;