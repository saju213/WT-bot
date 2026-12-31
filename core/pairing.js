// AUTHOR: 𝐑𝐉 𝐬𝐢𝐲𝐚𝐦
// WARNING: AUTHOR পরিবর্তন করলে এই ফাইল Disable হবে।

import fs from "fs-extra";
import path from "path";
import { CONFIG } from "../config.js";
import { createLogger } from "../system/logger.js";

const logger = createLogger();

// একই connection থেকে বারবার কোড তৈরি হওয়া আটকাবে।
const pairingRequested = new WeakSet();

// Bar bar code chaile WhatsApp limit dey, tai file e hisab rakha hoy
// (bot restart holeo mone thake).
const GAP = 5 * 60 * 1000;      // duita code er majhe 5 minute
const WINDOW = 60 * 60 * 1000;  // 1 ghontay
const MAX_CODES = 3;            // sorboccho 3 ta code

const stateFile = () => path.join(CONFIG.SESSION_DIR, ".pairing-state.json");

async function takeTurn() {
  const now = Date.now();
  const saved = await fs.readJson(stateFile()).catch(() => []);
  const times = (Array.isArray(saved) ? saved : []).filter(t => now - t < WINDOW);

  const wait = Math.max(
    times.length ? times[times.length - 1] + GAP - now : 0,
    times.length >= MAX_CODES ? times[0] + WINDOW - now : 0
  );
  if (wait > 0) return wait;

  await fs.outputJson(stateFile(), [...times, now]);
  return 0;
}

export async function requestPairing(sock) {
  if (!sock || pairingRequested.has(sock)) {
    return null;
  }

  const phoneNumber = CONFIG.BOT_PHONE_NUMBER;

  if (!phoneNumber) {
    logger.error("Phone number is missing in configuration.");
    return null;
  }

  if (typeof sock.requestPairingCode !== "function") {
    logger.error("Pairing is not available on this connection.");
    return null;
  }

  try {
    pairingRequested.add(sock);

    const wait = await takeTurn();
    if (wait) {
      logger.warn(`Pairing limit theke bachte ${Math.ceil(wait / 60000)} minute opekkha korun. Bot bar bar restart korben na.`);
      return null;
    }

    logger.info(`Generating pairing code for ${phoneNumber}`);

    const code = await sock.requestPairingCode(phoneNumber);

    if (!code) {
      pairingRequested.delete(sock);
      logger.error("WhatsApp returned an empty pairing code.");
      return null;
    }

    logger.success("WhatsApp Pairing Code:");
    logger.info(code);

    return code;

  } catch (error) {
    pairingRequested.delete(sock);
    logger.error("Pairing code request failed", error);
    return null;
  }
}
