
// AUTHOR: 𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌
// WARNING: লেখকের নাম পরিবর্তন করলে এই ফাইল Disable হবে।

import { AUTHOR } from "../../config.js";

export default {
  config: {
    name: "test",
    aliases: ["check", "ping"],
    version: "1.0.0",
    author: "𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌",
    role: "USER",
    shortDescription: "Test WhatsApp bot",
    longDescription: "পরীক্ষা করে দেখবে WhatsApp Bot-এর Command System ঠিকমতো কাজ করছে কিনা।",
    category: "SYSTEM",
    usage: ".test"
  },

  onStart: async ({ reply, pushName, senderJid, isGroup }) => {
    await reply(
      `╭━━━━━━━━━━━━━━━━━━╮
       ༒ SAJU ISLAM BOT ༒
╰━━━━━━━━━━━━━━━━━━╯

╭━━━〔 COMMAND TEST 〕━━━╮
│
│ ✅ Status : Working
│ 👤 Name : ${pushName}
│ 🆔 Sender : ${senderJid}
│ 📍 Type : ${isGroup ? "Group" : "Inbox"}
│ ⚙️ Prefix : .
│ 📦 Version : 5.0.0
│ ✍️ Author : 𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌
│
╰━━━━━━━━━━━━━━━━━━╯

🎉 Command System Successfully Working!`
    );
  }
};
