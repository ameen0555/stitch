
import React, { useState } from 'react';
import { Ruler, Calendar, CheckCircle } from 'lucide-react';
import { TailorJob } from '../types';

interface MeasurementFormProps {
  onBookTailor?: (jobDetails: Omit<TailorJob, 'id' | 'status'>) => void;
}

const MeasurementForm: React.FC<MeasurementFormProps> = ({ onBookTailor }) => {
  const [mode, setMode] = useState<'self' | 'book'>('self');
  const [submitted, setSubmitted] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    location: '',
    date: '',
    time: 'Morning (9AM - 12PM)',
    gender: 'male',
    neck: '',
    shoulder: '',
    chest: '',
    waist: '',
    hips: '',
    sleeve: '',
    length: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'self') {
      const measurementFields = ['neck', 'shoulder', 'chest', 'waist', 'hips', 'sleeve', 'length'];
      for (const field of measurementFields) {
        const val = parseFloat(formData[field as keyof typeof formData]);
        if (val < 0) {
          alert(`Measurement for ${field} cannot be negative.`);
          return;
        }
      }
    }
    
    if (mode === 'book' && onBookTailor) {
      if (!formData.location || !formData.date) {
        alert("Please fill in all booking details.");
        return;
      }

      onBookTailor({
        customerName: "Client", // Placeholder
        serviceType: 'measurement',
        date: formData.date,
        location: formData.location
      });
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-green-50 rounded-2xl border border-green-100 animate-fade-in">
        <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
        <h3 className="text-2xl font-serif font-bold text-brand-dark">Profile Updated!</h3>
        <p className="text-gray-600 font-medium mt-2">
          {mode === 'self' 
            ? "Your measurements have been securely saved." 
            : "Your tailor booking request has been dispatched."}
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-6 bg-brand-dark text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-800 transition-all"
        >
          Back to Profile
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-200 shadow-sm">
      <div className="flex gap-4 mb-10 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
        <button
          onClick={() => setMode('self')}
          className={`flex-1 min-w-[150px] py-4 px-4 rounded-xl flex items-center justify-center gap-2 font-black transition-all shadow-sm ${
            mode === 'self' 
              ? 'bg-brand-dark text-white' 
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          <Ruler className="w-4 h-4" /> Self Measure
        </button>
        <button
          onClick={() => setMode('book')}
          className={`flex-1 min-w-[150px] py-4 px-4 rounded-xl flex items-center justify-center gap-2 font-black transition-all shadow-sm ${
            mode === 'book' 
              ? 'bg-brand-dark text-white' 
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          <Calendar className="w-4 h-4" /> Book Expert
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
        {mode === 'self' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
                <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-3">Target Profile</label>
                <div className="flex gap-6">
                    <label className="flex items-center gap-2.5 cursor-pointer font-bold text-brand-dark">
                        <input 
                          type="radio" 
                          name="gender" 
                          value="male" 
                          checked={formData.gender === 'male'}
                          onChange={handleInputChange}
                          className="w-5 h-5 accent-brand-gold" 
                        /> Male
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer font-bold text-brand-dark">
                        <input 
                          type="radio" 
                          name="gender" 
                          value="female" 
                          checked={formData.gender === 'female'}
                          onChange={handleInputChange}
                          className="w-5 h-5 accent-brand-gold" 
                        /> Female
                    </label>
                </div>
            </div>
            
            {['neck', 'shoulder', 'chest', 'waist', 'hips', 'sleeve', 'length'].map((field) => (
              <div key={field}>
                <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-1.5">{field} (in)</label>
                <input 
                  type="number"
                  name={field}
                  min="0"
                  step="0.1"
                  value={formData[field as keyof typeof formData]} 
                  onChange={handleInputChange}
                  className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-brand-dark bg-white font-bold focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all"
                  placeholder="0.0"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
             <div>
                <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-1.5">Appointment Location</label>
                <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-brand-dark bg-white font-bold focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all"
                  placeholder="Street address, City"
                  required
                />
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-1.5">Date</label>
                    <input 
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange} 
                    className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-brand-dark bg-white font-bold focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all"
                    required
                    />
                </div>
                <div>
                    <label className="block text-xs font-black text-brand-dark uppercase tracking-widest mb-1.5">Preferred Slot</label>
                    <select 
                    name="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-brand-dark bg-white font-bold focus:ring-2 focus:ring-brand-gold/20 focus:border-brand-gold outline-none transition-all"
                    >
                        <option>Morning (9AM - 12PM)</option>
                        <option>Afternoon (12PM - 4PM)</option>
                        <option>Evening (4PM - 7PM)</option>
                    </select>
                </div>
             </div>
          </div>
        )}

        <button 
            type="submit"
            className="w-full py-4.5 bg-brand-gold text-brand-dark font-black rounded-2xl hover:bg-yellow-500 transition-all shadow-xl active:scale-[0.98] mt-4"
        >
            {mode === 'self' ? 'Save Measurement Profile' : 'Request Appointment'}
        </button>
      </form>
    </div>
  );
};

export default MeasurementForm;
