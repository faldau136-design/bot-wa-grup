const config = require("../config");

function buildMenu() {
  return `╭─〔 ${config.botName} 〕
│ Prefix : ${config.prefix}
╰──────────

╭─〔 GENERAL 〕
│ ${config.prefix}menu
│ ${config.prefix}ping
│ ${config.prefix}owner
╰──────────
╭─〔 GROUP ADMIN 〕
│ ${config.prefix}tagall
│ ${config.prefix}hidetag <teks>
│ ${config.prefix}kick @user
│ ${config.prefix}promote @user
│ ${config.prefix}demote @user
│ ${config.prefix}setwelcome <teks>
│ ${config.prefix}setgoodbye <teks>
│ ${config.prefix}welcome on/off
│ ${config.prefix}goodbye on/off
╰──────────
╭─〔 GROUP SECURITY 〕
│ ${config.prefix}antilink on/off
│ ${config.prefix}antispam on/off
│ ${config.prefix}antibotcall on/off
╰──────────
╭─〔 STICKER 〕
│ ${config.prefix}sticker (reply/kirim gambar)
╰──────────`;
}

module.exports = {
  menu: async (sock, msg, from) => {
    await sock.sendMessage(from, { text: buildMenu() }, { quoted: msg });
  },
  ping: async (sock, msg, from) => {
    const start = Date.now();
    await sock.sendMessage(
      from,
      { text: `🏓 Pong! ${Date.now() - start}ms` },
      { quoted: msg }
    );
  },
  owner: async (sock, msg, from) => {
    await sock.sendMessage(
      from,
      {
        contacts: {
          displayName: "Owner",
          contacts: [
            {
              vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:Owner\nTEL;type=CELL;type=VOICE;waid=${config.ownerNumber}:+${config.ownerNumber}\nEND:VCARD`,
            },
          ],
        },
      },
      { quoted: msg }
    );
  },
};module.exports.menu = async (sock, msg, from) => {
  const m = Math.floor(process.uptime() / 60);
  const blok = (j, s) => `╭─〔 ${j} 〕\n` + s.split(",").map((c) => `│ ${config.prefix}${c}`).join("\n") + "\n╰──────────\n";
    const isi = blok("GENERAL", "menu,ping,owner")
    + blok("GROUP ADMIN", "tagall,hidetag <teks>,kick @user,promote @user,demote @user,setwelcome <teks>,setgoodbye <teks>,welcome on/off,goodbye on/off")
    + blok("GROUP SECURITY", "antilink on/off,antispam on/off,antibotcall on/off")
    + blok("STICKER", "sticker (reply/kirim gambar)");
    const atas = `╭─〔 fall 〕\n│ Pengguna : ${msg.pushName || "Kak"}\n│ Aktif : ${m} menit\n│ Total Perintah : ${isi.split("│").length - 1}\n╰──────────\n`;
  await sock.sendMessage(from, { text: atas + isi + "/by fall/" }, { quoted: msg });
};
