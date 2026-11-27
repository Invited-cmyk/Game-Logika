# Logika Seru 🧩 (v5)

Game belajar logika pemrograman untuk anak/pemula: **if, else, else if, switch/case, true/false, and, or, not, dan JIKA bersarang**.
Dibuat sebagai PWA: bisa dipasang di Android dan iPhone tanpa Play Store / App Store, dan jalan offline.

## Yang baru di v5
- Layar bersih: panel "Catatan langkah" permanen dihapus. Sekarang hanya satu baris kecil berisi langkah terakhir (ketuk untuk riwayat lengkap).
- Penjelasan fitur muncul **sekali saja** saat fitur pertama kali dipakai (JIKA, jika tidak, jika lain, pilih/switch, dan/atau, bukan, bersarang, kode).
- Menu **📖 Cara main** di pengaturan (⚙️) dan tombol ❔ di tiap level, berisi penjelasan semua fitur. Ada tombol untuk menampilkan ulang pengenalan fitur.
- Kotak Perintah dipindah kembali ke **bawah papan** (papan lebih lebar, tombol lebih besar, dekat area susunan).
- Semua tombol sejenis berukuran sama (perintah, kontrol, jawaban kuis, pengaturan).
- Soal pseudocode: kartu kode berupa **accordion** yang otomatis menutup saat tombol perintah diketuk.

## Yang baru di v4
- Dunia baru **Pseudocode** (level 37-46) untuk anak SD: baca kode, variabel (kotak angka), perulangan, lengkapi kode, cari bug, urutkan kode, dan ujian akhir. Terbuka setelah level 12.
- Level "Kode jadi blok": kode ditampilkan, anak menyusun blok yang artinya sama.
- Tombol **📝 Lihat kode** di semua puzzle: blok yang disusun anak ditampilkan sebagai pseudocode.

## Yang baru di v2
- 46 level dalam 11 dunia, termasuk rintangan lava 🔥 dan level aturan khusus
- Efek suara: benar, salah, jalan, belok, lompat, tertabrak, lava, finish (dibuat langsung oleh browser, tanpa file audio)
- Tampilan baru: beranda carousel dunia, jalur level, buku level, konsol langkah
- Error saat program berjalan: blok yang bermasalah ditandai merah, ada tombol "❓ Penjelasan" yang menjelaskan kenapa error (tanpa membocorkan jawaban)
- Tombol ▶ Main, ⏭ Langkah (satu blok per ketukan), ⟲ Ulang, dan 🐇/🐢 untuk kecepatan

## Cara mencoba cepat (di komputer)
```
cd folder-ini
python3 -m http.server 8080
```
Buka http://localhost:8080 di browser.

## Cara menaruh online (gratis) supaya bisa dipasang di HP
PWA wajib lewat **HTTPS**. Pilih salah satu:
1. **Netlify Drop**: buka https://app.netlify.com/drop lalu seret folder ini.
2. **GitHub Pages**: upload semua file ke repo, lalu Settings → Pages → pilih branch `main`.
3. **Cloudflare Pages / Vercel**: upload folder ini sebagai situs statis.

## Cara memasang di HP
- **Android (Chrome)**: buka link → menu ⋮ → *Instal aplikasi*.
- **iPhone/iPad (Safari)**: buka link → tombol Bagikan → *Tambah ke Layar Utama*.

Kalau sebelumnya sudah memasang versi lama, buka aplikasinya sekali dengan internet menyala, lalu tutup dan buka lagi agar versi baru termuat.

## Struktur file
- `index.html`, `style.css`, `app.js`: tampilan dan interaksi
- `engine.js`: level, simulasi program, error & penjelasan, generator kuis
- `audio.js`: efek suara
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: pengaturan PWA
- Setelah mengubah file, naikkan angka versi di `sw.js` (`logika-seru-v6` → `v7`).
