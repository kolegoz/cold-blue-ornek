// Açılış filmi: her dünyada tek yıldız içecek. Videolar film/<mod>-<k|b>.(mov|webm), son duruş urun/<kod>-<k|b>.webp
window.Sahne = (() => {
  const D = document, $ = s => D.querySelector(s);
  const sahne = $('#sahne'), kare = $('.kare'), yazilar = $('.yazilar'), tuval = $('.tuval'), x = tuval.getContext('2d');
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const kis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, v) => { const u = kis((v - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ---------- içerik: yazılar bardağın iki yanına bölünür; "dar" telefondaki satırlar. bekle: ilk düşüşün donduğu an (buzlar havada / çikolata tam dökülürken)
  const MOD = {
    soguk: { kod: 'buzlu', urun: { ad: 'Ice Brown Sugar Espresso', sol: ['Ice', 'Brown'], sag: ['Sugar', 'Espresso'], dar: ['Ice Brown Sugar', 'Espresso'] },
      bas: { sol: ['Sen', 'izle,'], sag: ['biz', 'dolduralım.'], dar: ['Sen izle,', 'biz dolduralım.'] } },
    sicak: { kod: 'cikolata', urun: { ad: 'Hot Chocolate', sol: ['Hot'], sag: ['Chocolate'], dar: ['Hot Chocolate'] },
      bas: { sol: ['Sen', 'izle,'], sag: ['biz', 'ısıtalım.'], dar: ['Sen izle,', 'biz ısıtalım.'] } },
  };

  let mod = 'soguk', M, yol, V = 800, H = 800, vw = 400, svh = 800, dpr = 1, genis = false, set = 'k', Fr, usr, bloklar = [], gorunur = true, id = 0;

  // ---------- film: kaydırmaya bağlı değil, kendi kendine oynayan gerçek video. Kaydıran sıradan sayfa gibi geçer; bitince ürün yerinde kalır
  // saydam video: Safari ve iPhone'daki bütün tarayıcılar .mov (HEVC), öbürleri .webm (VP9)
  const SURUM = '?14', uz = navigator.vendor === 'Apple Computer, Inc.' ? 'mov' : 'webm';
  const videolar = {}; let yavas = !!navigator.connection?.saveData, v = null, hal = 'yok', basla = 0, T = 0; // hal: yok, bekle (video yolda), duran (bekleme uzadı, bardak yerinde), oyna, bitti
  function videoAl(m) {
    const a = m + '-' + set; if (videolar[a]) return videolar[a]; const e = D.createElement('video'); e.muted = e.defaultMuted = true; e.playsInline = true; e.preload = 'auto'; e.disablePictureInPicture = true; e.disableRemotePlayback = true;
    for (const k of ['muted', 'playsinline']) e.setAttribute(k, ''); e.setAttribute('aria-hidden', 'true'); e.tabIndex = -1; e.className = 'film'; e.ad = a; e.hafif = yavas; e.src = `film/${a}${yavas ? '-h' : ''}.${uz}` + SURUM;
    e.addEventListener('ended', () => { if (e === v) bitir(); }); e.addEventListener('error', () => { if (e === v && hal !== 'bitti') bitir(); }); return videolar[a] = e;
  }
  // T: videonun kaçıncı karesi (60/sn). yol.bekle: bardağın boş durduğu kare, yol.yazi: açılış yazısının söndüğü aralık, yol.ad: ürün adı ve fiyatın belirdiği aralık
  function oynat() { if (!v || hal === 'bitti' || !gorunur || D.hidden) return; const e = v, s = e.play(); s?.catch(h => { if (e === v && h.name === 'NotAllowedError') { bitir(); dokun = true; } }); kos(); }
  let dokun = false; // düşük güç modunda iPhone videoyu kendi başlatmaz: ürün yerinde durur, ilk dokunuşta film oynar
  sahne.addEventListener('click', () => { if (dokun) { dokun = false; bastan(); } });
  function bastan() { hal = 'bekle'; basla = performance.now(); T = 0; v.style.transition = 'none'; v.style.opacity = 1; try { v.currentTime = 0; } catch { } boyutla(1); ciz(); oynat(); }
  function bitir() { hal = 'bitti'; T = yol.n - 1; boyutla(dpr); ciz(); if (v) (async () => { const e = v; for (let i = 0; i < 100 && !durusAl(M.kod); i++) await new Promise(r => setTimeout(r, 100)); if (e !== v || hal !== 'bitti') return; ciz(); requestAnimationFrame(() => { e.style.transition = 'opacity .45s linear'; e.style.opacity = 0; }); })(); const o = mod === 'soguk' ? 'sicak' : 'soguk'; setTimeout(() => { if (hal === 'bitti' && !navigator.connection?.saveData) videoAl(o).load?.(); }, 800); }
  function boyutla(d) { const w = Math.round(vw * d), h = Math.round(H * d); if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; } tuval.d = d; }

  const resimAl = u => { const i = new Image(), z = performance.now(); i.decoding = 'async'; i.src = u + SURUM; i.onload = () => { i.sure = performance.now() - z; kos(); }; return i; }, dolu = i => i && i.complete && i.naturalWidth ? i : null;
  const en = b => b.naturalWidth, boyu = b => b.naturalHeight, duruslar = {}, duranlar = {}, golge = {};
  const durusAl = kod => dolu(duruslar[kod + set] ||= resimAl(`urun/${kod}-${set}.webp`)), duranAl = () => dolu(duranlar[mod + set] ||= resimAl(`film/${mod}-${set}.webp`));
  for (const m of ['soguk', 'sicak']) golge[m] = resimAl(`foto/golge-${m}.webp`);

  // ---------- yazılar
  const satirlar = L => L.map(s => `<i>${s}</i>`).join('');
  function blok(tip, c) {
    const b = D.createElement('div'), pip = !genis && c.x, yan = genis || pip; b.className = 'blok ' + tip;
    b.innerHTML = yan ? `<p class="ikili"><span class="sol">${satirlar(c.sol)}</span> <span class="sag">${satirlar(c.sag)}</span></p>` : `<p class="ikili ust-uste"><span>${satirlar(c.dar)}</span></p>`;
    const e = b.firstChild, s = e.style; let boy, yy, orta = vw / 2, bos;
    if (yan) {
      const kr = parseFloat(getComputedStyle(kare).getPropertyValue('--k')) || 20; let sagP = vw - kr, solP = kr;
      if (genis) { bos = boslukU; solP = Math.max(kr, 28); sagP = vw - solP; yy = H * .45; }
      else { orta = vw / 2 + (c.x - 540) * Fr / 1920; bos = c.ara * Fr / 1920; yy = Fr * .175; }
      boy = Math.min(genis ? H * .2 : 64, (orta - bos / 2 - solP) / olcu(c.sol), (sagP - orta - bos / 2) / olcu(c.sag));
      s.setProperty('--orta', orta + 'px'); s.setProperty('--bosluk', bos + 'px');
    } else {
      const n = c.dar.length, ust = 66, alt = tip === 'bas' ? 0 : YOL.tepe[c.kod][0] * Fr / 1920 - 8, alan = tip === 'bas' ? 112 : alt - ust; boy = Math.min(tip === 'bas' ? 62 : 74, (vw - 40) / olcu(c.dar), alan / (n * .9 + .06)); yy = tip === 'bas' ? svh - 66 : ust + alan * (n > 1 ? .5 : .52);
    }
    s.setProperty('--boy', boy.toFixed(1) + 'px'); s.setProperty('--y', yy.toFixed(1) + 'px'); b.boy = boy; b.e = e;
    if (tip === 'urun') {
      const f = window.Menu.bul(c.ad), v = f && (f[mod] ?? f.tek ?? f.soguk ?? f.sicak); b.insertAdjacentHTML('beforeend', `<p class="fiyat"><b><small>₺</small>${v}</b><span>${f?.kcal} kcal</span></p>`);
      if (genis) { const fy = yy + c.sag.length * boy * .45 + 30; b.style.setProperty('--fy', fy + 'px'); }
    }
    b.setAttribute('aria-hidden', tip === 'urun' ? 'false' : 'true'); yazilar.append(b); return b;
  }
  const olcC = D.createElement('canvas').getContext('2d'); let boslukU = 400;
  function olcu(L) { olcC.font = 'italic 200px "Instrument Serif"'; return Math.max(...L.map(s => olcC.measureText(s).width)) / 200 + .04; }

  // ---------- ölçüler
  const sonda = D.createElement('div'); sonda.style.cssText = 'position:fixed;top:0;height:100svh;width:0;visibility:hidden'; D.body.append(sonda);
  function kur(m = mod) {
    mod = m; M = MOD[m]; yol = YOL[m]; vw = kare.clientWidth; H = kare.clientHeight; svh = Math.min(H, sonda.clientHeight || innerHeight); V = svh; genis = vw / H > .85;
    set = vw / H > .56 ? 'b' : 'k'; dpr = Math.min(devicePixelRatio || 1, genis ? 2 : 3); 
    D.documentElement.style.setProperty('--alt', H - svh + 'px'); kare.style.setProperty('--k', getComputedStyle($('#menu')).paddingLeft); kare.classList.toggle('genis', genis); kare.classList.toggle('dar', !genis); D.body.classList.toggle('genis-ekran', genis);
    if (genis) { Fr = H * 1.1; usr = -H * .07; } else { Fr = Math.min((svh - 116) / .845, H); usr = 0; }
    boslukU = 702 * Fr / 1920 + Math.max(36, vw * .045); kare.style.setProperty('--bosluk-u', boslukU + 'px');
    yazilar.textContent = ''; bloklar = { bas: blok('bas', M.bas), urun: blok('urun', { ...M.urun, kod: M.kod }) };
  }
  function degistir(m) { if (v) { v.pause(); v.remove(); } kur(m); yerlestir(); }
  function yerlestir() { v = videoAl(mod); if (v.parentNode !== kare) kare.append(v); duranAl(); dokun = false; if (az) { v.style.opacity = 0; bitir(); } else bastan(); }


  // ---------- çizim
  function resim(b, ki, kt, F, u, al = 1) {
    const o = F / 1920, k = kt[3] / ki[3], w = F * en(b) / boyu(b), ix = vw / 2 - w / 2, rx = vw / 2 + (ki[1] - 540) * o, ry = u + ki[2] * o, hx = vw / 2 + (kt[1] - 540) * o, hy = u + kt[2] * o;
    x.globalAlpha = al; x.drawImage(b, hx - (rx - ix) * k, hy - (ry - u) * k, w * k, F * k); x.globalAlpha = 1;
  }
  // yerdeki gölge ve içecekten süzülen ışık: hep bardaktan SONRA çağrılır, çizilenin altına girer (üstüne eklenirse bardağın dibi parlar)
  function zeminde(k, F, u, isik, ia = 1) {
    const [, , , , bx, by, a, b, g] = k; if (by > 2050 || !golge[mod].naturalWidth) return; const o = F / 1920, X = vw / 2 + (bx - 540) * o, Y = u + by * o, A = a * o, B = b * o;
    x.save(); x.globalCompositeOperation = 'destination-over';
    if (isik && ia > 0 && mod === 'soguk') { x.save(); x.globalAlpha = ia; x.translate(X + A * 1.1, Y + B * .1); x.scale(1, B / A); const r = A * 1.9, q = x.createRadialGradient(0, 0, 0, 0, 0, r), c = isik.map(v => Math.round(v * 255)).join(); q.addColorStop(0, `rgba(${c},.26)`); q.addColorStop(.5, `rgba(${c},.10)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
    x.globalAlpha = g; x.drawImage(golge[mod], X - 3.2 * A, Y - 3 * B, 7.6 * A, 7.2 * B); x.restore();
  }
  function urunCiz(al) { const b = durusAl(M.kod), k = YOL.urun[M.kod]; if (!b) return false; resim(b, k, k, Fr, usr, al); if (al === 1) zeminde(k, Fr, usr, M.urun.isik); return true; }
  function yaz(b, g) { // g: 0 bardağın arkasında, 1 yerinde
    const v = g > .004; b.style.visibility = v ? 'visible' : 'hidden'; if (!v) return; const e = b.e.style; e.setProperty('--kx', ((1 - g) * b.boy * 1.15).toFixed(1) + 'px'); e.setProperty('--ky', ((1 - g) * b.boy * .55).toFixed(1) + 'px'); b.style.opacity = g;
  }
  function kareAl(T) { const k = yol.kare; let a = 0, b = k.length - 1; while (b - a > 1) { const m = a + b >> 1; k[m][0] <= T ? a = m : b = m; } const u = kis((T - k[a][0]) / Math.max(1, k[b][0] - k[a][0])); return k[a].map((q, j) => q + (k[b][j] - q) * u); }
  const pur = (a, b, v) => { const u = kis((v - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); }, yakin = t => yol.yakin ? pur(yol.yakin[0], yol.yakin[1], t) * (1 - pur(yol.yakin[2], yol.yakin[3], t)) : 0; // yakın çekimde bardağın altı ekranın altına yaslanır
  function ciz() {
    const d = tuval.d || 1; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, vw, H);
    if (hal !== 'bitti' || !urunCiz(1)) {
      const t = hal === 'duran' ? yol.bekle : T; { const k = kareAl(t), F = Fr, u = usr + Math.max(0, H - usr - Fr) * yakin(t); v.style.height = Fr + 'px'; v.style.transform = `translate3d(-50%,${u.toFixed(2)}px,0) scale(${(F / Fr).toFixed(5)})`; if (hal === 'duran') { const q = duranAl(); if (q) resim(q, k, k, F, u); } if (k[9]) for (const r of [k[4] - 540, k[4] - 540 - k[9]]) { const b = k.slice(); b[4] = 540 + r; b[8] *= 1 - ss(600, 1050, Math.abs(r)); if (b[8] > .004) zeminde(b, F, u, M.urun.isik, 0); } // yan yana iki bardak (k[9]: araları): gölgeleri de kamerayla kayar
        else zeminde(k, F, u, M.urun.isik, 0); }
    }
    yaz(bloklar.bas, (hal === 'bitti' ? 0 : ss(450, 1000, performance.now() - basla)) * (1 - ss(...yol.yazi, T)));
    yaz(bloklar.urun, ss(...yol.ad, T)); D.body.classList.toggle('urunde', T > yol.ad[0]); if (T > yol.yazi[0] - 120) durusAl(M.kod); cizgi.style.transform = `scaleX(${hal === 'bitti' ? 1 : kis(T / yol.n)})`; cizgi.style.opacity = hal === 'bitti' ? 0 : 1;
  }
  const cizgi = D.createElement('div'); cizgi.className = 'ilerle'; kare.append(cizgi);
  const kos = () => { if (!id && gorunur && v) id = requestAnimationFrame(don); };
  function don(z) {
    id = 0; const t = v.currentTime;
    const gelen = v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0, sure = z - basla;
    if (hal === 'bekle') { if (t > 0) hal = 'oyna'; else if (duranAl() && sure > (gelen > 1.2 || duranAl().sure < 260 ? 2600 : 1300)) hal = 'duran'; } // ağ yavaş: bardak düşmeyi beklemeden yerinde belirir
    else if (hal === 'duran' && v.readyState >= 3) { const s = yol.bekle / 60; if (t < s - .02) { if (!v.seeking) v.currentTime = s + .001; } else if (!v.seeking && t > s + .03) hal = 'oyna'; } // video gelince duran bardaktan devam eder
    if (hal === 'duran' && !v.hafif && sure > 2200 && v.readyState < 4 && gelen < 7) { v.hafif = yavas = true; v.src = `film/${v.ad}-h.${uz}` + SURUM; v.load(); oynat(); } // hat yetişmiyor: küçük videoya geçer
    if (hal === 'duran') v.style.opacity = 0; else if (hal === 'oyna') { v.style.opacity = 1; T = t * 60; }
    ciz(); if (hal !== 'bitti') id = requestAnimationFrame(don);
  }
  new IntersectionObserver(e => { gorunur = e[0].isIntersecting; if (gorunur) oynat(); else { v?.pause(); cancelAnimationFrame(id); id = 0; } }, { threshold: [0, .15] }).observe(sahne);
  D.addEventListener('visibilitychange', () => { if (!D.hidden) oynat(); });
  let boyut; addEventListener('resize', () => { clearTimeout(boyut); boyut = setTimeout(() => { if (kare.clientWidth === vw && Math.abs(kare.clientHeight - H) <= 2) return; const e = set; kur(); if (set !== e) { v?.pause(); v?.remove(); yerlestir(); } else { boyutla(hal === 'bitti' ? dpr : 1); ciz(); } }, 120); });
  return { kur: m => { kur(m); yerlestir(); }, degistir, get son() { return sahne.offsetTop; }, get mod() { return mod; }, get dusuyor() { return hal === 'bekle' && gorunur && !az; }, _: () => ({ hal, T, set, uz, genis, Fr, H, svh, vw, t: v?.currentTime, v }) };
})();
