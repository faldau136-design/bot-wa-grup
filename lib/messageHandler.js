const config = require("../config");
const { getText, isAdmin, isBotAdmin } = require("./utils");
const { getGroup } = require("./store");

const general = require("../commands/general");
const groupAdmin = require("../commands/groupAdmin");
const groupSecurity = require("../commands/groupSecurity");
const stickerCmd = require("../commands/sticker");

const commands = {
  menu: general.menu,
  help: general.menu,
  ping: general.ping,
  owner: general.owner,

  tagall: groupAdmin.tagall,
  hidetag: groupAdmin.hidetag,
  kick: groupAdmin.kick,
  promote: groupAdmin.promote,
  demote: groupAdmin.demote,
  setwelcome: groupAdmin.setwelcome,
  setgoodbye: groupAdmin.setgoodbye,
  welcome: groupAdmin.welcome,
  goodbye: groupAdmin.goodbye,

  antilink: groupSecurity.antilink,
  antispam: groupSecurity.antispam,
  antibotcall: groupSecurity.antibotcall,

  sticker: stickerCmd.sticker,
};

const LINK_REGEX = /(https?:\/\/|chat\.whatsapp\.com\/|wa\.me\/)/i;

async function handleGroupSecurity(sock, msg, from, sender, text) {
  const group = getGroup(from);
  const senderIsAdmin = await isAdmin(sock, from, sender);
  if (senderIsAdmin) return false; // admin dikecualikan dari filter

  // Anti-link
  if (group.antilink && LINK_REGEX.test(text)) {
    if (await isBotAdmin(sock, from)) {
      await sock.sendMessage(from, { delete: msg.key });
      await sock.sendMessage(
        from,
        { text: `🚫 Link tidak diizinkan.`, mentions: [sender] },
        {}
      );
    }
    return true;
  }

  // Anti-spam (deteksi pesan terlalu cepat beruntun)
  if (group.antispam) {
    const now = Date.now();
    const last = group.lastMsgAt[sender] || 0;
    group.lastMsgAt[sender] = now;
    if (now - last < config.antiSpamIntervalMs) {
      group.warnings[sender] = (group.warnings[sender] || 0) + 1;
      if (group.warnings[sender] >= config.antiSpamMaxWarn && (await isBotAdmin(sock, from))) {
        await sock.groupParticipantsUpdate(from, [sender], "remove");
        group.warnings[sender] = 0;
      }
      return false; // tidak block pesan, cuma pantau
    }
  }
  return false;
}

async function handleMessage(sock, msg) {
  if (!msg.message || msg.key.fromMe) return;
  const from = msg.key.remoteJid;
  const isGroup = from.endsWith("@g.us");
  const sender = isGroup ? msg.key.participant : from;
  const text = getText(msg).trim();

  if (isGroup) {
    const blocked = await handleGroupSecurity(sock, msg, from, sender, text);
    if (blocked) return;
  }

  if (!text.startsWith(config.prefix)) return;

  const [cmdRaw, ...args] = text.slice(config.prefix.length).trim().split(/\s+/);
  const cmd = cmdRaw.toLowerCase();

  const handler = commands[cmd];
  if (!handler) return;

  try {
    await handler(sock, msg, from, sender, args);
  } catch (e) {
    console.error(`Error on command ${cmd}:`, e);
    await sock.sendMessage(from, { text: `❌ Terjadi kesalahan: ${e.message}` }, { quoted: msg });
  }
}

module.exports = { handleMessage };
