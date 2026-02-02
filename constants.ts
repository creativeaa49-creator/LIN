
import { Documentary, Category } from './types';

export const INITIAL_DATA: Documentary[] = [
  {
    id: '1',
    title: 'Arsitektur Rumah Gadang',
    description: 'Menelusuri filosofi atap gonjong dan struktur bangunan tahan gempa karya leluhur Minangkabau.',
    category: Category.ARCHITECTURE,
    location: 'Batusangkar, Sumatera Barat',
    imageUrl: 'https://images.unsplash.com/photo-1621350130638-349f87c9789b?auto=format&fit=crop&q=80&w=1000',
    dateAdded: '2024-01-15',
    shortHistory: 'Rumah Gadang dibangun tanpa paku besi, melainkan pasak kayu yang membuatnya lentur dan tahan terhadap guncangan gempa yang sering melanda bukit barisan.'
  },
  {
    id: '2',
    title: 'Tari Piring: Filosofi Syukur',
    description: 'Dokumentasi gerakan lincah di atas pecahan kaca sebagai simbol syukur atas hasil panen melimpah.',
    category: Category.ART,
    location: 'Solok, Sumatera Barat',
    imageUrl: 'https://images.unsplash.com/photo-1594142470952-6a7516d09101?auto=format&fit=crop&q=80&w=1000',
    dateAdded: '2024-02-10',
    shortHistory: 'Pecahan kaca melambangkan rintangan hidup yang harus dilalui dengan keseimbangan batin dan rasa syukur yang teguh kepada Sang Pencipta.'
  },
  {
    id: '3',
    title: 'Rahasia Rendang Tungku Kayu',
    description: 'Proses "marandang" selama 8 jam menggunakan kayu bakar untuk menghasilkan dedak rendang yang hitam dan gurih.',
    category: Category.CUISINE,
    location: 'Payakumbuh, Sumatera Barat',
    imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=1000',
    dateAdded: '2024-03-05',
    shortHistory: 'Sabar dan telaten dalam mengaduk rendang adalah cerminan dari kedewasaan emosional masyarakat Minang dalam mengambil keputusan penting.'
  }
];

export const CATEGORIES = Object.values(Category);
