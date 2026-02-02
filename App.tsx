
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Documentary, Category } from './types';
import { INITIAL_DATA, CATEGORIES } from './constants';
import DocumentaryCard from './components/DocumentaryCard';
import AddEntryModal from './components/AddEntryModal';
import AdminLogin from './components/AdminLogin';
import { fetchFromDatabase, saveToDatabase, deleteFromDatabase } from './services/persistenceService';

// Komponen Logo Rumah Gadang SVG
const RumahGadangLogo = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path 
      d="M10 45C10 45 25 15 42 35C42 35 50 5 60 35C60 35 75 15 90 45" 
      stroke="#D4AF37" 
      strokeWidth="4" 
      strokeLinecap="round" 
    />
    <path 
      d="M5 50C5 50 25 10 45 40L50 15L55 40C55 40 75 10 95 50" 
      stroke="#D4AF37" 
      strokeWidth="6" 
      strokeLinecap="round" 
      className="drop-shadow-[0_0_8px_rgba(212,175,55,0.5)]"
    />
    <path 
      d="M15 50L85 50L80 75L20 75Z" 
      fill="#8B1E1E" 
      fillOpacity="0.3"
      stroke="#D4AF37" 
      strokeWidth="2"
    />
    <rect x="35" y="58" width="6" height="8" rx="1" fill="#D4AF37" fillOpacity="0.5" />
    <rect x="47" y="58" width="6" height="8" rx="1" fill="#D4AF37" fillOpacity="0.5" />
    <rect x="59" y="58" width="6" height="8" rx="1" fill="#D4AF37" fillOpacity="0.5" />
  </svg>
);

const App: React.FC = () => {
  const [docs, setDocs] = useState<Documentary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Documentary | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewType, setViewType] = useState<'grid' | 'table'>('grid');

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const data = await fetchFromDatabase();
      if (data && data.length > 0) {
        setDocs(data);
      } else if (!isSilent) {
        setDocs(INITIAL_DATA);
      }
    } catch (err) {
      console.error("Data load error:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const handleResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [loadData]);

  const filteredDocs = useMemo(() => {
    return docs.filter(doc => {
      const q = searchQuery.toLowerCase();
      const matchSearch = doc.title.toLowerCase().includes(q) || 
                          doc.location.toLowerCase().includes(q);
      const matchCat = selectedCategory === 'All' || doc.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [docs, searchQuery, selectedCategory]);

  const handleAddOrEdit = async (doc: Documentary) => {
    if (editingDoc) {
      setDocs(prev => prev.map(d => d.id === doc.id ? doc : d));
    } else {
      setDocs(prev => [doc, ...prev]);
    }
    await saveToDatabase(doc);
    setEditingDoc(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Arsip akan dihapus secara permanen dari brankas cloud. Lanjutkan?')) {
      setDocs(prev => prev.filter(d => d.id !== id));
      await deleteFromDatabase(id);
    }
  };

  const handleEditClick = (doc: Documentary) => {
    setEditingDoc(doc);
    setIsAdding(true);
  };

  return (
    <div className="flex h-screen bg-[#121212] text-[#F5F5F5] overflow-hidden relative">
      
      {/* BACKDROP UNTUK MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden animate-in fade-in duration-300" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-[#1E1E1E] border-r border-white/5 transition-transform duration-500 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col shadow-2xl`}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <RumahGadangLogo className="w-10 h-10" />
            <div className="flex flex-col">
              <span className="font-display text-lg leading-none tracking-tight">Lintau<span className="text-[#D4AF37] italic">Batuah</span></span>
              <span className="text-[9px] text-stone-700 font-bold uppercase tracking-[0.2em] mt-1.5">Brankas Digital</span>
            </div>
          </div>
          {/* Tombol Tutup Mobile */}
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-stone-500 hover:text-white transition-colors">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5"/></svg>
          </button>
        </div>

        <nav className="flex-grow px-4 py-4 space-y-1 overflow-y-auto no-scrollbar">
          <div className="px-4 py-2 text-[10px] font-black text-stone-800 uppercase tracking-widest mb-2">Menu Utama</div>
          <button onClick={() => setSelectedCategory('All')} className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-soft cursor-pointer ${selectedCategory === 'All' ? 'sidebar-active' : 'text-stone-600 hover:text-white hover:bg-white/5'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16m-7 6h7" strokeWidth="2.5"/></svg>
            <span className="text-sm font-bold">Semua Arsip</span>
          </button>

          <div className="px-4 pt-8 py-2 text-[10px] font-black text-stone-800 uppercase tracking-widest mb-2">Kategori</div>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-soft cursor-pointer ${selectedCategory === cat ? 'sidebar-active' : 'text-stone-600 hover:text-white hover:bg-white/5'}`}>
              <span className="text-sm font-bold truncate pr-2">{cat}</span>
              <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full font-mono">{docs.filter(d => d.category === cat).length}</span>
            </button>
          ))}
        </nav>

        {/* Tombol Login Admin - Dibuat lebih permanen & menonjol */}
        <div className="p-6 border-t border-white/5 bg-black/20">
          {!isAdmin ? (
            <button 
              onClick={() => setShowLogin(true)}
              className="w-full flex items-center justify-center gap-2 py-4 bg-white/5 hover:bg-white/10 text-stone-500 hover:text-[#D4AF37] rounded-2xl transition-all border border-white/5 text-[10px] font-black uppercase tracking-widest active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeWidth="2"/></svg>
              Sistem Pengarsip
            </button>
          ) : (
            <div className="space-y-3">
              <button 
                onClick={() => { setEditingDoc(null); setIsAdding(true); }}
                className="w-full py-4 bg-[#8B1E1E] hover:bg-[#A32424] text-white rounded-2xl shadow-xl shadow-[#8B1E1E]/20 transition-all text-[10px] font-black uppercase tracking-widest active:scale-95"
              >
                + Tambah Baru
              </button>
              <button 
                onClick={() => setIsAdmin(false)}
                className="w-full py-2 text-[9px] font-black text-red-500/50 hover:text-red-500 uppercase tracking-widest text-center"
              >
                Logout Admin
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN VIEW */}
      <main className="flex-grow flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 bg-[#1E1E1E] border-b border-white/5 flex items-center justify-between px-6 lg:px-12 z-40 shadow-xl">
          <div className="flex items-center gap-4 flex-grow max-w-2xl">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="p-2 text-[#D4AF37] hover:scale-110 transition-all flex items-center gap-2 lg:hidden bg-white/5 rounded-xl border border-white/5"
            >
              <RumahGadangLogo className="w-6 h-6" />
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" strokeWidth="2.5"/></svg>
            </button>
            <div className="relative w-full group">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-800 group-focus-within:text-[#D4AF37] transition-soft" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="3"/></svg>
              <input 
                type="text" 
                placeholder="Telusuri pusako..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#121212] border border-white/5 rounded-xl py-2.5 pl-12 pr-6 text-sm font-medium focus:border-[#D4AF37]/50 outline-none transition-soft placeholder:text-stone-800"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 ml-4">
             <div className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border ${isLoading || isRefreshing ? 'border-amber-500/20 bg-amber-500/5' : 'border-emerald-500/20 bg-emerald-500/5'}`}>
                <span className={`w-2 h-2 rounded-full ${isLoading || isRefreshing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                <span className="text-[10px] font-black uppercase tracking-widest text-white/70">{isLoading || isRefreshing ? 'Cloud Syncing' : 'Connected'}</span>
             </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 lg:p-12 no-scrollbar scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-12">
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="animate-in slide-in-from-left duration-700">
                <div className="flex items-center gap-4 mb-3">
                   <div className="w-12 h-[2px] bg-[#8B1E1E]"></div>
                   <span className="text-[11px] font-black uppercase tracking-[0.4em] text-[#D4AF37]">Warisan Nagari</span>
                </div>
                <h2 className="font-display text-4xl lg:text-5xl text-white mb-2 leading-tight">Brankas <span className="text-[#D4AF37] italic">Pusako Lintau</span></h2>
                <p className="text-stone-500 font-medium max-w-xl text-lg italic opacity-80">"Pusako Minang, Abadi dalam Digital"</p>
              </div>
              <div className="flex bg-[#1E1E1E] p-1.5 rounded-2xl border border-white/5 shadow-inner">
                <button onClick={() => setViewType('grid')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-soft cursor-pointer ${viewType === 'grid' ? 'bg-[#8B1E1E] text-white shadow-lg' : 'text-stone-700 hover:text-white'}`}>Grid View</button>
                <button onClick={() => setViewType('table')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-soft cursor-pointer ${viewType === 'table' ? 'bg-[#8B1E1E] text-white shadow-lg' : 'text-stone-700 hover:text-white'}`}>Table View</button>
              </div>
            </div>

            <section className="min-h-[50vh]">
              {isLoading ? (
                <div className="py-48 flex flex-col items-center justify-center text-center">
                  <RumahGadangLogo className="w-20 h-20 animate-pulse mb-8" />
                  <p className="text-xs font-black uppercase tracking-[0.4em] text-stone-700">Menghubungkan ke Brankas Cloud...</p>
                </div>
              ) : filteredDocs.length > 0 ? (
                viewType === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
                    {filteredDocs.map((doc, idx) => (
                      <div key={doc.id} className="animate-in fade-in slide-in-from-bottom-6 duration-700 fill-mode-both" style={{animationDelay: `${idx * 0.08}s`}}>
                        <DocumentaryCard 
                          doc={doc} 
                          onDelete={isAdmin ? () => handleDelete(doc.id) : undefined} 
                          onEdit={isAdmin ? () => handleEditClick(doc) : undefined} 
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-[2.5rem] border border-white/5 bg-[#1E1E1E] shadow-2xl">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-black/30 border-b border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-stone-700">
                          <th className="px-10 py-7">Arsip Pusako</th>
                          <th className="px-10 py-7">Kategori</th>
                          <th className="px-10 py-7">Lokasi</th>
                          {isAdmin && <th className="px-10 py-7 text-right">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredDocs.map(doc => (
                          <tr key={doc.id} className="hover:bg-white/[0.03] transition-all group">
                            <td className="px-10 py-6">
                              <div className="flex items-center gap-5">
                                <img src={doc.imageUrl} className="w-14 h-14 rounded-2xl object-cover border border-white/10" alt={doc.title} />
                                <span className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition-all">{doc.title}</span>
                              </div>
                            </td>
                            <td className="px-10 py-6">
                              <span className="text-[10px] px-4 py-1.5 bg-[#8B1E1E]/10 border border-[#8B1E1E]/20 rounded-full text-[#8B1E1E] font-black uppercase tracking-wider">{doc.category}</span>
                            </td>
                            <td className="px-10 py-6 text-xs text-stone-600 italic">{doc.location}</td>
                            {isAdmin && (
                              <td className="px-10 py-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => handleEditClick(doc)} className="p-2.5 text-stone-700 hover:text-[#D4AF37] transition-all bg-white/5 rounded-xl border border-white/5 cursor-pointer">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2"/></svg>
                                  </button>
                                  <button onClick={() => handleDelete(doc.id)} className="p-2.5 text-stone-800 hover:text-red-500 transition-all bg-white/5 rounded-xl border border-white/5 cursor-pointer">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5"/></svg>
                                  </button>
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <div className="py-32 text-center text-stone-800 italic flex flex-col items-center gap-4">
                  <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeWidth="2"/></svg>
                  <p className="text-lg">Tidak ada data arsip yang sesuai pencarian.</p>
                </div>
              )}
            </section>

            <footer className="pt-24 pb-12 border-t border-white/5 flex flex-col items-center gap-6 opacity-60">
               <RumahGadangLogo className="w-8 h-8 grayscale" />
               <div className="text-center">
                  <p className="text-[10px] font-bold text-stone-600 uppercase tracking-[0.5em] mb-1">Brankas Digital Lintau Batuah</p>
                  <p className="text-[8px] font-medium text-stone-800 uppercase tracking-widest">© 2025 • Pelestarian Warisan Budaya Minangkabau</p>
               </div>
            </footer>
          </div>
        </div>
      </main>

      {/* MODALS */}
      {isAdding && (
        <AddEntryModal 
          onClose={() => { setIsAdding(false); setEditingDoc(null); }} 
          onAdd={handleAddOrEdit} 
          initialData={editingDoc || undefined}
        />
      )}
      {showLogin && <AdminLogin onSuccess={() => { setIsAdmin(true); setShowLogin(false); }} onClose={() => setShowLogin(false)} />}
    </div>
  );
};

export default App;
