
import React, { useState } from 'react';
import { Lock, CreditCard, Loader2, ShieldCheck, X } from 'lucide-react';

interface PaymentModalProps {
  amount: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ amount, isOpen, onClose, onSuccess }) => {
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'card' | 'pin' | 'success'>('card');

  if (!isOpen) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    // Simulate network request
    setTimeout(() => {
        setProcessing(false);
        setStep('success');
        setTimeout(() => {
            onSuccess();
            setStep('card'); // Reset for next time
        }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-brand-dark text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-gold" />
                <span className="font-bold">Secure Checkout</span>
            </div>
            <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-6">
            <div className="mb-6 text-center">
                <p className="text-gray-500 text-sm">Total Amount to Pay</p>
                <h2 className="text-3xl font-bold text-brand-dark">₦{amount.toLocaleString()}</h2>
            </div>

            {step === 'card' && (
                <form onSubmit={handlePay} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Card Number</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                            <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold outline-none font-mono" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Expiry</label>
                            <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold outline-none font-mono" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">CVV</label>
                            <input type="text" placeholder="123" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold outline-none font-mono" required />
                        </div>
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={processing}
                        className="w-full py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2 mt-4"
                    >
                        {processing ? <Loader2 className="w-5 h-5 animate-spin"/> : <Lock className="w-4 h-4" />}
                        {processing ? 'Processing Payment...' : `Pay ₦${amount.toLocaleString()}`}
                    </button>
                    
                    <div className="flex justify-center items-center gap-4 mt-4 opacity-50 grayscale">
                         {/* Simple visual placeholders for card brands */}
                         <div className="h-6 w-10 bg-blue-900 rounded"></div>
                         <div className="h-6 w-10 bg-red-600 rounded"></div>
                         <div className="h-6 w-10 bg-orange-500 rounded"></div>
                    </div>
                </form>
            )}

            {step === 'success' && (
                <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <ShieldCheck className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Payment Successful!</h3>
                    <p className="text-gray-500 mt-2">Redirecting to your order confirmation...</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
