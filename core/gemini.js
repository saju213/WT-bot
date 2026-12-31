// Gemini helper. key: environment variable GEMINI_API_KEY
import "dotenv/config";
import axios from "axios";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const TEXT_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";

async function generate(model, body) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY set kora nai");

  try {
    const res = await axios.post(`${API}/${model}:generateContent`, body, {
      headers: { "x-goog-api-key": key },
      timeout: 90000
    });
    return res.data?.candidates?.[0]?.content?.parts || [];
  } catch (error) {
    throw new Error(error.response?.data?.error?.message || error.message);
  }
}

export async function askGemini(question, system = "") {
  const parts = await generate(TEXT_MODEL, {
    ...(system && { systemInstruction: { parts: [{ text: system }] } }),
    contents: [{ role: "user", parts: [{ text: String(question) }] }]
  });
  const text = parts.filter(p => !p.thought).map(p => p.text || "").join("").trim();
  if (!text) throw new Error("Gemini theke uttor ashe nai");
  return text;
}

function wav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

export async function textToSpeech(text, style = "") {
  const parts = await generate(TTS_MODEL, {
    contents: [{ parts: [{ text: style ? `${style}: ${text}` : String(text) }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } }
    }
  });
  const audio = parts.find(p => p.inlineData?.data)?.inlineData;
  if (!audio) throw new Error("Audio ashe nai");
  return wav(Buffer.from(audio.data, "base64"), Number(audio.mimeType?.match(/rate=(\d+)/)?.[1]) || 24000);
}
