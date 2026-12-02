/* terbitkan.js — menambah tombol "Terbitkan" di toolbar Mode Edit.
   Mengirim perubahan ke /api/simpan, yang menulis data.js ke GitHub → Vercel deploy → pelanggan melihat hasilnya.
   Pasang di index.html, SETELAH script editor, tepat sebelum </body>:  <script src="terbitkan.js"></script> */
(function () {
  'use strict';
  var E = window.__ed;
  if (!E || !E.aktif()) return; // hanya jalan di Mode Edit
  var PW = 'zapato-admin-pw';

  function kirim(btn) {
    var pw = null;
    try { pw = sessionStorage.getItem(PW); } catch (e) {}
    if (!pw) pw = prompt('Kata sandi admin:');
    if (!pw) return;
    var teks = btn.textContent;
    btn.disabled = true; btn.textContent = 'Menerbitkan…';
    fetch('/api/simpan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pw, data: E.D() })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (x) {
      if (!x.ok) {
        try { sessionStorage.removeItem(PW); } catch (e) {}
        btn.textContent = teks; btn.disabled = false;
        return alert(x.j.error || 'Gagal menerbitkan.');
      }
      try { sessionStorage.setItem(PW, pw); } catch (e) {}
      btn.textContent = 'Terbit ✓'; btn.disabled = false;
      setTimeout(function () { btn.textContent = teks; }, 6000);
      alert('Tersimpan ke GitHub. Vercel sedang memperbarui situs, perubahan tampil untuk pelanggan dalam ±1–2 menit.');
    }).catch(function () {
      btn.textContent = teks; btn.disabled = false;
      alert('Tidak bisa terhubung ke server. Coba lagi.');
    });
  }

  function pasang(coba) {
    var bar = document.querySelector('.ed-bar');
    if (!bar) { if (coba < 20) setTimeout(function () { pasang(coba + 1); }, 150); return; }
    if (bar.querySelector('.ed-terbitkan')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ed-terbitkan'; b.textContent = 'Terbitkan';
    b.style.cssText = 'background:#cdf900;border-color:#cdf900;color:#111;font-weight:800';
    b.onclick = function () { kirim(b); };
    var selesai = bar.querySelector('.ed-selesai');
    if (selesai && selesai.nextSibling) bar.insertBefore(b, selesai.nextSibling); else bar.appendChild(b);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { pasang(0); });
  else pasang(0);
})();
