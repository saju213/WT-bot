// AUTHOR: 𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌
// SAJU BABY BOT - WhatsApp Baileys
// Friend + Caring Mode + Per User Memory

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const API = "https://noobs-api.top/dipto/baby";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MEMORY_FILE = path.join(__dirname, "baby-memory.json");

const boldMap = {
  A:"𝗔",B:"𝗕",C:"𝗖",D:"𝗗",E:"𝗘",F:"𝗙",G:"𝗚",H:"𝗛",I:"𝗜",J:"𝗝",K:"𝗞",L:"𝗟",M:"𝗠",N:"𝗡",O:"𝗢",P:"𝗣",Q:"𝗤",R:"𝗥",S:"𝗦",T:"𝗧",U:"𝗨",V:"𝗩",W:"𝗪",X:"𝗫",Y:"𝗬",Z:"𝗭",
  a:"𝗮",b:"𝗯",c:"𝗰",d:"𝗱",e:"𝗲",f:"𝗳",g:"𝗴",h:"𝗵",i:"𝗶",j:"𝗷",k:"𝗸",l:"𝗹",m:"𝗺",n:"𝗻",o:"𝗼",p:"𝗽",q:"𝗾",r:"𝗿",s:"𝘀",t:"𝘁",u:"𝘂",v:"𝘃",w:"𝘄",x:"𝘅",y:"𝘆",z:"𝘇",
  0:"𝟬",1:"𝟭",2:"𝟮",3:"𝟯",4:"𝟰",5:"𝟱",6:"𝟲",7:"𝟳",8:"𝟴",9:"𝟵"
};

function toBold(value) {
  return String(value || "")
    .split("")
    .map(char => boldMap[char] || char)
    .join("");
}

function getUserKey(senderJid) {
  return crypto
    .createHash("sha256")
    .update(String(senderJid || "unknown"))
    .digest("hex");
}

async function readMemory() {
  try {
    const data = await fs.readFile(MEMORY_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") return {};
    console.error("[BABY MEMORY READ]", error);
    return {};
  }
}

let saveQueue = Promise.resolve();

function saveMemory(memory) {
  saveQueue = saveQueue
    .then(async () => {
      const tempFile = MEMORY_FILE + ".tmp";

      await fs.writeFile(
        tempFile,
        JSON.stringify(memory, null, 2),
        "utf8"
      );

      await fs.rename(tempFile, MEMORY_FILE);
    })
    .catch(error => {
      console.error("[BABY MEMORY SAVE]", error);
    });

  return saveQueue;
}

const modes = {
  friend: {
    name: "বন্ধু",
    prompt: `
তুমি একজন বন্ধুসুলভ বাংলা AI chatbot।
সহজ, স্বাভাবিক, মজার এবং আন্তরিক ভাষায় কথা বলবে।
বন্ধুর মতো ব্যবহার করবে।
`
  },

  caring: {
    name: "কেয়ারিং",
    prompt: `
তুমি একজন যত্নশীল ও আন্তরিক বাংলা AI chatbot।
কথায় কোমলতা, সহানুভূতি এবং যত্ন প্রকাশ করবে।
ব্যবহারকারী মন খারাপ করলে উৎসাহ দেবে।
`
  },

  funny: {
    name: "ফানি",
    prompt: `
তুমি একজন মজার বাংলা AI chatbot।
হালকা হাসি, মজার উত্তর ও বন্ধুসুলভ কথা বলবে।
অপ্রয়োজনীয় অপমান করবে না।
`
  },

  normal: {
    name: "সাধারণ",
    prompt: `
তুমি একজন সাধারণ বাংলা AI chatbot।
সহজ, পরিষ্কার এবং তথ্যপূর্ণ উত্তর দেবে।
`
  }
};

const randomMoods = [
  "আজ তোমার কথায় একটু মজার mood রাখো।",
  "আজ একটু caring tone রাখো।",
  "আজ শান্ত ও বন্ধুসুলভ tone রাখো।",
  "আজ একটু cheerful tone রাখো।"
];

async function askBot(text, senderJid) {
  const question = String(text || "").trim();

  if (!question) {
    return "কিছু লিখে পাঠাও, আমি উত্তর দেওয়ার চেষ্টা করব।";
  }

  const userKey = getUserKey(senderJid);
  const memory = await readMemory();

  if (!memory[userKey]) {
    memory[userKey] = {
      mode: "friend",
      history: []
    };
  }

  const userData = memory[userKey];

  if (!modes[userData.mode]) {
    userData.mode = "friend";
  }

  const selectedMode = modes[userData.mode];

  const history = Array.isArray(userData.history)
    ? userData.history.slice(-12)
    : [];

  const previousConversation = history
    .map(item => {
      return `${item.role === "user" ? "ব্যবহারকারী" : "বট"}: ${item.content}`;
    })
    .join("\n");

  const mood =
    randomMoods[Math.floor(Math.random() * randomMoods.length)];

  const prompt = `
${selectedMode.prompt}

${mood}

তুমি AI chatbot। বাস্তব অনুভূতি আছে বলে দাবি করবে না।
ব্যবহারকারীর আগের কথোপকথন মনে রেখে উত্তর দেবে।
আগের কথার সঙ্গে বর্তমান কথার সম্পর্ক বজায় রাখবে।
বাংলায় স্বাভাবিকভাবে উত্তর দেবে।

আগের কথোপকথন:
${previousConversation || "আগের কোনো কথোপকথন নেই।"}

বর্তমান ব্যবহারকারীর বার্তা:
${question}
`.trim();

  const url =
    API +
    "?text=" + encodeURIComponent(prompt) +
    "&senderID=" + encodeURIComponent(senderJid || "") +
    "&font=1";

  const response = await fetch(url, {
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error("API Error: " + response.status);
  }

  const data = await response.json();

  const answer = String(
    data?.reply || "দুঃখিত, এখন উত্তর দিতে পারছি না।"
  );

  userData.history.push(
    {
      role: "user",
      content: question
    },
    {
      role: "assistant",
      content: answer
    }
  );

  // Keep only recent conversation
  userData.history = userData.history.slice(-20);

  memory[userKey] = userData;

  await saveMemory(memory);

  return answer;
}

async function handleSpecial(text, senderJid, reply) {
  const input = String(text || "").trim();

  // MODE COMMAND
  const modeMatch = input.match(/^mode\s+(friend|caring|funny|normal)$/i);

  if (modeMatch) {
    const mode = modeMatch[1].toLowerCase();
    const userKey = getUserKey(senderJid);

    const memory = await readMemory();

    if (!memory[userKey]) {
      memory[userKey] = {
        mode: "friend",
        history: []
      };
    }

    memory[userKey].mode = mode;

    await saveMemory(memory);

    return reply(
      toBold(
        "✅ তোমার Baby Bot-এর Mode পরিবর্তন করা হয়েছে!\n\n" +
        "🎭 Mode: " + modes[mode].name
      )
    );
  }

  // CLEAR MEMORY COMMAND
  if (/^memory\s+clear$/i.test(input)) {
    const userKey = getUserKey(senderJid);
    const memory = await readMemory();

    if (memory[userKey]) {
      memory[userKey].history = [];
      await saveMemory(memory);
    }

    return reply(
      toBold(
        "🧹 তোমার আগের কথোপকথনের Memory Clear করা হয়েছে!"
      )
    );
  }

  return null;
}

const randomReplies = [
  "হ্যাঁ, বলো! কীভাবে সাহায্য করতে পারি? 😊",
  "আমি শুনছি—তোমার কথাটা বলো। 🤖",
  "বট হাজির! কী জানতে চাও?",
  "একটু বিস্তারিত বলো, তাহলে সাহায্য করতে পারব।",
  "জি, বলো! 😊",
  "তোমার প্রশ্নটা লিখে দাও, সাহায্য করার চেষ্টা করছি।",
  "কী খবর? আজ কী নিয়ে কথা বলবে? 😄",
  "বলো বন্ধু, আমি শুনছি। 💬"
];

export default {
  config: {
    name: "bot",
    aliases: ["mbot", "milonbot", "baby", "বট"],
    version: "12.0.0-wa",
    author: "𝐒𝐀𝐉𝐔 𝐈𝐒𝐋𝐀𝐌",
    role: "USER",
    countDown: 0,
    description: "Bangla AI Baby Bot with Memory",
    category: "fun",
    guide:
      "{pn} [text]\n" +
      "{pn} mode friend\n" +
      "{pn} mode caring\n" +
      "{pn} mode funny\n" +
      "{pn} mode normal\n" +
      "{pn} memory clear\n" +
      "{pn} teach প্রশ্ন - উত্তর"
  },

  onStart: async ({ args, reply, message, senderJid }) => {
    try {
      if (!args.length) {
        return reply(
          toBold(
            "「 " + (message.pushName || "User") + " 」\n\n" +
            "আমি তোমার Baby Bot! 😊\n" +
            "আমার মেসেজে Reply করেও কথা বলতে পারবে।\n\n" +
            "🎭 Mode: friend / caring / funny / normal\n" +
            "🧠 Memory: Per User\n\n" +
            "Mode পরিবর্তন:\n" +
            "bot mode friend\n\n" +
            "Memory Clear:\n" +
            "bot memory clear"
          )
        );
      }

      const commandText = args.join(" ").trim();

      const special = await handleSpecial(
        commandText,
        senderJid,
        reply
      );

      if (special !== null) return special;

      // TEACH COMMAND
      if (args[0].toLowerCase() === "teach") {
        const teachingText = args.slice(1).join(" ");
        const separator = teachingText.indexOf("-");

        if (separator < 0) {
          return reply(
            "⚠️ Format: bot teach প্রশ্ন - উত্তর"
          );
        }

        const question = teachingText
          .slice(0, separator)
          .trim();

        const answer = teachingText
          .slice(separator + 1)
          .trim();

        if (!question || !answer) {
          return reply(
            "⚠️ প্রশ্ন এবং উত্তর দুটোই লিখতে হবে।"
          );
        }

        const url =
          API +
          "?teach=" + encodeURIComponent(question) +
          "&reply=" + encodeURIComponent(answer) +
          "&senderID=" + encodeURIComponent(senderJid || "");

        const response = await fetch(url, {
          signal: AbortSignal.timeout(20000)
        });

        if (!response.ok) {
          throw new Error("Teach API Error: " + response.status);
        }

        const data = await response.json();

        return reply(
          toBold(
            "✅ Added: " +
            (data.message || "শেখানো সম্পন্ন হয়েছে")
          )
        );
      }

      return reply(
        toBold(await askBot(commandText, senderJid))
      );

    } catch (error) {
      console.error("[BABY COMMAND]", error);

      return reply(
        "❌ API Busy! একটু পরে আবার চেষ্টা করো।"
      );
    }
  },

  onReply: async ({ body, senderJid, reply }) => {
    try {
      if (!body?.trim()) return;

      const special = await handleSpecial(
        body.trim(),
        senderJid,
        reply
      );

      if (special !== null) return special;

      return reply(
        toBold(await askBot(body, senderJid))
      );

    } catch (error) {
      console.error("[BABY REPLY]", error);

      return reply(
        "❌ API Busy! একটু পরে আবার চেষ্টা করো।"
      );
    }
  },

  onChat: async ({ body, message, senderJid, reply }) => {
    try {
      if (
        !body ||
        !message ||
        message.key?.fromMe ||
        body.startsWith(",")
      ) {
        return;
      }

      const trigger = /(^|\s)(bot|বট)(?=$|\s|[!?.,])/i;

      if (!trigger.test(body)) return;

      const question = body
        .replace(trigger, " ")
        .trim();

      if (!question) {
        const response =
          randomReplies[
            Math.floor(Math.random() * randomReplies.length)
          ];

        return reply(
          toBold(
            "「 " + (message.pushName || "User") + " 」\n\n" +
            response
          )
        );
      }

      const special = await handleSpecial(
        question,
        senderJid,
        reply
      );

      if (special !== null) return special;

      return reply(
        toBold(await askBot(question, senderJid))
      );

    } catch (error) {
      console.error("[BABY AUTO-REPLY]", error);

      return reply(
        "❌ API Busy! একটু পরে আবার চেষ্টা করো।"
      );
    }
  }
};
