/* Halaman admin Zapato.Fe: hanya tampil bila password benar (Basic Auth).
   Password diatur di Vercel: Settings -> Environment Variables -> ADMIN_PASSWORD. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function sama(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

module.exports = (req, res) => {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) {
    res.status(500).send('ADMIN_PASSWORD belum diatur di Vercel (Settings > Environment Variables), lalu Redeploy.');
    return;
  }
  const h = req.headers.authorization || '';
  let ok = false;
  if (h.startsWith('Basic ')) {
    const dec = Buffer.from(h.slice(6), 'base64').toString('utf8');
    const i = dec.indexOf(':');
    ok = i > -1 && sama(dec.slice(i + 1), pass);
  }
  if (!ok) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Admin Zapato.Fe", charset="UTF-8"');
    res.status(401).send('Perlu login admin.');
    return;
  }
  // cari admin.html: coba lokasi relatif terhadap file ini dulu, lalu folder kerja
  const kandidat = [
    path.join(__dirname, '..', 'private', 'admin.html'),
    path.join(process.cwd(), 'private', 'admin.html')
  ];
  const berkas = kandidat.find((p) => fs.existsSync(p));
  if (!berkas) {
    res.status(500).send('admin.html tidak ditemukan. Dicari di: ' + kandidat.join(' | '));
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.status(200).send(fs.readFileSync(berkas, 'utf8'));
};
