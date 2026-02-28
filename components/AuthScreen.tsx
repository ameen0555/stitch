import React, { useState } from 'react';
import { User, UserRole } from '../types';
// Added AlertCircle to fixed missing import error
import { Mail, Lock, User as UserIcon, ArrowRight, ShoppingBag, Scissors, Package, Loader2, Info, AlertCircle, PenTool } from 'lucide-react';

interface AuthScreenProps {
  onAuthenticate: (user: User, isNew: boolean) => Promise<string | null>; // Returns error message or null if success
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticate }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('BUYER');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Construct user object
    const user: User = {
        id: isSignUp ? `usr-${Date.now()}` : '', // ID assigned on creation for new users
        name: isSignUp ? name : '',
        email: email.trim(),
        role: isSignUp ? selectedRole : 'BUYER', // Role irrelevant for login, handled by backend lookup
        password: password,
        phoneNumber: "", // Empty as requested for new signups
        address: "" // Empty as requested for new signups
    };

    try {
        const errorMessage = await onAuthenticate(user, isSignUp);
        if (errorMessage) {
            setError(errorMessage);
        }
    } catch (err) {
        setError("An unexpected error occurred.");
    } finally {
        setLoading(false);
    }
  };

  const fillDemoCreds = (emailVal: string) => {
    setEmail(emailVal);
    setPassword('password');
    setIsSignUp(false);
  };

  return (
    <div className="h-full flex bg-white font-sans">
      {/* Left Side - Visual (Fixed) */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-dark relative overflow-hidden flex-col justify-between p-12 text-white h-full">
        <div className="z-10">
           <div className="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center text-white font-serif font-bold text-xl mb-6">F</div>
           <h1 className="text-5xl font-serif font-bold leading-tight mb-4">
             Tailored to <br/> <span className="text-brand-gold">Perfection.</span>
           </h1>
           <p className="text-gray-400 text-lg max-w-md">
             Join the premier marketplace for authentic native fabrics and professional tailoring services.
           </p>
        </div>

        <div className="z-10 space-y-4">
           <div className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/10">
              <div className="w-10 h-10 rounded-full bg-brand-gold flex items-center justify-center">
                 <ShoppingBag className="w-5 h-5 text-brand-dark" />
              </div>
              <div>
                 <div className="font-bold">Premium Fabrics</div>
                 <div className="text-xs text-gray-400">Source authentic materials</div>
              </div>
           </div>
           <div className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/10">
              <div className="w-10 h-10 rounded-full bg-brand-gold flex items-center justify-center">
                 <Scissors className="w-5 h-5 text-brand-dark" />
              </div>
              <div>
                 <div className="font-bold">Expert Tailoring</div>
                 <div className="text-xs text-gray-400">Book measured sessions</div>
              </div>
           </div>
        </div>

        {/* Abstract shapes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-brand-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      </div>

      {/* Right Side - Form (Scrollable) */}
      <div className="w-full lg:w-1/2 h-full bg-gray-50 overflow-y-auto">
         <div className="min-h-full flex items-center justify-center p-8">
             <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100">
                <div className="text-center mb-10">
                   <h2 className="text-3xl font-serif font-bold text-brand-dark mb-2">
                     {isSignUp ? 'Create an Account' : 'Welcome Back'}
                   </h2>
                   <p className="text-gray-500 text-sm font-medium">
                     {isSignUp ? 'Choose your role and start your journey.' : 'Enter your details to access your account.'}
                   </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-center gap-3 font-bold">
                        <AlertCircle className="w-5 h-5" /> {error}
                    </div>
                )}

                {!isSignUp && (
                  <div className="mb-8 p-5 bg-blue-50 rounded-2xl border border-blue-100 text-xs text-blue-900">
                    <div className="flex items-center gap-2 font-black mb-3 text-blue-800 uppercase tracking-wider">
                      <Info className="w-4 h-4" /> Quick Demo Login:
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-blue-100 cursor-pointer hover:border-brand-gold transition-all" onClick={() => fillDemoCreds('buyer@demo.com')}>
                        <span className="font-bold">Buyer: <span className="text-blue-600">buyer@demo.com</span></span>
                        <span className="text-brand-gold font-black">SELECT</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-blue-100 cursor-pointer hover:border-brand-gold transition-all" onClick={() => fillDemoCreds('seller@demo.com')}>
                        <span className="font-bold">Seller: <span className="text-blue-600">seller@demo.com</span></span>
                        <span className="text-brand-gold font-black">SELECT</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-blue-100 cursor-pointer hover:border-brand-gold transition-all" onClick={() => fillDemoCreds('designer@demo.com')}>
                        <span className="font-bold">Designer: <span className="text-blue-600">designer@demo.com</span></span>
                        <span className="text-brand-gold font-black">SELECT</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-white rounded-lg border border-blue-100 cursor-pointer hover:border-brand-gold transition-all" onClick={() => fillDemoCreds('tailor@demo.com')}>
                        <span className="font-bold">Tailor: <span className="text-blue-600">tailor@demo.com</span></span>
                        <span className="text-brand-gold font-black">SELECT</span>
                      </div>
                    </div>
                    <div className="mt-3 text-blue-600/70 font-bold">Password for all: <span className="text-blue-900">password</span></div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                   
                   {isSignUp && (
                     <div className="animate-fade-in">
                        <label className="block text-sm font-black text-brand-dark uppercase mb-1.5 tracking-tight">Full Name</label>
                        <div className="relative">
                           <UserIcon className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                           <input 
                             type="text" 
                             required
                             value={name}
                             onChange={(e) => setName(e.target.value)}
                             className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl bg-white text-brand-dark focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all font-medium"
                             placeholder="e.g. Chinedu Nnamdi"
                           />
                        </div>
                     </div>
                   )}

                   <div>
                      <label className="block text-sm font-black text-brand-dark uppercase mb-1.5 tracking-tight">Email Address</label>
                      <div className="relative">
                         <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                         <input 
                           type="email" 
                           required
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl bg-white text-brand-dark focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all font-medium"
                           placeholder="name@example.com"
                         />
                      </div>
                   </div>

                   <div>
                      <label className="block text-sm font-black text-brand-dark uppercase mb-1.5 tracking-tight">Secret Password</label>
                      <div className="relative">
                         <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                         <input 
                           type="password" 
                           required
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                           className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-xl bg-white text-brand-dark focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all font-medium"
                           placeholder="••••••••"
                         />
                      </div>
                   </div>

                   {/* Role Selection for Sign Up */}
                   {isSignUp && (
                     <div className="pt-4 animate-slide-up">
                        <label className="block text-sm font-black text-brand-dark uppercase mb-4 tracking-tight">Join as a:</label>
                        <div className="grid grid-cols-2 gap-3">
                           <button
                             type="button" 
                             onClick={() => setSelectedRole('BUYER')}
                             className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedRole === 'BUYER' ? 'border-brand-gold bg-brand-cream/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                           >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${selectedRole === 'BUYER' ? 'bg-brand-gold text-white' : 'bg-gray-100 text-gray-500'}`}>
                                 <ShoppingBag className="w-4 h-4" />
                              </div>
                              <div className="text-center">
                                 <div className={`font-black text-xs ${selectedRole === 'BUYER' ? 'text-brand-dark' : 'text-gray-700'}`}>Buyer</div>
                              </div>
                              {selectedRole === 'BUYER' && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-gold"></div>}
                           </button>

                           <button
                             type="button" 
                             onClick={() => setSelectedRole('SELLER')}
                             className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedRole === 'SELLER' ? 'border-brand-gold bg-brand-cream/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                           >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${selectedRole === 'SELLER' ? 'bg-brand-gold text-white' : 'bg-gray-100 text-gray-500'}`}>
                                 <Package className="w-4 h-4" />
                              </div>
                              <div className="text-center">
                                 <div className={`font-black text-xs ${selectedRole === 'SELLER' ? 'text-brand-dark' : 'text-gray-700'}`}>Seller</div>
                              </div>
                              {selectedRole === 'SELLER' && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-gold"></div>}
                           </button>

                           <button
                             type="button" 
                             onClick={() => setSelectedRole('DESIGNER')}
                             className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedRole === 'DESIGNER' ? 'border-brand-gold bg-brand-cream/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                           >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${selectedRole === 'DESIGNER' ? 'bg-brand-gold text-white' : 'bg-gray-100 text-gray-500'}`}>
                                 <PenTool className="w-4 h-4" />
                              </div>
                              <div className="text-center">
                                 <div className={`font-black text-xs ${selectedRole === 'DESIGNER' ? 'text-brand-dark' : 'text-gray-700'}`}>Designer</div>
                              </div>
                              {selectedRole === 'DESIGNER' && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-gold"></div>}
                           </button>

                           <button
                             type="button" 
                             onClick={() => setSelectedRole('TAILOR')}
                             className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedRole === 'TAILOR' ? 'border-brand-gold bg-brand-cream/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                           >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${selectedRole === 'TAILOR' ? 'bg-brand-gold text-white' : 'bg-gray-100 text-gray-500'}`}>
                                 <Scissors className="w-4 h-4" />
                              </div>
                              <div className="text-center">
                                 <div className={`font-black text-xs ${selectedRole === 'TAILOR' ? 'text-brand-dark' : 'text-gray-700'}`}>Tailor</div>
                              </div>
                              {selectedRole === 'TAILOR' && <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-gold"></div>}
                           </button>
                        </div>
                     </div>
                   )}

                   <button 
                     type="submit"
                     disabled={loading}
                     className="w-full py-4 bg-brand-dark text-white font-black rounded-2xl hover:bg-gray-800 transition-all shadow-xl flex items-center justify-center gap-2 mt-8 disabled:opacity-70 active:scale-[0.98]"
                   >
                     {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-brand-gold" />
                     ) : (
                        <>
                           {isSignUp ? 'Launch Account' : 'Secure Sign In'} <ArrowRight className="w-5 h-5" />
                        </>
                     )}
                   </button>
                </form>

                <div className="mt-8 text-center text-sm text-gray-600 font-medium">
                   {isSignUp ? 'Already a member?' : "Don't have an account yet?"}
                   <button 
                     onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                     className="ml-2 font-black text-brand-gold hover:text-brand-accent transition-colors"
                   >
                      {isSignUp ? 'Sign In Instead' : 'Create One Now'}
                   </button>
                </div>
             </div>
         </div>
      </div>
    </div>
  );
};

export default AuthScreen;