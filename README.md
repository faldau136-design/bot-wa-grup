# Bot WA Grup

Bot WhatsApp sederhana untuk grup: menu, admin grup, keamanan grup, dan sticker maker.
Dibangun pakai [Baileys](https://github.com/WhiskeySockets/Baileys).

## Fitur

- **General**: `.menu`, `.ping`, `.owner`
- **Group Admin**: `.tagall`, `.hidetag`, `.kick`, `.promote`, `.demote`,
  `.setwelcome`, `.setgoodbye`, `.welcome on/off`, `.goodbye on/off`
- **Group Security**: `.antilink on/off`, `.antispam on/off`, `.antibotcall on/off`
- **Sticker**: `.sticker` (reply gambar atau kirim gambar dengan caption `.sticker`)

## Instalasi

1. Pastikan Node.js versi 18+ terinstal.
2. Masuk ke folder project ini, lalu jalankan:

   ```bash
   npm install
   ```

3. Edit `config.js`, ganti `ownerNumber` dengan nomor WA kamu
   (format: `628xxxxxxxxxx`, tanpa `+` dan tanpa spasi).

4. Jalankan bot:

   ```bash
   npm start
   ```

5. Scan QR code yang muncul di terminal pakai WhatsApp
   (Pengaturan → Perangkat Tertaut → Tautkan Perangkat).

6. Setelah konek, undang bot ke grup dan **jadikan admin**
   supaya fitur kick/promote/demote/antilink bisa bekerja.

## Struktur Folder

```
wa-bot/
├── index.js              # Entry point, koneksi WhatsApp
├── config.js              # Konfigurasi (owner, prefix, dll)
├── database.json          # Auto-generated, simpan setting per grup
├── session/                # Auto-generated, credential login (JANGAN dibagikan!)
├── lib/
│   ├── store.js           # Penyimpanan setting grup (JSON)
│   ├── utils.js           # Helper (cek admin, ambil teks, dll)
│   └── messageHandler.js  # Dispatcher command + filter antilink/antispam
└── commands/
    ├── general.js
    ├── groupAdmin.js
    ├── groupSecurity.js
    └── sticker.js
```

## Menambah Command Baru

1. Tulis fungsi baru di salah satu file `commands/*.js`
   (atau buat file kategori baru).
2. Daftarkan di `lib/messageHandler.js` pada object `commands`,
   contoh:

   ```js
   const myCommands = require("../commands/myFile");
   // ...
   const commands = {
     // ...
     halo: myCommands.halo,
   };
   ```

## Catatan

- `database.json` dan folder `session/` berisi data sesi/privasi —
  jangan dibagikan ke orang lain atau di-commit ke git publik.
- Sticker yang dihasilkan statis (gambar diam). Untuk sticker animasi
  dari video/GIF, perlu tambahan `ffmpeg` dan proses konversi WebM→WebP animasi.
- Bot ini hanya mengelola grup yang kamu ikuti/kelola sendiri — pastikan
  penggunaan sesuai aturan WhatsApp dan kebijakan grup kamu.
