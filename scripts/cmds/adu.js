// AUTHOR: Saju Islam
// Original idea: MOHAMMAD BADOL

import { AUTHOR } from "../../config.js";
import { normalizeNumber } from "../../config.js";

export default {
  config: {
    name: "adu",
    aliases: [],
    version: "6.0.0",
    author: AUTHOR,
    role: 1,
    cooldown: 5,
    category: "group",
    shortDescription: "Number / mention / reply diye group e add",
    guide: "{pn} 8801XXXXXXXXX (max 5)"
  },

  onStart: async ({ sock, jid, isGroup, args, mentionedJid, quotedSenderJid, quotedMessage, reply }) => {
    if (!isGroup) return reply("❌ এই কমান্ড শুধু গ্রুপে কাজ করে।");

    let targets = args
      .filter(value => !value.startsWith("@"))
      .map(value => value.replace(/\D/g, ""))
      .filter(value => value.length >= 10)
      .map(value => normalizeNumber(value) + "@s.whatsapp.net");
    targets.push(...mentionedJid);
    if (!targets.length && quotedMessage && quotedSenderJid) targets.push(quotedSenderJid);
    targets = [...new Set(targets)].slice(0, 5);

    if (!targets.length) {
      return reply("📌 ব্যবহার: ,adu 8801XXXXXXXXX\nঅথবা কারো মেসেজে reply দিয়ে ,adu");
    }

    for (const target of targets) {
      const tag = "@" + target.split("@")[0];
      try {
        const [result] = await sock.groupParticipantsUpdate(jid, [target], "add");
        if (result?.status === "200") {
          await sock.sendMessage(jid, { text: `✅ ${tag} কে add করা হলো 🎉`, mentions: [target] });
          continue;
        }
        if (result?.status === "409") {
          await sock.sendMessage(jid, { text: `⚠️ ${tag} আগে থেকেই group এ আছে।`, mentions: [target] });
          continue;
        }
        const code = await sock.groupInviteCode(jid);
        await reply(`❌ সরাসরি add হলো না। এই link টা তাকে পাঠাও:\nhttps://chat.whatsapp.com/${code}`);
      } catch (error) {
        console.error("[ADU]", error.message);
        await reply("❌ Add করা যায়নি। Bot group admin কিনা দেখো।");
      }
    }
  }
};
