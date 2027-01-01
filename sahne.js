// Kaydırdıkça dolan bardak: her dünyada tek yıldız içecek. Film kareleri film/<mod>/<k|b>/NNN.webp, son duruş urun/<kod>-<k|b>.webp
window.Sahne = (() => {
  const D = document, $ = s => D.querySelector(s);
  const sahne = $('#sahne'), kare = $('.kare'), yazilar = $('.yazilar'), tuval = $('.tuval'), x = tuval.getContext('2d');
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const kis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, v) => { const u = kis((v - a) / (b - a)); return u * u * (3 - 2 * u); };

  // ---------- içerik: yazılar bardağın iki yanına bölünür; "dar" telefondaki satırlar. bekle: ilk düşüşün donduğu an (buzlar havada / çikolata tam dökülürken)
  const MOD = {
    soguk: { bekle: 85, kod: 'buzlu', urun: { ad: 'Ice Brown Sugar Espresso', sol: ['Ice', 'Brown'], sag: ['Sugar', 'Espresso'], dar: ['Ice Brown Sugar', 'Espresso'] },
      bas: { sol: ['Sen', 'kaydır,'], sag: ['biz', 'dolduralım.'], dar: ['Sen kaydır,', 'biz dolduralım.'] },
      adim: [{ sol: ['Bol'], sag: ['Espresso'], x: 448, ara: 170, t: [123, 243] }, { sol: ['Kadife'], sag: ['Süt'], x: 645, ara: 160, t: [272, 415] }] },
    sicak: { bekle: 80, kod: 'cikolata', urun: { ad: 'Hot Chocolate', sol: ['Hot'], sag: ['Chocolate'], dar: ['Hot Chocolate'] },
      bas: { sol: ['Sen', 'kaydır,'], sag: ['biz', 'ısıtalım.'], dar: ['Sen kaydır,', 'biz ısıtalım.'] },
      adim: [{ sol: ['Yoğun'], sag: ['Kakao'], x: 571, ara: 190, t: [104, 235] }, { sol: ['İpeksi'], sag: ['Krema'], x: 540, ara: 330, t: [288, 415] }] },
  };
  const GEC = 450, SON = 714;

  let mod = 'soguk', M, yol, film, V = 800, H = 800, vw = 400, svh = 800, dpr = 1, genis = false, set = 'k', Fr, Fc, usr, A0, A1, A2, BEK, yEnd;
  let hedefY = 0, y = 0, dusT = 0, dusBasla = 0, dusN = 0, tutma = 0, turT = 0, turK = 0, turA = 0, hazir = false, son = '', bloklar = [], soz = 0, acilis = 0, hiz = 0;

  // ---------- dosya yükleme. Klasörden çift tıkla açılınca (file://) fetch yok, resim olarak okunur
  const dosyadan = location.protocol === 'file:', SURUM = '?11'; // kareler değişince artır: telefonlar eskisini saklıyor
  const getir = u => dosyadan ? new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u + SURUM; }) : fetch(u + SURUM).then(r => r.ok ? r.blob() : Promise.reject(u));
  const coz = s => s instanceof Blob ? createImageBitmap(s) : s.decode().then(() => s, () => s);
  const en = b => b.naturalWidth || b.width, boyu = b => b.naturalHeight || b.height;

  const HV = 1000, OV = 2000; // HV+n: ağır çekim açılışın n. karesi (her ekran tazelemesine bir gerçek kare); OV+n: zaman durmuşken kameranın n. açısı
  class Film {
    constructor(m, set) {
      this.k = YOL[m].kare; this.n = this.k.length; this.url = i => i < HV ? `film/${m}/${set}/${String(i).padStart(3, '0')}.webp` : i < OV ? `film/${m}/${set}/p${String(i - HV).padStart(3, '0')}.webp` : `film/${m}/${set}/o${String(i - OV).padStart(2, '0')}.webp`;
      this.m = m; this.set = set; this.hafif = YOL[m].hafif?.[set] || 0; this.hf = new Set(); this.src = []; this.bit = new Map(); this.g = YOL[m].giris; this.tur = YOL[m].tur; this.bos = this.g[0]; this.agir = YOL[m].agir[set]; this.inen = 0;
      const B = this.g.at(-1), ilk = Math.max(1, this.k.findIndex(q => q[0] > 92)), var_ = new Set(), koy = i => { if (i < this.n && !var_.has(i)) { var_.add(i); L.push(i); } }, aci = this.tur.map((a, i) => [Math.abs(a), i]).sort((a, b) => a[0] - b[0]);
      const L = this.g.map((_, i) => HV + i); this.orta = aci[0][1]; this.k.forEach((q, i) => { if (q[0] < B) var_.add(i); }); // o anlar yalnız açılışta var
      for (const [a, i] of aci) if (a <= 7) L.push(OV + i); for (let i = 0; i < ilk; i++) koy(i);
      for (let i = ilk; i < this.n; i += 12) koy(i); koy(this.n - 1);
      this.once = L.splice(0); for (const q of [6, 3, 1]) for (let i = ilk; i < this.n; i += q) koy(i); this.sonra = L.splice(0);
      this.sira = []; this.isci = 0; this.yuklenen = 0;
    }
    // her şeyden önce küçük paket (ilk.bin): duran bardak ve bütün kaydırmanın seyrek kareleri. Ağ ne kadar yavaş olursa olsun bardak ekranda kalır.
    // Sonra açılışın tam net kareleri; ağ yetişmiyorsa onların yerine tek dosyada hafif hâlleri (dus.bin). Geri kalanı kaydırmaya başlanınca iner (tam)
    yukle(tam) {
      if (this.once.length) this.sira.push(...this.once.splice(0)); if (tam && this.sonra.length) this.sira.push(...this.sonra.splice(0));
      if (!this.t0) {
        this.t0 = this.t1 = performance.now(); this.top = this.agir; this.kilit = !dosyadan; let tg = 0, ig = 0;
        if (this.kilit) this.paket('ilk', n => { tg ||= performance.now(); ig += n; }).catch(() => { }).then(() => { const s = performance.now() - tg; this.kilit = false; this.t1 = performance.now(); if (ig && s > 100 && this.top / (ig / s) > 8000) this.hafifle(); this.yukle(); });
      }
      while (!this.sus && this.isci < 12 && this.sira.length) this.indir();
    }
    get sus() { return this.kilit || (film && film !== this && (film.kilit || film.sira.length > 0)); } // ekranda olan içecek önce iner, öbürü sırasını bekler
    async indir() {
      this.isci++;
      while (this.sira.length && !this.sus) {
        const i = this.sira.shift();
        try { const b = await getir(this.url(i)); this.src[i] = b; this.yuklenen++; if (this.hf.delete(i) && this.bit.get(i)) this.yenile(i); if (i >= HV && i < OV) { this.inen += b.size || 0; this.tart(); } } catch { }
        if (i === this.simdi) ciz1();
      }
      this.isci--;
    }
    yenile(i) { coz(this.src[i]).then(b => { const e = this.bit.get(i); if (e) { this.bit.set(i, b); e.close?.(); ciz1(); } else b.close?.(); }).catch(() => { }); } // küçük karenin yerine neti geçer, arada boşluk kalmaz
    async paket(ad, say, signal) { // tek dosyadaki kareler geldikçe ayrılır
      const r = await fetch(`film/${this.m}/${this.set}/${ad}.bin` + SURUM, { signal }); if (!r.ok) throw ad; const o = r.body.getReader(); let b = new Uint8Array(0), L = null, k = 0;
      for (; ;) {
        const { done, value } = await o.read(); if (done) break; const t = new Uint8Array(b.length + value.length); t.set(b); t.set(value, b.length); b = t; say(value.length);
        if (!L && b.length >= 4) { const v = new DataView(b.buffer, b.byteOffset), n = v.getUint32(0, true); if (b.length >= 4 + 8 * n) { L = []; for (let j = 0; j < n; j++) L.push([v.getUint32(4 + 8 * j, true), v.getUint32(8 + 8 * j, true)]); b = b.subarray(4 + 8 * n); } }
        while (L && k < L.length && b.length >= L[k][1]) { const [no, boy] = L[k++]; if (!this.src[no]) { this.src[no] = new Blob([b.slice(0, boy)], { type: 'image/webp' }); this.hf.add(no); ciz1(); } b = b.subarray(boy); }
      }
      if (!L || k < L.length) throw ad;
    }
    tart() { const g = performance.now() - this.t1, kal = (this.top - this.inen) / (this.inen / g); if (g > 600 && g + kal > 5500 && this.hafif / (this.inen / g) < kal * .7) this.hafifle(); }
    hafifle() {
      if (this.yv || !this.hafif || this.gec) return; this.yv = this.kilit = true; const son = HV + this.g.length - 24, du = this.sira.filter(i => i >= HV && i < OV);
      this.sira = [...du.filter(i => i >= son), ...this.sira.filter(i => i < HV || i >= OV)]; this.tp = performance.now(); this.pin = 0; this.dur = new AbortController();
      this.paket('dus', n => { this.pin += n; }, this.dur.signal).catch(() => { this.hafif = 0; this.yv = false; if (!this.gec) this.sira.unshift(...du.filter(i => i < son && !this.src[i])); }).then(() => { this.kilit = false; this.yukle(); });
    }
    dusGec(kaydi) { // düşüş oynamayacak: ağ, gereken karelere kalır
      if (this.gec) return; this.gec = true; this.dur?.abort(); const L = this.sira.filter(i => i < HV || i >= OV); this.sira = kaydi ? [...L.filter(i => i < HV), ...L.filter(i => i >= OV)] : L;
    }
    dusAc() { if (!this.gec) return; this.gec = this.yv = false; this.hafif = YOL[this.m].hafif?.[this.set] || 0; const e = this.g.map((_, j) => HV + j).filter(i => !this.src[i]); this.sira.unshift(...e); this.top = this.agir * e.length / this.g.length; this.inen = 0; this.t1 = performance.now(); }
    // düşüş, kalan kareler oynarken yetişecekse başlar
    get dususHazir() {
      const N = this.g.length; let c = 0; while (c < N && this.src[HV + c]) c++; if (c === N) return true; if (dosyadan || c < 20) return false; const z = performance.now();
      return this.yv ? (this.hafif - this.pin) / (this.pin / (z - this.tp)) < 1800 : (this.top - this.inen) / (this.inen / (z - this.t1)) < 2000;
    }
    get turHazir() { return this.tur.every((a, i) => Math.abs(a) > 7 || this.src[OV + i]); }
    girisIste(n) { const N = this.g.length; for (let j = n; j <= n + 24; j++) this.iste(j < N ? HV + j : OV + this.orta + (j - N >> 1) % 6); for (const [q, b] of this.bit) if (q >= HV && q < HV + n - 2 && b) { b.close?.(); this.bit.delete(q); } }
    turAl(a) {
      const L = this.tur; let i = 0; while (i < L.length - 2 && L[i + 1] <= a) i++; for (let q = 0; q < 5; q++) { this.iste(OV + i + q); this.iste(OV + i - q); }
      for (const [q, b] of this.bit) if (b && (q >= OV ? Math.abs(q - OV - i) > 12 : q >= HV && q < HV + this.g.length - 1)) { b.close?.(); this.bit.delete(q); } return [i, kis((a - L[i]) / (L[i + 1] - L[i]))];
    }
    yakinBit(i, sinir, son) { for (let e = 0; e < 60; e++) for (const q of [i - e, i + e]) { const b = q >= sinir && q < son && this.bit.get(q); if (b) return b; } }
    havaBirak() { for (const [q, b] of this.bit) if (q >= HV && b) { b.close?.(); this.bit.delete(q); } }
    yakin(i) { for (let d = 0; d < this.n; d++) { if (this.src[i - d]) return i - d; if (this.src[i + d]) return i + d; } return -1; }
    iste(i) { if (i < 0 || this.bit.has(i) || !this.src[i]) return; this.bit.set(i, null); const s = this.src[i]; coz(s).then(b => { if (this.bit.get(i)) b.close?.(); else if (this.bit.has(i)) { this.bit.set(i, b); if (i >= HV || Math.abs(i - this.simdi) < 3) ciz1(); } else b.close?.(); }).catch(() => this.bit.delete(i)); }
    // istenen kareye en yakın hazır kare; çevresini önceden çözer
    al(i) {
      const ad = i - (this.simdi ?? i); if (ad) this.yon = ad < 0 ? -1 : 1; const yon = this.yon || 1; this.simdi = i; this.hiz = (this.hiz || 0) * .6 + Math.abs(ad) * .4; const s = Math.max(1, Math.min(8, Math.round(this.hiz))); // hızlı kaydırınca arada kalan kareleri çözmekle oyalanmaz, gidilecek yeri hazırlar
      for (const d of [0, 1, 2, 3, 4, 5, 6, -1, -2]) { const q = i + (d > 0 ? d * s : d) * yon; if (q >= 0 && q < this.n) this.iste(this.src[q] ? q : d % 3 === 0 ? this.yakin(q) : q); }
      if (this.bit.size > 18) for (const [q, b] of this.bit) if (q < HV && Math.abs(q - i) > Math.max(12, 7 * s) && b) { b.close?.(); this.bit.delete(q); }
      let en = -1, uz = 1e9; for (const [q, b] of this.bit) if (b && q < HV && Math.abs(q - i) < uz) { uz = Math.abs(q - i); en = q; } return en;
    }
    ara(T) { let a = 0, b = this.n - 1; while (b - a > 1) { const m = a + b >> 1; this.k[m][0] <= T ? a = m : b = m; } return a; }
  }
  const filmler = {}, filmAl = (m, s) => filmler[m + s] ||= new Film(m, s);
  const durus = {}; // son duruşun yüksek çözünürlüklü karesi: kod+boy -> {src,bit}
  function durusAl(kod, coz_ = true) { const d = durus[kod + set] ||= {}; if (!d.src && !d.p) d.p = getir(`urun/${kod}-${set}.webp`).then(s => { d.src = s; if (d.ister) durusAl(kod); }, () => { d.p = null; }); if (coz_) { d.ister = true; if (d.src && !d.bit && !d.c) { d.c = true; coz(d.src).then(b => { d.bit = b; d.c = false; ciz1(); }, () => { d.c = false; }); } } return d.bit; }
  const golge = {}; for (const m of ['soguk', 'sicak']) { golge[m] = new Image(); golge[m].src = `foto/golge-${m}.webp`; golge[m].onload = () => ciz1(); }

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
    set = vw / H > .56 ? 'b' : 'k'; dpr = Math.min(devicePixelRatio || 1, genis ? 2 : 3); tuval.width = Math.round(vw * dpr); tuval.height = Math.round(H * dpr);
    D.documentElement.style.setProperty('--alt', H - svh + 'px'); kare.style.setProperty('--k', getComputedStyle($('#menu')).paddingLeft); kare.classList.toggle('genis', genis); kare.classList.toggle('dar', !genis); D.body.classList.toggle('genis-ekran', genis);
    if (genis) { Fr = Fc = H * 1.1; usr = -H * .07; } else { Fr = Math.min((svh - 116) / .845, H); Fc = H * 1.01; usr = 0; }
    boslukU = 702 * Fr / 1920 + Math.max(36, vw * .045); kare.style.setProperty('--bosluk-u', boslukU + 'px');
    A0 = .1 * V; A1 = 1.7 * V; A2 = A1 + 1.05 * V; BEK = .55 * V; yEnd = A2 + BEK; sahne.style.height = yEnd + H + 'px';
    yazilar.textContent = ''; bloklar = { bas: blok('bas', M.bas), adim: M.adim.map(a => blok('adim', a)), urun: blok('urun', { ...M.urun, kod: M.kod }) };
    film = filmAl(m, set); film.dusAc(); if (scrollY < sahne.offsetTop + yEnd + H * .5) { film.yukle(); durusAl(M.kod, false); } son = ''; oku(); y = hedefY; kos();
  }
  function degistir(m) { dusT = dusN = tutma = turT = turK = turA = dusBasla = acilis = soz = hiz = 0; hazir = false; kur(m); ciz(0, 0); }

  // ---------- kaydırma -> an
  // ilk küçük kaydırma (A0) kamerayı karşıya döndürür, sonra zaman yeniden akar. T: filmin anı, q: son duruşa (yüksek çözünürlüklü kare) geçiş
  function durum(y) { return { T: y < A0 ? M.bekle : y < A1 ? mix(M.bekle, GEC, (y - A0) / (A1 - A0)) : y < A2 ? mix(GEC, SON, (y - A1) / (A2 - A1)) : SON, q: ss(A2, A2 + BEK * .35, y) }; }

  // ---------- çizim
  function kadraj(by) { if (genis) return [Fr, usr]; const m = ss(1640, 1900, by); return [mix(Fr, Fc, m), mix(usr, (H - Fc) / 2, m)]; }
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
  const araK = (a, b, u) => a.map((v, j) => v + (b[j] - v) * u);
  function ikili(A, ka, B, kb, kt, F, u, us) { x.save(); x.globalCompositeOperation = 'lighter'; resim(A, ka, kt, F, us, 1 - u); resim(B, kb, kt, F, us, u); x.restore(); }
  function filmCiz(fl, T, an, q) {
    if (T <= fl.bos) return; const [kt, F, us] = kareCiz(fl, T, an); zeminde(kt, F, us, M.urun.isik, q);
  }
  function kareCiz(fl, T, an) {
    const i = fl.ara(T), a = fl.k[i], b = fl.k[Math.min(fl.n - 1, i + 1)], u = kis((T - a[0]) / Math.max(1, b[0] - a[0])), kt = araK(a, b, u), [F, us] = kadraj(kt[5]), yer = [kt, F, us];
    if (an && an.n != null) { const A = fl.bit.get(HV + an.n) || fl.yakinBit(HV + an.n, HV, OV); if (A) resim(A, kt, kt, F, us); return yer; }
    if (an) {
      const [q, v] = fl.turAl(an.a), A = fl.bit.get(OV + q), B = fl.bit.get(OV + q + 1); if (A && B && v > .03 && v < .97) { ikili(A, kt, B, kt, kt, F, v, us); return yer; }
      const C = (v < .5 ? A : B) || fl.yakinBit(OV + q, OV, OV + 99) || fl.yakinBit(HV + fl.g.length - 1, HV, OV); if (C) { resim(C, kt, kt, F, us); return yer; }
    }
    const e = .5 * (1 - hiz), w = ss(e, 1 - e + 1e-4, u), ist = w > .5 ? Math.min(fl.n - 1, i + 1) : i, j = fl.al(ist); if (j < 0) return yer;
    const A = fl.bit.get(i), B = fl.bit.get(i + 1);
    if (A && B && w > .02 && w < .98 && b[0] - a[0] < 5) ikili(A, a, B, b, kt, F, w, us); else resim(fl.bit.get(j), fl.k[j], Math.abs(j - ist) > 8 ? fl.k[j] : kt, F, us);
    return yer;
  }
  function urunCiz(al) { const b = durusAl(M.kod), k = YOL.urun[M.kod]; if (!b) return false; resim(b, k, k, Fr, usr, al); if (al === 1) zeminde(k, Fr, usr, M.urun.isik); return true; }
  function yaz(b, g) { // g: 0 bardağın arkasında, 1 yerinde
    const v = g > .004; b.style.visibility = v ? 'visible' : 'hidden'; if (!v) return; const e = b.e.style; e.setProperty('--kx', ((1 - g) * b.boy * 1.15).toFixed(1) + 'px'); e.setProperty('--ky', ((1 - g) * b.boy * .55).toFixed(1) + 'px'); b.style.opacity = g;
  }
  function ciz(T, an) {
    const { q } = durum(y), { bas, adim, urun } = bloklar; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, vw, H);
    if (q < 1 || !urunCiz(1)) { filmCiz(film, T, an, q); if (q > 0 && q < 1) urunCiz(q); }
    yaz(bas, Math.max(soz, ss(M.bekle - 40, M.bekle - 7, T)) * (1 - ss(M.bekle + 6, M.bekle + 34, T)));
    adim.forEach((b, i) => { const k = M.adim[i].t; yaz(b, ss(k[0], k[0] + 30, T) * (1 - ss(k[1], k[1] + 26, T))); });
    yaz(urun, ss(612, 700, T)); D.body.classList.toggle('urunde', T > 610); if (T > 440) durusAl(M.kod);
  }

  // ---------- döngü: yalnız bir şey hareket ederken çalışır
  let id = 0, onceki = 0, gorunur = true, zorla = false;
  const ciz1 = () => { zorla = true; kos(); };
  const kos = () => { if (!id && gorunur && film) { onceki = 0; id = requestAnimationFrame(don); } };
  function oku() { hedefY = kis(scrollY - sahne.offsetTop, 0, yEnd); }
  function don(z) {
    id = 0; const dt = onceki ? Math.min(.05, (z - onceki) / 1000) : .016; onceki = z; oku();
    y = az || Math.abs(hedefY - y) > H * 3 ? hedefY : y + (hedefY - y) * (1 - Math.exp(-dt * 10)); if (Math.abs(hedefY - y) < .3) y = hedefY;
    if (y < yEnd || hedefY < yEnd) film.yukle(y > 12); if (genis ? z > 8000 : y > A2 && y < yEnd) onden(mod === 'soguk' ? 'sicak' : 'soguk');
    const d = durum(y), v = Math.min(1, Math.abs(hedefY - y) / (V * .05)); hiz += (v - hiz) * (1 - Math.exp(-dt * (v > hiz ? 20 : 7))); if (hiz < .004) hiz = 0; let T = d.T, an = null, sur = y !== hedefY || hiz > 0;
    if (!acilis) acilis = z; if (!hazir && z - acilis > 450 && !dusBasla) soz = Math.min(1, soz + dt * 1.6);
    if (!hazir) { // düşüş: kareler gelince başlar, sona doğru ağırlaşır, buzlar havada kalır
      const f = film, N = f.g.length;
      if (!dusBasla && !dosyadan && (y > 30 || z - acilis > 5000) && !f.dususHazir) { // ağ yetişmedi ya da kaydırma başladı: bardak düşmeden, yerinde belirir
        const o = OV + f.orta; f.iste(o); if (f.bit.get(o)) { f.dusGec(y > 30); dusBasla = z; dusN = N - 1; tuval.animate?.([{ opacity: 0 }, { opacity: 1 }], 350); }
      }
      else if (!dusBasla && (f.dususHazir || y > 30)) { f.girisIste(0); let c = 0; for (let j = 0; j < 24; j++) if (f.bit.get(HV + j)) c++; if (az || y > 2 || c >= 18) { dusBasla = z; dusN = .3; } } // önce ilk kareler çözülür, sonra oynar
      else if (dusBasla) {
        const n0 = Math.floor(dusN); let ad = dt * 60; if (Math.round(ad) > 0 && Math.abs(ad - Math.round(ad)) < .2) ad = Math.round(ad); let g = dusN + ad * (y > 2 ? 3 : 1); // 60 Hz ekranda her tazelemeye tam bir kare
        if (y <= 2) for (let n = n0 + 1; n <= Math.min(N - 1, Math.floor(g)); n++) if (!f.bit.get(HV + n) && (tutma += dt) < .6) { g = n - .7; break; } // kare yetişmediyse atlamaz, bir an bekler
        if (g > dusN) dusN = g; f.girisIste(Math.min(N - 1, Math.floor(dusN)));
      }
      const n = Math.min(N - 1, Math.floor(dusN)); if (dusBasla) dusT = f.g[n]; if (dusBasla && (az || n >= N - 1 || z - dusBasla > 9000)) { dusT = M.bekle; hazir = true; turT = turA = 0; turK = f.turHazir && !az ? 1 : 0; } else if (y < A1) an = { n };
      T = !hazir && y < A1 ? Math.min(T, dusT) : T; sur = true;
    }
    if (hazir && y < A0) { // zaman durdu: kamera ağır ağır salınır
      if (!az) { turK += ((film.turHazir ? 1 : 0) - turK) * (1 - Math.exp(-dt * 1.5)); turT += dt * turK; turA = 7 * Math.sin(turT * .64) * (1 - ss(0, A0 * .92, y)); sur = true; }
      an = { a: turA };
    }
    const im = `${T.toFixed(2)}|${y.toFixed(1)}|${turA.toFixed(2)}`; if (zorla || sur || im !== son) { zorla = false; son = im; ciz(T, an); if (y > V && film.bit.size) film.havaBirak(); }
    if (sur) id = requestAnimationFrame(don);
  }
  addEventListener('scroll', () => { oku(); if (hedefY !== y) kos(); }, { passive: true });
  new IntersectionObserver(e => { gorunur = e[0].isIntersecting; gorunur ? kos() : (cancelAnimationFrame(id), id = 0); }).observe(sahne);
  let boyut; addEventListener('resize', () => { clearTimeout(boyut); boyut = setTimeout(() => { if (kare.clientWidth !== vw || Math.abs(kare.clientHeight - H) > 2) { const o = (scrollY - sahne.offsetTop) / Math.max(1, yEnd); const ic = scrollY < yEnd; kur(); if (ic) scrollTo(0, sahne.offsetTop + o * yEnd); } }, 120); });
  const onden = m => { filmAl(m, set).yukle(); durusAl(MOD[m].kod, false); };
  return { kur, degistir, onden, get son() { return sahne.offsetTop + yEnd; }, get mod() { return mod; }, get dusuyor() { return !hazir && gorunur && !az; }, _: () => ({ y, dusT, hazir, set, yuk: film.yuklenen, turA, n: film.n, genis, Fr, H, svh, vw, V, A1, A2 }) };
})();
