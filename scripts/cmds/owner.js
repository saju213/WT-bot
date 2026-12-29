// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";
import { download } from "../../core/media.js";

const OWNER_PASSWORD = process.env.OWNER_PASSWORD || "saju764263@#$";
const EXPIRE_MS = 2 * 60 * 1000;
const VIDEO_URL = "https://files.catbox.moe/ns0l4o.mp4";

// ═════════════ STYLISH MESSAGES ═════════════

const PASSWORD_MESSAGE = `
☠️━━━━━━━━━━━━━━━━━━━━☠️
    𓆩 🩸 𝐃𝐀𝐑𝐊 𝐒𝐄𝐂𝐔𝐑𝐈𝐓𝐘 🩸 𓆪
☠️━━━━━━━━━━━━━━━━━━━━☠️

😈 আরে দাঁড়াও! এত সহজে Owner দেখা যায় নাকি? 🤣

🦇 𝐎𝐖𝐍𝐄𝐑 𝐈𝐒 𝐇𝐈𝐃𝐃𝐄𝐍!

🔐 আগে Password দাও!
💀 এই মেসেজে Reply দিয়ে Password লিখো।

👻 ভুল Password দিলে Owner-ও চিনবে না! 😂

⏳ 𝐓𝐈𝐌𝐄 𝐋𝐈𝐌𝐈𝐓 : ২ মিনিট

━━━━━━━━━━━━━━━━━━━━
       👑 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌
       ☠️ 𝐀𝐂𝐂𝐄𝐒𝐒 𝐑𝐄𝐐𝐔𝐈𝐑𝐄𝐃 ☠️
`;

const WRONG_MESSAGE = `
☠️━━━━━━━━━━━━━━━━━━━━☠️

      🤣 𝐇𝐀𝐇𝐀𝐇𝐀! 𝐖𝐑𝐎𝐍𝐆! 🤣

💀 এইটা Password নাকি WiFi-এর নাম? 😂

🔐 𝐏𝐀𝐒𝐒𝐖𝐎𝐑𝐃 𝐌𝐈𝐒𝐌𝐀𝐓𝐂𝐇!

😈 আবার চেষ্টা করো!
কিন্তু Owner-এর দরজা এত সহজে খুলবে না!

🦇 𝐒𝐀𝐉𝐔 𝐒𝐄𝐂𝐔𝐑𝐈𝐓𝐘

☠️━━━━━━━━━━━━━━━━━━━━☠️
`;

const SUCCESS_MESSAGE = `
🩸━━━━━━━━━━━━━━━━━━━━🩸

      👑 𝐀𝐂𝐂𝐄𝐒𝐒 𝐆𝐑𝐀𝐍𝐓𝐄𝐃 👑

😈 বাহ! অবশেষে Password মিলেছে!

🦇 Security System তোমাকে চিনে ফেলেছে!

💀 Owner-এর Profile আসছে...
🤣 ভয় পেও না, ভিডিও দেখে পালিয়ে যেও না!

       𓆩 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 𓆪

🖤━━━━━━━━━━━━━━━━━━━━🖤
`;

const EXPIRED_MESSAGE = `
⌛━━━━━━━━━━━━━━━━━━━━⌛

      ☠️ 𝐓𝐈𝐌𝐄 𝐎𝐔𝐓 ☠️

🤣 এত দেরি করলে কেন?
Owner কি তোমার জন্য বসে থাকবে? 😂

🔐 Password Request শেষ হয়ে গেছে!

😈 আবার চেষ্টা করতে চাইলে ,owner লেখো।

      👑 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌

☠️━━━━━━━━━━━━━━━━━━━━☠️
`;

const CAPTION = `
╔═══════ 🖤 ═══════╗
  𓆩 𝐒𝐀𝐘 𝐌𝐘 𝐆𝐑𝐄𝐀𝐓 𓆪
       𝐎𝐖𝐍𝐄𝐑, 𝐌𝐘 𝐃𝐄𝐀𝐑
╚═══════ 🦇 ═══════╝

       👇🏻🙍🏻
`;

const OWNER_TEXT = `
☠️━━━〔 𝐃𝐀𝐑𝐊 𝐎𝐖𝐍𝐄𝐑 〕━━━☠️

       𓆩 🩸 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌 🩸 𓆪

       👑 𝐓𝐇𝐄 𝐃𝐀𝐑𝐊 𝐋𝐄𝐆𝐄𝐍𝐃 👑

━━━━━━━━━━━━━━━━━━━━

       ❣️ 𝐏𝐄𝐑𝐒𝐎𝐍𝐀𝐋 𝐈𝐍𝐅𝐎 ❣️

  🩸 NAME        : SAJU ISLAM
  🩸 USERNAME    : saju_islam
  🩸 COUNTRY     : BANGLADESH 🇧🇩
  🩸 LANGUAGE    : BANGLA / ENGLISH
  🩸 PERSONALITY : CALM & LOVELY 🖤
  🩸 ATTITUDE    : UNBREAKABLE ⚡

━━━━━━━━━━━━━━━━━━━━

       🦇 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 𝐈𝐍𝐅𝐎

  💻 DEVELOPER : 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌
  ⚙️ FRAMEWORK : GOATBOT V2
  👑 CREDIT    : 𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌
  💻 SKILL     : JAVASCRIPT
  🖥️ RUNTIME   : NODE.JS
  🩸 PROJECT   : SAJU-HRRR-BOT
  🚀 HOSTING   : RENDER

━━━━━━━━━━━━━━━━━━━━

       ⚰️ 𝐌𝐘 𝐀𝐓𝐓𝐈𝐓𝐔𝐃𝐄

  ❝ কথা কম, কাজ বেশি।
     নিজের পরিচয় নিজেই তৈরি করি।

     নীরবতা আমার শক্তি,
     আত্মবিশ্বাস আমার পরিচয়।

     সম্মান দিলে সম্মান পাবে,
     অহংকার দেখালে দূরত্ব পাবে। ❞

━━━━━━━━━━━━━━━━━━━━

       🕷️ 𝐃𝐀𝐑𝐊 𝐌𝐈𝐍𝐃𝐒𝐄𝐓

  ☠️ SILENCE IS MY STYLE
  🖤 DARKNESS IS MY VIBE
  👑 RESPECT IS MY RULE
  ⚡ DREAM BIG, STAY STRONG

━━━━━━━━━━━━━━━━━━━━━━━━
WT:8801857148644

       𓆩 👑 𝐏𝐎𝐖𝐄𝐑𝐄𝐃 𝐁𝐘 👑 𓆪

              𝐒𝐀𝐉𝐔_𝐈𝐒𝐋𝐀𝐌

     ☠️ 𝐒𝐓𝐀𝐘 𝐋𝐎𝐕𝐄𝐋𝐘
          𝐒𝐓𝐀𝐘 𝐃𝐀𝐑𝐊 ☠️

━━━━━━━━━━━━━━━━━━━━━━━━
`;

export default {
  config: {
    name: "owner",
    aliases: ["creator", "dev"],
    version: "11.0.0",
    author: AUTHOR,
    countDown: 5,
    role: 0,
    category: "OWNER",
    shortDescription: "Password Protected Owner Profile",
    guide: "{pn}"
  },

  onStart: ({ reply }) => reply(PASSWORD_MESSAGE),

  onReply: async ({ sock, jid, event, body, senderJid, Reply, reply }) => {
    if (senderJid !== Reply.senderJid) {
      return reply("😈 𝐇𝐄𝐘! এই Password Request তোমার জন্য নয়! 😂");
    }
    if (Date.now() - Reply.createdAt > EXPIRE_MS) return reply(EXPIRED_MESSAGE);
    if (body.trim() !== OWNER_PASSWORD) return reply(WRONG_MESSAGE);

    // Password group e jeno na thake (bot admin hole delete hobe)
    await sock.sendMessage(jid, { delete: event.key }).catch(() => {});
    await sock.sendMessage(jid, { text: SUCCESS_MESSAGE });

    const caption = CAPTION + "\n" + OWNER_TEXT;
    try {
      const video = await download(VIDEO_URL);
      await sock.sendMessage(jid, { video, mimetype: "video/mp4", caption });
    } catch (error) {
      console.error("[OWNER VIDEO]", error.message);
      await sock.sendMessage(jid, { text: caption });
    }
  }
};
