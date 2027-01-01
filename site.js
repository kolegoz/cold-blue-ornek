// Menü, Buzlu/Sıcak anahtarı, "benim için seç" ve kafe bilgisi
(() => {
  const D = document, kok = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const K = window.KAFE, TUM = [];
  for (const g of K.menu) for (const u of g.urun) TUM.push(g.ikili ? { ad: u[0], sicak: u[1], soguk: u[2], kcal: u[3], grup: g.ad } : { ad: u[0], tek: u[1], kcal: u[2], tur: g.tur, grup: g.ad });
  const bul = ad => TUM.find(u => u.ad === ad), fiyat = (u, m) => u.tek ?? u[m] ?? u[m === 'soguk' ? 'sicak' : 'soguk'], hal = (u, m) => u.tek ? '' : u[m] != null ? m : m === 'soguk' ? 'sicak' : 'soguk';
  const SOZ = { soguk: 'buzlu', sicak: 'sıcak', '': '' }; let mod = 'soguk';
  window.Menu = { bul };

  // ---------- logo
  $(".logo").innerHTML = window.LOGO;

  // ---------- menü
  const kimlik = ad => 'm-' + ad.toLowerCase().replace(/[^a-z]+/g, '-');
  function satir(g, u) {
    const v = bul(u[0]), f = (p, s) => `<span class="f ${s}${p == null ? ' yok' : ''}">${p ?? '–'}</span>`;
    return `<li class="satir"><span class="ad">${v.ad}<small>${v.kcal} kcal</small></span>${g.ikili ? f(v.sicak, 's') + f(v.soguk, 'b') : `<span></span>${f(v.tek, 'tek')}`}</li>`;
  }
  const grup = g => `<section class="grup" id="${kimlik(g.ad)}"><div class="grup-ust"><h3>${g.ad}</h3>${g.ikili ? '<span class="s">Sıcak</span><span class="b">Buzlu</span>' : '<i></i><i></i>'}</div><ul>${g.urun.map(u => satir(g, u)).join('')}</ul></section>`;
  const orta = Math.ceil(K.menu.length / 2);
  $('.menu-govde').innerHTML = `<div class="kolon">${K.menu.slice(0, orta).map(grup).join('')}</div><div class="kolon">${K.menu.slice(orta).map(grup).join('')}</div>`;
  $('.bolumler').innerHTML = K.menu.map(g => `<a href="#${kimlik(g.ad)}">${g.ad}</a>`).join('');
  const izle = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { for (const a of $$('.bolumler a')) { const su = a.hash === '#' + e.target.id; a.setAttribute('aria-current', su); if (su) { const b = $('.bolumler'); b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2, behavior: az ? 'auto' : 'smooth' }); } } } }, { rootMargin: '-140px 0px -70% 0px' });
  $$('.grup').forEach(g => izle.observe(g));

  // ---------- anahtar: sayfa aşağıdan dolar
  function dalgali(W, H) {
    const F = [], N = 26, A = Math.min(46, H * .055); for (let k = 0; k <= N; k++) { const u = k / N, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, y0 = H + A * 1.6 - (H + A * 3.2) * e, P = []; for (let i = 0; i <= 32; i++) { const X = W * i / 32, q = X / W * Math.PI * 2; P.push(`${X.toFixed(1)}px ${(y0 + A * (Math.sin(q * 1.2 + u * 7) + .42 * Math.sin(q * 2.8 - u * 10 + 1))).toFixed(1)}px`); } P.push(`${W}px ${H + 60}px`, `0px ${H + 60}px`); F.push(`polygon(${P.join()})`); } return F;
  }
  function sec(m, gecis = true) {
    if (m === mod) return; const uygula = () => {
      const eski = window.Sahne.son, iceride = scrollY < innerHeight * .5, fark = scrollY - eski; mod = m; kok.dataset.mod = m; $('meta[name=theme-color]').content = m === 'soguk' ? '#08125a' : '#fcfcfc';
      for (const b of $$('.anahtar button')) b.setAttribute('aria-checked', b.dataset.sec === m); if (iceride) scrollTo({ top: 0, behavior: 'instant' }); window.Sahne.degistir(m); if (!iceride) scrollTo({ top: window.Sahne.son + fark, behavior: 'instant' }); window.Yaprak.ciz(); adamSifirla(); ustCiz();
    };
    if (!D.startViewTransition || az || !gecis) return uygula();
    const g = D.startViewTransition(uygula); g.ready.then(() => kok.animate({ clipPath: dalgali(innerWidth, innerHeight + 120) }, { duration: 1150, easing: 'linear', pseudoElement: '::view-transition-new(root)' })).catch(() => { });
  }
  $('.anahtar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) sec(b.dataset.sec); });
  $('.anahtar').addEventListener('keydown', e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); sec(mod === 'soguk' ? 'sicak' : 'soguk'); $('.anahtar [aria-checked=true]').focus(); } });
  const ust = $('.ust'), bol = $('.bolumler'); function ustCiz() { bol.classList.toggle('dolu', bol.getBoundingClientRect().top < 66); const s = scrollY > window.Sahne.son + innerHeight * .6; ust.classList.toggle('dolu', s); D.body.classList.toggle('sahnede', scrollY < window.Sahne.son + innerHeight * .45); }
  addEventListener('scroll', ustCiz, { passive: true });

  // ---------- çizgi adam: senin için düşünür
  const adamT = $('.adam'), ax = adamT.getContext('2d'), C = window.Cizgi, SIMGE = ['yaprak', 'kupa', 'bardak', 'cekirdek', 'fincan', 'kalp', 'gunes']; let adamG = false, hayal = null, secilen = null, dusun = 0, kirp = 0;
  const GS = { 'Matcha': 'yaprak', 'Hot Special': 'kupa', 'Refresha Drinks': 'bardak', 'Brew Coffee': 'cekirdek', 'Classic Coffee': 'fincan', 'Classic Special': 'kalp', 'Cold Bluè Special': 'gunes' };
  function adamCiz(z) {
    if (!adamG) return; const t = z / 1000, d = Math.min(2, devicePixelRatio || 1), W = adamT.clientWidth, H = adamT.clientHeight; if (adamT.width !== Math.round(W * d)) { adamT.width = Math.round(W * d); adamT.height = Math.round(H * d); }
    const s = W / 640; ax.setTransform(d, 0, 0, d, 0, 0); ax.clearRect(0, 0, W, H); ax.lineCap = ax.lineJoin = 'round'; ax.lineWidth = 2.6; ax.strokeStyle = getComputedStyle(kok).getPropertyValue('--yazi');
    let sim = []; if (dusun) { const u = (z - dusun) / 1000, k = Math.floor(u / .26); if (u > 1.7) { dusun = 0; hayal = { ad: GS[secilen.grup], z }; kirp = z; soyle(); } else sim = [[SIMGE[(k * 3 + 1) % 7], Math.min(1, (u % .26) / .16), 0]]; }
    if (!dusun) sim = [[hayal?.ad || (mod === 'soguk' ? 'bardak' : 'kupa'), hayal ? Math.min(1, (z - hayal.z) / 700) : 1, 0]];
    C.adam(ax, W * .47, H - 14, s * .92, t, 112.5, sim, kirp && !az ? (z - kirp) / 1000 : 0); if (!az || dusun) requestAnimationFrame(adamCiz);
  }
  function adamSifirla() { hayal = secilen = null; dusun = kirp = 0; $('.secilen').textContent = 'Kararsız mısın?'; $('.sec').textContent = 'Benim için seç'; $('.sec').disabled = false; if (adamG) requestAnimationFrame(adamCiz); }
  function soyle() { const u = secilen, h = hal(u, mod); $('.secilen').innerHTML = `${u.ad} olsun.<small>${h ? SOZ[h][0].toUpperCase() + SOZ[h].slice(1) + ', ' : ''}₺${fiyat(u, mod)}</small>`; $('.sec').textContent = 'Başka seç'; $('.sec').disabled = false; }
  $('.sec').addEventListener('click', e => { const A = TUM.filter(u => (u.tek ? u.tur === mod : u[mod] != null) && u !== secilen); secilen = A[Math.floor(Math.random() * A.length)]; e.currentTarget.disabled = true; $('.secilen').textContent = 'Bir düşüneyim…'; dusun = performance.now(); if (az) { adamG = true; requestAnimationFrame(adamCiz); } });
  new IntersectionObserver(e => { const g = e[0].isIntersecting; if (g && !adamG) { adamG = true; requestAnimationFrame(adamCiz); } adamG = g; }).observe(adamT);

  // ---------- kafe bilgisi: yalnız dolu olanlar
  const b = K.bilgi, sat = (t, v) => v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
  $('.bilgi').innerHTML = sat('Adres', b.adres && (b.harita ? `<a href="${b.harita}">${b.adres}</a>` : b.adres)) + sat('Açık olduğumuz saatler', b.saatler) + sat('Telefon', b.telefon && `<a href="tel:${b.telefon.replace(/\s/g, '')}">${b.telefon}</a>`) + sat('Instagram', b.instagram && `<a href="https://instagram.com/${b.instagram}">@${b.instagram}</a>`);

  // ---------- başlat
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const basla = () => { if (location.hash === '#sicak') { mod = 'sicak'; kok.dataset.mod = mod; for (const b of $$('.anahtar button')) b.setAttribute('aria-checked', b.dataset.sec === mod); }
    const git = location.hash && $(location.hash.replace(/[^#\w-]/g, '')); if (git && git.id !== 'sahne') { $('#sahne').style.height = '500vh'; git.scrollIntoView(); } window.Sahne.kur(mod); if (git && git.id !== 'sahne') git.scrollIntoView(); ustCiz(); };
  Promise.race([Promise.all([D.fonts.load('italic 100px "Instrument Serif"'), D.fonts.load('700 20px Montserrat')]), new Promise(r => setTimeout(r, 2500))]).then(basla, basla);
})();
