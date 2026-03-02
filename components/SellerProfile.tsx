import React from 'react';
import { User, Fabric } from '../types';
import { Star, MapPin, Phone, ArrowLeft, Grid, ShoppingBag, Store, MessageCircle } from 'lucide-react';
import { StorageService } from '../services/storage';

interface SellerProfileProps {
  sellerId: string;
  onBack: () => void;
  onFabricSelect: (fabric: Fabric) => void;
  onChat?: () => void;
}

const SellerProfile: React.FC<SellerProfileProps> = ({ sellerId, onBack, onFabricSelect, onChat }) => {
  const seller = StorageService.getUserById(sellerId);
  const fabrics = StorageService.getFabrics().filter(f => f.sellerId === sellerId);
  
  // Calculate average rating
  const avgRating = fabrics.length > 0 
    ? (fabrics.reduce((acc, curr) => acc + curr.rating, 0) / fabrics.length).toFixed(1) 
    : 'New';

  if (!seller) return <div className="p-12 text-center text-gray-500">Seller not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-8 py-10 animate-fade-in font-sans">
      <button 
          onClick={onBack} 
          className="group flex items-center gap-3 text-sm font-black uppercase tracking-widest text-gray-500 hover:text-brand-dark transition-all mb-8"
        >
          <div className="p-3 rounded-2xl bg-white border border-gray-100 group-hover:border-brand-gold transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span>Back</span>
      </button>

      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm mb-12 flex flex-col md:flex-row gap-8 items-center md:items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="w-32 h-32 bg-brand-dark text-white rounded-full flex items-center justify-center text-4xl font-serif font-bold shadow-xl shrink-0 border-4 border-white z-10">
            {seller.shopName ? seller.shopName.charAt(0) : seller.name.charAt(0)}
        </div>
        <div className="flex-1 text-center md:text-left space-y-4 z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-brand-dark flex items-center justify-center md:justify-start gap-2">
                        {seller.shopName || seller.name}
                        {seller.shopName && <Store className="w-5 h-5 text-gray-400" />}
                    </h1>
                    <p className="text-gray-500 font-medium">{seller.name}</p>
                </div>
                {onChat && (
                    <button 
                        onClick={onChat}
                        className="flex items-center gap-2 bg-brand-dark text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg active:scale-95"
                    >
                        <MessageCircle className="w-5 h-5" /> Message Seller
                    </button>
                )}
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-medium text-gray-600">
                {seller.address && (
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <MapPin className="w-4 h-4 text-brand-gold" /> {seller.address}
                    </div>
                )}
                {seller.phoneNumber && (
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                        <Phone className="w-4 h-4 text-brand-gold" /> {seller.phoneNumber}
                    </div>
                )}
                 <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    <Star className="w-4 h-4 text-brand-gold fill-current" /> {avgRating} Rating
                </div>
                 <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    <ShoppingBag className="w-4 h-4 text-brand-gold" /> {fabrics.length} Items Listed
                </div>
            </div>
        </div>
      </div>

      {/* Fabrics Grid */}
      <h2 className="text-2xl font-serif font-bold text-brand-dark mb-6 flex items-center gap-2">
        <Grid className="w-6 h-6" /> Store Inventory
      </h2>
      
      {fabrics.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-3xl border-dashed border-2 border-gray-200 text-gray-400 font-bold">
            No items listed yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {fabrics.map(fabric => (
                <div 
                    key={fabric.id} 
                    onClick={() => onFabricSelect(fabric)}
                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
                >
                    <div className="aspect-[4/5] relative overflow-hidden bg-gray-100">
                        <img src={fabric.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        {fabric.grade === 'Premium' && (
                            <div className="absolute top-3 left-3 bg-brand-gold text-brand-dark text-[9px] font-black uppercase px-2 py-1 rounded-full shadow-md">Premium</div>
                        )}
                    </div>
                    <div className="p-4">
                        <div className="text-[10px] font-black text-brand-gold uppercase tracking-widest mb-1">{fabric.type}</div>
                        <h3 className="font-bold text-brand-dark truncate mb-1">{fabric.name}</h3>
                        <div className="flex justify-between items-center mt-3">
                            <span className="font-black text-brand-dark">₦{fabric.price.toLocaleString()}</span>
                            <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" /> {fabric.rating}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default SellerProfile;