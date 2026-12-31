// download ar ffmpeg helper
import axios from "axios";
import fs from "fs-extra";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import ffmpegPath from "ffmpeg-static";

const run = promisify(execFile);

export async function download(url) {
  const res = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 60000,
    maxContentLength: 64 * 1024 * 1024
  });
  return Buffer.from(res.data);
}

export async function ffmpeg(args, options = {}) {
  await run(ffmpegPath || "ffmpeg", ["-y", "-loglevel", "error", ...args], { timeout: 180000, ...options });
}

export async function withTempDir(job) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "wtbot-"));
  try {
    return await job(dir);
  } finally {
    await fs.remove(dir).catch(() => {});
  }
}

// WhatsApp voice note (ogg/opus)
export async function toVoiceNote(buffer) {
  return withTempDir(async dir => {
    const input = path.join(dir, "in");
    const output = path.join(dir, "out.ogg");
    await fs.writeFile(input, buffer);
    await ffmpeg(["-i", input, "-vn", "-ac", "1", "-c:a", "libopus", "-b:a", "48k", output]);
    return fs.readFile(output);
  });
}
