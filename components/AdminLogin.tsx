
import React, { useState, useEffect, useCallback } from 'react';

interface AdminLoginProps {
  onSuccess: () => void;
  onClose: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onClose }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [showKeypadManual, setShowKeypadManual] = useState(true); // Default true agar tombol selalu tersedia

  const handleInput = useCallback((val: string) => {
    setPin(prev => {
      if (prev.length < 6) {
        const newPin = prev + val;
        if (newPin.length === 6) {
          if (newPin === '160120') {
            onSuccess();
          } else {
            setError(true);
            if (window.navigator.vibrate) window.navigator.vibrate(200);
            setTimeout(() => {
              setPin('');
              setError(false);
            }, 600);
          }
        }
        return newPin;
      }
      return prev;
    });
  }, [onSuccess]);

  const handleBackspace = useCallback(() => {
    setPin(prev => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput, handleBackspace, onClose]);

  return (
    <div className="fixed inset-0 bg-[#0A0A0A]/98 backdrop-blur-3xl z-[300] flex items-center justify-center p-6 animate-in fade-in duration-700">
      <div className={`max-w-md w-full transition-all duration-500 ${error ? 'animate-shake' : ''}`}>
        
        <div className="text-center mb-10">
          <div className="relative inline-block mb-8">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto border-2 transition-all duration-500 ${error ? 'bg-red-500/10 border-red-500/50' : 'bg-[#8B1E1E]/10 border-[#8B1E1E]/20'}`}>
              <svg className={`w-10 h-10 transition-colors duration-500 ${error ? 'text-red-500' : 'text-[#D4AF37]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>

          <h2 className="font-display text-3xl text-white mb-2 tracking-tight">Otoritas <span className="text-[#D4AF37] italic">Pusako</span></h2>
          <p className="text-stone-600 text-[10px] font-black uppercase tracking-[0.4em]">Nagari Lintau Batuah Security</p>
        </div>

        {/* PIN Indicators */}
        <div className="flex justify-center gap-4 mb-12">
          {[...Array(6)].map((_, i) => (
            <div 
              key={i} 
              className={`w-12 h-16 rounded-2xl border-2 transition-all duration-300 flex items-center justify-center ${
                i < pin.length 
                  ? 'border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_15px_rgba(212,175,55,0.2)]' 
                  : 'border-white/5 bg-white/[0.03]'
              }`}
            >
              {i < pin.length && (
                <div className="w-3 h-3 bg-[#D4AF37] rounded-full shadow-[0_0_8px_#D4AF37]"></div>
              )}
            </div>
          ))}
        </div>

        {showKeypadManual && (
          <div className="grid grid-cols-3 gap-4 animate-in fade-in zoom-in-95 duration-500 max-w-sm mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => handleInput(num.toString())}
                className="h-16 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-[#D4AF37] active:text-black text-white font-display text-xl transition-all border border-white/5 cursor-pointer"
              >
                {num}
              </button>
            ))}
            <button type="button" onClick={onClose} className="h-16 rounded-2xl bg-red-950/20 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-red-500/10 cursor-pointer">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5"/></svg>
            </button>
            <button type="button" onClick={() => handleInput('0')} className="h-16 rounded-2xl bg-white/5 hover:bg-white/10 active:bg-[#D4AF37] active:text-black text-white font-display text-xl border border-white/5 flex items-center justify-center cursor-pointer">
               0
            </button>
            <button type="button" onClick={handleBackspace} className="h-16 rounded-2xl bg-white/5 hover:bg-white/10 text-stone-500 flex items-center justify-center transition-all border border-white/5 cursor-pointer">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" strokeWidth="2"/></svg>
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;
