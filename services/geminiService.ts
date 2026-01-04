
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { TLXVoice } from "../types";

// Helper for Base64 decoding
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function pcmToAudioBuffer(
  pcmData: Uint8Array,
  sampleRate: number = 24000
): Promise<AudioBuffer> {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate });
  const dataInt16 = new Int16Array(pcmData.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

export function createWavBlob(pcmData: Uint8Array, sampleRate: number = 24000): Blob {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;
  const headerSize = 44;
  const buffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(buffer);

  const writeString = (v: DataView, o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(buffer, 44).set(pcmData);
  return new Blob([buffer], { type: 'audio/wav' });
}

const getVoiceProfile = (uiVoiceName: string): string => {
  const name = uiVoiceName.toLowerCase();
  if (name.includes("nu bac") || name.includes("nu nam") || name.includes("ha phuong")) return 'Kore';
  if (name.includes("nguyen ngoc ngan") || name.includes("bac 2")) return 'Fenrir';
  if (name.includes("lai van sam") || name.includes("mc hanh phuc")) return 'Charon';
  if (name.includes("kid") || name.includes("baby")) return 'Puck';
  return 'Zephyr';
};

/**
 * Helper function to execute API calls with exponential backoff for 429 errors
 */
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    // Robust check for 429/Resource Exhausted in various error formats
    const isRateLimit = 
      error?.message?.includes('429') || 
      error?.status === 429 || 
      error?.message?.includes('quota') ||
      error?.error?.code === 429 ||
      error?.error?.status === 'RESOURCE_EXHAUSTED' ||
      (typeof error === 'object' && JSON.stringify(error).includes('RESOURCE_EXHAUSTED'));

    if (isRateLimit && retries > 0) {
      console.warn(`Rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const generateSpeechTLX = async (
  text: string,
  uiVoiceName: string,
  speed: number = 1.0
): Promise<{ audioBuffer: AudioBuffer | null; rawAudio?: Uint8Array; error?: string; isQuotaError?: boolean }> => {
  if (!text || text.trim().length < 2) return { audioBuffer: null, error: "Văn bản quá ngắn để xử lý." };
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const voice = getVoiceProfile(uiVoiceName);
  
  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
        }
      },
    }));

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const pcmBytes = decode(base64Audio);
      const audioBuffer = await pcmToAudioBuffer(pcmBytes);
      return { audioBuffer, rawAudio: pcmBytes };
    }
    return { audioBuffer: null, error: "Hệ thống AI không trả về dữ liệu âm thanh." };
  } catch (e: any) {
    console.error("TTS Engine Error:", e);
    
    // Detailed check for Quota/Rate Limit
    const isQuota = 
      e?.message?.includes('429') || 
      e?.message?.includes('quota') || 
      e?.error?.code === 429 ||
      e?.error?.status === 'RESOURCE_EXHAUSTED' ||
      JSON.stringify(e).includes('RESOURCE_EXHAUSTED');

    return { 
      audioBuffer: null, 
      error: isQuota ? "Hệ thống đang quá tải (Hết hạn ngạch). Vui lòng đợi 1 phút và thử lại." : (e.message || "Lỗi kết nối máy chủ AI."),
      isQuotaError: isQuota
    };
  }
};

export const generateContentTLX = async (prompt: string) => {
  if (!prompt.trim()) return { text: null, error: "Prompt không được để trống." };
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "Bạn là một biên kịch chuyên nghiệp. Hãy viết kịch bản hấp dẫn, tự nhiên, không sử dụng Markdown phức tạp, tập trung vào lời thoại.",
      }
    }));
    return { text: response.text };
  } catch (e: any) {
    return { text: null, error: "Lỗi AI Composer: " + (e.message || "Unknown error") };
  }
};

export const parseScriptToDialogue = async (script: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: script }] }],
      config: {
        systemInstruction: "Hãy phân tích kịch bản và tách thành các lượt thoại. Trả về JSON array: [{ \"character\": \"Tên nhân vật\", \"text\": \"Lời thoại\", \"voice\": \"Giọng gợi ý (Nam/Nữ/Trẻ em)\", \"mood\": \"Cảm xúc (Hào hứng/Trầm mặc/Tức giận/...) \" }]. Chỉ trả về JSON, không kèm giải thích.",
        responseMimeType: "application/json"
      }
    }));
    
    let lines = [];
    try {
      const cleanText = response.text?.replace(/```json|```/g, "").trim() || "[]";
      lines = JSON.parse(cleanText);
    } catch (e) {
      console.warn("AI returned invalid JSON, attempting fallback parsing...");
      return { lines: null, error: "Dữ liệu AI trả về không đúng định dạng. Vui lòng thử lại." };
    }
    
    return { lines };
  } catch (e: any) {
    return { lines: null, error: "Lỗi Engine phân tích: " + (e.message || "Unknown error") };
  }
};
