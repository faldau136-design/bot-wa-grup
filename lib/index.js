const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require("@whiskeysockets/baileys");
const { Boom } = require("@hapi/boom");
const pino = require("pino");
const qrcode = require("qrcode-terminal");

const { handleMessage } = require("./lib/messageHandler");
const { getGroup } = require("./lib/store");

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("Scan QR berikut dengan WhatsApp (Linked Devices):");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "close") {
      const shouldReconnect =
        new Boom(lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("Koneksi terputus, reconnect:", shouldReconnect);
      if (shouldReconnect) startBot();
    } else if (connection === "open") {
      console.log("✅ Bot terhubung ke WhatsApp.");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      await handleMessage(sock, msg);
    }
  });

  // Welcome & goodbye
  sock.ev.on("group-participants.update", async (event) => {
    const group = getGroup(event.id);
    const meta = await sock.groupMetadata(event.id);

    for (const participant of event.participants) {
      const name = `@${participant.split("@")[0]}`;

      if (event.action === "add" && group.welcome) {
        const text = group.welcomeText
          .replace("@user", name)
          .replace("@group", meta.subject);
        await sock.sendMessage(event.id, { text, mentions: [participant] });
      }

      if (event.action === "remove" && group.goodbye) {
        const text = group.goodbyeText
          .replace("@user", name)
          .replace("@group", meta.subject);
        await sock.sendMessage(event.id, { text, mentions: [participant] });
      }
    }
  });

  // Tolak panggilan otomatis jika antibotcall aktif di grup terkait (atau selalu untuk chat pribadi)
  sock.ev.on("call", async (calls) => {
    for (const call of calls) {
      if (call.isGroup) {
        const group = getGroup(call.chatId);
        if (!group.antibotcall) continue;
      }
      try {
        await sock.rejectCall(call.id, call.from);
      } catch (e) {
        console.error("Gagal tolak panggilan:", e.message);
      }
    }
  });
}

startBot();
