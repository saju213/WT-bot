// AUTHOR: 𝐑𝐉 𝐬𝐢𝐲𝐚𝐦
// SESSION_ID (creds.json-এর base64) থেকে লগইন। মানটা শুধু Environment Variable-এ রাখবেন।

import path from "path";
import crypto from "crypto";
import fs from "fs-extra";

import { CONFIG } from "../config.js";
import { createLogger } from "../system/logger.js";

const logger = createLogger();

export async function importSessionId() {
  const raw = (process.env.SESSION_ID || "").trim();
  if (!raw) {
    throw new Error("SESSION_ID is missing. Session-ID-only mode does not allow pairing login.");
  }

  // Folder, so the 401 reset in index.js leaves it alone.
  const stateDir = path.join(CONFIG.SESSION_DIR, "import-state");
  const hash = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  const marker = path.join(stateDir, hash);

  // The same ID is used once only; a rejected ID must not loop.
  if (await fs.pathExists(marker) && await fs.pathExists(path.join(CONFIG.SESSION_DIR, "creds.json"))) {
    const existing = await fs.readJson(path.join(CONFIG.SESSION_DIR, "creds.json")).catch(() => null);
    if (existing?.registered === true) {
      logger.info("Registered Session ID credentials already imported.");
      return true;
    }
  }

  let creds;

  try {
    // Accepts "base64" or "NAME~base64" / "NAME;;;base64".
    const data = raw.split(/~|;;;/).pop();
    creds = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
  } catch {
    creds = null;
  }

  if (!creds?.noiseKey || !creds?.signedIdentityKey || !creds?.me || creds.registered !== true) {
    throw new Error("SESSION_ID is not a valid registered creds.json Base64 value. Pairing is disabled.");
  }

  await fs.ensureDir(stateDir);
  await fs.writeJson(path.join(CONFIG.SESSION_DIR, "creds.json"), creds);
  await fs.writeJson(marker, {});

  logger.success("Registered login loaded from SESSION_ID.");
  return true;
}
