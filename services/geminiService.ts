
import { GoogleGenAI } from "@google/genai";

/**
 * GEMINI AI SERVICE
 * Membantu pengarsip menghasilkan narasi filosofis (shortHistory)
 * berdasarkan judul dan deskripsi dokumenter.
 */

export const generateCulturalInsight = async (title: string, description: string): Promise<string> => {
  // Selalu inisialisasi instance baru untuk memastikan API Key terbaru digunakan
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Bertindaklah sebagai sejarawan budaya Minangkabau. Tuliskan narasi filosofis atau riwayat sejarah sangat singkat (1-2 kalimat) untuk entri berikut:
      Judul: "${title}"
      Deskripsi: "${description}"
      
      Gunakan gaya bahasa yang anggun, puitis, dan mencerminkan kearifan lokal "Alam Takambang Jadi Guru".`,
    });

    const text = response.text;
    return text ? text.replace(/^["']|["']$/g, '').trim() : '';
  } catch (error) {
    console.error("Gemini AI Error:", error);
    throw new Error("Gagal menghubungi pusat kecerdasan budaya.");
  }
};
