# K Finance 💰

Aplikasi keuangan pribadi (personal finance tracker) — ringan, offline, dan privat. Semua data
tersimpan **di perangkat kamu sendiri**, tidak ada server, tidak ada akun, tidak ada tracking.

Cukup HTML/CSS/JS statis, jadi bisa langsung dipakai siapa saja tanpa install apa pun — atau
dibungkus jadi aplikasi desktop kalau mau.

## ✨ Fitur

- **Dashboard** — ringkasan pemasukan/pengeluaran, alokasi budget, tren pengeluaran 7 hari, progress
  wishlist utama & dana darurat, dan ringkasan portofolio investasi.
- **Input** — catat pemasukan & pengeluaran secepat mungkin, dengan quick-add chip dan preview
  alokasi budget real-time. Kategori pengeluaran **"Investasi"** otomatis tersambung ke halaman Investasi.
- **Investasi** — portofolio 3 instrumen (**RDPU, Saham, Bitcoin**) dengan pie chart alokasi,
  ringkasan per instrumen, dan tren setoran per bulan.
- **Wishlist** — target tabungan custom dengan progress ring, deadline, dan kontribusi bertahap.
- **Tagihan & Utang Piutang** — pengingat jatuh tempo dan pencatatan pinjam-meminjam.
- **Kalender** — visualisasi arus kas bulanan.
- **Riwayat** — daftar transaksi lengkap + export CSV.
- **Pengaturan** — 5 tema warna, rasio alokasi budget custom, target semester, animasi perpindahan
  halaman (bisa dimatikan), export/import backup JSON, reset data.

## 🚀 Cara pakai (paling gampang — buat siapa saja)

Kamu **tidak perlu install apa pun**. Aplikasi ini murni file statis:

1. **Download** repo ini — klik tombol hijau **Code → Download ZIP** di GitHub, lalu ekstrak.
2. Buka file **`index.html`** dengan browser apa saja (Chrome, Edge, Firefox, Safari).
3. Selesai — langsung bisa dipakai. Data otomatis tersimpan di browser kamu (IndexedDB), jadi tetap
   ada walau di-refresh atau ditutup, selama kamu buka dari browser & perangkat yang sama.

> 💡 Kalau mau akses dari HP juga, taruh foldernya di layanan hosting statis gratis seperti
> **GitHub Pages**, **Netlify**, atau **Vercel** — tinggal drag-and-drop foldernya, tanpa build step.

### Deploy ke GitHub Pages (opsional, biar ada link online)
1. Buka **Settings → Pages** di repo ini.
2. Pilih branch `main` dan folder `/ (root)`.
3. Save — beberapa menit kemudian aplikasi bisa diakses lewat `https://<username>.github.io/<repo>/`.

## 🖥️ Jadikan aplikasi desktop dengan Tauri (opsional)

Kalau mau versi desktop (Windows/Mac/Linux) yang bisa diinstall, bungkus dengan
[Tauri](https://tauri.app) — ringan, dan tidak perlu ubah kode apa pun.

**Prasyarat:** [Rust](https://www.rust-lang.org/tools/install), Node.js, dan dependency native sesuai
OS ([panduan lengkap](https://v2.tauri.app/start/prerequisites/)).

```bash
# 1. Init project Tauri di folder ini
npm create tauri-app@latest
# atau kalau sudah ada folder project:
cargo install tauri-cli
cargo tauri init
```

Lalu di `src-tauri/tauri.conf.json`, arahkan frontend ke folder repo ini (tempat `index.html` berada):

```jsonc
{
  "build": {
    "frontendDist": "../",     // Tauri v1: pakai key "distDir"
    "devUrl": "../index.html"
  }
}
```

```bash
cargo tauri dev      # jalankan mode development
cargo tauri build     # build installer/binary final untuk dibagikan
```

Tidak ada build tool atau bundler untuk frontend-nya, jadi tidak perlu `beforeBuildCommand` /
`beforeDevCommand` — Tauri langsung pakai file statis ini apa adanya.

## 🗂️ Struktur

```
index.html      Dashboard
input.html      Input pemasukan & pengeluaran (+ sambungan otomatis ke Investasi)
invest.html     Portofolio Investasi (chart & ringkasan)
wishlist.html   Wishlist / target tabungan
bills.html      Tagihan bulanan
debts.html      Utang piutang
calendar.html   Kalender arus kas
history.html    Riwayat transaksi + export CSV
settings.html   Tema, animasi, rasio budget, target semester, backup
assets/
  style.css     Style bersama (tema, animasi, komponen)
  db.js         Layer data (IndexedDB) + helper & konstanta bersama
  nav.js        Sidebar/topbar, splash screen, transisi halaman, karakter buddy
  logo.png      Logo aplikasi
  bot.jpg       Avatar karakter buddy
```

## 💾 Soal data & privasi

- Semua data disimpan lokal lewat **IndexedDB** di browser (database `uangdia_idb`) — tidak pernah
  dikirim ke mana pun.
- Data terikat ke browser/perangkat yang dipakai. Pindah device atau ganti browser = mulai kosong,
  kecuali kamu **export JSON** dulu lewat **Pengaturan → Data** dan import lagi di perangkat baru.
- Ada pengingat otomatis di dashboard kalau sudah lebih dari 7 hari belum backup.
- Cocok dipakai bareng-bareng (multi-user) tanpa data nyampur, karena tiap orang cukup buka dari
  browser/perangkat masing-masing — datanya otomatis terpisah.

## 📄 Lisensi

Bebas digunakan, dimodifikasi, dan dibagikan untuk keperluan pribadi maupun edukasi.
