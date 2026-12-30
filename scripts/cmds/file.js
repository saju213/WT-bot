import fs from "fs-extra";
import path from "path";
import { CONFIG, AUTHOR } from "../../config.js";

const FILE_PASSWORD = "saju764263@#$";

export default {
  config: {
    name: "file",
    aliases: ["filecmd"],
    version: "3.1",
    author: AUTHOR,
    countDown: 5,
    role: 2,
    shortDescription: "View command source code",
    longDescription: "View source code of a command",
    category: "owner",
    description: "Show command file source code",
    guide: "{pn} <password> <commandName>"
  },

  onStart: async ({ args = [], permission, reply }) => {
    // Admin / Owner only
    if ((permission?.roleLevel ?? 0) < 2) {
      return reply("❌ শুধু Bot Admin অথবা Bot Owner ব্যবহার করতে পারবেন।");
    }

    // Password check
    const password = String(args[0] || "").trim();

    if (!password) {
      return reply(
        "🔒 Password Required!\n\n" +
        "ব্যবহার করুন:\n" +
        "/file <password> <commandName>"
      );
    }

    if (password !== FILE_PASSWORD) {
      return reply("❌ ভুল পাসওয়ার্ড!");
    }

    // Command name
    const cmdName = String(args[1] || "").trim();

    if (!cmdName) {
      return reply(
        "❌ Command name দিন।\n\n" +
        "উদাহরণ:\n" +
        "/file saju764263@#$ help"
      );
    }

    // Validate command name
    if (
      !/^[a-zA-Z0-9_.+-]+$/.test(cmdName) ||
      cmdName === "." ||
      cmdName === ".."
    ) {
      return reply("❌ Invalid command name.");
    }

    const commandDir = path.resolve(CONFIG.COMMAND_DIR);
    const cmdPath = path.resolve(commandDir, `${cmdName}.js`);

    // Prevent path traversal
    if (path.dirname(cmdPath) !== commandDir) {
      return reply("❌ Invalid file path.");
    }

    // Check file existence
    if (!(await fs.pathExists(cmdPath))) {
      return reply(`❌ Command "${cmdName}" পাওয়া যায়নি।`);
    }

    try {
      const code = await fs.readFile(cmdPath, "utf8");

      if (code.length > 14000) {
        return reply("⚠️ File size অনেক বড়।");
      }

      return reply(
        `📄 Source code: ${cmdName}.js\n\n` +
        "```javascript\n" +
        code +
        "\n```"
      );
    } catch (error) {
      console.error("[FILE COMMAND]", error);
      return reply("❌ File পড়তে সমস্যা হয়েছে।");
    }
  }
};
