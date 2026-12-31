function getText(msg) {
  const m = msg.message;
  if (!m) return "";
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    ""
  );
}

async function isAdmin(sock, groupId, userJid) {
  const meta = await sock.groupMetadata(groupId);
  const participant = meta.participants.find((p) => p.id === userJid);
  return !!participant && (participant.admin === "admin" || participant.admin === "superadmin");
}

async function isBotAdmin(sock, groupId) {
  const meta = await sock.groupMetadata(groupId);
  const botJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
  const participant = meta.participants.find((p) => p.id.startsWith(botJid.split("@")[0]));
  return !!participant && (participant.admin === "admin" || participant.admin === "superadmin");
}

function extractMentionedJids(msg) {
  return msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
}

module.exports = { getText, isAdmin, isBotAdmin, extractMentionedJids };
