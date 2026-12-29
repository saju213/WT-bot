// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";
import { readData, writeData } from "../../database/index.js";

export default {
  config: {
    name: "antiout",
    aliases: [],
    version: "2.0.0",
    author: AUTHOR,
    role: 1,
    category: "group",
    shortDescription: "কেউ Leave নিলে আবার add করবে",
    guide: "{pn} on | off"
  },

  onStart: async ({ jid, isGroup, args, reply }) => {
    if (!isGroup) return reply("⚠️ শুধু Group এ কাজ করে।");
    const data = await readData("antiout", {});
    const action = String(args[0] || "").toLowerCase();

    if (action !== "on" && action !== "off") {
      return reply(`Antiout : ${data[jid] ? "ON" : "OFF"}\n,antiout on | off`);
    }

    data[jid] = action === "on";
    await writeData("antiout", data);
    return reply(`✅ Antiout ${action.toUpperCase()} (Bot কে group admin হতে হবে)`);
  }
};
