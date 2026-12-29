// AUTHOR: Saju Islam

import { AUTHOR } from "../../config.js";

const replyMessage = "➖" + "\n".repeat(520) + "🙋🏻";

export default {
  config: {
    name: "rf",
    aliases: ["cm", "dcmd"],
    version: "1.2.0",
    author: AUTHOR,
    role: 0,
    countDown: 2,
    category: "utility",
    shortDescription: "🤧 Auto Reply"
  },

  onStart: ({ reply }) => reply(replyMessage),

  onChat: async ({ body, reply }) => {
    if (body?.trim() === "🤧") await reply(replyMessage);
  }
};
