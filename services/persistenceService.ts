
import { Documentary } from '../types';

/**
 * LINTAU BATUAH CLOUD PERSISTENCE
 * -------------------------------
 * Database: Google Sheets (via Google Apps Script)
 * Target URL ID: AKfycbyeWZ5wRYFWubK39x7F403usZv0pz6MmXB7QiQ4keUS1Kzolkt9YYulYs5-5w66pbeQTw
 */

const GAS_URL = 'https://script.google.com/macros/s/AKfycbyeWZ5wRYFWubK39x7F403usZv0pz6MmXB7QiQ4keUS1Kzolkt9YYulYs5-5w66pbeQTw/exec';

export const saveToDatabase = async (doc: Documentary): Promise<boolean> => {
  if (!window.navigator.onLine) {
    console.error("Offline: Gagal mengirim data.");
    return false;
  }

  try {
    const payload = {
      action: 'save',
      metadata: {
        id: doc.id,
        title: doc.title,
        description: doc.description,
        category: doc.category,
        location: doc.location,
        dateAdded: doc.dateAdded,
        shortHistory: doc.shortHistory
      },
      assets: {
        image: doc.imageUrl,
        video: doc.videoUrl || ""
      }
    };

    /**
     * PENTING: Google Apps Script tidak mendukung CORS standar untuk POST.
     * Kita mengirim sebagai 'text/plain' agar dianggap sebagai "Simple Request" oleh browser,
     * yang tidak memerlukan preflight OPTIONS request.
     */
    await fetch(GAS_URL, {
      method: 'POST',
      mode: 'no-cors', // Menghindari masalah CORS preflight
      cache: 'no-cache',
      headers: { 
        'Content-Type': 'text/plain' 
      },
      body: JSON.stringify(payload),
    });
    
    // Karena mode 'no-cors', kita tidak bisa membaca isi response secara detail, 
    // tapi request tetap sampai ke server jika URL dan izin sudah benar.
    console.log("Data dikirim ke Cloud: ", doc.title);
    return true; 
  } catch (error) {
    console.error('Cloud Save Error:', error);
    return false;
  }
};

export const fetchFromDatabase = async (): Promise<Documentary[] | null> => {
  try {
    // Menggunakan redirect: 'follow' karena GAS akan me-redirect request ke Google User Content
    const response = await fetch(`${GAS_URL}?action=get&t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

    const result = await response.json();
    return Array.isArray(result) ? result : null;
  } catch (error) {
    console.warn('⚠️ Koneksi Database Gagal. Pastikan Deployment GAS diset ke "Anyone".');
    return null;
  }
};

export const deleteFromDatabase = async (id: string): Promise<boolean> => {
  try {
    await fetch(GAS_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'delete', id: id }),
    });
    return true;
  } catch (error) {
    console.error('Delete Error:', error);
    return false;
  }
};
