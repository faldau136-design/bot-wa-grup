const { requireGroupAdmin } = require("./groupAdmin");
const { updateGroup } = require("../lib/store");

async function toggle(key, label) {
  return async (sock, msg, from, sender, args) => {
    if (!(await requireGroupAdmin(sock, msg, from, sender))) return;
    const state = args[0] === "on";
    updateGroup(from, { [key]: state });
    await sock.sendMessage(
      from,
      { text: `✅ ${label} ${state ? "diaktifkan" : "dimatikan"}.` },
      { quoted: msg }
    );
  };
}

module.exports = {
  antilink: toggle("antilink", "Anti-link"),
  antispam: toggle("antispam", "Anti-spam"),
  antibotcall: toggle("antibotcall", "Tolak panggilan otomatis"),
};
