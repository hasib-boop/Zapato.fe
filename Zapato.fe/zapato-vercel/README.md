# Zapato.Fe — Cuci & Perawatan Sepatu (Yogyakarta)

Situs katalog + checkout WhatsApp. **Fitur edit hanya untuk pemilik**: pelanggan tidak melihat tombol edit,
dan halaman edit (`/admin`) dikunci password.

## Struktur
- `public/index.html` : situs untuk pelanggan (tanpa akses edit)
- `public/kustom.js`  : hasil edit yang sudah dipublikasikan
- `private/admin.html`: versi dengan fitur edit (TIDAK bisa dibuka langsung, hanya lewat /admin)
- `api/admin.js`      : penjaga password untuk /admin
- `vercel.json`       : pengaturan Vercel

## Deploy
1. Upload folder ini ke repo GitHub (private disarankan), lalu *Add New > Project* di vercel.com.
2. Framework Preset: **Other**. Build Command dan Output Directory dibiarkan (sudah diatur `vercel.json`).
3. Sebelum Deploy: *Environment Variables* > tambah **ADMIN_PASSWORD** = password panjang pilihan Anda.
   (Kalau lupa, tambahkan lalu klik *Redeploy*.)

## Cara mengedit
1. Buka `https://domainanda.vercel.app/admin`. Browser meminta login: kolom nama pengguna isi apa saja, kata sandi = ADMIN_PASSWORD.
2. Ubah teks, gambar, ikon, layanan, warna, kontak, atau bagian lewat toolbar.
3. Perubahan tersimpan sebagai draf di browser Anda. Agar terlihat oleh pelanggan: klik **Ekspor**, unduh `kustom.js`,
   timpa `public/kustom.js` di repo, commit. Vercel akan deploy ulang otomatis.
4. Klik **Selesai** untuk kembali ke tampilan pelanggan (draf Anda tetap terlihat di browser Anda saja).

## Keamanan
- Pelanggan tidak punya tombol atau pintasan edit di situs publik, dan `/admin` menolak tanpa password.
- Perubahan hanya sampai ke pelanggan lewat `public/kustom.js`, yaitu lewat repo Anda. Hanya orang yang punya akses repo/Vercel yang bisa memublikasikan.
- Pakai password panjang dan unik; jangan bagikan tautan `/admin` bersama passwordnya.

## Yang WAJIB diganti
- **Nomor WhatsApp** (belum diisi): /admin > *Kontak & peta*.
- **Harga, ongkir, dan deskripsi layanan** masih contoh.
- **Tautan peta**, **jam buka**, dan cerita bagian Tentang.
