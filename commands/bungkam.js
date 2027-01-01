const fs = require("fs");
let data = {};
try { data = JSON.parse(fs.readFileSync("bungkam.json")); } catch {}

module.exports = (sock) => {
  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      try {
        const from = msg.key.remoteJid;
        if (!from?.endsWith("@g.us") || !msg.message) continue;
        const sender = msg.key.participant;
        const ext = msg.message.extendedTextMessage;
        const teks = (msg.message.conversation || ext?.text || "").trim().toLowerCase();
        const list = data[from] || [];
        if (!msg.key.fromMe && list.includes(sender)) {
          await sock.sendMessage(from, { delete: msg.key });
          continue;
        }
        if (!/^\.(bungkam|listbungkam)\b/.test(teks)) continue;
        const { participants } = await sock.groupMetadata(from);
        const admin = (id) => participants.some((p) => p.id === id && p.admin);
        if (!msg.key.fromMe && !admin(sender)) continue;
        const balas = (text, mentions = []) =>
          sock.sendMessage(from, { text, mentions }, { quoted: msg });
        if (teks.startsWith(".listbungkam")) {
          const isi = list.map((id) => "@" + id.split("@")[0]).join("\n");
          await balas(isi || "Tidak ada yang dibungkam.", list);
          continue;
        }
        const aksi = teks.split(/\s+/)[1];
        const target = ext?.contextInfo?.mentionedJid?.[0] || ext?.contextInfo?.participant;
        if (!["on", "off"].includes(aksi) || !target) {
          await balas("Format: .bungkam on @user atau .bungkam off @user");
          continue;
        }
        if (aksi === "on" && admin(target)) {
          await balas("Admin tidak bisa dibungkam.");
          continue;
        }
        data[from] = list.filter((id) => id !== target);
        if (aksi === "on") data[from].push(target);
        fs.writeFileSync("bungkam.json", JSON.stringify(data));
        await balas(aksi === "on" ? "🔇 Dibungkam." : "🔊 Bungkam dibuka.");
      } catch (e) {
        console.log("Bungkam error:", e.message);
      }
    }
  });
};
