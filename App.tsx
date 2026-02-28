import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ViewState, Fabric, CartItem, TailorJob, Order, User, ModelStyleType, ModelTemplate, OrderItem } from './types';
import { StorageService } from './services/storage';
import ThreeDViewer from './components/ThreeDViewer';
import AIStylist from './components/AIStylist';
import MeasurementForm from './components/MeasurementForm';
import AuthScreen from './components/AuthScreen';
import FabricDetail from './components/FabricDetail';
import ChatWidget from './components/ChatWidget';
import PaymentModal from './components/PaymentModal';
import AddFabricModal from './components/AddFabricModal';
import AddStyleModal from './components/AddStyleModal';
import TailoringOrderModal from './components/TailoringOrderModal';
import AISearchModal from './components/AISearchModal';
import Toast from './components/Toast';
import Checkout from './components/Checkout';
import SellerProfile from './components/SellerProfile';
import LiveAssistant from './components/LiveAssistant';
import { 
  ShoppingBag, Scissors, Home, Search, User as UserIcon, 
  Package, MessageCircle, LogOut, Loader2, 
  LayoutDashboard,
  Award, Filter, 
  ArrowRight, ArrowLeft, CheckSquare, Square,
  Sun, Moon, Layers, PenTool, Eye, Save,
  Trash2, Edit2, Wand2, Star, Plus, Store, MapPin, ChevronDown, Sparkles
} from 'lucide-react';
import { TAILORING_BASE_FEE } from './constants';

// Placeholder Fabric for Standalone Design Studio Mode
const DEFAULT_FABRIC: Fabric = {
  id: 'default-studio-canvas',
  name: 'Studio Canvas (Neutral)',
  type: 'Senator',
  price: 0,
  grade: 'Standard',
  description: 'A neutral base fabric for visualization purposes. Select a real fabric from the materials tab to proceed with an order.',
  imageUrl: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?q=80&w=400&auto=format&fit=crop',
  textureUrl: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?q=80&w=400&auto=format&fit=crop', // Grey/White texture
  origin: 'Digital Studio',
  availableMeters: 9999,
  rating: 0,
  reviewCount: 0,
  occasion: 'Everyday'
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedFabric, setSelectedFabric] = useState<Fabric | null>(null);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tailorJobs, setTailorJobs] = useState<TailorJob[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Marketplace Filter States
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [marketplaceMode, setMarketplaceMode] = useState<'fabrics' | 'styles'>('fabrics');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('All');
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  const [priceRange] = useState<[number, number]>([0, 200000]);
  const [minRating] = useState<number>(0);

  const [activeProfileTab, setActiveProfileTab] = useState<string>('orders');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isAddFabricOpen, setIsAddFabricOpen] = useState(false);
  const [isAddStyleOpen, setIsAddStyleOpen] = useState(false);
  const [isTailoringModalOpen, setIsTailoringModalOpen] = useState(false);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);
  
  const [fabricToEdit, setFabricToEdit] = useState<Fabric | null>(null);
  const [styleToEdit, setStyleToEdit] = useState<ModelTemplate | null>(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<ModelStyleType>('senator');
  const [activeTemplate, setActiveTemplate] = useState<ModelTemplate | null>(null);
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  
  // UI State
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [homeTab, setHomeTab] = useState<'fabrics' | 'styles'>('fabrics');
  const [isStudioExpanded, setIsStudioExpanded] = useState(false);

  // Available Templates
  const [availableTemplates, setAvailableTemplates] = useState<ModelTemplate[]>([]);

  // Seller/Designer/Tailor Business Form State
  const [sellerForm, setSellerForm] = useState({
      shopName: '',
      address: '',
      phoneNumber: '',
      bankName: '',
      accountNumber: ''
  });

  const refreshData = useCallback(() => {
    setFabrics(StorageService.getFabrics());
    setTailorJobs(StorageService.getJobs());
    setAvailableTemplates(StorageService.getAvailableTemplates());
    if (currentUser) {
        setOrders(StorageService.getOrders(currentUser.id));
    }
  }, [currentUser]);

  useEffect(() => {
    const session = StorageService.getSession();
    if (session) {
      const user = StorageService.getUserById(session.userId);
      if (user) {
        setCurrentUser(user);
        
        if (['SELLER', 'DESIGNER', 'TAILOR'].includes(user.role)) {
            setSellerForm({
                shopName: user.shopName || '',
                address: user.address || '',
                phoneNumber: user.phoneNumber || '',
                bankName: user.bankName || '',
                accountNumber: user.accountNumber || ''
            });
        }

        if (user.role === 'SELLER') setView(ViewState.SELLER_DASHBOARD);
        else if (user.role === 'TAILOR') setView(ViewState.TAILOR_DASHBOARD);
        else if (user.role === 'DESIGNER') setView(ViewState.DESIGNER_DASHBOARD);
        else setView(ViewState.HOME);

      } else StorageService.clearSession();
    }
    
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
    } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
    }

    setAuthLoading(false);
  }, []);

  useEffect(() => { 
      refreshData(); 
  }, [view, refreshData]);

  // Default Tab Logic for Profiles
  useEffect(() => {
      if (view === ViewState.PROFILE) {
          if (currentUser?.role === 'SELLER' && activeProfileTab === 'orders') {
              setActiveProfileTab('business');
          } else if (currentUser?.role === 'DESIGNER' && activeProfileTab === 'orders') {
              setActiveProfileTab('studio');
          } else if (currentUser?.role === 'TAILOR' && activeProfileTab === 'orders') {
              setActiveProfileTab('atelier');
          }
      }
  }, [view, currentUser, activeProfileTab]);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => setToast({ message, type });

  const handleAuth = async (user: User, isNew: boolean): Promise<string | null> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (isNew) {
        const existing = StorageService.findUser(user.email);
        if (existing) return "Email already registered.";
        StorageService.saveUser(user);
        StorageService.createSession(user);
        setCurrentUser(user);
    } else {
        const found = StorageService.findUser(user.email);
        if (!found) return "User not found.";
        if (found.password !== user.password) return "Incorrect password.";
        StorageService.createSession(found);
        setCurrentUser(found);
    }
    
    const activeUser = isNew ? user : StorageService.findUser(user.email)!;
    
    if (['SELLER', 'DESIGNER', 'TAILOR'].includes(activeUser.role)) {
        setSellerForm({
            shopName: activeUser.shopName || '',
            address: activeUser.address || '',
            phoneNumber: activeUser.phoneNumber || '',
            bankName: activeUser.bankName || '',
            accountNumber: activeUser.accountNumber || ''
        });
    }

    if (activeUser.role === 'SELLER') setView(ViewState.SELLER_DASHBOARD);
    else if (activeUser.role === 'TAILOR') setView(ViewState.TAILOR_DASHBOARD);
    else if (activeUser.role === 'DESIGNER') setView(ViewState.DESIGNER_DASHBOARD);
    else setView(ViewState.HOME);

    return null;
  };

  const handleLogout = () => {
    if (currentUser) StorageService.clearSession(currentUser.id);
    setCurrentUser(null);
    setView(ViewState.HOME);
    setCart([]);
    setIsChatOpen(false);
    setIsLogoutModalOpen(false);
    showToast("Logged out successfully.");
  };

  const handleUpdateSellerProfile = () => {
      if (!currentUser) return;
      const updatedUser: User = {
          ...currentUser,
          shopName: sellerForm.shopName,
          address: sellerForm.address,
          phoneNumber: sellerForm.phoneNumber,
          bankName: sellerForm.bankName,
          accountNumber: sellerForm.accountNumber
      };
      StorageService.saveUser(updatedUser);
      setCurrentUser(updatedUser);
      showToast("Profile settings saved successfully!");
  };

  const handleAddOrEditFabric = (fabricData: Omit<Fabric, 'id' | 'sellerId' | 'rating' | 'reviewCount' | 'textureUrl'>) => {
    if (!currentUser) return;
    
    if (fabricToEdit) {
        const updatedFabric: Fabric = {
            ...fabricToEdit,
            ...fabricData,
            textureUrl: fabricData.imageUrl,
            updatedAt: new Date().toISOString()
        };
        StorageService.updateFabric(updatedFabric);
        showToast("Product updated successfully!");
    } else {
        const newId = `fab-${Date.now()}`;
        const newFabric: Fabric = {
            id: newId,
            sellerId: currentUser.id,
            rating: 0,
            reviewCount: 0,
            textureUrl: fabricData.imageUrl, 
            ...fabricData
        };
        StorageService.addFabric(newFabric);
        showToast("Fabric listed successfully!");
    }
    
    setFabricToEdit(null);
    refreshData();
  };

  const handleAddOrEditStyle = (styleData: Omit<ModelTemplate, 'id' | 'designerId' | 'designerName'>) => {
      if (!currentUser) return;

      if (styleToEdit) {
          const updatedStyle: ModelTemplate = {
              ...styleToEdit,
              ...styleData
          };
          StorageService.updateTemplate(updatedStyle);
          showToast("Design updated successfully!");
      } else {
          const newTemplate: ModelTemplate = {
              id: `tpl-${Date.now()}`,
              designerId: currentUser.id,
              designerName: currentUser.shopName || currentUser.name,
              ...styleData
          };
          StorageService.addTemplate(newTemplate);
          showToast("New design added to portfolio!");
      }
      setStyleToEdit(null);
      refreshData();
  };

  const handleDeleteFabric = (fabricId: string) => {
      if(!currentUser) return;
      if (window.confirm("Are you sure you want to remove this item from your store?")) {
          StorageService.deleteFabric(fabricId, currentUser.id);
          refreshData();
          showToast("Item removed.");
      }
  };

  const handleEditFabricClick = (fabric: Fabric) => {
      setFabricToEdit(fabric);
      setIsAddFabricOpen(true);
  };

  const handleDeleteStyle = (styleId: string) => {
      if (window.confirm("Delete this design from your portfolio?")) {
          StorageService.deleteTemplate(styleId);
          refreshData();
          showToast("Design removed.");
      }
  };

  const getCartTotal = () => cart.reduce((total, item) => {
      const fabric = fabrics.find(f => f.id === item.fabricId);
      return total + (fabric ? fabric.price * item.meters : 0) + (item.serviceType === 'tailoring' ? TAILORING_BASE_FEE : 0) + (item.designPrice || 0);
  }, 0);

  const sellerStats = useMemo(() => {
    if (!currentUser || currentUser.role !== 'SELLER') return { revenue: 0, activeOrders: 0, totalOrders: 0, rating: 0 };
    const sellerOrders = StorageService.getSellerOrders(currentUser.id);
    const activeOrders = sellerOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled');
    const revenue = sellerOrders.reduce((sum, order) => sum + order.total, 0);
    const sellerFabrics = fabrics.filter(f => f.sellerId === currentUser.id);
    const avgRating = sellerFabrics.length > 0 ? sellerFabrics.reduce((acc, f) => acc + f.rating, 0) / sellerFabrics.length : 0;
    return { revenue, activeOrders: activeOrders.length, totalOrders: sellerOrders.length, rating: avgRating.toFixed(1) };
  }, [currentUser, fabrics, orders]);

  const sellerInventory = useMemo(() => {
      if (!currentUser || currentUser.role !== 'SELLER') return [];
      return fabrics.filter(f => f.sellerId === currentUser.id);
  }, [currentUser, fabrics]);

  const designerPortfolio = useMemo(() => {
      if (!currentUser || currentUser.role !== 'DESIGNER') return [];
      return availableTemplates.filter(t => t.designerId === currentUser.id);
  }, [currentUser, availableTemplates]);

  const filteredFabrics = useMemo(() => fabrics.filter(f => {
    const matchesSearch = (f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || f.type === selectedCategory;
    const matchesOccasion = selectedOccasion === 'All' || f.occasion === selectedOccasion;
    const matchesGrade = selectedGrades.length === 0 || selectedGrades.includes(f.grade);
    const matchesPrice = f.price >= priceRange[0] && f.price <= priceRange[1];
    const matchesRating = f.rating >= minRating;
    const matchesPublish = f.isPublished !== false;
    return matchesSearch && matchesCategory && matchesOccasion && matchesGrade && matchesPrice && matchesRating && matchesPublish;
  }), [searchQuery, selectedCategory, selectedOccasion, selectedGrades, priceRange, minRating, fabrics]);

  const filteredStyles = useMemo(() => availableTemplates.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.designerName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory || (selectedCategory === 'All' && t.category === 'Men'); 
      const matchesOccasion = selectedOccasion === 'All' || t.occasion === selectedOccasion;
      return matchesSearch && matchesCategory && matchesOccasion;
  }), [searchQuery, selectedCategory, selectedOccasion, availableTemplates]);

  const toggleGrade = (grade: string) => {
    if (selectedGrades.includes(grade)) {
      setSelectedGrades(selectedGrades.filter(g => g !== grade));
    } else {
      setSelectedGrades([...selectedGrades, grade]);
    }
  };

  const handleStyleSelection = (template: ModelTemplate) => {
      setSelectedStyle(template.type);
      setActiveTemplate(template);
      
      // Only reset to placeholder if we are NOT already customizing or we have a placeholder selected.
      // This allows 'See style on MY fabric' workflow.
      if (view !== ViewState.CUSTOMIZE || !selectedFabric || selectedFabric.id === 'default-studio-canvas' || selectedFabric.id === 'placeholder') {
          const placeholderFabric: Fabric = {
              id: 'placeholder',
              name: 'Neutral Base',
              type: 'Senator',
              price: 0,
              grade: 'Standard',
              description: 'Base material for style visualization.',
              imageUrl: template.thumbnailUrl,
              textureUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=400&auto=format&fit=crop&saturation=-100', 
              origin: 'Digital',
              availableMeters: 100,
              rating: 5,
              reviewCount: 0,
              occasion: 'Formal'
          };
          setSelectedFabric(placeholderFabric);
      }
      
      setView(ViewState.CUSTOMIZE);
      showToast(`Visualizing ${template.name}.`);
  };

  const handleAddToCart = (
      fabric: Fabric, 
      meters: number, 
      serviceType: 'fabric_only' | 'tailoring' = 'fabric_only',
      designTemplate?: ModelTemplate | null
  ) => {
      setCart([...cart, { 
          fabricId: fabric.id, 
          meters, 
          serviceType,
          modelStyle: selectedStyle,
          designPrice: designTemplate?.price,
          designName: designTemplate?.name
      }]);
      
      showToast(`Added ${meters} yards of ${fabric.name} ${serviceType === 'tailoring' ? '(+ Tailoring)' : ''}`, 'success');
      
      // Close ordering UI if open
      setIsTailoringModalOpen(false);
      setView(ViewState.MARKETPLACE);
  };

  // ... (NavButton Component and logic remains)
  const NavLink: React.FC<{ item: any }> = ({ item }) => (
    <button
      onClick={() => setView(item.id)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-full cursor-pointer ${
        view === item.id 
          ? 'bg-brand-gold text-white shadow-lg shadow-brand-gold/20' 
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
      }`}
    >
      <div className="flex-shrink-0 w-5 flex justify-center">
        <item.icon className={`w-5 h-5 ${view === item.id ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
      </div>
      <span className="font-bold text-sm truncate">{item.label}</span>
      {item.id === ViewState.CHECKOUT && cart.length > 0 && (
        <span className={`ml-auto w-4 h-4 bg-brand-gold text-white text-[9px] rounded-full flex items-center justify-center font-black shadow-sm border border-white`}>
          {cart.length}
        </span>
      )}
    </button>
  );

  // ... (renderMarketplace, renderProfile, renderContent implementation follows...)
  // Only modifying ViewState.CUSTOMIZE and renderContent function signature slightly to handle new modal

  const renderMarketplace = () => (
    // ... (No changes here, kept for context)
    <div className="h-full flex flex-col overflow-y-auto pb-24 md:pb-0">
       <div className="p-4 md:p-12 pb-0">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-brand-dark dark:text-white">Grand Marketplace</h1>
              <p className="text-gray-500 mt-1 font-medium">
                {marketplaceMode === 'fabrics' 
                  ? `Browse ${filteredFabrics.length} premium fabrics.` 
                  : `Discover ${filteredStyles.length} designer templates.`}
              </p>
            </div>
            
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-full md:w-auto">
                <button onClick={() => setMarketplaceMode('fabrics')} className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${marketplaceMode === 'fabrics' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'}`}><Layers className="w-4 h-4"/> Fabrics</button>
                <button onClick={() => setMarketplaceMode('styles')} className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${marketplaceMode === 'styles' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'}`}><PenTool className="w-4 h-4"/> Styles</button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-[300px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                    <input type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:border-brand-gold text-sm font-medium text-brand-dark dark:text-white"/>
                </div>
                {/* AI Search Trigger */}
                <button 
                  onClick={() => setIsAISearchOpen(true)}
                  className="px-4 py-3 rounded-xl bg-gradient-to-br from-brand-gold to-yellow-600 text-white shadow-lg shadow-brand-gold/30 flex items-center justify-center gap-2 hover:brightness-110 transition-all active:scale-95"
                  title="AI Visual Search"
                >
                    <Sparkles className="w-4 h-4" />
                </button>
                <button onClick={() => setIsFilterOpen(!isFilterOpen)} className={`px-4 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${isFilterOpen ? 'bg-brand-gold text-white border-brand-gold' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 hover:border-brand-gold'}`}>
                    <Filter className="w-4 h-4" />
                </button>
            </div>
         </div>

         {isFilterOpen && (
            <div className="mb-8 p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm animate-slide-down">
                <div className="flex flex-col md:flex-row gap-8">
                    <div className="flex-1 space-y-3">
                        <label className="text-xs font-black uppercase text-gray-400 tracking-widest">Category</label>
                        <div className="flex flex-wrap gap-2">
                            {['All', 'Men', 'Women', 'Ankara', 'Lace', 'Senator', 'Aso-Oke'].map(c => (
                                <button key={c} onClick={() => setSelectedCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${selectedCategory === c ? 'bg-brand-dark text-white border-brand-dark' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>{c}</button>
                            ))}
                        </div>
                    </div>
                    {marketplaceMode === 'fabrics' && (
                        <div className="flex-1 space-y-3">
                            <label className="text-xs font-black uppercase text-gray-400 tracking-widest">Quality Grade</label>
                            <div className="flex flex-wrap gap-2">
                                {['Premium', 'Standard', 'Economy'].map(g => (
                                    <button key={g} onClick={() => toggleGrade(g)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 ${selectedGrades.includes(g) ? 'bg-brand-dark text-white border-brand-dark' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                                        {selectedGrades.includes(g) ? <CheckSquare className="w-3 h-3"/> : <Square className="w-3 h-3"/>} {g}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="flex-1 space-y-3">
                        <label className="text-xs font-black uppercase text-gray-400 tracking-widest">Occasion</label>
                        <div className="relative">
                            <select 
                                value={selectedOccasion} 
                                onChange={(e) => setSelectedOccasion(e.target.value)} 
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-bold text-brand-dark dark:text-white outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all appearance-none cursor-pointer"
                            >
                                {['All', 'Formal', 'Wedding', 'Casual', 'Everyday'].map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
         )}
       </div>

       {marketplaceMode === 'fabrics' ? (
           <div className="px-4 py-8 md:p-12 md:pt-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {filteredFabrics.map(fabric => (
                    <div key={fabric.id} onClick={() => { setSelectedFabric(fabric); setView(ViewState.FABRIC_DETAIL); }} className="group bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all cursor-pointer relative">
                        <div className="aspect-[4/5] overflow-hidden bg-gray-100 dark:bg-gray-900">
                            <img src={fabric.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                            {fabric.grade === 'Premium' && <span className="absolute top-3 left-3 bg-brand-gold text-brand-dark text-[9px] font-black uppercase px-2 py-1 rounded-md shadow-lg">Premium</span>}
                        </div>
                        <div className="p-3 md:p-5">
                            <div className="text-[9px] md:text-[10px] font-black text-brand-gold uppercase tracking-widest mb-1">{fabric.type}</div>
                            <h3 className="font-bold text-brand-dark dark:text-white text-sm md:text-lg mb-1 truncate">{fabric.name}</h3>
                            <div className="flex justify-between items-end mt-2 md:mt-4">
                                <span className="text-sm md:text-xl font-black text-brand-dark dark:text-white">₦{fabric.price.toLocaleString()}</span>
                                <div className="flex items-center gap-1 text-[9px] md:text-[10px] font-bold text-gray-400"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400"/> {fabric.rating}</div>
                            </div>
                        </div>
                    </div>
                ))}
           </div>
       ) : (
           <div className="px-4 py-8 md:p-12 md:pt-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
               {filteredStyles.map(tpl => (
                   <div key={tpl.id} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all flex flex-col">
                       <div className="aspect-[3/2] overflow-hidden bg-gray-100 dark:bg-gray-900 relative">
                           <img src={tpl.thumbnailUrl} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                               <div className="text-white">
                                   <div className="font-bold text-sm md:text-base">{tpl.name}</div>
                                   <div className="text-[8px] md:text-[10px] opacity-80 uppercase tracking-widest">{tpl.designerName}</div>
                               </div>
                           </div>
                       </div>
                       <div className="p-3 md:p-5 flex-1 flex flex-col">
                           <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-2 md:mb-4 flex-1">{tpl.description}</p>
                           <div className="flex items-center justify-between">
                                <span className="font-black text-xs md:text-base text-brand-dark dark:text-white">{tpl.price === 0 ? 'Free' : `₦${tpl.price.toLocaleString()}`}</span>
                                <button 
                                  onClick={() => handleStyleSelection(tpl)}
                                  className="px-3 py-1.5 md:px-4 md:py-2 bg-brand-dark text-white text-[10px] md:text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-1 md:gap-2"
                                >
                                    <Eye className="w-3 h-3" /> <span className="hidden md:inline">Visualize</span>
                                </button>
                           </div>
                       </div>
                   </div>
               ))}
           </div>
       )}
    </div>
  );

  // ... (renderProfile, NavButton)

  const renderProfile = () => {
    // ... (Keep existing code)
    if (!currentUser) return null;
    return (
      <div className="h-full overflow-y-auto animate-slide-up pb-24 md:pb-0">
        <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-brand-dark text-white rounded-full flex items-center justify-center text-4xl font-serif font-bold shadow-xl border-4 border-white dark:border-gray-800">
                        {currentUser.name.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-3xl font-serif font-bold text-brand-dark dark:text-white">{currentUser.name}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="px-3 py-1 bg-brand-gold/20 text-brand-gold text-[10px] font-black uppercase tracking-widest rounded-full">{currentUser.role} Account</span>
                            <span className="text-sm text-gray-500">{currentUser.email}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden min-h-[500px]">
                <div className="flex border-b border-gray-100 dark:border-gray-700 p-6 gap-6 overflow-x-auto">
                   {currentUser.role === 'BUYER' && (
                       <>
                           <button onClick={() => setActiveProfileTab('orders')} className={`flex-shrink-0 pb-2 px-2 text-sm font-bold uppercase tracking-widest transition-all ${activeProfileTab === 'orders' ? 'border-b-2 border-brand-gold text-brand-dark dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}>My Orders</button>
                           <button onClick={() => setActiveProfileTab('measurements')} className={`flex-shrink-0 pb-2 px-2 text-sm font-bold uppercase tracking-widest transition-all ${activeProfileTab === 'measurements' ? 'border-b-2 border-brand-gold text-brand-dark dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}>Body Profile</button>
                           <button onClick={() => setActiveProfileTab('favorites')} className={`flex-shrink-0 pb-2 px-2 text-sm font-bold uppercase tracking-widest transition-all ${activeProfileTab === 'favorites' ? 'border-b-2 border-brand-gold text-brand-dark dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}>Wishlist</button>
                       </>
                   )}
                   {currentUser.role === 'SELLER' && (
                        <>
                            <button onClick={() => setActiveProfileTab('business')} className={`flex-shrink-0 pb-2 px-2 text-sm font-bold uppercase tracking-widest transition-all ${activeProfileTab === 'business' ? 'border-b-2 border-brand-gold text-brand-dark dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}>Business Profile</button>
                        </>
                   )}
                   
                   <button onClick={toggleTheme} className="ml-auto flex items-center gap-2 text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors pb-2">
                       <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
                       {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                   </button>
                </div>

                <div className="p-8 bg-gray-50 dark:bg-gray-900/50 min-h-[400px]">
                    {activeProfileTab === 'measurements' && <MeasurementForm />}
                    {activeProfileTab === 'orders' && (
                        <div className="space-y-4">
                            {orders.length === 0 ? (
                                <div className="text-center py-12 text-gray-400">No orders placed yet.</div>
                            ) : (
                                orders.map(order => (
                                    <div key={order.id} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-brand-gold/10 rounded-full text-brand-gold"><Package className="w-6 h-6"/></div>
                                            <div>
                                                <div className="font-bold text-brand-dark dark:text-white">Order #{order.id}</div>
                                                <div className="text-xs text-gray-500">{order.date} • {order.items.length} Items</div>
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col md:items-end">
                                            <div className="font-black text-brand-dark dark:text-white text-lg">₦{order.total.toLocaleString()}</div>
                                            <div className={`text-[10px] font-black uppercase px-2 py-1 rounded-md inline-block mt-1 ${
                                                order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                                order.status === 'Processing' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                                            }`}>{order.status}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                    {activeProfileTab === 'business' && (
                        <div className="max-w-2xl mx-auto space-y-6">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700">
                                <h3 className="font-bold text-lg mb-4 text-brand-dark dark:text-white">Store Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase">Shop Name</label>
                                        <input value={sellerForm.shopName} onChange={e => setSellerForm({...sellerForm, shopName: e.target.value})} className="w-full mt-1 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase">Phone Contact</label>
                                        <input value={sellerForm.phoneNumber} onChange={e => setSellerForm({...sellerForm, phoneNumber: e.target.value})} className="w-full mt-1 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase">Business Address</label>
                                        <input value={sellerForm.address} onChange={e => setSellerForm({...sellerForm, address: e.target.value})} className="w-full mt-1 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button onClick={handleUpdateSellerProfile} className="bg-brand-dark text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center gap-2">
                                    <Save className="w-4 h-4" /> Save Changes
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    );
  };

  const NavButton: React.FC<{ icon: any, label: string, view: ViewState, isMain?: boolean, badge?: number }> = ({ icon: Icon, label, view: targetView, isMain, badge }) => (
      <button 
        onClick={() => setView(targetView)}
        className={`flex flex-col items-center justify-center gap-1 relative ${view === targetView ? 'text-brand-dark dark:text-white' : 'text-gray-400'}`}
      >
        <div className={`flex items-center justify-center ${isMain ? 'w-14 h-14 bg-brand-dark text-brand-gold rounded-full shadow-lg border-4 border-white dark:border-gray-900 -mt-8 mb-1' : ''}`}>
           <Icon className={isMain ? 'w-6 h-6' : 'w-6 h-6'} />
        </div>
        {!isMain && <span className="text-[10px] font-bold">{label}</span>}
        {badge ? (
           <div className="absolute top-0 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white dark:border-gray-900">
             {badge}
           </div>
        ) : null}
      </button>
  );

  const renderContent = () => {
      if (!currentUser) return <AuthScreen onAuthenticate={handleAuth} />;

      switch (view) {
          case ViewState.HOME:
              return (
                  <div className="h-full overflow-y-auto pb-24 md:pb-0">
                      <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-12">
                          <div className="bg-brand-dark rounded-[2.5rem] p-8 md:p-16 text-white relative overflow-hidden shadow-2xl">
                              <div className="relative z-10 max-w-xl">
                                  <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-brand-gold font-black uppercase tracking-widest text-xs mb-6 border border-white/20">New Collection 2024</div>
                                  <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 leading-tight">Elevate Your <br/><span className="text-brand-gold">Native Style.</span></h1>
                                  <p className="text-lg text-gray-300 mb-8 leading-relaxed">Discover authentic fabrics from top sellers and visualize your perfect outfit with our AI-powered design studio.</p>
                                  <div className="flex flex-wrap gap-4">
                                      <button onClick={() => setView(ViewState.MARKETPLACE)} className="bg-brand-gold text-brand-dark px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg active:scale-95">Shop Fabrics</button>
                                      <button onClick={() => setView(ViewState.CUSTOMIZE)} className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-white/20 transition-all active:scale-95">Design Studio</button>
                                  </div>
                              </div>
                              <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-black/50 to-transparent z-0"></div>
                              <img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?q=80&w=1000&auto=format&fit=crop" className="absolute right-0 top-0 h-full w-2/3 object-cover opacity-60 mix-blend-overlay" />
                          </div>

                          {/* Trending Section */}
                          <div>
                              <div className="flex justify-between items-end mb-8">
                                  <div>
                                      <h2 className="text-3xl font-serif font-bold text-brand-dark dark:text-white">Trending Fabrics</h2>
                                      <p className="text-gray-500 mt-2">Popular picks this week</p>
                                  </div>
                                  <button onClick={() => setView(ViewState.MARKETPLACE)} className="text-brand-dark dark:text-white font-bold text-sm uppercase tracking-widest hover:underline decoration-2 underline-offset-4">View All</button>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                  {fabrics.slice(0, 4).map(fabric => (
                                      <div key={fabric.id} onClick={() => { setSelectedFabric(fabric); setView(ViewState.FABRIC_DETAIL); }} className="group cursor-pointer">
                                          <div className="aspect-[3/4] rounded-2xl overflow-hidden mb-3 relative">
                                              <img src={fabric.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                                          </div>
                                          <div className="text-xs font-black text-brand-gold uppercase tracking-widest mb-1">{fabric.type}</div>
                                          <h3 className="font-bold text-brand-dark dark:text-white truncate">{fabric.name}</h3>
                                          <div className="text-sm text-gray-500">₦{fabric.price.toLocaleString()}</div>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      </div>
                  </div>
              );

          case ViewState.MARKETPLACE:
              return renderMarketplace();

          case ViewState.FABRIC_DETAIL:
              return selectedFabric ? (
                  <div className="h-full overflow-y-auto pb-24 md:pb-0">
                    <FabricDetail 
                      fabric={selectedFabric} 
                      currentUser={currentUser}
                      onBack={() => setView(ViewState.MARKETPLACE)} 
                      onAddToCart={handleAddToCart}
                      onVisualize={() => { setView(ViewState.CUSTOMIZE); }}
                      onViewSeller={(id) => { setSelectedSellerId(id); setView(ViewState.SELLER_PROFILE); }}
                    />
                  </div>
              ) : renderMarketplace();

          case ViewState.SELLER_PROFILE:
              return selectedSellerId ? (
                <div className="h-full overflow-y-auto pb-24 md:pb-0">
                  <SellerProfile 
                    sellerId={selectedSellerId}
                    onBack={() => setView(ViewState.MARKETPLACE)}
                    onFabricSelect={(f) => { setSelectedFabric(f); setView(ViewState.FABRIC_DETAIL); }}
                    onChat={() => {
                        // Logic to open chat with this seller
                        setIsChatOpen(true); 
                    }}
                  />
                </div>
              ) : renderMarketplace();

          case ViewState.CUSTOMIZE:
              return (
                  <div className="h-full flex flex-col md:flex-row bg-gray-100 dark:bg-gray-900">
                      <div className={`relative transition-all duration-500 ease-in-out ${isStudioExpanded ? 'h-[25vh] md:h-full md:w-[30%]' : 'h-[60vh] md:h-full md:w-[70%]'}`}>
                          <ThreeDViewer 
                              textureUrl={selectedFabric ? selectedFabric.textureUrl : DEFAULT_FABRIC.textureUrl} 
                              styleType={selectedStyle}
                          />
                          {/* Overlay Controls for Desktop */}
                          <div className="absolute top-6 left-6 z-10 hidden md:block">
                              <button onClick={() => setView(ViewState.MARKETPLACE)} className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-bold text-gray-700 hover:bg-white hover:text-brand-dark transition-all shadow-sm">
                                  <ArrowLeft className="w-4 h-4" /> Exit Studio
                              </button>
                          </div>
                          
                          {/* Fabric/Order Overlay */}
                          {selectedFabric && (
                              <div className="absolute bottom-6 left-6 right-6 md:right-auto md:min-w-[320px] bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg z-10 animate-slide-up border border-white/50">
                                  <div className="flex items-center gap-4 mb-4">
                                      <img src={selectedFabric.imageUrl} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                                      <div className="flex-1 min-w-0">
                                          <div className="text-[10px] font-black uppercase text-brand-gold tracking-widest">Active Fabric</div>
                                          <div className="font-bold text-sm text-brand-dark truncate">{selectedFabric.name}</div>
                                      </div>
                                  </div>
                                  <div className="flex gap-2">
                                      {/* Only show 'Buy Fabric' if it's a real fabric */}
                                      {selectedFabric.id !== 'default-studio-canvas' && selectedFabric.id !== 'placeholder' && (
                                          <button 
                                            onClick={() => handleAddToCart(selectedFabric, 4)} 
                                            className="flex-1 py-3 bg-gray-100 text-brand-dark text-xs font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                          >
                                              Buy Fabric Only
                                          </button>
                                      )}
                                      <button 
                                        onClick={() => setIsTailoringModalOpen(true)}
                                        className="flex-1 py-3 bg-brand-dark text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                                      >
                                          <Scissors className="w-4 h-4 text-brand-gold"/> Book Tailor
                                      </button>
                                  </div>
                              </div>
                          )}
                      </div>
                      
                      <div className={`bg-white dark:bg-gray-900 shadow-2xl z-20 flex flex-col transition-all duration-500 ease-in-out border-l border-gray-100 dark:border-gray-800 ${isStudioExpanded ? 'h-[75vh] md:h-full md:w-[70%]' : 'h-[40vh] md:h-full md:w-[30%]'}`}>
                          <AIStylist 
                              fabric={selectedFabric || DEFAULT_FABRIC}
                              allFabrics={fabrics}
                              onSelectStyle={setSelectedStyle}
                              onSelectTemplate={(tpl) => {
                                  if (tpl) handleStyleSelection(tpl);
                              }}
                              onSelectFabric={setSelectedFabric}
                              currentUser={currentUser}
                              isExpanded={isStudioExpanded}
                              onToggleExpand={() => setIsStudioExpanded(!isStudioExpanded)}
                          />
                      </div>
                  </div>
              );

          case ViewState.CHECKOUT:
              return (
                  <div className="h-full overflow-y-auto pb-24 md:pb-0">
                    <Checkout 
                      cart={cart}
                      fabrics={fabrics}
                      onRemove={(idx) => {
                          const newCart = [...cart];
                          newCart.splice(idx, 1);
                          setCart(newCart);
                      }}
                      onUpdateYardage={(idx, yards) => {
                          const newCart = [...cart];
                          newCart[idx].meters = yards;
                          setCart(newCart);
                      }}
                      onBack={() => setView(ViewState.MARKETPLACE)}
                      onProceedToPayment={() => setIsPaymentOpen(true)}
                    />
                  </div>
              );

          case ViewState.PROFILE:
              return renderProfile();

          case ViewState.SELLER_DASHBOARD:
              return (
                  <div className="h-full flex flex-col overflow-y-auto pb-24 md:pb-0 p-6 md:p-12">
                      <div className="flex justify-between items-center mb-8">
                          <div>
                              <h1 className="text-3xl font-serif font-bold text-brand-dark dark:text-white">Seller Dashboard</h1>
                              <p className="text-gray-500">Manage your inventory and orders.</p>
                          </div>
                          <button onClick={() => { setFabricToEdit(null); setIsAddFabricOpen(true); }} className="bg-brand-dark text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-all shadow-lg active:scale-95">
                              <Plus className="w-5 h-5" /> List New Item
                          </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Total Revenue</div>
                              <div className="text-3xl font-black text-brand-dark dark:text-white">₦{sellerStats.revenue.toLocaleString()}</div>
                          </div>
                          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Active Orders</div>
                              <div className="text-3xl font-black text-brand-dark dark:text-white">{sellerStats.activeOrders}</div>
                          </div>
                          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Inventory Count</div>
                              <div className="text-3xl font-black text-brand-dark dark:text-white">{sellerInventory.length}</div>
                          </div>
                          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                              <div className="text-gray-500 text-xs font-black uppercase tracking-widest mb-2">Store Rating</div>
                              <div className="text-3xl font-black text-brand-dark dark:text-white flex items-center gap-2">
                                  {sellerStats.rating} <Star className="w-5 h-5 text-brand-gold fill-current" />
                              </div>
                          </div>
                      </div>

                      <h3 className="text-xl font-bold text-brand-dark dark:text-white mb-6">Inventory Management</h3>
                      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                          <div className="overflow-x-auto">
                              <table className="w-full text-left">
                                  <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs font-black uppercase text-gray-500 tracking-widest">
                                      <tr>
                                          <th className="p-6">Product</th>
                                          <th className="p-6">Price</th>
                                          <th className="p-6">Stock</th>
                                          <th className="p-6">Status</th>
                                          <th className="p-6 text-right">Actions</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                      {sellerInventory.map(item => (
                                          <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                              <td className="p-6 flex items-center gap-4">
                                                  <img src={item.imageUrl} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                                                  <div>
                                                      <div className="font-bold text-brand-dark dark:text-white">{item.name}</div>
                                                      <div className="text-xs text-gray-400">{item.type}</div>
                                                  </div>
                                              </td>
                                              <td className="p-6 font-medium dark:text-gray-300">₦{item.price.toLocaleString()}</td>
                                              <td className="p-6 font-medium dark:text-gray-300">{item.availableMeters} yds</td>
                                              <td className="p-6">
                                                  <span className="bg-green-100 text-green-700 text-[10px] font-black uppercase px-2 py-1 rounded-full">Active</span>
                                              </td>
                                              <td className="p-6 text-right">
                                                  <div className="flex items-center justify-end gap-2">
                                                      <button onClick={() => handleEditFabricClick(item)} className="p-2 text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors"><Edit2 className="w-4 h-4"/></button>
                                                      <button onClick={() => handleDeleteFabric(item.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4"/></button>
                                                  </div>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  </div>
              );

          default:
              return renderMarketplace();
      }
  };

  return (
    <div className={`h-screen flex flex-col md:flex-row bg-white dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-100 overflow-hidden transition-colors duration-300`}>
       {/* Sidebar Navigation (Desktop) */}
       {currentUser && (
           <div className={`
                hidden md:flex flex-col
                w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 relative z-40
            `}>
                <div className="p-6 flex flex-col h-full">
                    <div className="flex items-center gap-2 font-serif font-bold text-xl text-brand-dark dark:text-white mb-10">
                        <div className="w-8 h-8 bg-brand-dark text-white rounded-lg flex items-center justify-center">F</div> Fabric&Stitch
                    </div>

                    <div className="space-y-2 flex-1">
                        <NavLink item={{ id: ViewState.HOME, label: 'Home', icon: Home }} />
                        <NavLink item={{ id: ViewState.MARKETPLACE, label: 'Marketplace', icon: Store }} />
                        <NavLink item={{ id: ViewState.CUSTOMIZE, label: 'Design Studio', icon: Wand2 }} />
                        {currentUser.role === 'BUYER' && <NavLink item={{ id: ViewState.CHECKOUT, label: 'My Bag', icon: ShoppingBag }} />}
                        
                        <div className="pt-6 pb-2">
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 mb-2">Account</div>
                            <NavLink item={{ id: ViewState.PROFILE, label: 'Profile', icon: UserIcon }} />
                        </div>

                        {/* Role Specific Links */}
                        {currentUser.role === 'SELLER' && (
                            <div className="pt-2">
                                <div className="text-[10px] font-black text-brand-gold uppercase tracking-widest px-4 mb-2">Seller Center</div>
                                <NavLink item={{ id: ViewState.SELLER_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard }} />
                            </div>
                        )}
                        {currentUser.role === 'DESIGNER' && (
                            <div className="pt-2">
                                <div className="text-[10px] font-black text-brand-gold uppercase tracking-widest px-4 mb-2">Designer Portal</div>
                                <NavLink item={{ id: ViewState.DESIGNER_DASHBOARD, label: 'Studio', icon: PenTool }} />
                            </div>
                        )}
                        {currentUser.role === 'TAILOR' && (
                            <div className="pt-2">
                                <div className="text-[10px] font-black text-brand-gold uppercase tracking-widest px-4 mb-2">Tailor Hub</div>
                                <NavLink item={{ id: ViewState.TAILOR_DASHBOARD, label: 'Atelier', icon: Scissors }} />
                            </div>
                        )}
                    </div>

                    <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-3 p-2 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-serif font-bold text-brand-dark dark:text-white">
                                {currentUser.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-sm truncate dark:text-white">{currentUser.name}</div>
                                <div className="text-xs text-gray-500 truncate">{currentUser.email}</div>
                            </div>
                        </div>
                        <button onClick={() => setIsLogoutModalOpen(true)} className="flex items-center gap-3 px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg w-full transition-colors text-sm font-bold">
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                    </div>
                </div>
            </div>
       )}

       {/* Mobile Top Bar (No Sidebar Toggle) */}
       {currentUser && (
           <div className="md:hidden p-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 z-50">
                <div className="flex items-center gap-2 font-serif font-bold text-xl text-brand-dark dark:text-white">
                    <div className="w-8 h-8 bg-brand-dark text-white rounded-lg flex items-center justify-center">F</div> Fabric&Stitch
                </div>
                <button onClick={() => setIsLogoutModalOpen(true)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <LogOut className="w-5 h-5"/>
                </button>
           </div>
       )}

       {/* Main Content Area */}
       <main className="flex-1 relative overflow-hidden">
          {renderContent()}
       </main>

       {/* Mobile Bottom Navigation */}
       {currentUser && (
           <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex justify-around items-center py-3 z-50 px-4 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
               <NavButton icon={Home} label="Home" view={ViewState.HOME} />
               <NavButton icon={Store} label="Shop" view={ViewState.MARKETPLACE} />
               <NavButton icon={Wand2} label="Studio" view={ViewState.CUSTOMIZE} isMain />
               {currentUser.role === 'BUYER' ? (
                   <NavButton icon={ShoppingBag} label="Bag" view={ViewState.CHECKOUT} badge={cart.length} />
               ) : (
                   <NavButton icon={LayoutDashboard} label="Dash" view={
                       currentUser.role === 'SELLER' ? ViewState.SELLER_DASHBOARD :
                       currentUser.role === 'TAILOR' ? ViewState.TAILOR_DASHBOARD : ViewState.DESIGNER_DASHBOARD
                   } />
               )}
               <NavButton icon={UserIcon} label="Profile" view={ViewState.PROFILE} />
           </div>
       )}

        {/* Global Overlays */}
        {currentUser && (
            <>
                <ChatWidget currentUser={currentUser} isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
                <LiveAssistant />
                {/* Floating Chat Button */}
                {!isChatOpen && (
                    <button 
                        onClick={() => setIsChatOpen(true)} 
                        className="fixed bottom-20 right-4 md:bottom-6 md:right-24 z-50 w-12 h-12 bg-brand-dark text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                    >
                        <MessageCircle className="w-6 h-6" />
                    </button>
                )}
            </>
        )}
        
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        
        <PaymentModal 
            amount={getCartTotal()} 
            isOpen={isPaymentOpen} 
            onClose={() => setIsPaymentOpen(false)} 
            onSuccess={() => {
                setIsPaymentOpen(false);
                
                // Record the order
                if (currentUser) {
                    // Map CartItem[] to OrderItem[]
                    const orderItems: OrderItem[] = cart.map(item => {
                        const fabric = fabrics.find(f => f.id === item.fabricId);
                        return {
                            fabricId: item.fabricId,
                            meters: item.meters,
                            pricePerMeter: fabric ? fabric.price : 0,
                            serviceType: item.serviceType,
                            modelStyle: item.modelStyle,
                            fabricName: fabric ? fabric.name : 'Unknown Item',
                            designPrice: item.designPrice,
                            designName: item.designName
                        };
                    });

                    const newOrder: Order = {
                        id: `ORD-${Math.floor(Math.random() * 10000)}`,
                        userId: currentUser.id,
                        items: orderItems,
                        total: getCartTotal(),
                        date: new Date().toLocaleDateString(),
                        status: 'Processing',
                        createdAt: new Date().toISOString()
                    };
                    StorageService.addOrder(newOrder);
                    refreshData();
                }
                
                setCart([]);
                setView(ViewState.MARKETPLACE);
                showToast("Order placed successfully!", "success");
            }}
        />

        <AddFabricModal 
            isOpen={isAddFabricOpen} 
            onClose={() => { setIsAddFabricOpen(false); setFabricToEdit(null); }}
            initialData={fabricToEdit}
            onAdd={handleAddOrEditFabric}
        />

        <AddStyleModal
            isOpen={isAddStyleOpen}
            onClose={() => { setIsAddStyleOpen(false); setStyleToEdit(null); }}
            initialData={styleToEdit}
            onSave={handleAddOrEditStyle}
        />

        <TailoringOrderModal
            isOpen={isTailoringModalOpen}
            onClose={() => setIsTailoringModalOpen(false)}
            fabric={selectedFabric}
            styleType={selectedStyle}
            template={activeTemplate}
            onConfirm={(yards) => {
                if (selectedFabric) {
                    handleAddToCart(selectedFabric, yards, 'tailoring', activeTemplate);
                }
            }}
        />

        <AISearchModal
            isOpen={isAISearchOpen}
            onClose={() => setIsAISearchOpen(false)}
            fabrics={fabrics}
            styles={availableTemplates}
            onSelectFabric={(f) => {
                setSelectedFabric(f);
                setView(ViewState.FABRIC_DETAIL);
            }}
            onSelectStyle={(s) => {
                handleStyleSelection(s);
            }}
        />

        {/* Logout Modal */}
        {isLogoutModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
                    <h3 className="text-xl font-bold mb-2 text-brand-dark dark:text-white">Sign Out?</h3>
                    <p className="text-gray-500 mb-6">Are you sure you want to end your session?</p>
                    <div className="flex gap-4">
                        <button onClick={() => setIsLogoutModalOpen(false)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl font-bold text-gray-700 dark:text-gray-300">Cancel</button>
                        <button onClick={handleLogout} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold">Sign Out</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default App;