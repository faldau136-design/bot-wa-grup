const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "database.json");

function loadDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { groups: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch (e) {
    return { groups: {} };
  }
}

let db = loadDB();

function save() {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function getGroup(groupId) {
  if (!db.groups[groupId]) {
    db.groups[groupId] = {
      antilink: false,
      antispam: false,
      antibotcall: false,
      welcome: true,
      goodbye: true,
      welcomeText: "Selamat datang @user di @group!",
      goodbyeText: "Selamat tinggal @user 👋",
      warnings: {},
      lastMsgAt: {},
    };
    save();
  }
  return db.groups[groupId];
}

function updateGroup(groupId, patch) {
  const g = getGroup(groupId);
  Object.assign(g, patch);
  save();
  return g;
}

module.exports = { getGroup, updateGroup, save };
