// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";
import { download, toVoiceNote } from "../../core/media.js";

const VOICE_URL = "https://www.image2url.com/r2/default/audio/1796471353843-6b87702f-d2db-4534-b294-235e788e520f.mp3";

export default {
  config: {
    name: "fork",
    aliases: ["repo", "source", "github"],
    version: "8.0.0",
    author: AUTHOR,
    role: 0,
    cooldown: 5,
    category: "info",
    shortDescription: "Send horror voice"
  },

  onStart: async ({ sock, jid, event, reply }) => {
    try {
      const audio = await toVoiceNote(await download(VOICE_URL));
      await sock.sendMessage(jid, { audio, mimetype: "audio/ogg; codecs=opus", ptt: true }, { quoted: event });
    } catch (error) {
      console.error("[FORK]", error.message);
      await reply("❌ ভয়েস পাঠানো যায়নি: " + error.message);
    }
  }
};
