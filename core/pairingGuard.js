// AUTHOR: 𝐑𝐉 𝐬𝐢𝐲𝐚𝐦
// বারবার পেয়ারিং কোড চাওয়া আটকায়। সময়টা ফাইলে থাকে, তাই restart দিলেও মনে থাকে।

import path from "path";
import fs from "fs-extra";

import { CONFIG } from "../config.js";

export const GUARD_FILE = "pairing-guard.json";

const NORMAL_WAIT = 3 * 60 * 1000;
const LIMIT_WAIT = 2 * 60 * 60 * 1000;
const MAX_LIMIT_WAIT = 12 * 60 * 60 * 1000;

const filePath = () => path.join(CONFIG.SESSION_DIR, GUARD_FILE);

async function read() {
  try {
    return await fs.readJson(filePath());
  } catch {
    return {};
  }
}

export async function getPairingWait() {
  const { nextAllowedAt = 0 } = await read();
  return Math.max(0, nextAllowedAt - Date.now());
}

export async function markPairingRequest() {
  const data = await read();
  await fs.writeJson(filePath(), { ...data, nextAllowedAt: Date.now() + NORMAL_WAIT });
}

export async function markRateLimited() {
  const { hits = 0 } = await read();
  const wait = Math.min(LIMIT_WAIT * 2 ** hits, MAX_LIMIT_WAIT);
  await fs.writeJson(filePath(), { hits: hits + 1, nextAllowedAt: Date.now() + wait });
  return wait;
}

export async function clearPairingGuard() {
  await fs.remove(filePath());
}
