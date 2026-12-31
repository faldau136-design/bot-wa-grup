const { isAdmin, isBotAdmin, extractMentionedJids } = require("../lib/utils");
const { getGroup, updateGroup } = require("../lib/store");

async function requireGroupAdmin(sock, msg, from, sender) {
  const senderIsAdmin = await isAdmin(sock, from, sender);
  if (!senderIsAdmin) {
    await sock.sendMessage(
      from,
      { text: "⚠️ Hanya admin grup yang bisa pakai perintah ini." },
      { quoted: msg }
    );
    return false;
  }
  return true;
}

module.exports = {
  tagall: async (sock, msg, from, sender) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    const meta = await sock.groupMetadata(from);
    const mentions = meta.participants.map((p) => p.id);
    const text = meta.participants.map((p) => `@${p.id.split("@")[0]}`).join(" ");
    await sock.sendMessage(from, { text, mentions }, { quoted: msg });
  },

  hidetag: async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    const meta = await sock.groupMetadata(from);
    const mentions = meta.participants.map((p) => p.id);
    await sock.sendMessage(
      from,
      { text: args.join(" ") || " ", mentions },
      { quoted: msg }
    );
  },

  kick: async (sock, msg, from, sender) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    if (!(await isBotAdmin(sock, from))) {
      return sock.sendMessage(from, { text: "⚠️ Bot harus jadi admin dulu." }, { quoted: msg });
    }
    const targets = extractMentionedJids(msg);
    if (!targets.length) {
      return sock.sendMessage(from, { text: "Tag member yang mau dikick." }, { quoted: msg });
    }
    await sock.groupParticipantsUpdate(from, targets, "remove");
  },

  promote: async (sock, msg, from, sender) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    if (!(await isBotAdmin(sock, from))) {
      return sock.sendMessage(from, { text: "⚠️ Bot harus jadi admin dulu." }, { quoted: msg });
    }
    const targets = extractMentionedJids(msg);
    if (!targets.length) {
      return sock.sendMessage(from, { text: "Tag member yang mau dipromote." }, { quoted: msg });
    }
    await sock.groupParticipantsUpdate(from, targets, "promote");
  },

  demote: async (sock, msg, from, sender) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    if (!(await isBotAdmin(sock, from))) {
      return sock.sendMessage(from, { text: "⚠️ Bot harus jadi admin dulu." }, { quoted: msg });
    }
    const targets = extractMentionedJids(msg);
    if (!targets.length) {
      return sock.sendMessage(from, { text: "Tag member yang mau didemote." }, { quoted: msg });
    }
    await sock.groupParticipantsUpdate(from, targets, "demote");
  },

  setwelcome: async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    updateGroup(from, { welcomeText: args.join(" ") });
    await sock.sendMessage(from, { text: "✅ Teks welcome diperbarui." }, { quoted: msg });
  },

  setgoodbye: async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    updateGroup(from, { goodbyeText: args.join(" ") });
    await sock.sendMessage(from, { text: "✅ Teks goodbye diperbarui." }, { quoted: msg });
  },

  welcome: async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    const state = args[0] === "on";
    updateGroup(from, { welcome: state });
    await sock.sendMessage(
      from,
      { text: `✅ Welcome message ${state ? "diaktifkan" : "dimatikan"}.` },
      { quoted: msg }
    );
  },

  goodbye: async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    const state = args[0] === "on";
    updateGroup(from, { goodbye: state });
    await sock.sendMessage(
      from,
      { text: `✅ Goodbye message ${state ? "diaktifkan" : "dimatikan"}.` },
      { quoted: msg }
    );
  },
};

module.exports.requireGroupAdmin = requireGroupAdmin;
