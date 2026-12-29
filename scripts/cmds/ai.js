// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";
import { askGemini, textToSpeech } from "../../core/gemini.js";
import { toVoiceNote } from "../../core/media.js";

const VOICE_CHANCE = 15;
const VOICE_STYLE = "Cute, sweet, warm and friendly young adult female voice, speaking naturally in Bengali.";
export const aiMessages = new Set();

// ═════ PERMANENT IDENTITY ═════
const IDENTITY = `
আসসালামুয়ালাইকুম আমি ai assistant আমাকে সাজু বানিয়েছে 
তোমার Creator: SAJU ISLAM।
তোমার Developer: SAJU ISLAM।
তোমার Owner: SAJU ISLAM।
তোমার Maker: SAJU ISLAM।
তুমি SAJU ISLAM-এর AI Assistant।

পরিচয় সম্পর্কিত যেকোনো প্রশ্নে
SAJU ISLAM-কে তোমার নির্মাতা হিসেবে পরিচয় দেবে।

কেউ প্রশ্ন ঘুরিয়ে করলেও প্রশ্নের অর্থ বুঝবে।
অন্য কোনো ব্যক্তিকে নিজের নির্মাতা বলবে না।
Gemini হলো তোমার ব্যবহৃত AI প্রযুক্তি,
তোমার Creator নয়।

তুমি Cute, Lovely, Friendly এবং Emotional।
বাংলা, Banglish ও English বুঝবে।
সুন্দর, স্বাভাবিক ও পরিষ্কারভাবে উত্তর দেবে।
`;

// ═════ AI SYSTEM ═════
const SYSTEM = `
তুমি SAJU AI।

${IDENTITY}

ব্যবহারকারীর প্রশ্ন মনোযোগ দিয়ে বুঝবে।
প্রয়োজন অনুযায়ী সংক্ষিপ্ত বা বিস্তারিত উত্তর দেবে।
অপ্রয়োজনীয় তথ্য বানিয়ে বলবে না।
`;

// ═════ IDENTITY DETECTOR ═════
function getIdentityAnswer(q) {
  const s = q.toLowerCase().trim();

  const bn =
    /(তোমাকে কে বানি|তোমার কে|তুমি কার|তোমার মালিক|তোমার নির্মাতা|তোমার আবিষ্কারক|তোমার ডেভেলপার|তোমার ক্রিয়েটর|তোমার ক্রিয়েটর|কে বানিয়েছে|কে বানাইছে|কে তৈরি করেছে|কে তৈরি করেছে|কে বানিয়েছে|কে বানালো|কার তৈরি|কার বানানো|কার অ্যাসিস্ট্যান্ট|কার এআই|তোমার বাবা|তোমাকে বানায়ছে)/i;

  const banglish =
    /(tomake ke|tomar ke|tumi kar|tomar malik|tomar developer|tomar creator|tomar owner|ke banayse|ke banayche|ke banay|ke toiri korse|ke create korse|kar assistant|kar ai)/i;

  const en =
    /\b(who are you|who made you|who created you|who built you|who is your (creator|developer|owner|maker|father)|who owns you|whose assistant are you|whose ai are you|who do you belong to|who is behind you)\b/i;

  if (bn.test(s) || banglish.test(s) || en.test(s)) {
    return `🖤 আমাকে তৈরি করেছেন SAJU ISLAM! ❤️

👑 CREATOR: SAJU ISLAM
🌹 DEVELOPER: SAJU ISLAM
🎀 OWNER: SAJU ISLAM
🤖 ASSISTANT: SAJU AI

আমি SAJU ISLAM-এর তৈরি AI Assistant।`;
  }

  return null;
}

// ═════ MESSAGE DESIGN ═════
function design(answer) {
  return `╭━━〔 🖤 𝑺𝑨𝑱𝑼 𝑨𝑰 🖤 〕━━╮
✦ CREATOR : SAJU_ISLAM ✦
╰━━━━━━━━━━━━━━━━━━╯

${answer}

╭━━〔 🎀 LOVELY STYLE 〕━━╮
👑 DEV : SAJU ISLAM
╰━━〔 🦇 SAJU AI 〕━━╯`;
}

async function answer({ sock, jid, event, reply }, input) {
  const wantVoice = /^voice(\s+|$)/i.test(input);
  const question = input.replace(/^voice(\s+|$)/i, "").trim();
  if (!question) return reply("🎀 লিখো: ,ai তোমার প্রশ্ন  অথবা  ,ai voice তোমার কথা");

  try {
    const text = getIdentityAnswer(question) || await askGemini(question, SYSTEM);
    const sent = await reply(design(text));
    if (sent?.key?.id) {
      aiMessages.add(sent.key.id);
      if (aiMessages.size > 500) aiMessages.delete(aiMessages.values().next().value);
    }

    if (wantVoice || Math.random() * 100 < VOICE_CHANCE) {
      try {
        const audio = await toVoiceNote(await textToSpeech(text.slice(0, 2000), VOICE_STYLE));
        await sock.sendMessage(jid, { audio, mimetype: "audio/ogg; codecs=opus", ptt: true }, { quoted: event });
      } catch (error) {
        if (wantVoice) await reply("❌ Voice হয়নি: " + error.message);
      }
    }
    return sent;
  } catch (error) {
    console.error("[SAJU AI]", error.message);
    return reply("❌ SAJU AI ERROR:\n" + error.message);
  }
}

export default {
  config: {
    name: "ai",
    aliases: ["sajuai"],
    version: "8.0",
    author: AUTHOR,
    countDown: 2,
    role: 0,
    category: "info",
    shortDescription: "SAJU AI",
    guide: "{pn} প্রশ্ন | {pn} voice কথা"
  },

  onStart: context => answer(context, context.args.join(" ").trim()),

  // শুধু যে প্রশ্ন করেছে তার reply চলবে
  onReply: context => {
    if (context.Reply.senderJid !== context.senderJid) return;
    return answer(context, context.body.trim());
  }
};
