// AUTHOR: 𝐑𝐉 𝐬𝐢𝐲𝐚𝐦

import fs from "fs-extra";
import pino from "pino";

import * as baileys from "@whiskeysockets/baileys";

import { CONFIG } from "../config.js";
import { requestPairing } from "./pairing.js";
import { createLogger } from "../system/logger.js";

import {
  getCachedGroupMetadata,
  setCachedGroupMetadata,
  invalidateGroupMetadata
} from "./groupMetadataCache.js";

const logger = createLogger();

const makeWASocket =
  baileys.makeWASocket || baileys.default;

const {
  useMultiFileAuthState,
  fetchLatestWaWebVersion,
  fetchLatestBaileysVersion,
  Browsers
} = baileys;

if (typeof makeWASocket !== "function") {
  throw new Error("Baileys makeWASocket export unavailable");
}

export async function connectToWhatsApp() {
  await fs.ensureDir(CONFIG.SESSION_DIR);

  const { state, saveCreds } =
    await useMultiFileAuthState(CONFIG.SESSION_DIR);

  let version = null;

  // Get latest WhatsApp Web version
  try {
    const result = await fetchLatestWaWebVersion();

    if (
      result?.isLatest === true &&
      Array.isArray(result.version) &&
      result.version.length === 3
    ) {
      version = result.version;

      logger.success(
        `Latest WhatsApp Web version: ${version.join(".")}`
      );
    } else {
      logger.warn(
        "Latest WhatsApp Web version unavailable."
      );
    }
  } catch (error) {
    logger.warn(
      `WhatsApp Web version error: ${error.message}`
    );
  }

  // Baileys fallback version
  if (!version) {
    try {
      const result = await fetchLatestBaileysVersion();

      if (
        Array.isArray(result?.version) &&
        result.version.length === 3
      ) {
        version = result.version;

        logger.warn(
          `Using fallback version: ${version.join(".")}`
        );
      }
    } catch (error) {
      logger.warn(
        `Fallback version error: ${error.message}`
      );
    }
  }

  const socketOptions = {
    auth: state,

    logger: pino({
      level: "silent"
    }),

    printQRInTerminal: false,

    browser: Browsers
      ? Browsers.ubuntu("Chrome")
      : ["Ubuntu", "Chrome", "20.0.0"],

    markOnlineOnConnect: false,
    syncFullHistory: false,

    connectTimeoutMs: 60000,
    defaultQueryTimeoutMs: 60000,
    keepAliveIntervalMs: 25000,

    cachedGroupMetadata: async jid => {
      return getCachedGroupMetadata(jid);
    }
  };

  if (version) {
    socketOptions.version = version;
  }

  const sock = makeWASocket(socketOptions);

  // Save WhatsApp credentials
  sock.ev.on("creds.update", async () => {
    try {
      await saveCreds();

      logger.info(
        "WhatsApp credentials saved successfully."
      );
    } catch (error) {
      logger.error(
        `Credential save failed: ${error.message}`
      );
    }
  });

  // Group metadata cache
  sock.ev.on("groups.upsert", groups => {
    for (const metadata of groups || []) {
      if (
        metadata?.id &&
        Array.isArray(metadata.participants)
      ) {
        setCachedGroupMetadata(
          metadata.id,
          metadata
        );
      }
    }
  });

  sock.ev.on("groups.update", updates => {
    for (const update of updates || []) {
      if (update?.id) {
        invalidateGroupMetadata(update.id);
      }
    }
  });

  let connectionClosed = false;
  let pairingStarted = false;

  // WhatsApp connection events
  sock.ev.on("connection.update", update => {
    const {
      connection,
      lastDisconnect
    } = update;

    if (connection === "connecting") {
      logger.info(
        "Connecting to WhatsApp..."
      );
    }

    if (connection === "open") {
      connectionClosed = false;

      logger.success(
        "WhatsApp connected successfully!"
      );

      logger.success(
        "Session is now active."
      );
    }

    if (connection === "close") {
      connectionClosed = true;

      const statusCode =
        lastDisconnect?.error?.output?.statusCode ??
        lastDisconnect?.error?.statusCode ??
        null;

      const errorMessage =
        lastDisconnect?.error?.message ??
        "Unknown connection error";

      logger.warn(
        `WhatsApp connection closed. Status: ${statusCode}`
      );

      logger.warn(
        `Connection error: ${errorMessage}`
      );

      // 515 = Restart Required
      if (statusCode === 515) {
        logger.warn(
          "WhatsApp requested a socket restart (515)."
        );

        logger.warn(
          "The main reconnect handler should reconnect using the saved session."
        );
      }

      // 401 = Logged out
      if (statusCode === 401) {
        logger.error(
          "WhatsApp session logged out. Fresh authentication is required."
        );
      }

      // 408 = Timeout
      if (statusCode === 408) {
        logger.warn(
          "WhatsApp connection timeout. Retrying through the reconnect handler."
        );
      }

      // 440 = Connection replaced
      if (statusCode === 440) {
        logger.warn(
          "WhatsApp connection was replaced by another session."
        );
      }

      // Do not request a new pairing code here.
      // The reconnect handler in index.js is responsible for reconnecting.
    }
  });

  // Pairing code
  if (!state.creds.registered) {
    logger.info(
      `Waiting to request pairing code for ${CONFIG.BOT_PHONE_NUMBER}...`
    );

    setTimeout(async () => {
      if (
        connectionClosed ||
        pairingStarted ||
        state.creds.registered
      ) {
        logger.warn(
          "Pairing request skipped. Connection closed or session registered."
        );

        return;
      }

      pairingStarted = true;

      try {
        const code = await requestPairing(sock);

        if (connectionClosed) {
          logger.warn(
            "Connection closed during pairing request."
          );

          return;
        }

        if (!code) {
          logger.error(
            "Pairing code generation failed."
          );

          pairingStarted = false;

          return;
        }

        logger.success(
          "PAIRING CODE GENERATED"
        );

        logger.info(
          `PAIRING CODE: ${code}`
        );

        logger.warn(
          "Enter the code in WhatsApp > Linked devices > Link a device > Link with phone number."
        );
      } catch (error) {
        pairingStarted = false;

        logger.error(
          `Pairing error: ${error.message}`
        );
      }
    }, 5000);
  } else {
    logger.success(
      "Existing WhatsApp session detected."
    );

    logger.info(
      "Using saved authentication credentials."
    );
  }

  return sock;
}
