// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";
import { textToSpeech } from "../../core/gemini.js";
import { toVoiceNote } from "../../core/media.js";

const MAX_TEXT_LENGTH = 1800;

const EMOTIONS = {
  normal: "Speak naturally and clearly with a balanced neutral tone.",
  happy: "Speak in a cheerful, happy, bright and energetic tone.",
  sad: "Speak gently with a sad, emotional and soft tone.",
  funny: "Speak playfully with a funny, humorous and expressive tone.",
  angry: "Speak with a firm, angry and intense dramatic tone, without shouting.",
  horror: "Speak in a mysterious, spooky, suspenseful horror-story narration style.",
  attitude: "Speak confidently with a bold, cool and stylish attitude.",
  calm: "Speak slowly and peacefully with a calm, relaxing tone.",
  caring: "Speak warmly, kindly and reassuringly.",
  excited: "Speak with excitement, enthusiasm and lively expression.",
  serious: "Speak in a serious, professional and clear tone.",
  dramatic: "Speak dramatically with expressive pauses and strong emotion.",
  whisper: "Speak softly and quietly, like a gentle whisper.",
  surprise: "Speak with a surprised and amazed expression.",
  romantic: "Speak warmly and gently, without intimate or suggestive language."
};

const EMOTION_ALIASES = {
  joy: "happy",
  হাসি: "happy",
  খুশি: "happy",
  দুঃখ: "sad",
  sad: "sad",
  মজা: "funny",
  রাগ: "angry",
  ভয়: "horror",
  ভৌতিক: "horror",
  attitude: "attitude",
  শান্ত: "calm",
  যত্ন: "caring",
  অবাক: "surprise"
};

function getEmotion(value) {
  const key = String(value || "").toLowerCase();
  return EMOTION_ALIASES[key] || key;
}

export default {
  config: {
    name: "tx",
    aliases: ["tts"],
    version: "3.0.0",
    author: AUTHOR,
    countDown: 10,
    role: 0,
    category: "utility",
    shortDescription: "Gemini Text to Voice",
    guide: "{pn} [emotion] [text]"
  },

  onStart: async ({ sock, jid, event, args, reply }) => {
    if (!args.length) {
      return reply(
        "☠️ SAJU TEXT TO VOICE\n\nব্যবহার: ,tx horror তোমার লেখা\n\nEmotion list:\n" +
        Object.keys(EMOTIONS).join(", ")
      );
    }

    let emotion = getEmotion(args[0]);
    let words = args;
    if (Object.hasOwn(EMOTIONS, emotion)) words = args.slice(1);
    else emotion = "normal";

    const text = words.join(" ").trim();
    if (!text) return reply("❌ কিছু Text লিখো। Example: ,tx happy Hello!");
    if (text.length > MAX_TEXT_LENGTH) {
      return reply(`❌ সর্বোচ্চ ${MAX_TEXT_LENGTH} characters দিতে পারবে।`);
    }

    try {
      await reply(`🎙️ Voice তৈরি হচ্ছে... (${emotion})`);
      const audio = await toVoiceNote(await textToSpeech(text, EMOTIONS[emotion]));
      await sock.sendMessage(
        jid,
        { audio, mimetype: "audio/ogg; codecs=opus", ptt: true },
        { quoted: event }
      );
    } catch (error) {
      console.error("[TX]", error.message);
      await reply("❌ TEXT TO VOICE ERROR\n" + error.message);
    }
  }
};
