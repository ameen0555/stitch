import React, { useState, useEffect } from 'react';
import { Fabric, User } from '../types';
import { StorageService } from '../services/storage';
import { ArrowLeft, Star, Minus, Plus, ShoppingBag, Scissors, Truck, ShieldCheck, Ruler, Heart, Share2, Info, ChevronRight, Store, AlertCircle, MessageCircle, Check, PackageCheck } from 'lucide-react';
import { TAILORING_BASE_FEE } from '../constants';

interface FabricDetailProps {
  fabric: Fabric;
  currentUser?: User | null;
  onBack: () => void;
  onAddToCart: (fabric: Fabric, yards: number, serviceType: 'fabric_only' | 'tailoring') => void;
  onVisualize: () => void;
  onViewSeller: (sellerId: string) => void;
}

const FabricDetail: React.FC<FabricDetailProps> = ({ fabric, currentUser, onBack, onAddToCart, onVisualize, onViewSeller }) => {
  const [yardage, setYardage] = useState(4);
  const [includeTailoring, setIncludeTailoring] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeImg, setActiveImg] = useState(fabric.imageUrl);
  const [seller, setSeller] = useState<User | undefined>(undefined);

  useEffect(() => {
    if (currentUser) {
        setIsWishlisted(StorageService.isFavorite(currentUser.id, fabric.id));
    }
    if (fabric.sellerId) {
        setSeller(StorageService.getUserById(fabric.sellerId));
    }
  }, [currentUser, fabric.id, fabric.sellerId]);

  const handleToggleFavorite = () => {
      if (!currentUser) {
          alert("Please sign in to save favorites.");
          return;
      }
      StorageService.toggleFavorite(currentUser.id, fabric.id, 'fabric');
      setIsWishlisted(!isWishlisted);
  };

  // Bulk Pricing Logic
  const hasBulkOffer = fabric.bulkThreshold && fabric.bulkDiscount && fabric.bulkThreshold > 0;
  const isBulkEligible = hasBulkOffer && yardage >= (fabric.bulkThreshold || 0);
  
  // Price Calculation
  const basePrice = fabric.price * yardage;
  const discountAmount = isBulkEligible ? (basePrice * ((fabric.bulkDiscount || 0) / 100)) : 0;
  const finalFabricPrice = basePrice - discountAmount;
  const totalPrice = finalFabricPrice + (includeTailoring ? TAILORING_BASE_FEE : 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 md:py-12 animate-fade-in font-sans">
      {/* Navigation & Actions */}
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={onBack} 
          className="group flex items-center gap-3 text-sm font-black uppercase tracking-widest text-gray-500 hover:text-brand-dark transition-all"
        >
          <div className="p-3 rounded-2xl bg-white border border-gray-100 group-hover:border-brand-gold transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="hidden md:inline">Marketplace</span>
        </button>
        <div className="flex gap-3">
           <button 
             onClick={handleToggleFavorite}
             className={`p-3.5 rounded-2xl border transition-all shadow-sm ${isWishlisted ? 'border-red-100 bg-red-50 text-red-500 shadow-red-100' : 'border-gray-100 bg-white text-gray-400 hover:text-red-500'}`}
           >
             <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
           </button>
           <button className="p-3.5 rounded-2xl border border-gray-100 bg-white text-gray-400 hover:text-brand-dark transition-all shadow-sm">
             <Share2 className="w-5 h-5" />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
        {/* Gallery */}
        <div className="lg:col-span-5 flex flex-col md:flex-row gap-4 items-start">
           <div className="order-2 md:order-1 flex md:flex-col gap-3">
              {[fabric.imageUrl, fabric.textureUrl].map((img, i) => (
                <button key={i} onClick={() => setActiveImg(img)} className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${activeImg === img ? 'border-brand-gold scale-105 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                   <img src={img} className="w-full h-full object-cover" />
                </button>
              ))}
           </div>
           {/* 1:1 Aspect Ratio Container to simulate 1 Yard Square */}
           <div className="order-1 md:order-2 w-full max-w-[450px] aspect-square bg-gray-100 rounded-[2rem] overflow-hidden shadow-xl relative group">
             <img src={activeImg} alt={fabric.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
             
             {/* Yard Indicator Overlay */}
             <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full text-brand-dark shadow-sm border border-white">
                1 Yard View
             </div>
           </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-7 space-y-8">
           <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-4 py-1.5 bg-brand-gold/10 text-brand-gold text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-brand-gold/20">
                  {fabric.type}
                </span>
                {fabric.availableMeters < 20 && (
                   <span className="px-4 py-1.5 bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-red-100 flex items-center gap-1">
                     <AlertCircle className="w-3 h-3" /> Low Inventory
                   </span>
                )}
                {hasBulkOffer && (
                    <span className="px-4 py-1.5 bg-green-50 text-green-700 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-green-100 flex items-center gap-1">
                        <PackageCheck className="w-3 h-3" /> Wholesale
                    </span>
                )}
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-brand-dark mb-4 leading-tight">{fabric.name}</h1>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1 text-brand-gold">
                  {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= Math.round(fabric.rating) ? 'fill-current' : 'text-gray-200'}`} />)}
                  <span className="ml-2 text-sm font-black">{fabric.rating}</span>
                </div>
                <span className="text-sm text-gray-400 font-medium">{fabric.reviewCount} Verified Reviews</span>
              </div>
           </div>

           {seller && (
             <div 
               onClick={() => fabric.sellerId && onViewSeller(fabric.sellerId)}
               className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 cursor-pointer hover:border-brand-gold hover:bg-white transition-all group"
             >
                <div className="w-12 h-12 bg-brand-dark text-white rounded-full flex items-center justify-center font-serif font-bold text-lg">
                    {seller.shopName ? seller.shopName.charAt(0) : seller.name.charAt(0)}
                </div>
                <div className="flex-1">
                    <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-0.5">Sold By</div>
                    <div className="font-bold text-brand-dark group-hover:text-brand-gold transition-colors">{seller.shopName || seller.name}</div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-brand-gold transition-colors" />
             </div>
           )}

           {/* Price Tag */}
           <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-xl flex items-center justify-between">
              <div>
                 <span className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Per Yard</span>
                 <div className="text-4xl font-black text-brand-dark text-brand-dark">₦{fabric.price.toLocaleString()}</div>
                 {hasBulkOffer && (
                     <div className="text-xs text-green-600 font-bold mt-1">
                         Get {fabric.bulkDiscount}% off on {fabric.bulkThreshold}+ yards
                     </div>
                 )}
              </div>
              <div className="text-right">
                 <span className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Origin</span>
                 <div className="font-bold text-brand-dark text-lg">{fabric.origin}</div>
              </div>
           </div>

           <div className="space-y-4">
              <p className="text-gray-500 leading-relaxed font-medium">{fabric.description}</p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                 <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <Ruler className="w-6 h-6 text-brand-gold" />
                    <div>
                      <span className="block font-black text-brand-dark text-[10px] uppercase tracking-widest">Width</span>
                      <span className="text-xs font-bold text-gray-500">60 Inches</span>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <ShieldCheck className="w-6 h-6 text-brand-gold" />
                    <div>
                      <span className="block font-black text-brand-dark text-[10px] uppercase tracking-widest">Quality</span>
                      <span className="text-xs font-bold text-gray-500">Premium AAA</span>
                    </div>
                 </div>
              </div>
           </div>

           <div className="space-y-6 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between">
                 <label className="text-sm font-black text-brand-dark uppercase tracking-widest">Quantity Selection</label>
                 <span className="text-xs font-bold text-brand-gold flex items-center gap-1"><Info className="w-3 h-3"/> Guide: 4-6 yards for full outfit</span>
              </div>
              
              {!includeTailoring && (
                  <>
                  <div className={`flex items-center justify-between p-2 border-2 rounded-3xl bg-white transition-all ${isBulkEligible ? 'border-green-400' : 'border-gray-100 focus-within:border-brand-gold'}`}>
                      <div className="flex items-center gap-4">
                          <button onClick={() => setYardage(Math.max(1, yardage - 1))} disabled={yardage <= 1} className="w-12 h-12 flex items-center justify-center text-brand-dark hover:bg-gray-100 rounded-2xl disabled:opacity-30 transition-all bg-gray-50 font-black">-</button>
                          <span className="font-black text-2xl w-10 text-center text-brand-dark">{yardage}</span>
                          <button onClick={() => setYardage(yardage + 1)} className="w-12 h-12 flex items-center justify-center text-brand-dark hover:bg-gray-100 rounded-2xl transition-all bg-gray-50 font-black">+</button>
                          <span className="text-sm font-black text-gray-400">Yards</span>
                      </div>
                      <div className="pr-6 text-right">
                         <span className="block text-[10px] text-gray-400 uppercase font-black tracking-widest">Est. Total</span>
                         <div className="flex flex-col items-end">
                            {isBulkEligible && (
                                <span className="text-xs text-gray-400 line-through mr-1">₦{basePrice.toLocaleString()}</span>
                            )}
                            <span className={`font-black text-xl ${isBulkEligible ? 'text-green-600' : 'text-brand-dark'}`}>
                                ₦{totalPrice.toLocaleString()}
                            </span>
                         </div>
                      </div>
                  </div>
                  {hasBulkOffer && !isBulkEligible && (
                      <div className="text-center text-xs font-medium text-brand-gold">
                          Add {fabric.bulkThreshold! - yardage} more yards to unlock {fabric.bulkDiscount}% bulk discount!
                      </div>
                  )}
                  {isBulkEligible && (
                      <div className="text-center text-xs font-bold text-green-600 flex items-center justify-center gap-1">
                          <PackageCheck className="w-4 h-4" /> Bulk Discount Applied! You saved ₦{discountAmount.toLocaleString()}
                      </div>
                  )}
                  </>
              )}

              {/* Tailoring Toggle */}
              <div 
                 onClick={() => setIncludeTailoring(!includeTailoring)}
                 className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${includeTailoring ? 'bg-brand-gold/10 border-brand-gold' : 'bg-gray-50 border-gray-100 hover:border-gray-200'}`}
              >
                 <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${includeTailoring ? 'bg-brand-gold border-brand-gold text-brand-dark' : 'bg-white border-gray-300'}`}>
                       {includeTailoring && <Check size={14} strokeWidth={4} />}
                    </div>
                    <div>
                        <div className="font-bold text-sm text-brand-dark flex items-center gap-2">
                           <Scissors className="w-4 h-4" /> Include Professional Tailoring
                        </div>
                        <div className="text-[10px] text-gray-500 font-medium">Custom measurement & sewing service</div>
                    </div>
                 </div>
                 <div className="text-right">
                    <div className="font-black text-brand-dark">+₦{TAILORING_BASE_FEE.toLocaleString()}</div>
                    {includeTailoring && <div className="text-[9px] text-red-500 font-bold">Select Style Next</div>}
                 </div>
              </div>
           </div>

           <div className="flex flex-col gap-4 pt-4 pb-20 md:pb-0">
              {!includeTailoring && (
                  <button 
                    onClick={() => onAddToCart(fabric, yardage, 'fabric_only')}
                    className="w-full py-5 bg-brand-dark text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-brand-dark/20 hover:bg-gray-800 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                     <ShoppingBag className="w-5 h-5 text-brand-gold" /> Reserve {yardage} Yards
                  </button>
              )}
              <button 
                onClick={onVisualize}
                className={`w-full py-5 font-black uppercase tracking-widest rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
                    includeTailoring 
                    ? 'bg-brand-dark text-white shadow-2xl shadow-brand-dark/20 hover:bg-gray-800' 
                    : 'bg-white text-brand-dark border-2 border-brand-dark hover:bg-gray-50'
                }`}
              >
                 <Scissors className="w-5 h-5" /> {includeTailoring ? 'Customize & Book Tailor' : 'Virtual Fitting Studio'}
              </button>
           </div>
        </div>
      </div>

      {/* Reviews Section Placeholder */}
      <div className="mt-16 border-t border-gray-200 pt-10">
          <h2 className="text-2xl font-serif font-bold text-brand-dark mb-6">Customer Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                  <div key={i} className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                      <div className="flex items-center gap-2 mb-2">
                          <div className="flex text-yellow-400"><Star className="w-4 h-4 fill-current"/> <Star className="w-4 h-4 fill-current"/> <Star className="w-4 h-4 fill-current"/> <Star className="w-4 h-4 fill-current"/> <Star className="w-4 h-4 fill-current"/></div>
                          <span className="text-xs font-bold text-gray-400">Verified Buyer</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">"Absolutely stunning quality. The fabric feels premium and the color is exactly as shown. Fast delivery too!"</p>
                      <div className="text-xs font-black uppercase text-brand-dark">Adebayo K.</div>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};

export default FabricDetail;