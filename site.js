(() => {
  const $ = (s) => document.querySelector(s), A = window.AYAR, az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = new URLSearchParams(location.search);
  // ---- veri: kisi bilgisi, cerez yok; yalniz "bir ziyaret / bir tiklama oldu" ----
  const kaynakBul = () => { const k = (q.get('k') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24); if (k) return k; const r = document.referrer, u = navigator.userAgent; if (/instagram/i.test(u + r)) return 'instagram'; if (/whatsapp/i.test(u + r)) return 'whatsapp'; if (/tiktok|musical_ly/i.test(u + r)) return 'tiktok'; if (/google\./i.test(r)) return 'google'; return 'diger'; };
  const kaynak = kaynakBul(), cihaz = /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'iphone' : /android/i.test(navigator.userAgent) ? 'android' : 'bilgisayar';
  const id = () => [...crypto.getRandomValues(new Uint8Array(15))].map((b) => 'abcdefghijklmnopqrstuvwxyz012345'[b & 31]).join('');
  async function yaz(kol, veri) {
    if (!A) { const d = JSON.parse(localStorage.getItem('deneme_' + kol) || '[]'); d.push({ ...veri, zaman: new Date().toISOString() }); localStorage.setItem('deneme_' + kol, JSON.stringify(d)); return true; }
    const kok = `projects/${A.projectId}/databases/(default)/documents`, fields = Object.fromEntries(Object.entries(veri).map(([k, v]) => [k, { stringValue: String(v) }]));
    const c = await fetch(`https://firestore.googleapis.com/v1/${kok}:commit?key=${A.apiKey}`, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes: [{ update: { name: `${kok}/${kol}/${id()}`, fields }, updateTransforms: [{ fieldPath: 'zaman', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }) });
    if (!c.ok) throw new Error(c.status); return true;
  }
  const olay = (tur, oyun, magaza) => yaz('olaylar', { tur, oyun, magaza, kaynak, cihaz }).catch(() => {});
  try { if (!sessionStorage.getItem('geldi')) { sessionStorage.setItem('geldi', '1'); olay('ziyaret', '-', '-'); } } catch { olay('ziyaret', '-', '-'); }
  if (kaynak === 'deneme') $('.oyna').href += '?k=deneme';
  document.querySelectorAll('.indir a[data-oyun]').forEach((a) => {
    if (a.dataset.magaza === 'googleplay') a.href += '&referrer=' + encodeURIComponent(`utm_source=${kaynak}&utm_medium=site&utm_campaign=goocuumaa`);
    if (a.dataset.magaza === 'appstore' && A && A.appleSaglayici) a.href += `?pt=${A.appleSaglayici}&ct=${kaynak}&mt=8`;
    a.addEventListener('click', () => olay('tik', a.dataset.oyun, a.dataset.magaza));
  });
  // ---- dil ----
  let en = false; const tr = new Map(), T = { hata: ['E-posta adresini kontrol eder misin? Örnek: adin@gmail.com', 'Please check your email address. Example: name@gmail.com'], onay: ['Davet gönderebilmemiz için onay kutusunu işaretle.', 'Tick the box so we can send you an invitation.'], tamam: ['Tamamdır! Yeni bir deneme açılınca sana yazacağız.', 'Done! We will write to you when a test opens.'], ag: ['Gönderilemedi. İnternetini kontrol edip tekrar dene.', 'It was not sent. Check your connection and try again.'] };
  function dil(e) { en = e; document.documentElement.lang = e ? 'en' : 'tr'; document.querySelectorAll('[data-en]').forEach((n) => { if (!tr.has(n)) tr.set(n, n.textContent); n.textContent = e ? n.dataset.en : tr.get(n); }); const b = $('.dil'); b.textContent = e ? 'TR' : 'EN'; b.lang = e ? 'tr' : 'en'; b.setAttribute('aria-label', e ? 'Türkçe göster' : 'Switch to English'); $('.durum').textContent = ''; }
  $('.dil').onclick = () => dil(!en); if (!/^tr/i.test(navigator.language || 'tr')) dil(true);
  // ---- indirme cubugu: ayar.js icindeki magaza toplami + saatlik ortalamaya gore tahmin (herkes ayni sayiyi gorur) ----
  const I = window.INDIRME;
  if (I) {
    const n = (x) => x.toLocaleString('tr-TR'), SAAT = 3600000, ilk = Math.floor(Date.parse(I.tarih) / SAAT);
    const artis = (s) => { let x = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return 3 + ((x ^ (x >>> 15)) >>> 0) % 3; };
    const ciz = () => { const son = Math.floor(Date.now() / SAAT); let t = I.sayi; for (let s = ilk + 1; s <= son && t < I.hedef; s++) t += artis(s); t = Math.min(t, I.hedef); $('.sayac b').textContent = n(t); $('.sayac .dolu').style.width = (t / I.hedef) * 100 + '%'; setTimeout(ciz, SAAT - (Date.now() % SAAT) + 500); };
    $('.sayac .hedef').textContent = n(I.hedef); ciz(); $('.sayac').hidden = false;
  }
  // ---- logo goz kirpar ----
  const logo = $('.logo'), kirp = () => { logo.classList.remove('kirp'); void logo.offsetWidth; logo.classList.add('kirp'); }; logo.onclick = kirp; if (!az) setTimeout(kirp, 900);
  // ---- erken erisim ----
  const f = $('form'); if (cihaz === 'iphone') f.telefon.value = 'iphone';
  f.onsubmit = async (e) => {
    e.preventDefault(); const d = $('.durum'), g = $('.gonder'), m = f.eposta.value.trim().toLowerCase(), t = (k) => (d.textContent = T[k][en ? 1 : 0]);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { t('hata'); f.eposta.focus(); return; } if (!f.onay.checked) { t('onay'); f.onay.focus(); return; } if (f.web.value) { t('tamam'); return; }
    g.disabled = true; try { await yaz('epostalar', { eposta: m, telefon: f.telefon.value, dil: en ? 'en' : 'tr', kaynak }); f.eposta.value = ''; f.onay.checked = false; t('tamam'); kirp(); } catch { t('ag'); } g.disabled = false;
  };
})();
