
import React, { useState } from 'react';
import { Documentary } from '../types';

interface DocumentaryCardProps {
  doc: Documentary;
  onDelete?: (id: string) => void;
  onEdit?: () => void;
}

const DocumentaryCard: React.FC<DocumentaryCardProps> = ({ doc, onDelete, onEdit }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const isAdminMode = !!onDelete || !!onEdit;

  return (
    <div 
      className={`group relative bg-[#1E1E1E] rounded-[2.5rem] overflow-hidden flex flex-col h-full border transition-soft shadow-xl hover:-translate-y-2 ${isAdminMode ? 'border-[#D4AF37]/50 ring-2 ring-[#D4AF37]/10' : 'border-white/5 hover:border-[#D4AF37]/30'}`}
      onMouseEnter={() => doc.videoUrl && setIsPlaying(true)}
      onMouseLeave={() => setIsPlaying(false)}
    >
      <div className="relative h-64 w-full overflow-hidden">
        {isPlaying && doc.videoUrl ? (
          <video src={doc.videoUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
        ) : (
          <img src={doc.imageUrl} alt={doc.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E1E] via-transparent to-transparent pointer-events-none"></div>
        
        {/* Kategori Label */}
        <div className="absolute top-6 left-6 z-10 pointer-events-none">
          <div className="bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
            <span className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">{doc.category}</span>
          </div>
        </div>

        {/* ADMIN ACTION BUTTONS - Dibuat Jelas & Above Layers */}
        {isAdminMode && (
          <div className="absolute top-6 right-6 flex gap-3 z-30">
            {onEdit && (
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(); }}
                className="p-3 bg-[#D4AF37] text-black rounded-2xl shadow-2xl hover:bg-white hover:scale-110 active:scale-90 transition-all cursor-pointer flex items-center justify-center border border-black/10"
                title="Edit Arsip"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}
            {onDelete && (
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(doc.id); }}
                className="p-3 bg-red-600 text-white rounded-2xl shadow-2xl hover:bg-red-500 hover:scale-110 active:scale-90 transition-all cursor-pointer flex items-center justify-center border border-white/10"
                title="Hapus Arsip"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="absolute bottom-6 left-8 z-10 pointer-events-none">
          <div className="flex items-center gap-2 text-white/90">
            <svg className="w-4 h-4 text-[#8B1E1E]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zM7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.88-2.88 7.19-5 9.88C9.92 16.21 7 11.85 7 9z"/></svg>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{doc.location}</span>
          </div>
        </div>
      </div>
      
      <div className="p-8 flex-grow flex flex-col pointer-events-none">
        <h3 className="font-display text-2xl text-white group-hover:text-[#D4AF37] transition-colors leading-tight mb-4 pointer-events-auto">
          {doc.title}
        </h3>
        
        <p className="text-stone-500 text-sm font-medium leading-relaxed mb-8 line-clamp-3">
          {doc.description}
        </p>

        {doc.shortHistory && (
          <div className="mt-auto p-5 rounded-2xl bg-black/30 border border-white/5 group-hover:border-[#D4AF37]/20 group-hover:bg-[#8B1E1E]/5 transition-soft italic">
            <p className="text-[12px] leading-relaxed text-stone-400 font-light">
              "{doc.shortHistory}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentaryCard;
