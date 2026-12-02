/* api/simpan.js — fungsi Vercel: menerima data dari Mode Edit lalu menulis data.js ke repo GitHub.
   Vercel otomatis deploy ulang setelah commit, jadi pelanggan melihat versi terbaru.
   Variabel lingkungan (Vercel → Settings → Environment Variables):
     GITHUB_TOKEN    token GitHub (fine-grained, hanya repo ini, izin Contents: Read and write)
     GITHUB_REPO     contoh: usernameku/zapato-fe
     ADMIN_PASSWORD  kata sandi admin buatanmu sendiri
     GITHUB_BRANCH   (opsional) default: main
     DATA_PATH       (opsional) default: data.js */
const crypto = require('crypto');

const KUNCI = ['teks', 'gambar', 'ikon', 'tema', 'toko', 'produk', 'bagian', 'lokasi'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metode tidak diizinkan' });

  const { GITHUB_TOKEN, GITHUB_REPO, ADMIN_PASSWORD } = process.env;
  const branch = process.env.GITHUB_BRANCH || 'main';
  const path = process.env.DATA_PATH || 'data.js';
  if (!GITHUB_TOKEN || !GITHUB_REPO || !ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'Variabel lingkungan belum diatur di Vercel' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Data tidak valid' });

  // cek kata sandi (perbandingan waktu-konstan)
  const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
  if (!crypto.timingSafeEqual(hash(body.password || ''), hash(ADMIN_PASSWORD))) {
    return res.status(401).json({ error: 'Kata sandi salah' });
  }

  const data = body.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Data tidak valid' });
  const bersih = {};
  KUNCI.forEach((k) => { if (data[k] !== undefined) bersih[k] = data[k]; });

  const isi = '/* data.js — dibuat otomatis oleh Mode Edit (tombol Terbitkan). */\nwindow.KUSTOM = ' +
    JSON.stringify(bersih, null, 1) + ';\n';

  const url = 'https://api.github.com/repos/' + GITHUB_REPO + '/contents/' + encodeURI(path);
  const headers = {
    Authorization: 'Bearer ' + GITHUB_TOKEN,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'zapato-admin',
    'X-GitHub-Api-Version': '2022-11-28'
  };

  try {
    // ambil sha berkas lama (diperlukan GitHub untuk menimpa)
    let sha;
    const g = await fetch(url + '?ref=' + encodeURIComponent(branch), { headers });
    if (g.ok) sha = (await g.json()).sha;
    else if (g.status !== 404) return res.status(502).json({ error: 'Gagal membaca repo GitHub (' + g.status + '). Cek token dan nama repo.' });

    const p = await fetch(url, {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
      body: JSON.stringify({
        message: 'Update data.js dari Mode Edit',
        content: Buffer.from(isi, 'utf8').toString('base64'),
        branch,
        sha
      })
    });
    if (!p.ok) return res.status(502).json({ error: 'Gagal menyimpan ke GitHub (' + p.status + '). Cek izin token (Contents: Read and write).' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: 'Tidak bisa terhubung ke GitHub' });
  }
};
