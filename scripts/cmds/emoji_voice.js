// AUTHOR: 𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌
// WhatsApp Emoji Voice Auto Reply

import { AUTHOR } from "../../config.js";
import { readData, writeData } from "../../database/index.js";

const cooldowns = new Map();
const normalizeKey = value => String(value || "").normalize("NFC").replace(/[\uFE0E\uFE0F]/g, "").trim().toLowerCase();
const COOLDOWN_TIME = 3 * 60 * 1000;

const emojiAudioMap = {
  "🥱": ["https://files.catbox.moe/088yxs.mp3"],
  "😁": ["https://files.catbox.moe/ef6me4.mp3"],
  "😌": ["https://files.catbox.moe/epqwbx.mp3"],
  "🥺": ["https://files.catbox.moe/458umf.mp3"],
  "🤭": ["https://files.catbox.moe/5s606f.mp3"],
  "😅": ["https://files.catbox.moe/7hvdo6.mp3"],
  "😏": ["https://files.catbox.moe/z9e52r.mp3"],
  "😞": ["https://files.catbox.moe/tdimtx.mp3"],
  "🤫": ["https://files.catbox.moe/0uii99.mp3"],
  "🍼": ["https://files.catbox.moe/gvrvkh.mp3"],
  "🤔": ["https://files.catbox.moe/m1equb.mp3"],
  "🥰": ["https://files.catbox.moe/1ojauw.mp3"],
  "🤦": ["https://files.catbox.moe/ivlvoq.mp3"],
  "😘": ["https://files.catbox.moe/hd0zfr.mp3"],
  "😑": ["https://files.catbox.moe/z1evci.mp3"],
  "😢": ["https://files.catbox.moe/shxwj1.mp3"],
  "🙊": ["https://files.catbox.moe/3bejxv.mp3"],
  "🤨": ["https://files.catbox.moe/4aci0r.mp3"],
  "😡": ["https://files.catbox.moe/b5y405.mp3"],
  "🤬": ["https://files.catbox.moe/b5y405.mp3"],
  "🙈": ["https://files.catbox.moe/3qc90y.mp3"],
  "😍": ["https://files.catbox.moe/r13v24.mp3"],
  "😭": ["https://files.catbox.moe/d9w35v.mp3"],
  "😱": ["https://files.catbox.moe/mu0kka.mp3"],
  "😻": ["https://files.catbox.moe/y8ul2j.mp3"],
  "😿": ["https://files.catbox.moe/tqxemm.mp3"],
  "💔": ["https://files.catbox.moe/6yanv3.mp3"],
  "🤣": ["https://files.catbox.moe/ipihl6.mp3"],
  "🥹": ["https://files.catbox.moe/cj6ny7.mp3"],
  "বট": ["https://files.catbox.moe/3u6shs.mp3"],
  "🫣": ["https://files.catbox.moe/2qjfwl.mp3"],
  "🐸": ["https://files.catbox.moe/9u1857.mp3"],
  "💋": ["https://files.catbox.moe/hd0zfr.mp3"],
  "🫦": ["https://files.catbox.moe/61w3i0.mp3"],
  "😴": ["https://files.catbox.moe/rm5ozj.mp3"],
  "🙏": ["https://files.catbox.moe/2aw07b.mp3"],
  "😼": ["https://files.catbox.moe/4oz916.mp3"],
  "🖕": ["https://files.catbox.moe/372kl0.mp3"],
  "🥵": ["https://files.catbox.moe/c0odmp.mp3"],
  "🙂": ["https://files.catbox.moe/k2n3ym.mp4"],
  "😒": ["https://files.catbox.moe/ww8yts.mp3"],
  "😓": ["https://files.catbox.moe/zh3mdg.mp3"],
  "🤧": ["https://files.catbox.moe/zh3mdg.mp3"],
  "🙄": ["https://files.catbox.moe/vgzkeu.mp3"],
  "good night": ["https://files.catbox.moe/i29m4q.mp3"],
  "গুড নাইট": ["https://files.catbox.moe/i29m4q.mp3"],
  "good morning": ["https://files.catbox.moe/8gzqx5.mp3"],
  "গুড মর্নিং": ["https://files.catbox.moe/8gzqx5.mp3"],
  "saju": ["https://files.catbox.moe/9w6moo.mp3"],
  "সাজু ভাই": ["https://files.catbox.moe/9w6moo.mp3"],
  "সাজু": ["https://files.catbox.moe/9w6moo.mp3", "https://files.catbox.moe/3u6shs.mp3"],
  "সিয়া.ম": ["https://files.catbox.moe/9w6moo.mp3"],
  "@saju": ["https://files.catbox.moe/cciqsq.mp4"],
  "@everyone": ["https://files.catbox.moe/stcply.mp3"],
  "👍": ["https://files.catbox.moe/4ojlc3.mp4"],
  "☺": ["https://files.catbox.moe/p2mi4u.mp3"],
  "😊": ["https://files.catbox.moe/p2mi4u.mp3"],
  "🌚": ["https://files.catbox.moe/ze3wu1.mp3"],
  "🌝": ["https://files.catbox.moe/ze3wu1.mp3"],
  "👀": ["https://files.catbox.moe/372kl0.mp3"],
  "😆": ["https://files.catbox.moe/r4unub.mp3"],
  "😩": ["https://files.catbox.moe/vb01zl.mp3"],
  "😂": ["https://files.catbox.moe/vknlt2.mp3"],
  "🫶": ["https://files.catbox.moe/hyo82t.mp3"]
};

const normalizedMap = new Map(
  Object.entries(emojiAudioMap).map(([key, urls]) => [normalizeKey(key), urls])
);

export default {
  config: {
    name: "emoji_voice",
    aliases: ["emojivoice", "emvoice"],
    version: "2.1.0-wa",
    author: AUTHOR,
    countDown: 5,
    role: 0,
    shortDescription: "Emoji দিলে অটোমেটিক ভয়েস পাঠাবে",
    longDescription: "নির্দিষ্ট Emoji বা শব্দ পাঠালে র‍্যান্ডম ভয়েস পাঠাবে।",
    category: "SYSTEM",
    usage: "যেকোনো সেট করা Emoji পাঠাও"
  },

  onStart: async ({ jid, args, permission, reply }) => {
    const action = String(args[0] || "").toLowerCase();
    const data = await readData("emojivoice", {});

    if (action === "on" || action === "off") {
      if (jid.endsWith("@g.us") && permission.roleLevel < 1) {
        return reply("⛔ শুধু Group Admin on/off করতে পারবে।");
      }
      data[jid] = action === "on";
      await writeData("emojivoice", data);
      return reply(`🎙️ Emoji Voice : ${action.toUpperCase()}`);
    }

    return reply(
      `🎙️ Emoji Voice : ${data[jid] === false ? "OFF" : "ON"}\n\n,emojivoice on\n,emojivoice off`
    );
  },

  onChat: async ({ sock, jid, senderJid, body, message, reply }) => {
    if (!sock || !jid || !body || message?.key?.fromMe) return;

    const triggerKey = normalizeKey(body);
    if (!triggerKey) return;
    const audioList = normalizedMap.get(triggerKey);
    if (!audioList?.length) return;
    if ((await readData("emojivoice", {}))[jid] === false) return;

    const cooldownKey = `${senderJid || jid}_${triggerKey}`;
    const now = Date.now();
    const expiresAt = cooldowns.get(cooldownKey);
    if (expiresAt && now < expiresAt) return;

    const audioUrl = audioList[Math.floor(Math.random() * audioList.length)];
    try {
      const response = await fetch(audioUrl, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error(`Audio download failed: HTTP ${response.status}`);

      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.length || buffer.length > 12 * 1024 * 1024) {
        throw new Error("Downloaded media is empty or too large");
      }

      const isMp4 = new URL(audioUrl).pathname.toLowerCase().endsWith(".mp4");
      if (isMp4) {
        await sock.sendMessage(
          jid,
          { video: buffer, mimetype: "video/mp4" },
          message ? { quoted: message } : {}
        );
      } else {
        await sock.sendMessage(
          jid,
          { audio: buffer, mimetype: "audio/mpeg", ptt: false },
          message ? { quoted: message } : {}
        );
      }
      cooldowns.set(cooldownKey, Date.now() + COOLDOWN_TIME);
    } catch (error) {
      console.error("[EMOJI VOICE ERROR]", error?.message || error);
      if (typeof reply === "function") {
        await reply("❌ ভয়েস পাঠানো যায়নি। পরে আবার চেষ্টা করো।").catch(() => {});
      }
    }

    if (cooldowns.size > 1000) {
      for (const [key, expiry] of cooldowns) {
        if (Date.now() >= expiry) cooldowns.delete(key);
      }
    }
  }
};
