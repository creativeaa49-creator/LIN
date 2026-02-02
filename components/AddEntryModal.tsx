
import React, { useState, useRef } from 'react';
import { Category, Documentary } from '../types';
import { generateCulturalInsight } from '../services/geminiService';

interface AddEntryModalProps {
  onClose: () => void;
  onAdd: (doc: Documentary) => Promise<void>;
  initialData?: Documentary;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ onClose, onAdd, initialData }) => {
  const isEditMode = !!initialData;
  
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    shortHistory: initialData?.shortHistory || '',
    category: initialData?.category || Category.TRADITION,
    location: initialData?.location || 'Lintau, Sumatera Barat',
    imageUrl: initialData?.imageUrl || '',
    videoUrl: initialData?.videoUrl || '',
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran file maksimal 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setFormData(prev => ({ ...prev, imageUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAISuggestion = async () => {
    if (!formData.title || !formData.description) {
      alert("Isi judul dan deskripsi terlebih dahulu agar AI dapat merumuskan narasi.");
      return;
    }
    
    setIsGeneratingAI(true);
    try {
      const suggestion = await generateCulturalInsight(formData.title, formData.description);
      setFormData(prev => ({ ...prev, shortHistory: suggestion }));
    } catch (err) {
      alert("Gagal memproses narasi AI. Silakan input manual.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.imageUrl) {
      alert("Foto identitas wajib diunggah.");
      return;
    }
    
    setIsProcessing(true);
    try {
      const docData: Documentary = {
        ...formData,
        id: initialData?.id || Date.now().toString(), // Gunakan ID lama jika sedang edit
        dateAdded: initialData?.dateAdded || new Date().toISOString().split('T')[0]
      };
      await onAdd(docData);
      onClose();
    } catch (err) {
      alert("Gagal menyimpan data ke Brankas Cloud.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[200] flex items-center justify-center p-4 lg:p-12 animate-in fade-in zoom-in duration-300">
      <div className="bg-[#1A1A1A] border border-white/10 rounded-[3rem] w-full max-w-6xl h-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative">
        
        {/* EDIT MODE INDICATOR */}
        {isEditMode && (
          <div className="absolute top-0 right-24 bg-[#D4AF37] px-6 py-2 rounded-b-2xl z-50">
            <span className="text-[10px] font-black text-black uppercase tracking-[0.2em]">Mode Edit Aktif</span>
          </div>
        )}

        {/* Header */}
        <div className="bg-[#121212] pt-10 pb-6 px-12 text-white border-b border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-black text-xl shadow-xl ${isEditMode ? 'bg-[#D4AF37] text-black' : 'bg-[#8B1E1E] text-[#D4AF37]'}`}>
                {isEditMode ? 'E' : 'L'}
              </div>
              <div>
                <h2 className="font-display text-3xl italic tracking-tight">
                  {isEditMode ? 'Perbarui' : 'Abadikan'} <span className="text-[#D4AF37] not-italic">Arsip Pusako</span>
                </h2>
                <p className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.3em] mt-1">Dokumentasi Digital Nagari Lintau</p>
              </div>
            </div>
            <button onClick={onClose} className="p-4 bg-white/5 hover:bg-red-600 rounded-full transition-all group">
              <svg className="w-6 h-6 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto p-12 space-y-12 no-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* FILE UPLOAD SECTION */}
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <label className="text-[11px] font-black text-[#D4AF37] uppercase tracking-widest">Visual Identitas (File Foto)</label>
                   {isEditMode && <span className="text-[9px] text-stone-500 italic">Klik pada gambar untuk mengganti file</span>}
                </div>
                <div 
                  onClick={() => !isProcessing && fileInputRef.current?.click()} 
                  className={`aspect-[4/3] rounded-[2.5rem] border-2 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden group relative ${
                    imagePreview ? 'border-[#D4AF37]/40 ring-4 ring-[#D4AF37]/5' : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-[#D4AF37]/30'
                  }`}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center backdrop-blur-sm">
                         <svg className="w-12 h-12 text-white mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="1.5"/></svg>
                         <p className="text-[11px] font-black text-white uppercase tracking-widest">Klik untuk Ganti File Foto</p>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-8 text-stone-600 group-hover:text-[#D4AF37]">
                      <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      <p className="text-[11px] font-black uppercase tracking-[0.3em]">Unggah Foto Utama</p>
                      <p className="text-[9px] mt-2 font-medium opacity-60">JPG, PNG atau WEBP (Maks. 5MB)</p>
                    </div>
                  )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
              </div>
            </div>

            {/* FORM DATA SECTION */}
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Judul Arsip</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Contoh: Rumah Gadang Mande Rubiah" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm font-medium focus:border-[#D4AF37] focus:bg-white/[0.06] outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Lokasi Penemuan</label>
                  <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="Contoh: Nagari Lintau Buo" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm font-medium focus:border-[#D4AF37] focus:bg-white/[0.06] outline-none transition-all" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Kategori Pusako</label>
                <div className="flex flex-wrap gap-2.5">
                  {Object.values(Category).map(cat => (
                    <button
                      key={cat} type="button"
                      onClick={() => setFormData({...formData, category: cat})}
                      className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        formData.category === cat ? 'bg-[#8B1E1E] text-white shadow-lg shadow-[#8B1E1E]/20' : 'bg-white/5 text-stone-600 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Deskripsi Ringkas</label>
                <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Berikan gambaran singkat mengenai warisan ini..." className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm font-medium focus:border-[#D4AF37] focus:bg-white/[0.06] outline-none transition-all resize-none" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-stone-500 uppercase tracking-widest">Narasi Filosofis (AI)</label>
                  <button type="button" onClick={handleAISuggestion} disabled={isGeneratingAI} className="text-[10px] font-black text-[#D4AF37] hover:text-white uppercase tracking-widest flex items-center gap-2 px-3 py-1.5 bg-[#D4AF37]/10 rounded-lg border border-[#D4AF37]/20 transition-all active:scale-95">
                    {isGeneratingAI ? (
                       <span className="flex items-center gap-2"><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Merumuskan...</span>
                    ) : '✨ Generate Narasi'}
                  </button>
                </div>
                <textarea required rows={4} value={formData.shortHistory} onChange={e => setFormData({...formData, shortHistory: e.target.value})} placeholder="AI akan membantu menuliskan nilai filosofis atau Anda bisa menulisnya sendiri..." className="w-full bg-white/[0.03] border border-white/10 rounded-[2rem] px-8 py-6 text-sm font-medium focus:border-[#D4AF37] focus:bg-white/[0.06] outline-none transition-all resize-none italic leading-relaxed text-stone-300" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-10 flex flex-col sm:flex-row gap-5 border-t border-white/5">
            <button type="button" onClick={onClose} className="px-12 py-5 text-stone-600 font-black text-[12px] uppercase tracking-widest hover:text-white transition-colors">Batalkan</button>
            <button 
              disabled={isProcessing}
              type="submit"
              className={`flex-grow py-5 rounded-full font-black text-[13px] uppercase tracking-[0.4em] transition-all shadow-2xl active:scale-[0.98] ${
                isEditMode 
                  ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20' 
                  : 'bg-[#8B1E1E] hover:bg-[#A32424] text-white shadow-[#8B1E1E]/30'
              }`}
            >
              {isProcessing ? 'Memproses Data...' : isEditMode ? 'Simpan Perubahan Arsip' : 'Abadikan ke Brankas Pusako'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEntryModal;
