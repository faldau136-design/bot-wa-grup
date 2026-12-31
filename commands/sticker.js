const sharp = require("sharp");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");

module.exports = {
  sticker: async (sock, msg, from) => {
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const target = quoted
      ? { message: quoted, key: { remoteJid: from } }
      : msg;

    const imageMsg = target.message?.imageMessage;
    if (!imageMsg) {
      return sock.sendMessage(
        from,
        { text: "Kirim/reply gambar dengan caption .sticker" },
        { quoted: msg }
      );
    }

    try {
      const buffer = await downloadMediaMessage(target, "buffer", {});
      const webp = await sharp(buffer)
        .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp()
        .toBuffer();

      await sock.sendMessage(from, { sticker: webp }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(
        from,
        { text: "❌ Gagal membuat stiker: " + e.message },
        { quoted: msg }
      );
    }
  },
};
