// AUTHOR: Saju Islam
import { AUTHOR } from "../../config.js";
import axios from "axios";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { execFile } from "child_process";
import { promisify } from "util";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_DIR = path.join(__dirname, "../../cache");
const run = promisify(execFile);

const MY_LINK = "";
const API_KEY = "juwel-song-api";
const DL_API = "https://juwel-song-api-1.onrender.com/api/video";

const DIPTO_URL = "https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json";
const SAGOR_URL = "https://raw.githubusercontent.com/SAGOR-OFFICIAL-09/api/refs/heads/main/ApiUrl.json";
const MAHMUD_URL = "https://raw.githubusercontent.com/mahmud-aura-dev/HINATA/main/baseApiUrl.json";

const PIPED_URLS = [
  "https://pipedapi.kavin.rocks/streams/",
  "https://pipedapi.adminforge.de/streams/",
  "https://pipedapi.leptons.xyz/streams/"
];

const MAX_SIZE = 25 * 1024 * 1024;
const MAX_RESULTS = 5;
const RATE_LIMIT = 5;
const RATE_WINDOW = 60 * 60 * 1000;
const SELECT_TIMEOUT = 2 * 60 * 1000;
const API_TIMEOUT = 60000;

const MARK = "𝐒𝐎𝐍𝐆 𝐒𝐄𝐀𝐑𝐂𝐇";
const FOOT = "🕸️ SAJU ISLAM • 🥰😘";

const NUMS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"];

const YT_RE = /^(?:https?:\/\/)?(?:m\.|www\.)?(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))((\w|-){11})(?:\S+)?$/;

const usage = new Map();

const baseCache = {
  dipto: { url: null, t: 0 },
  sagor: { url: null, t: 0 },
  mahmud: { url: null, t: 0 }
};

function bold(text) {
  return Array.from(String(text)).map(ch => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90)
      return String.fromCodePoint(0x1d400 + c - 65);
    if (c >= 97 && c <= 122)
      return String.fromCodePoint(0x1d41a + c - 97);
    if (c >= 48 && c <= 57)
      return String.fromCodePoint(0x1d7ce + c - 48);
    return ch;
  }).join("");
}

function cut(str, n) {
  const s = String(str || "");
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function fmtNum(v) {
  const n = Number(v) || 0;
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return String(n);
}

function formatDuration(d) {
  if (!d) return "--";
  if (typeof d === "object")
    d = d.timestamp || d.text || d.seconds || d.duration;
  if (!d) return "--";

  if (typeof d === "number" || /^\d+$/.test(String(d))) {
    const n = Number(d);
    const h = Math.floor(n / 3600);
    const m = Math.floor((n % 3600) / 60);
    const s = n % 60;
    return h
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${m}:${String(s).padStart(2, "0")}`;
  }
  return String(d);
}

function formatInfo(video) {
  return `🎬 *${video.title}*
⏱ Duration: ${video.timestamp || "--"}
👀 Views: ${Number(video.views || 0).toLocaleString("en-US")}`;
}

function checkRate(uid) {
  const now = Date.now();
  const list = (usage.get(uid) || []).filter(t => now - t < RATE_WINDOW);
  usage.set(uid, list);

  if (list.length >= RATE_LIMIT)
    return { ok: false, wait: RATE_WINDOW - (now - list[0]) };

  list.push(now);
  return { ok: true, stamp: now };
}

function refundRate(uid, stamp) {
  const list = usage.get(uid) || [];
  const i = list.indexOf(stamp);
  if (i !== -1) list.splice(i, 1);
}

function formatLeft(ms) {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h
    ? `${h} ঘন্টা ${m} মিনিট`
    : m
      ? `${m} মিনিট ${sec} সেকেন্ড`
      : `${sec} সেকেন্ড`;
}

function reactTo(api, emoji, messageID) {
  try {
    api.setMessageReaction(emoji, messageID, () => {}, true);
  } catch {}
}

function sendMsg(api, body, threadID, replyID) {
  return new Promise(resolve => {
    try {
      api.sendMessage(body, threadID, (err, info) => {
        resolve(err ? null : info);
      }, replyID);
    } catch {
      resolve(null);
    }
  });
}

function unsend(api, messageID) {
  try {
    api.unsendMessage(messageID, () => {});
  } catch {}
}

function remember(threadID, senderID, list, action, jobs = []) {
  if (!global.sajuSongMap)
    global.sajuSongMap = new Map();

  global.sajuSongMap.set(`${threadID}:${senderID}`, {
    list,
    action,
    jobs,
    time: Date.now()
  });
}

async function getBase(kind) {
  const c = baseCache[kind];

  if (c.url && Date.now() - c.t < 10 * 60 * 1000)
    return c.url;

  const urls = {
    dipto: DIPTO_URL,
    sagor: SAGOR_URL,
    mahmud: MAHMUD_URL
  };

  try {
    const res = await axios.get(urls[kind], { timeout: 10000 });

    const url =
      kind === "dipto" ? res.data?.api :
      kind === "sagor" ? res.data?.apis?.ytdl :
      res.data?.mahmud;

    if (url) {
      c.url = url;
      c.t = Date.now();
    }

    return url || null;
  } catch {
    return c.url || null;
  }
}

async function baseApiUrlMahmud() {
  return getBase("mahmud");
}

async function searchVideos(query) {
  const results = [];

  try {
    const yts = (await import("yt-search")).default;
    const r = await yts(query);

    for (const i of (r.videos || [])) {
      const id = i.videoId || i.id;
      if (!id) continue;

      results.push({
        id,
        url: i.url || `https://www.youtube.com/watch?v=${id}`,
        title: i.title || "Unknown",
        timestamp: formatDuration(i.duration),
        author: { name: i.author?.name || "Unknown" },
        views: i.views || 0,
        thumbnail: i.thumbnail ||
          `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
      });

      if (results.length >= MAX_RESULTS) break;
    }
  } catch (e) {
    console.log("[yt-search]", e.message);
  }

  if (results.length) return results;

  const base = await baseApiUrlMahmud();

  if (base) {
    try {
      const r = await axios.get(
        `${base}/api/ytb/search?q=${encodeURIComponent(query)}`,
        { timeout: 20000 }
      );

      return (r.data?.results || []).slice(0, MAX_RESULTS).map(i => ({
        id: i.id,
        url: `https://www.youtube.com/watch?v=${i.id}`,
        title: i.title || "Unknown",
        timestamp: i.time || i.duration || "--",
        author: {
          name: typeof i.channel === "object"
            ? i.channel.name
            : i.channel || "Unknown"
        },
        views: i.views || 0,
        thumbnail: i.thumbnail ||
          `https://i.ytimg.com/vi/${i.id}/hqdefault.jpg`
      }));
    } catch (e) {
      console.log("[Mahmud Search]", e.message);
    }
  }

  return [];
}

function getThumb(song) {
  return song.thumbnail ||
    song.image ||
    song.thumbnails?.[0]?.url ||
    `https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`;
}

async function makeCollage(list) {
  try {
    const { createCanvas, loadImage } = await import("@napi-rs/canvas");

    const cols = 2;
    const cw = 360;
    const ch = 203;
    const rows = Math.ceil(list.length / cols);

    const canvas = createCanvas(cols * cw, rows * ch);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#140b20";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await Promise.all(list.map(async (v, i) => {
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;

      try {
        const res = await axios.get(getThumb(v), {
          responseType: "arraybuffer",
          timeout: 10000
        });

        const img = await loadImage(Buffer.from(res.data));

        const scale = Math.max(
          cw / img.width,
          ch / img.height
        );

        const dw = img.width * scale;
        const dh = img.height * scale;

        ctx.drawImage(
          img,
          (cw - dw) / 2 + x,
          (ch - dh) / 2 + y,
          dw,
          dh
        );
      } catch {
        ctx.fillStyle = "#292034";
        ctx.fillRect(x, y, cw, ch);
      }

      ctx.fillStyle = "#ed168b";
      ctx.beginPath();
      ctx.arc(x + 28, y + 28, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Arial";
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), x + 28, y + 36);

      ctx.textAlign = "left";
    }));

    await fs.ensureDir(CACHE_DIR);

    const out = path.join(
      CACHE_DIR,
      `song_pics_${Date.now()}.png`
    );

    fs.writeFileSync(out, canvas.toBuffer("image/png"));
    return out;
  } catch (e) {
    console.log("[Collage]", e.message);
    return null;
  }
}

async function urlSize(url) {
  try {
    const h = await axios.head(url, { timeout: 10000 });
    const len = Number(h.headers["content-length"]);
    return Number.isFinite(len) ? len : null;
  } catch {
    return null;
  }
}

async function downloadTo(url, filePath) {
  const res = await axios({
    url,
    method: "GET",
    responseType: "stream",
    timeout: API_TIMEOUT,
    maxRedirects: 5
  });

  await new Promise((resolve, reject) => {
    const writer = fs.createWriteStream(filePath);

    res.data.pipe(writer);
    writer.on("finish", resolve);
    writer.on("error", reject);
    res.data.on("error", reject);
  });
}

async function getFfmpeg() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;

  try {
    return (await import("ffmpeg-static")).default || "ffmpeg";
  } catch {
    return "ffmpeg";
  }
}

// WhatsApp এ চলার মতো ফরম্যাটে কনভার্ট (H.264 + AAC)
async function fixMedia(filePath, kind) {
  const head = Buffer.alloc(64);
  const fd = await fs.open(filePath, "r");

  try {
    await fs.read(fd, head, 0, 64, 0);
  } finally {
    await fs.close(fd);
  }

  const start = head.toString("utf8").trim();

  if (start.startsWith("<") || start.startsWith("{"))
    throw new Error("ভিডিও ফাইল না");

  const out = `${filePath}.fixed.${kind === "audio" ? "mp3" : "mp4"}`;

  const options = kind === "audio"
    ? ["-vn", "-c:a", "libmp3lame", "-b:a", "128k"]
    : [
        "-map", "0:v:0",
        "-map", "0:a:0?",
        "-vf", "scale='trunc(min(720,iw)/2)*2':-2",
        "-c:v", "libx264",
        "-profile:v", "main",
        "-pix_fmt", "yuv420p",
        "-preset", "veryfast",
        "-crf", "28",
        "-c:a", "aac",
        "-b:a", "128k",
        "-ar", "44100",
        "-movflags", "+faststart"
      ];

  try {
    await run(
      await getFfmpeg(),
      ["-y", "-loglevel", "error", "-i", filePath, ...options, out],
      { timeout: 180000 }
    );

    await fs.move(out, filePath, { overwrite: true });
  } catch (e) {
    await fs.remove(out).catch(() => {});

    if (e.code !== "ENOENT") throw new Error("ফাইল নষ্ট");

    console.log("[FFMPEG] ffmpeg ইনস্টল নেই");

    if (kind === "audio") {
      const isMp3 = head.toString("ascii", 0, 3) === "ID3" ||
        (head[0] === 0xff && (head[1] & 0xe0) === 0xe0);

      if (!isMp3 && head.toString("ascii", 4, 8) !== "ftyp")
        throw new Error("অডিও ফাইল না");
    }

    // ffmpeg ছাড়া: শুধু H.264 MP4 নেবে, না হলে পরের API তে যাবে
    if (kind === "video") {
      const data = await fs.readFile(filePath);

      if (head.toString("ascii", 4, 8) !== "ftyp" || !data.includes("avc1"))
        throw new Error("WhatsApp সাপোর্ট করে না");
    }
  }
}

function pickLink(obj, depth = 0) {
  if (!obj || depth > 4) return null;

  if (typeof obj === "string")
    return /^https?:\/\//i.test(obj) ? obj : null;

  if (typeof obj !== "object") return null;

  const keys = [
    "downloadLink", "downloadUrl", "download_url",
    "download", "file_url", "fileUrl",
    "audio_url", "audioUrl", "url", "link"
  ];

  for (const key of keys) {
    const v = obj[key];

    if (typeof v === "string" && /^https?:\/\//i.test(v))
      return v;
  }

  for (const v of Object.values(obj)) {
    if (v && typeof v === "object") {
      const found = pickLink(v, depth + 1);
      if (found) return found;
    }
  }

  return null;
}

async function fetchMedia(video, kind, filePath) {
  const errors = [];
  const videoId = video.id;

  const note = (name, msg) =>
    errors.push(`${name}: ${cut(msg || "Failed", 60)}`);

  const reset = async () => {
    await fs.remove(filePath).catch(() => {});
  };

  const pull = async (name, url, meta) => {
    try {
      const size = await urlSize(url);

      if (size && size > MAX_SIZE) {
        note(name, "25MB এর বেশি");
        return null;
      }

      await downloadTo(url, filePath);
      await fixMedia(filePath, kind);

      const stat = await fs.stat(filePath);

      if (!stat.size || stat.size > MAX_SIZE) {
        note(name, "ফাইল সাইজ সমস্যা");
        await reset();
        return null;
      }

      return meta;
    } catch (e) {
      note(name, e.message);
      await reset();
      return null;
    }
  };

  const type = kind === "audio" ? "audio" : "video";

  // 1. Custom API
  if (MY_LINK) {
    try {
      const r = await axios.get(
        `${MY_LINK}/api/ytb/get`,
        {
          params: { id: videoId, type },
          timeout: 40000
        }
      );

      const d = r.data?.data || r.data || {};
      const url = pickLink(d);

      if (url) {
        const m = await pull("MY API", url, {
          title: d.title || video.title,
          quality: "Auto"
        });

        if (m) return m;
      } else note("MY API", "লিংক নেই");
    } catch (e) {
      note("MY API", e.message);
      await reset();
    }
  }

  // 2. Mahmud API
  try {
    const base = await baseApiUrlMahmud();

    if (base) {
      const r = await axios.get(`${base}/api/ytb/get`, {
        params: { id: videoId, type },
        timeout: 40000
      });

      const d = r.data?.data || r.data || {};
      const url = pickLink(d);

      if (url) {
        const m = await pull("Mahmud", url, {
          title: d.title || video.title,
          quality: "Auto"
        });

        if (m) return m;
      } else note("Mahmud", "লিংক নেই");
    } else note("Mahmud", "API নেই");
  } catch (e) {
    note("Mahmud", e.message);
    await reset();
  }

  // 3. Dipto API
  try {
    const base = await getBase("dipto");

    if (base) {
      const r = await axios.get(`${base}/ytDl3`, {
        params: {
          link: videoId,
          format: type === "audio" ? "mp3" : "mp4",
          quality: 3
        },
        timeout: 40000
      });

      const url = pickLink(r.data);

      if (url) {
        const m = await pull("Dipto", url, {
          title: r.data.title || video.title,
          quality: r.data.quality || "Auto"
        });

        if (m) return m;
      } else note("Dipto", "লিংক নেই");
    }
  } catch (e) {
    note("Dipto", e.message);
    await reset();
  }

  // 4. Sagor API
  if (kind === "video") {
    try {
      const base = await getBase("sagor");

      if (base) {
        for (const q of ["360p", "240p", "480p"]) {
          try {
            const r = await axios.get(`${base}/api/ytmp4`, {
              params: {
                url: video.url,
                quality: q
              },
              timeout: 30000
            });

            const d = r.data || {};
            const url = pickLink(d);

            if (!url) continue;

            const m = await pull("Sagor", url, {
              title: d.title || video.title,
              quality: q
            });

            if (m) return m;
          } catch (e) {
            note("Sagor", e.message);
            await reset();
          }
        }
      }
    } catch (e) {
      note("Sagor", e.message);
    }
  }

  // 5. Piped servers
  for (const base of PIPED_URLS) {
    try {
      const r = await axios.get(base + videoId, {
        timeout: 20000
      });

      const d = r.data || {};
      let pick;

      if (kind === "audio") {
        const aud = (d.audioStreams || [])
          .filter(a => a.url)
          .sort((a, b) => (a.bitrate || 0) - (b.bitrate || 0));

        pick = aud[0];
      } else {
        const vids = (d.videoStreams || [])
          .filter(v => v.url && v.mimeType?.includes("mp4") && v.videoOnly === false);

        vids.sort((a, b) =>
          Math.abs(parseInt(a.quality || 0) - 360) -
          Math.abs(parseInt(b.quality || 0) - 360)
        );

        pick = vids[0] ||
          (d.videoStreams || []).find(v => v.url);
      }

      if (!pick?.url) continue;

      const m = await pull("Piped", pick.url, {
        title: d.title || video.title,
        quality: pick.quality || (kind === "audio" ? "Audio" : "360p")
      });

      if (m) return m;
    } catch (e) {
      note("Piped", e.message);
      await reset();
    }
  }

  // 6. Juwel API
  try {
    const r = await axios.get(DL_API, {
      params: {
        key: API_KEY,
        id: videoId,
        format: kind === "audio" ? "mp3" : "360"
      },
      timeout: API_TIMEOUT
    });

    const data = r.data;

    if (data?.success === false || data?.error)
      throw new Error(data.error || "API Error");

    const url = pickLink(data);

    if (url) {
      const m = await pull("Juwel", url, {
        title: data.title || data.data?.title || video.title,
        quality: "Auto"
      });

      if (m) return m;
    } else note("Juwel", "ডাউনলোড লিংক নেই");
  } catch (e) {
    note("Juwel", e.message);
    await reset();
  }

  const err = new Error(errors.join(" | "));
  err.details = errors;
  throw err;
}

async function sendInfo(api, event, video) {
  const body = `😈 ${bold("SONG INFO")} 🩸
🎞 ${cut(video.title, 60)}
📺 ${cut(video.author?.name || "Unknown", 30)}
⏱ ${video.timestamp || "--"}
👁 ${fmtNum(video.views)}
🔗 ${video.url}
${FOOT}`;

  await sendMsg(api, body, event.threadID, event.messageID);
}

async function runAction(api, event, video, action, listMessageID) {
  if (!video) return;

  const { threadID, messageID } = event;

  if (listMessageID) unsend(api, listMessageID);

  reactTo(api, "😈", messageID);

  if (action === "info") {
    await sendInfo(api, event, video);
    return reactTo(api, "❤️", messageID);
  }

  const kind = action === "audio" ? "audio" : "video";

  await fs.ensureDir(CACHE_DIR);

  const filePath = path.join(
    CACHE_DIR,
    `song_${Date.now()}_${Math.floor(Math.random() * 10000)}.${kind === "audio" ? "mp3" : "mp4"}`
  );

  try {
    await sendMsg(
      api,
      `⏳ ${bold("DOWNLOADING")} ❤️\n🎞 ${cut(video.title, 60)}\nঅপেক্ষা করুন...`,
      threadID,
      messageID
    );

    const meta = await fetchMedia(video, kind, filePath);

    const body = `😈 ${bold(kind === "audio" ? "AUDIO READY" : "VIDEO READY")} 🩸❤️
🎞 ${cut(meta.title || video.title, 50)}
⏱ ${video.timestamp || "--"}
🎚 ${meta.quality}
${FOOT}`;

    await new Promise(resolve => {
      api.sendMessage(
        {
          body,
          attachment: fs.createReadStream(filePath)
        },
        threadID,
        () => resolve(),
        messageID
      );
    });

    reactTo(api, "✅", messageID);

  } catch (e) {
    console.log("[SONG ERROR]", e.message);
    reactTo(api, "❌", messageID);

    const why = e.details?.length
      ? e.details.slice(0, 5).map(x => `• ${x}`).join("\n")
      : cut(e.message, 150);

    await sendMsg(
      api,
      `💀 ${bold("FAILED")} 🥺\nডাউনলোড করা যায়নি\n${why}`,
      threadID,
      messageID
    );
  } finally {
    await fs.remove(filePath).catch(() => {});
  }
}

function makeApi(sock, jid, reply, message) {
  return {
    sendMessage: async (body, threadID, cb, replyID) => {
      try {
        const text = typeof body === "string"
          ? body
          : body.body || "";

        if (body && body.attachment) {
          const chunks = [];

          for await (const c of body.attachment)
            chunks.push(c);

          const buf = Buffer.concat(chunks);
          const isAudio = text.includes(bold("AUDIO READY"));
          const isImage = String(body.attachment.path || "").endsWith(".png");

          let info;

          if (isImage) {
            info = await sock.sendMessage(
              jid,
              { image: buf, caption: text },
              { quoted: message }
            );
          } else if (isAudio) {
            const isM4a = buf.toString("ascii", 4, 8) === "ftyp";

            info = await sock.sendMessage(
              jid,
              {
                audio: buf,
                mimetype: isM4a ? "audio/mp4" : "audio/mpeg",
                fileName: isM4a ? "song.m4a" : "song.mp3"
              },
              { quoted: message }
            );

            // অডিওতে ক্যাপশন দেখায় না, তাই আলাদা মেসেজ
            await sock.sendMessage(jid, { text }, { quoted: message });
          } else {
            info = await sock.sendMessage(
              jid,
              {
                video: buf,
                mimetype: "video/mp4",
                caption: text
              },
              { quoted: message }
            );
          }

          if (cb) cb(null, { messageID: info?.key?.id });
          return { messageID: info?.key?.id };
        }

        const info = await sock.sendMessage(
          jid,
          { text },
          { quoted: message }
        );

        if (cb) cb(null, { messageID: info?.key?.id });

        return { messageID: info?.key?.id };

      } catch (e) {
        if (cb) cb(e, null);
        return null;
      }
    },

    setMessageReaction: async (emoji, messageID, cb) => {
      try {
        await sock.sendMessage(jid, {
          react: {
            text: emoji,
            key: message.key
          }
        });
      } catch {}

      if (cb) cb();
    },

    unsendMessage: async () => {}
  };
}

function getText(message) {
  const m = message.message || {};

  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    ""
  ).trim();
}

function getQuotedId(message) {
  return message.message?.extendedTextMessage?.contextInfo?.stanzaId || null;
}

const ACTIONS = {
  "-i": "info",
  info: "info"
};

async function onStartLogic(api, event, args) {
  const { threadID, messageID, senderID } = event;

  try {
    args = Array.isArray(args) ? args.slice() : [];

    let action = "audio";

    if (args[0] && ACTIONS[args[0].toLowerCase()])
      action = ACTIONS[args.shift().toLowerCase()];

    const query = args.join(" ").trim();

    if (!query) {
      return sendMsg(
        api,
        `😈 ${bold("SONG")} 🩸
🎧 song নাম
📜 song -i নাম
🔗 YouTube লিংকও চলে
${FOOT}`,
        threadID,
        messageID
      );
    }

    const match = query.match(YT_RE);

    if (match) {
      const id = match[1];

      const video = {
        id,
        url: `https://www.youtube.com/watch?v=${id}`,
        title: "YouTube Song",
        timestamp: "--",
        author: { name: "YouTube" },
        views: 0,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
      };

      return runAction(api, event, video, action, null);
    }

    reactTo(api, "🔍", messageID);

    const rate = checkRate(senderID);

    if (!rate.ok) {
      reactTo(api, "⏳", messageID);

      return sendMsg(
        api,
        `⏳ লিমিট শেষ!\n১ ঘণ্টায় সর্বোচ্চ ${RATE_LIMIT} বার ব্যবহার করা যাবে।\nআবার চেষ্টা করুন: ${formatLeft(rate.wait)} পরে।`,
        threadID,
        messageID
      );
    }

    const list = await searchVideos(query);

    if (!list.length) {
      refundRate(senderID, rate.stamp);
      reactTo(api, "❌", messageID);

      return sendMsg(
        api,
        "💔 কোনো গান খুঁজে পাওয়া যায়নি। অন্য নাম দিয়ে চেষ্টা করুন।",
        threadID,
        messageID
      );
    }

    const icon = action === "info" ? "📜" : "🎧";

    let msg = `${icon} ${MARK} 🩸\n\n`;

    list.forEach((v, i) => {
      msg += `${NUMS[i]} ${cut(v.title, 45)}\n`;
      msg += `⏱ ${v.timestamp || "--"} | 👁 ${fmtNum(v.views)}\n\n`;
    });

    msg += `👉 Reply অথবা লিখুন: s1 / s2 / s3\n`;
    msg += `⏰ ${SELECT_TIMEOUT / 60000} মিনিটের মধ্যে নির্বাচন করুন।\n`;
    msg += FOOT;

    remember(threadID, senderID, list, action);

    const picPath = await makeCollage(list);

    let attachment = null;

    if (picPath)
      attachment = fs.createReadStream(picPath);

    const listInfo = await sendMsg(
      api,
      attachment ? { body: msg, attachment } : msg,
      threadID,
      messageID
    );

    if (picPath)
      await fs.remove(picPath).catch(() => {});

    if (!listInfo) {
      refundRate(senderID, rate.stamp);
      return;
    }

    remember(threadID, senderID, list, action);

  } catch (e) {
    console.log("[SONG SEARCH ERROR]", e.message);
    reactTo(api, "❌", messageID);

    await sendMsg(
      api,
      `⚠️ সার্চ ব্যর্থ হয়েছে\n${cut(e.message, 150)}`,
      threadID,
      messageID
    );
  }
}

export default {
  config: {
    name: "song",
    aliases: ["music", "mp3", "audio", "gan"],
    version: "9.0.0",
    author: AUTHOR,
    role: 0,
    countDown: 10,
    shortDescription: "YouTube song downloader",
    category: "media",
    guide: "{pn} [-i] [নাম | লিংক]"
  },

  onStart: async function(opts) {
    const { sock, jid, message, args, reply } = opts;

    const api = makeApi(sock, jid, reply, message);

    const event = {
      threadID: jid,
      messageID: message.key?.id,
      senderID: message.key?.participant || message.key?.remoteJid,
      body: getText(message)
    };

    return onStartLogic(api, event, args);
  },

  onReply: async function(opts) {
    const { sock, jid, message, reply, Reply } = opts;

    const api = makeApi(sock, jid, reply, message);

    const event = {
      threadID: jid,
      messageID: message.key?.id,
      senderID: message.key?.participant || message.key?.remoteJid,
      body: getText(message)
    };

    const qid = getQuotedId(message);

    const replyData =
      (Reply && Reply.list ? Reply : null) ||
      (global.sajuSongMap &&
        global.sajuSongMap.get(`${jid}:${event.senderID}`));

    if (!replyData) return;

    const match = getText(message).trim().toLowerCase().match(/^s?(\d{1,2})$/);

    if (!match) return;

    const num = Number(match[1]);

    if (num < 1 || num > replyData.list.length) return;

    return runAction(
      api,
      event,
      replyData.list[num - 1],
      replyData.action || "audio",
      qid
    );
  },

  onChat: async function(opts) {
    const { sock, jid, message, reply } = opts;

    const text = getText(message).trim().toLowerCase();

    const match = text.match(/^s(\d{1,2})$/);
    if (!match) return;

    const senderID =
      message.key?.participant ||
      message.key?.remoteJid;

    const entry =
      global.sajuSongMap?.get(`${jid}:${senderID}`);

    if (!entry) return;

    const num = Number(match[1]);

    if (num < 1 || num > entry.list.length) return;

    const api = makeApi(sock, jid, reply, message);

    const event = {
      threadID: jid,
      messageID: message.key?.id,
      senderID,
      body: text
    };

    return runAction(
      api,
      event,
      entry.list[num - 1],
      entry.action || "audio",
      null
    );
  }
};
