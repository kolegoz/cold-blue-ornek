// Buğulu cam: parmakla silinir, yazının altından damla süzülür, "Evrene gönder" yazıyı yukarı uçurur ve cam yeniden buğulanır
(() => {
  const kap = document.querySelector('.cam'), tuval = document.querySelector('.bugu'), x = tuval.getContext('2d'), foto = kap.querySelector('img'), dugme = document.querySelector('.gonder');
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches, bugu = new Image(), soz = new Image();
  const kat = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; }, yazi = kat(), ilk = kat(), yedek = kat(), sis = kat();
  let W = 0, H = 0, d = 1, id = 0, ilkAc = 0, ilkSil = 0, git = 0, yazdi = false, damla = [], gorundu = false, son = null, ara = null, basla = null;
  const ss = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };

  function boyut() {
    const w = kap.clientWidth, h = kap.clientHeight; if (w === W && h === H) return; W = w; H = h; d = Math.min(2, devicePixelRatio || 1);
    for (const c of [tuval, yazi.c, ilk.c, yedek.c, sis.c]) { c.width = Math.round(W * d); c.height = Math.round(H * d); } yazdi = false; dugme.disabled = true; damla = []; sisYap(); ilkYaz(); iste();
  }
  const sisYap = () => { if (bugu.naturalWidth && W) ortu(bugu, sis.x); }; // buğu bir kere boyanır: yazarken her karede büyük resim yeniden küçültülmez
  function ilkYaz() { if (!soz.naturalWidth) return; const g = Math.min(W * .92, 980), k = ilk.x; k.clearRect(0, 0, ilk.c.width, ilk.c.height); k.drawImage(soz, (W - g) / 2 * d, (H * .5 - g * .15) * d, g * d, g * .3 * d); }
  function ortu(im, x) { const [px, py] = getComputedStyle(foto).objectPosition.split(' ').map(v => parseFloat(v) / 100), o = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * o, h = im.naturalHeight * o; x.drawImage(im, (W - w) * px * d, (H - h) * py * d, w * d, h * d); }
  const iste = () => { if (!id) id = requestAnimationFrame(ciz); };

  function ciz(z) {
    id = 0; if (!bugu.naturalWidth || !W) return; let sur = false; const Cw = tuval.width, Ch = tuval.height;
    // süzülen damlalar camı ince ince siler
    for (const q of damla) { if (q.y > q.son) continue; sur = true; const v = q.v * (.35 + .65 * Math.max(0, Math.sin(z / 260 + q.f))); q.y += v; q.x += Math.sin(q.y * .05 + q.f) * .16; const k = yazi.x; k.fillStyle = 'rgba(255,255,255,.9)'; k.beginPath(); k.arc(q.x * d, q.y * d, q.r * .62 * d, 0, 7); k.fill(); }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, Cw, Ch); x.drawImage(sis.c, 0, 0); x.globalCompositeOperation = 'destination-out';
    if (ilkAc) { const u = az ? 1 : ss(0, 1900, z - ilkAc), a = ilkSil ? 1 - ss(0, 700, z - ilkSil) : 1; if (a > 0) { x.globalAlpha = a; const g = Math.max(1, Math.round(Cw * (.04 + .94 * u))); x.drawImage(ilk.c, 0, 0, g, Ch, 0, 0, g, Ch); x.globalAlpha = 1; if (u < 1 || (ilkSil && a > 0)) sur = true; } }
    if (git) { const u = (z - git) / 2300; if (u >= 1) { git = 0; yazi.x.clearRect(0, 0, Cw, Ch); damla = []; ilkAc = z; ilkSil = 0; sur = true; } else { const e = u * u * (3 - 2 * u); for (let i = 0; i < 3; i++) { x.globalAlpha = (1 - e) * (i ? .28 : 1); x.drawImage(yazi.c, 0, -(e * .75 + i * .05 * e) * Ch); } x.globalAlpha = 1; sur = true; } }
    else x.drawImage(yazi.c, 0, 0);
    x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(12,16,66,.46)'; x.fillRect(0, 0, Cw, Ch); // yalnız silinen yerler koyulaşır, yazı açık renkli arkada da okunur
    x.globalCompositeOperation = 'source-over';
    if (!git) for (const q of damla) { const r = q.r * d, X = q.x * d, Y = q.y * d, g = x.createRadialGradient(X - r * .3, Y - r * .4, 0, X, Y, r * 1.15); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(210,222,240,.35)'); g.addColorStop(.8, 'rgba(20,26,60,.38)'); g.addColorStop(1, 'rgba(20,26,60,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(X, Y, r, r * 1.2, 0, 0, 7); x.fill(); }
    if (sur) iste();
  }
  // ince kalem: telefonda üç dört satır sığar. Noktaların ortasından geçen eğriyle çizer, el yazısı köşeli durmaz
  const kalinlik = () => Math.max(6, Math.min(12, W * .0175));
  function firca(a, c, b) { // a'dan b'ye, c'ye doğru kıvrılarak
    const k = yazi.x, g = kalinlik() * d; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(a[0] * d, a[1] * d); k.quadraticCurveTo(c[0] * d, c[1] * d, b[0] * d + .01, b[1] * d);
    k.strokeStyle = 'rgba(255,255,255,.16)'; k.lineWidth = g * 1.3; k.stroke(); k.strokeStyle = '#fff'; k.lineWidth = g; k.stroke();
    if (!az && Math.random() < .009 && damla.length < 9) damla.push({ x: b[0], y: b[1] + g / d * .45, son: b[1] + 30 + Math.random() * 90, v: .4 + Math.random() * .6, r: 1.5 + Math.random() * 1.1, f: Math.random() * 7 });
  }
  const orta = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const yer = e => { const r = tuval.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  tuval.addEventListener('pointerdown', e => { if (git || e.button || son || (e.pointerType === 'touch' && !yazilir)) return; no = e.pointerId; tuval.setPointerCapture(e.pointerId); if (!ilkSil) ilkSil = performance.now(); yedek.x.clearRect(0, 0, yedek.c.width, yedek.c.height); yedek.x.drawImage(yazi.c, 0, 0); son = ara = yer(e); basla = { p: son, z: e.timeStamp, n: damla.length, ilk: !yazdi }; firca(son, son, son); iste(); });
  tuval.addEventListener('pointermove', e => { if (!son || e.pointerId !== no) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = yer(q); if (Math.hypot(p[0] - son[0], p[1] - son[1]) < 1.2) continue; const m = orta(son, p); firca(ara, son, m); ara = m; son = p; } if (!yazdi) { yazdi = true; dugme.disabled = false; } iste(); });
  const birak = e => {
    if (!son || e.pointerId !== no) return; const p = son, b = basla; firca(ara, p, p); son = basla = null; iste(); if (e.pointerType !== 'touch' || !b.ilk) return; // yazı başladıysa hiçbir çizgi kaydırma sayılıp silinmez
    const dx = p[0] - b.p[0], dy = p[1] - b.p[1]; if (e.type === 'pointercancel' || (e.timeStamp - b.z < 300 && Math.abs(dy) > 80 && Math.abs(dx) < Math.abs(dy) * .4)) { yazi.x.clearRect(0, 0, yazi.c.width, yazi.c.height); yazi.x.drawImage(yedek.c, 0, 0); damla.length = b.n; yazdi = false; dugme.disabled = true; iste(); if (e.type !== 'pointercancel') scrollBy({ top: -dy * 2.4, behavior: 'smooth' }); }
  };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  dugme.addEventListener('click', () => { git = performance.now(); yazdi = false; dugme.disabled = true; dugme.textContent = 'Gönderildi'; setTimeout(() => { dugme.textContent = 'Evrene gönder'; }, 3200); iste(); });
  // sayfa akarken cam kaydırmaya karışmaz; durunca (ya da yazı başladıysa hep) parmak yalnız yazar.
  // iPhone'da basılı tutunca çıkan seçme/kopyalama ve büyüteç, dokunuşun kendisi durdurularak engellenir
  let sakin, yazilir = false, no = null; const ayar = v => { yazilir = v; tuval.style.touchAction = v ? 'none' : 'pan-y'; };
  const dokunma = () => { if (son) return; clearTimeout(sakin); ayar(false); sakin = setTimeout(() => { const r = kap.getBoundingClientRect(), g = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); ayar(g > r.height * .6); }, 110); };
  for (const t of ['touchstart', 'touchmove', 'touchend']) tuval.addEventListener(t, e => { if ((yazilir || son) && e.cancelable) e.preventDefault(); }, { passive: false });
  for (const t of ['contextmenu', 'selectstart', 'dragstart']) kap.addEventListener(t, e => e.preventDefault());
  addEventListener('scroll', dokunma, { passive: true }); dokunma();
  new IntersectionObserver(e => { if (!e[0].isIntersecting) return; if (!bugu.src) { bugu.onload = soz.onload = () => { sisYap(); ilkYaz(); iste(); }; bugu.src = 'foto/bugu.webp'; soz.src = 'foto/dilek.webp'; boyut(); } }, { rootMargin: '900px' }).observe(kap);
  new IntersectionObserver(e => { if (e[0].isIntersecting && !gorundu) { gorundu = true; ilkAc = performance.now() + 250; iste(); } }, { threshold: .55 }).observe(kap);
  addEventListener('resize', () => { if (W) boyut(); });
})();
