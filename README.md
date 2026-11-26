# AsramaPass (E-Perizinan Asrama)

Next.js 14 (App Router) + Prisma + SQLite. Jalan di localhost, tanpa MySQL.
Tampilan mengikuti desain Figma AsramaPass (login, daftar, siswa, wali asrama, satpam), dengan mode terang/gelap.

## Menjalankan (di VS Code)

1. Pasang Node.js 18+ (nodejs.org).
2. Buka folder ini di VS Code, buka terminal (Ctrl + `).
3. Jalankan:

       npm install
       npm run setup
       npm run seed:demo     (opsional: isi data contoh agar dashboard tidak kosong)
       npm run dev

4. Buka http://localhost:3000

Jika sebelumnya sudah memakai versi lama: jalankan `npm install` lalu `npm run setup` lagi (menambah kolom pengumuman). Bila muncul error database, hapus `prisma/dev.db` dan ulangi `npm run setup`.

## Akun contoh

| Peran  | ID / NIS | Password  |
|--------|----------|-----------|
| Wali Asrama | wali | wali123 |
| Satpam | satpam | satpam123 |
| Siswa (setelah `seed:demo`) | 22231001 s.d. 22231008 | siswa123 |

Tanpa `seed:demo`, siswa mendaftar sendiri di `/register` (contoh NIS 22231001, nama Maajid Pratama).
Pilih tab peran yang sesuai di halaman masuk. Ganti password staf dan `SESSION_SECRET` di `.env` sebelum dipakai sungguhan.

## Data siswa asli

Edit `data/siswa.csv` (nis,nama,kelas,kamar,wa_ortu), lalu `npm run import:siswa`.
Nomor WA orang tua hanya bisa diubah dari data ini, bukan oleh siswa.

## Alur

1. Siswa daftar dengan NIS + nama yang cocok dengan data sekolah, lalu membuat password.
2. Siswa mengajukan izin (jenis, kategori, tujuan, rencana keluar/kembali, alasan). Ada kuota izin per bulan.
3. Wali asrama mendapat notifikasi, dapat menekan "Chat orang tua" (WhatsApp, pesan sudah terisi), lalu Setujui/Tolak + catatan + jam kembali resmi.
4. Siswa mendapat tiket QR bertanda tangan (HMAC). HP boleh diambil.
5. Satpam memindai QR dengan kamera (atau cari NIS manual): hijau "Disetujui" atau merah "TIDAK Disetujui". Satpam mencatat KELUAR dan KEMBALI. Tanpa izin sah: "Hubungi wali asrama" atau "Catat sebagai pelanggaran".
6. Lewat jam kembali: wali asrama dan satpam otomatis mendapat notifikasi; satpam bisa menekan "Lapor wali".

## Fitur interaktif

- **Semua peran:** mode terang/gelap (tombol matahari/bulan, tersimpan), pencarian cepat `Ctrl + K` atau `/`, efek riak pada tombol, notifikasi lonceng, ganti password di menu Akun.
- **Login:** tombol isi akun demo (matikan dengan `NEXT_PUBLIC_DEMO_LOGIN="0"` di `.env`), indikator Caps Lock, kekuatan password saat daftar.
- **Siswa:** form dengan alasan cepat, durasi cepat, draf otomatis; hitung mundur langsung menuju batas kembali; konfeti saat izin disetujui; cetak tiket; riwayat dengan filter dan pencarian.
- **Wali asrama:** angka animasi, grafik, log gerbang, filter jenis izin, data siswa dengan reset password, pengaturan jam malam, kuota, dan pengumuman, unduh laporan CSV.
- **Satpam:** pemindai kamera dengan bunyi dan getar, hitung mundur tiap siswa, log gerbang dengan filter.

## Catatan penting

- Kamera pemindai hanya jalan di `localhost` atau HTTPS. Untuk tablet satpam lewat jaringan sekolah, pasang HTTPS (Nginx + sertifikat) atau gunakan input NIS manual.
- Waktu selalu dihitung WIB (UTC+7), apa pun zona waktu server.
- Notifikasi berupa lonceng di dalam web (dicek tiap 8 detik). Notifikasi WhatsApp otomatis adalah langkah lanjutan.

## Struktur

- `prisma/schema.prisma` skema (semua tabel ada `tenantId`, siap multi-sekolah)
- `app/actions.js` seluruh logika; `lib/qr.js` tiket QR; `lib/notify.js` notifikasi + deteksi telat
- `app/siswa`, `app/wali`, `app/satpam` halaman per peran; `components/` komponen UI
- `app/template.js` animasi pindah halaman; `app/globals.css` gaya dan animasi

## Langkah lanjutan (nilai tambah SIJA)

PostgreSQL (ganti provider di schema.prisma), Docker Compose di VPS Ubuntu, Nginx + SSL, Uptime Kuma,
batasi login/daftar dari IP lab komputer, rate limit login, reset password oleh wali asrama,
WhatsApp gateway (Fonnte/Wablas) dengan antrean, halaman admin sekolah dan super admin.
