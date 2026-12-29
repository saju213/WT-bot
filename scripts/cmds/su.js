// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";

const activeSessions = new Map();
const LINES = [
  "🕯️ লাইটটা হঠাৎ নিভে গেলো কেন...",
  "👣 পেছনে কার পায়ের শব্দ?",
  "🪞 আয়নার দিকে তাকিও না...",
  "🚪 দরজাটা নিজে নিজে খুলছে...",
  "💀 বু! ভয় পেলে তো? 😄"
];

const stop = jid => {
  (activeSessions.get(jid) || []).forEach(clearTimeout);
  return activeSessions.delete(jid);
};

export default {
  config: {
    name: "su",
    aliases: ["scare"],
    version: "2.0",
    author: AUTHOR,
    role: 2,
    category: "fun",
    guide: "{pn} @mention/reply | {pn} off"
  },

  onStart: async function ({ sock, message, jid, args, reply }) {
    if (String(args[0] || "").toLowerCase() === "off") {
      return reply(stop(jid) ? "☑️" : "❌");
    }

    const info = message.message?.extendedTextMessage?.contextInfo || {};
    const target = info.mentionedJid?.[0] || info.participant;
    if (!target) return reply("👻 কাকে ভয় দেখাবো? Mention অথবা Reply করো।");

    stop(jid);
    const tag = "@" + target.split("@")[0];

    activeSessions.set(jid, LINES.map((line, i) => setTimeout(() => {
      sock.sendMessage(jid, { text: `${line} ${tag}`, mentions: [target] }).catch(() => {});
    }, i * 4000)));
  }
};
