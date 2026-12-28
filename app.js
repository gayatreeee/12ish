/* The Cocktail Sampler v2 — "Stitch someone a drink"
   Stage 1: hover-to-stitch (desktop), press-drag (touch), animated X stitches, rising tick.
   Stage 2: ingredient steps unlocked in order, Meccano-style tracker, pour-to-fill.
   Stage 3: finish — ice clink, fizz, flip into a card with message (front) and recipe (back). */
(() => {
  'use strict';

  /* ------------------------- data & storage ------------------------- */
  const Q = location.search;
  const QA = /[?&]qa\b/.test(Q), QA_NEAR = /[?&]qanear\b/.test(Q), QA_FINISH = /[?&]qafinish\b/.test(Q);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = id => document.getElementById(id);

  function buildSteps(card) {
    const pal = card.pat.palette, d = DRINKS[card.id];
    const steps = d.steps.filter(s => s.codes.some(code => pal.some(p => p.code === code))).map(s => ({ ...s, idx: [], total: 0 }));
    const stepOf = new Int8Array(pal.length);
    pal.forEach((p, k) => {
      let si = steps.findIndex(s => s.codes.includes(p.code));
      if (si < 0) { si = steps.length - 1; console.warn(`[sampler] ${card.id}: thread ${p.code} has no step — added to ${steps[si].title}`); }
      stepOf[k] = si; steps[si].idx.push(k); steps[si].total += p.count;
    });
    return { steps, stepOf };
  }
  const CARDS = COCKTAILS.map((c, i) => { const card = { ...c, no: i + 1, pat: buildPattern(c), drink: DRINKS[c.id] }; Object.assign(card, buildSteps(card)); return card; });
  const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

  const store = {
    key: id => `xsc2:prog:${id}`,
    load(card) {
      try {
        const o = JSON.parse(localStorage.getItem(this.key(card.id)) || '[]'); const seen = new Set();
        return o.filter(i => Number.isInteger(i) && card.pat.cells[i] >= 0 && !seen.has(i) && seen.add(i));
      } catch (e) { return []; }
    },
    save(card, order) { try { localStorage.setItem(this.key(card.id), JSON.stringify(order)); } catch (e) {} },
    msg(id) { try { return JSON.parse(localStorage.getItem('xsc2:msg:' + id)) || { to: '', text: '', from: '' }; } catch (e) { return { to: '', text: '', from: '' }; } },
    setMsg(id, m) { try { localStorage.setItem('xsc2:msg:' + id, JSON.stringify(m)); } catch (e) {} },
    sent(id) { return +(localStorage.getItem('xsc2:sent:' + id) || 0); },
    bumpSent(id) { try { localStorage.setItem('xsc2:sent:' + id, this.sent(id) + 1); } catch (e) {} },
    pref(k, d) { try { const v = localStorage.getItem('xsc2:pref:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    setPref(k, v) { try { localStorage.setItem('xsc2:pref:' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const orders = Object.fromEntries(CARDS.map(c => [c.id, store.load(c)]));
  const stitchedOf = card => { const a = new Uint8Array(card.pat.cells.length); orders[card.id].forEach(i => { a[i] = 1; }); return a; };

  const prefs = {
    fabric: store.pref('card', 'dark'),
    sound: store.pref('sound', true),
    symbols: true,
    spot: true,
  };
  if (!['light', 'dark'].includes(prefs.fabric)) prefs.fabric = 'dark';

  /* ------------------------- colour helpers ------------------------- */
  const shift = (rgb, k) => { const t = k > 0 ? 255 : 0, a = Math.abs(k); return rgb.map(v => Math.round(v + (t - v) * a)); };
  const css = rgb => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  const lum = rgb => (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  const variantOf = i => ((Math.imul(i + 1, 2654435761) >>> 0) % 3);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* Card stock. The paper itself (base + a soft gradient from the drink's own threads) is painted by CSS
     behind the canvases; the canvases only carry the aida holes and the thread. */
  const FABRICS = {
    light: { base: '#ffffff', dot: 'rgba(40,40,48,0.26)', ink: '#2b2b30', grid: 'rgba(20,20,40,0.045)', grid10: 'rgba(20,20,40,0.12)', tint: 0.2, g: [0.16, 0.13] },
    dark: { base: '#0b0b0d', dot: 'rgba(214,235,253,0.22)', ink: '#ecedef', grid: 'rgba(214,235,253,0.05)', grid10: 'rgba(214,235,253,0.13)', tint: 0.24, g: [0.42, 0.3] },
  };
  /* Two thread colours per drink for the card's background glow: the most-used, most saturated
     non-glass threads (so a Negroni glows red/orange, a Midori green/yellow). */
  function cardTones(card) {
    if (card.tones) return card.tones;
    const sat = rgb => { const mx = Math.max(...rgb), mn = Math.min(...rgb); return mx ? (mx - mn) / mx : 0; };
    const cands = card.pat.palette.map((p, k) => ({ p, k, w: p.count * (0.15 + sat(p.rgb)) * (card.steps[card.stepOf[k]].kind === 'glass' ? 0.2 : 1) * (lum(p.rgb) > 0.86 ? 0.15 : 1) }))
      .sort((a, b) => b.w - a.w);
    const a = cands[0].p.rgb;
    const b = (cands.find(c => { const d = c.p.rgb.reduce((s, v, i) => s + Math.abs(v - a[i]), 0); return d > 120; }) || cands[1] || cands[0]).p.rgb;
    return (card.tones = { g1: a, g2: b });
  }
  function paintTones(el, card) { const t = cardTones(card); el.style.setProperty('--g1', t.g1.join(',')); el.style.setProperty('--g2', t.g2.join(',')); }

  /* ------------------------- sprites ------------------------- */
  const spriteCache = new Map();
  function fabricTile(cs, fabKey) {
    const k = `f:${cs}:${fabKey}`; if (spriteCache.has(k)) return spriteCache.get(k);
    const f = FABRICS[fabKey], c = document.createElement('canvas'); c.width = c.height = cs;
    const x = c.getContext('2d');
    x.fillStyle = f.dot; const r = Math.max(0.5, cs * 0.045);
    [[0, 0], [cs, 0], [0, cs], [cs, cs]].forEach(([hx, hy]) => { x.beginPath(); x.arc(hx, hy, r, 0, 7); x.fill(); });
    spriteCache.set(k, c); return c;
  }

  /* Filled stitch, matched to the user's close-up of a finished piece: each square is an X of two broad
     thread legs (⟋ underneath, ⟍ on top), each leg shows a few twisted strands (light/dark lines along
     it), the four corners are dark needle holes, and a hairline of fabric shows along each edge and in
     small notches at the edge midpoints — that's what reads as the fine dashed seams between stitches.
     part: 0 = ⟋ leg, 1 = ⟍ leg, 2 = both + holes */
  function stitchSprite(p, cs, v = 1, part = 2) {
    const k = `s:${cs}:${p.code}:${v}:${part}:${prefs.fabric}`; if (spriteCache.has(k)) return spriteCache.get(k);
    const c = document.createElement('canvas'); c.width = c.height = cs;
    const x = c.getContext('2d');
    const base = shift(p.rgb, [-0.05, 0, 0.05][v]);
    // the aida showing between stitches: bright like the reference, a touch softer on dark card stock
    if (part === 0) { x.fillStyle = prefs.fabric === 'dark' ? 'rgba(236,233,244,0.5)' : '#ffffff'; x.fillRect(0, 0, cs, cs); }
    if (part === 2) {
      x.drawImage(stitchSprite(p, cs, v, 0), 0, 0); x.drawImage(stitchSprite(p, cs, v, 1), 0, 0);
      const hr = Math.max(0.6, cs * 0.075); x.fillStyle = rgba(shift(base, -0.5), 0.75); // needle holes
      [[0, 0], [cs, 0], [0, cs], [cs, cs]].forEach(([hx, hy]) => { x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.fill(); });
      spriteCache.set(k, c); return c;
    }
    const g = Math.max(0.5, cs * 0.035); // fabric hairline along each edge
    x.save(); x.beginPath(); x.rect(g, g, cs - 2 * g, cs - 2 * g); x.clip();
    const w = cs * 0.56, L = cs * 1.6, col = part === 0 ? shift(base, -0.1) : base;
    x.translate(cs / 2, cs / 2); x.rotate(part === 0 ? -Math.PI / 4 : Math.PI / 4);
    // the leg
    x.fillStyle = css(col); x.fillRect(-L / 2, -w / 2, L, w);
    // twisted strands: alternating darker grooves and a soft sheen, running along the leg
    const line = (off, colr, lw) => { x.strokeStyle = colr; x.lineWidth = Math.max(0.5, lw); x.beginPath(); x.moveTo(-L / 2, off); x.lineTo(L / 2, off); x.stroke(); };
    line(-w * 0.17, rgba(shift(col, -0.32), 0.42), cs * 0.035);
    line(w * 0.17, rgba(shift(col, -0.32), 0.42), cs * 0.035);
    line(-w * 0.33, rgba(shift(col, 0.35), p.metallic ? 0.75 : 0.35), cs * 0.05);
    line(0, rgba(shift(col, 0.3), p.metallic ? 0.85 : 0.4), cs * 0.06);
    line(w * 0.33, rgba(shift(col, 0.25), p.metallic ? 0.6 : 0.22), cs * 0.04);
    // soft edges of the leg
    line(-w / 2 + cs * 0.02, rgba(shift(col, -0.4), 0.45), cs * 0.04);
    line(w / 2 - cs * 0.02, rgba(shift(col, -0.4), 0.45), cs * 0.04);
    x.restore();
    spriteCache.set(k, c); return c;
  }

  /* draw a stitch with draw-on progress t ∈ [0,1]: ⟋ first, then ⟍ */
  function drawStitch(ctx, p, x0, y0, s, v, t) {
    const cs = Math.round(s);
    if (t >= 1) { ctx.drawImage(stitchSprite(p, cs, v, 2), x0, y0, s, s); return; }
    const a = Math.min(1, t * 2), b = Math.max(0, t * 2 - 1);
    ctx.save(); ctx.translate(x0, y0);
    let k = (2 * a - 1) * s;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-2 * s, -2 * s - k); ctx.lineTo(3 * s, 3 * s - k); ctx.lineTo(-2 * s, 4 * s); ctx.closePath(); ctx.clip();
    ctx.drawImage(stitchSprite(p, cs, v, 0), 0, 0, s, s); ctx.restore();
    if (b > 0) {
      k = 2 * b * s;
      ctx.save(); ctx.beginPath(); ctx.moveTo(-2 * s, k + 2 * s); ctx.lineTo(k + 2 * s, -2 * s); ctx.lineTo(-3 * s, -3 * s); ctx.closePath(); ctx.clip();
      ctx.drawImage(stitchSprite(p, cs, v, 1), 0, 0, s, s); ctx.restore();
    }
    ctx.restore();
  }

  /* ------------------------- static renderer ------------------------- */
  const DPR = () => ((window.devicePixelRatio || 1) >= 1.5 ? 2 : 1);
  function renderStatic(canvas, card, stitched, cs, fabKey, mode, exact) {
    const { W, H, cells, palette } = card.pat, pcs = exact ? cs : Math.round(cs * DPR());
    canvas.width = W * pcs; canvas.height = H * pcs;
    const x = canvas.getContext('2d');
    // paper colour comes from CSS behind the canvas; the finished card shows no holes at all
    x.clearRect(0, 0, canvas.width, canvas.height);
    if (mode !== 'final') { x.fillStyle = x.createPattern(fabricTile(pcs, fabKey), 'repeat'); x.fillRect(0, 0, canvas.width, canvas.height); }
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]; if (c < 0) continue;
      const gx = (i % W) * pcs, gy = ((i / W) | 0) * pcs;
      if (stitched === true || (stitched && stitched[i])) x.drawImage(stitchSprite(palette[c], pcs, variantOf(i)), gx, gy);
      else if (mode === 'thumb') { x.fillStyle = rgba(palette[c].rgb, FABRICS[fabKey].tint); x.fillRect(gx + pcs * 0.06, gy + pcs * 0.06, pcs * 0.88, pcs * 0.88); }
    }
    return canvas;
  }

  /* ------------------------- toast ------------------------- */
  const toastEl = $('toast'); let toastT;
  function toast(html, ms = 2400) { toastEl.innerHTML = html; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms); }

  /* ------------------------- sound ------------------------- */
  const sound = {
    ctx: null, last: 0, run: 0, lastStitch: 0, noise: null,
    ensure() {
      if (!this.ctx) {
        try {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          const n = this.ctx.createBuffer(1, this.ctx.sampleRate * 1.6, this.ctx.sampleRate), d = n.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() < 0.012 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.05;
          this.noise = n;
        } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    blip(f, gain = 0.07, dur = 0.075, type = 'triangle', at = 0) {
      const a = this.ensure(); if (!a) return; const t = a.currentTime + at;
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.02, t + dur * 0.6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    },
    tick() { // soft tick; pitch climbs a pentatonic ladder during a continuous run
      const now = performance.now();
      this.run = now - this.lastStitch < 380 ? this.run + 1 : 0; this.lastStitch = now;
      if (!prefs.sound || now - this.last < 32) return; this.last = now;
      const ladder = [0, 2, 4, 7, 9], step = Math.min(this.run, 24);
      this.blip(392 * Math.pow(2, (Math.floor(step / 5) * 12 + ladder[step % 5]) / 12));
    },
    /* Typewriter, synthesised: filtered white-noise cracks for the typebar hitting the platen, a pitched
       thunk for the body, and a faint second click as the key springs back. Every strike varies a little. */
    white: null, lastKey: 0,
    whiteBuf() {
      if (!this.white) { const a = this.ctx, n = a.createBuffer(1, a.sampleRate * 0.25, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.white = n; }
      return this.white;
    },
    burst(at, { f = 3000, q = 1, gain = 0.3, dur = 0.03, type = 'bandpass' } = {}) {
      const a = this.ctx, t = a.currentTime + at, src = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain();
      src.buffer = this.whiteBuf(); src.playbackRate.value = 0.9 + Math.random() * 0.2;
      flt.type = type; flt.frequency.value = f; flt.Q.value = q;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.0012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt).connect(g).connect(a.destination); src.start(t, Math.random() * 0.15); src.stop(t + dur + 0.02);
    },
    thunk(at, f0 = 170, gain = 0.22, dur = 0.07) {
      const a = this.ctx, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.4, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    },
    key(kind = 'key') {
      if (!prefs.sound || !this.ensure()) return;
      const now = performance.now(); if (now - this.lastKey < 22) return; this.lastKey = now;
      const v = 0.85 + Math.random() * 0.3;
      if (kind === 'space') { // the space bar: a duller, wider thump
        this.burst(0, { f: 900, q: 0.7, gain: 0.2 * v, dur: 0.05, type: 'lowpass' }); this.thunk(0, 120, 0.26 * v, 0.09);
        this.burst(0.05, { f: 1800, q: 2, gain: 0.05, dur: 0.02 }); return;
      }
      if (kind === 'back') { this.burst(0, { f: 2200, q: 1.5, gain: 0.13 * v, dur: 0.02 }); this.burst(0.035, { f: 1600, q: 1.5, gain: 0.08, dur: 0.02 }); return; }
      this.burst(0, { f: 3200 + Math.random() * 900, q: 0.9, gain: 0.42 * v, dur: 0.028 });
      this.burst(0.001, { f: 7000, q: 0.6, gain: 0.08 * v, dur: 0.012, type: 'highpass' });
      this.thunk(0.002, 160 + Math.random() * 40, 0.2 * v, 0.06);
      this.burst(0.004, { f: 500, q: 0.8, gain: 0.16 * v, dur: 0.04, type: 'lowpass' });
      this.burst(0.045 + Math.random() * 0.02, { f: 1900, q: 2.2, gain: 0.06 * v, dur: 0.018 });
    },
    carriage() { // carriage return: the ratchet sliding back, then the line-feed clunk
      if (!prefs.sound || !this.ensure()) return;
      for (let i = 0; i < 9; i++) this.burst(i * 0.022, { f: 2600 - i * 60, q: 3, gain: 0.07, dur: 0.012 });
      this.burst(0, { f: 1200, q: 0.5, gain: 0.05, dur: 0.22 });
      this.thunk(0.22, 110, 0.25, 0.1); this.burst(0.22, { f: 700, q: 0.7, gain: 0.15, dur: 0.05, type: 'lowpass' });
    },
    pat() { if (prefs.sound && this.ensure()) { this.burst(0, { f: 700, q: 0.6, gain: 0.12, dur: 0.05, type: 'lowpass' }); this.thunk(0, 260, 0.08, 0.05); } },
    bell() { if (prefs.sound) { this.blip(2093, 0.05, 0.6, 'sine'); this.blip(4186, 0.015, 0.4, 'sine'); } },
    shimmer() { if (!prefs.sound) return; [0, 2, 4, 7, 9, 12, 14].forEach((n, i) => this.blip(784 * Math.pow(2, n / 12), 0.025, 0.35, 'sine', i * 0.09)); },
    pour(t) { if (prefs.sound) this.blip(180 + t * 260 + Math.random() * 40, 0.05, 0.12, 'sine'); },
    snap() { if (!prefs.sound) return; this.blip(1500, 0.06, 0.03, 'square'); this.blip(2100, 0.05, 0.04, 'square', 0.06); this.blip(880, 0.05, 0.25, 'sine', 0.1); },
    clink() {
      if (!prefs.sound) return; if (!this.ensure()) return;
      [0, 0.15, 0.33].forEach((at, n) => [2637, 3951, 5274, 6602].forEach((f, k) => this.blip(f * (1 + (Math.random() - 0.5) * 0.02) * (1 - n * 0.03), 0.05 / (k + 1), 0.35 - k * 0.05, 'sine', at)));
    },
    fizz(dur = 1.5) {
      if (!prefs.sound) return; const a = this.ensure(); if (!a) return; const t = a.currentTime + 0.25;
      const src = a.createBufferSource(); src.buffer = this.noise;
      const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200;
      const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(hp).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.05);
    },
  };

  /* ========================= GALLERY ========================= */
  const grid = $('cardGrid');
  let filter = 'all';
  function cardState(card) { const d = orders[card.id].length; return { d, pct: d / card.pat.total, status: d === 0 ? 'new' : d >= card.pat.total ? 'done' : 'progress' }; }

  function renderGallery() {
    grid.innerHTML = '';
    let shown = 0, finished = 0, stitches = 0;
    CARDS.forEach(card => { const s = cardState(card); stitches += s.d; if (s.status === 'done') finished++; });
    $('heroStats').innerHTML = `<span><b>${finished}</b> of 12 poured</span><span class="sep"></span><span><b>${stitches.toLocaleString()}</b> stitches sewn</span>`;
    countdown();
    CARDS.forEach(card => {
      const s = cardState(card);
      if (filter !== 'all' && filter !== s.status) return;
      const a = document.createElement('a');
      a.className = 'tile' + (s.status === 'done' ? ' is-done' : '');
      a.href = `#/stitch/${card.id}`; a.style.setProperty('--i', shown++);
      const R = card.drink.recipe, sent = store.sent(card.id);
      const status = s.status === 'new' ? 'Not stitched yet' : s.status === 'done' ? (sent ? `Poured · sent ${sent}×` : 'Poured · ready to send') : `${Math.floor(s.pct * 100)}% stitched`;
      const ing = R.ingredients.slice(0, 4).map(([amt, it]) => `<li><b>${esc(amt)}</b> ${esc(it)}</li>`).join('') + (R.ingredients.length > 4 ? `<li class="more">+ ${R.ingredients.length - 4} more</li>` : '');
      a.innerHTML = `<div class="tile-3d">
        <div class="card tile-face front">
          <div class="card-fabric"><canvas aria-hidden="true"></canvas>${s.status === 'done' ? '<span class="badge">Poured</span>' : ''}</div>
          <div class="card-meta"><h3>${esc(card.name)}</h3></div>
        </div>
        <div class="card tile-face back" aria-hidden="true">
          <span class="tag">The recipe</span><h3>${esc(card.name)}</h3><p class="tb-glass">${esc(R.glass)}</p>
          <ul class="tb-ing">${ing}</ul>
          <p class="tb-status"><span class="dot"></span>${status}</p>
        </div></div>`;
      a.querySelectorAll('.tile-face').forEach(f => paintTones(f, card));
      a.setAttribute('aria-label', `${card.name}. ${status}. Open to stitch.`);
      renderStatic(a.querySelector('canvas'), card, true, 5, prefs.fabric, 'thumb'); // always the finished drink — people pick by how it looks
      grid.appendChild(a);
    });
    if (!shown) grid.innerHTML = `<p class="empty">Nothing here yet — go thread a needle.</p>`;
  }
  document.querySelectorAll('.filters .chip').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    document.querySelectorAll('.filters .chip').forEach(x => x.classList.toggle('is-on', x === b));
    renderGallery();
  }));
  function syncThemeToggles() {
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      const dark = prefs.fabric === 'dark';
      b.setAttribute('aria-checked', dark); b.querySelector('.tt-lbl').textContent = dark ? 'Dark card' : 'Light card';
    });
  }
  function setFabric(f) {
    prefs.fabric = f; store.setPref('card', f);
    document.body.dataset.card = f; syncThemeToggles();
    if (studio.card) { studio.fullDraw(); studio.renderThreads(); if (!$('finale').hidden && finale.card) finale.paint(); } else renderGallery();
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => setFabric(prefs.fabric === 'dark' ? 'light' : 'dark')));

  /* quiet countdown to midnight, 1 January 2027 (local time) */
  function countdown() {
    const el = $('countdown'); if (!el) return;
    const ms = new Date(2027, 0, 1) - new Date();
    if (ms <= 0) el.innerHTML = '<span class="cd-dot"></span> Happy 2027';
    else if (ms < 864e5) { const h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60; el.innerHTML = `<span class="cd-dot"></span> ${h}h ${String(m).padStart(2, '0')}m to 2027`; }
    else { const d = Math.floor(ms / 864e5); el.innerHTML = `<span class="cd-dot"></span> ${d} day${d === 1 ? '' : 's'} to 2027`; }
  }
  setInterval(countdown, 30000);

  /* ========================= STUDIO ========================= */
  const board = $('board'), bctx = board.getContext('2d'), wrap = $('boardWrap'), frame = $('boardFrame');
  const hoverEl = $('hoverCell'), statusEl = $('needleStatus');
  const ANIM_MS = 150;

  const studio = {
    card: null, order: null, stitched: null, remaining: null, selected: 0, stepIdx: 0,
    tool: 'needle', needleUp: false, cs: 18, dpr: 1,
    undo: [], redo: [], run: null, runTimer: 0, peeking: false,
    anim: new Map(), animRaf: 0, finished: false,

    open(card) {
      this.card = card; this.order = orders[card.id];
      const P = card.pat;
      if (QA && !this.order.length) { const all = []; for (let i = 0; i < P.cells.length; i++) if (P.cells[i] >= 0) all.push(i); all.sort((a, b) => card.stepOf[P.cells[a]] - card.stepOf[P.cells[b]] || b - a); this.order.push(...all.slice(0, Math.round(all.length * 0.48))); }
      if ((QA_NEAR || QA_FINISH) && this.order.length < P.total) {
        const all = []; for (let i = 0; i < P.cells.length; i++) if (P.cells[i] >= 0) all.push(i);
        const lastStep = card.steps.length - 1;
        const keep = QA_FINISH ? [] : all.filter(i => card.stepOf[P.cells[i]] === lastStep).slice(-3);
        this.order.length = 0; all.forEach(i => { if (!keep.includes(i)) this.order.push(i); });
      }
      this.stitched = stitchedOf(card);
      this.undo = []; this.redo = []; this.run = null; this.peeking = false; this.anim.clear(); pourStop();
      this.remaining = P.palette.map(() => 0);
      for (let i = 0; i < P.cells.length; i++) if (P.cells[i] >= 0 && !this.stitched[i]) this.remaining[P.cells[i]]++;
      this.stepIdx = this.computeStep();
      this.finished = this.stepIdx >= card.steps.length;
      this.selected = this.firstOpenThread();
      $('stNo').textContent = `No. ${String(card.no).padStart(2, '0')}`;
      $('stName').textContent = card.name; $('stGlass').textContent = card.glass;
      document.title = `${card.name} · 12ish`;
      frame.classList.remove('flip-away'); paintTones(frame, card);
      this.setTool('needle'); this.setNeedle(false, true);
      this.renderThreads(); this.renderTracker(); this.fit(); this.updateProgress(); this.updateUndo();
      if (this.finished && QA_FINISH) finale.show(card, { instant: true });
      coach.show(!this.finished && !coach.seen.has(card.id)); // normally a finished card waits on its canvas until you press Send
    },

    /* ---------- steps ---------- */
    stepLeft(si) { return this.card.steps[si].idx.reduce((a, k) => a + this.remaining[k], 0); },
    computeStep() { const S = this.card.steps; for (let s = 0; s < S.length; s++) if (this.stepLeft(s) > 0) return s; return S.length; },
    unlocked(k) { return this.card.stepOf[k] <= this.stepIdx; },
    firstOpenThread() {
      const st = this.card.steps[this.stepIdx]; if (!st) return this.selected || 0;
      const k = st.idx.find(j => this.remaining[j] > 0); return k === undefined ? st.idx[0] : k;
    },

    /* ---------- zoom & drawing ---------- */
    fit() {
      const P = this.card.pat, pad = matchMedia('(max-width: 760px)').matches ? 40 : 64;
      const aw = wrap.clientWidth - pad, ah = wrap.clientHeight - pad;
      this.setZoom(Math.max(7, Math.min(34, Math.floor(Math.min(aw / P.W, ah / P.H)))));
    },
    setZoom(cs, anchor) {
      cs = Math.max(7, Math.min(48, Math.round(cs)));
      const prev = this.cs, r = board.getBoundingClientRect();
      let fx = 0.5, fy = 0.5;
      if (anchor && r.width) { fx = (anchor.x - r.left) / r.width; fy = (anchor.y - r.top) / r.height; }
      this.cs = cs; this.dpr = DPR();
      const P = this.card.pat;
      board.width = P.W * cs * this.dpr; board.height = P.H * cs * this.dpr;
      board.style.width = P.W * cs + 'px'; board.style.height = P.H * cs + 'px';
      hoverEl.style.width = hoverEl.style.height = cs + 'px';
      this.fullDraw();
      if (anchor && prev !== cs) {
        const nr = board.getBoundingClientRect();
        wrap.scrollLeft += (nr.left + fx * nr.width) - anchor.x;
        wrap.scrollTop += (nr.top + fy * nr.height) - anchor.y;
      }
    },
    pcs() { return this.cs * this.dpr; },

    drawChart(x0, y0, s, c) {
      const p = this.card.pat.palette[c], f = FABRICS[prefs.fabric];
      const si = this.card.stepOf[c], current = si === this.stepIdx, locked = si > this.stepIdx;
      const on = c === this.selected, dim = locked || (prefs.spot && !on);
      bctx.fillStyle = rgba(p.rgb, locked ? 0.07 : on ? 0.46 : dim ? 0.12 : f.tint + 0.06);
      bctx.fillRect(x0 + s * 0.05, y0 + s * 0.05, s * 0.9, s * 0.9);
      if (current && (on || !prefs.spot)) { // a hairline in a deeper shade so pale threads (glass, ice) stay findable
        bctx.strokeStyle = rgba(shift(p.rgb, -0.3), on ? 0.55 : 0.3); bctx.lineWidth = Math.max(1, s * 0.06);
        bctx.strokeRect(x0 + s * 0.12, y0 + s * 0.12, s * 0.76, s * 0.76);
      }
      if (prefs.symbols && current && this.cs >= 11) {
        bctx.globalAlpha = dim ? 0.3 : 0.85;
        bctx.fillStyle = on && lum(p.rgb) < 0.5 ? '#fff' : f.ink;
        bctx.font = `${Math.round(s * 0.5)}px Inter, system-ui, sans-serif`;
        bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
        bctx.fillText(p.symbol + '\uFE0E', x0 + s / 2, y0 + s / 2 + s * 0.03);
        bctx.globalAlpha = 1;
      }
    },
    drawCell(i, now = performance.now()) {
      const P = this.card.pat, W = P.W, s = this.pcs(), f = FABRICS[prefs.fabric];
      const cx = i % W, cy = (i / W) | 0, x0 = cx * s, y0 = cy * s;
      bctx.clearRect(x0, y0, s, s); bctx.fillStyle = this.fabricPattern; bctx.fillRect(x0, y0, s, s);
      const c = P.cells[i];
      const sewn = c >= 0 && (this.stitched[i] || this.peeking);
      if (c >= 0) {
        if (sewn) {
          let t = 1; const st = this.anim.get(i);
          if (st !== undefined && !this.peeking) { t = (now - st) / ANIM_MS; if (t < 1) this.drawChart(x0, y0, s, c); }
          drawStitch(bctx, P.palette[c], x0, y0, s, variantOf(i), Math.min(1, t));
        } else this.drawChart(x0, y0, s, c);
      }
      if (!sewn && !this.peeking && c >= 0) {
        bctx.fillStyle = cx % 10 === 0 ? f.grid10 : f.grid; bctx.fillRect(x0, y0, this.dpr, s);
        bctx.fillStyle = cy % 10 === 0 ? f.grid10 : f.grid; bctx.fillRect(x0, y0, s, this.dpr);
      }
    },
    fullDraw() {
      if (!this.card) return;
      this.fabricPattern = bctx.createPattern(fabricTile(this.pcs(), prefs.fabric), 'repeat');
      const n = this.card.pat.cells.length, now = performance.now();
      for (let i = 0; i < n; i++) this.drawCell(i, now);
    },
    animate(i) {
      if (reduceMotion.matches) { this.drawCell(i); return; }
      this.anim.set(i, performance.now()); this.drawCell(i);
      if (!this.animRaf) this.animRaf = requestAnimationFrame(animStep);
    },

    /* ---------- assembly tracker (Meccano-style instruction steps) ---------- */
    renderTracker() {
      if (!$('tracker')) return; // the step strip was removed; steps still show in the panel + toasts
      const S = this.card.steps, si = this.stepIdx;
      $('tracker').innerHTML = S.map((st, k) => {
        const left = this.stepLeft(k), pct = Math.round((1 - left / st.total) * 100);
        const state = k < si ? 'done' : k === si ? 'now' : 'locked';
        return `<li class="part is-${state}" style="--pct:${pct}%">
          <span class="bolt" aria-hidden="true">${state === 'done' ? '✓' : STEP_ICONS[st.kind]}</span>
          <span class="pl"><b>${esc(st.title)}</b><small>${state === 'locked' ? 'Locked' : state === 'done' ? 'Done' : pct + '%'}</small></span>
        </li>`;
      }).join('<li class="rod" aria-hidden="true"></li>');
      const cur = S[si], nxt = S[si + 1];
      $('stepNow').innerHTML = cur
        ? `<span class="k">Step ${si + 1} of ${S.length}</span><b>${esc(cur.title)}</b><span class="sub">${esc(cur.sub)}</span>`
        : `<span class="k">All ${S.length} steps</span><b>Assembled</b><span class="sub">Ready to pour</span>`;
      $('stepNext').innerHTML = nxt ? `Next · <b>${esc(nxt.title)}</b> <span>${esc(nxt.sub)}</span>` : cur ? 'Last step — then it becomes a card' : '';
      if (cur) { const left = this.stepLeft(si); $('stepBar').style.width = ((1 - left / cur.total) * 100) + '%'; $('stepCount').textContent = `${cur.total - left} / ${cur.total}`; }
      else { $('stepBar').style.width = '100%'; $('stepCount').textContent = ''; }
    },

    /* ---------- threads ---------- */
    renderThreads() {
      const ul = $('flossList'); ul.innerHTML = '';
      const S = this.card.steps, pal = this.card.pat.palette;
      S.forEach((st, si) => {
        const h = document.createElement('li'); h.className = 'group' + (si > this.stepIdx ? ' is-locked' : si < this.stepIdx ? ' is-done' : ' is-now');
        h.innerHTML = `<span>${esc(st.title)}</span><small>${si > this.stepIdx ? 'Locked' : si < this.stepIdx ? 'Done' : ''}</small>`;
        ul.appendChild(h);
        st.idx.forEach((k, n) => {
          const p = pal[k];
          const li = document.createElement('li'); li.className = 'thread ' + (si > this.stepIdx ? 's-locked' : si < this.stepIdx ? 's-done' : 's-now'); li.dataset.si = si;
          const b = document.createElement('button');
          b.className = 'floss-item'; b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.k = k;
          b.style.setProperty('--thread', p.hex);
          b.innerHTML = `<span class="swatch${p.metallic ? ' metallic' : ''}" aria-hidden="true"></span><span class="nm"><b>${p.code}</b><small>${esc(p.name)}</small></span><span class="rem"></span>`;
          b.title = `${p.symbol} ${p.code} ${p.name}${si === this.stepIdx && n < 9 ? ` · press ${n + 1}` : ''}`;
          b.addEventListener('click', () => this.select(k));
          li.appendChild(b); ul.appendChild(li);
        });
      });
      this.updateThreads();
    },
    updateThreads() {
      document.querySelectorAll('.floss-item').forEach(b => {
        const k = +b.dataset.k, on = k === this.selected, locked = !this.unlocked(k);
        b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on);
        b.classList.toggle('is-done', this.remaining[k] === 0);
        b.classList.toggle('is-locked', locked); b.setAttribute('aria-disabled', locked);
        b.querySelector('.rem').textContent = locked ? '' : this.remaining[k] === 0 ? '✓' : `${this.remaining[k]}`;
      });
    },
    select(k, quiet) {
      if (k < 0 || k >= this.card.pat.palette.length) return;
      if (!this.unlocked(k)) { this.lockedHint(k); return; }
      if (this.remaining[k] === 0 && !quiet) { toast(`${this.card.pat.palette[k].code} is already finished`); return; }
      if (k === this.selected && this.needleUp && this.tool === 'needle' && !quiet) { this.setNeedle(false); return; }
      const changed = k !== this.selected; this.selected = k; this.endRun();
      this.updateThreads(); if (changed) this.fullDraw();
      this.setTool('needle'); if (!quiet) this.setNeedle(true); else this.syncCursor();
      const el = document.querySelector(`.floss-item[data-k="${k}"]`); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    },
    lockedHint(k) {
      const st = this.card.steps[this.card.stepOf[k]], cur = this.card.steps[this.stepIdx];
      toast(`🔒 <b>${esc(st.title)}</b> unlocks once <b>${esc(cur ? cur.title : 'this step')}</b> is stitched`);
    },
    pulse(k) { const el = document.querySelector(`.floss-item[data-k="${k}"]`); if (!el) return; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); },

    /* ---------- tools & needle ---------- */
    setTool(t) { this.endRun(); this.tool = 'needle'; this.syncCursor(); },
    setNeedle(up, quiet) {
      this.endRun();
      if (up && this.tool !== 'needle') this.setTool('needle');
      this.needleUp = up && !this.finished; this.syncCursor();
      if (!quiet && up) sound.ensure();
    },
    syncCursor(extra) {
      if (!this.card) return;
      const p = this.card.pat.palette[this.selected];
      board.dataset.mode = this.tool; board.dataset.needle = this.needleUp ? 'up' : 'down';
      const nb = $('needleBtn');
      nb.querySelector('.tl').textContent = this.finished ? 'Finished' : this.needleUp ? 'Needle up' : 'Pick up needle';
      nb.classList.toggle('is-up', this.needleUp); nb.setAttribute('aria-pressed', this.needleUp); nb.disabled = this.finished;
      if (p && this.tool === 'needle') {
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M27 9 C 31 14, 21 19, 29 27' stroke='${p.hex}' stroke-width='2.4' fill='none' stroke-linecap='round'/><path d='M3.5 28.5 L24 8' stroke='#000' stroke-width='4.4' stroke-linecap='round'/><path d='M3.5 28.5 L24 8' stroke='#ecedef' stroke-width='2' stroke-linecap='round'/><ellipse cx='25' cy='7' rx='3.4' ry='1.7' transform='rotate(-45 25 7)' fill='#000' stroke='#ecedef' stroke-width='1.5'/></svg>`;
        board.style.cursor = this.needleUp ? `url("data:image/svg+xml,${encodeURIComponent(svg)}") 3 29, crosshair` : 'pointer';
      } else board.style.cursor = '';
      const touch = matchMedia('(pointer: coarse)').matches;
      let msg;
      if (extra) msg = extra;
      else if (this.finished) msg = 'Finished — every stitch is in. Send it from the panel.';
      else if (this.tool === 'needle') {
        const sym = p ? `<span class="sw" style="background:${p.hex}"></span>${p.symbol} ${p.code}` : '';
        msg = touch ? `${sym} · Drag over ${p.symbol} squares · hold still to pour`
          : this.needleUp ? `${sym} · Hover ${p.symbol} squares · press &amp; hold to pour · <kbd>Esc</kbd> puts it down`
          : `${sym} · Needle down — click the chart or a thread to pick it up`;
      }
      statusEl.innerHTML = msg;
    },

    /* ---------- stitching ---------- */
    setCell(i, v, anim) {
      if (this.stitched[i] === v) return false;
      this.stitched[i] = v; const c = this.card.pat.cells[i];
      this.remaining[c] += v ? -1 : 1;
      if (v) { this.order.push(i); if (this.order.length === 1) track('stitch_start', { drink: this.card.id }); if (!$('coach').hidden) coach.done(); } else { const at = this.order.lastIndexOf(i); if (at >= 0) this.order.splice(at, 1); }
      if (v && anim) this.animate(i); else { this.anim.delete(i); this.drawCell(i); }
      return true;
    },
    tryCell(i, explicit) {
      const c = this.card.pat.cells[i];
      if (c < 0 || this.finished) return false;
      if (this.tool === 'unpick') { if (this.stitched[i] && this.setCell(i, 0)) { this.runAdd(i, 0); return true; } return false; }
      if (this.stitched[i]) return false;
      if (c !== this.selected) { if (explicit) { if (!this.unlocked(c)) this.lockedHint(c); else this.wrongThread(c); } return false; }
      if (this.setCell(i, 1, true)) { this.runAdd(i, 1); sound.tick(); return true; }
      return false;
    },
    runAdd(i, v) {
      if (!this.run || this.run.v !== v) { this.endRun(); this.run = { cells: [], v }; }
      this.run.cells.push(i);
      clearTimeout(this.runTimer); this.runTimer = setTimeout(() => this.endRun(), 700);
      this.liveProgress();
      if (v && this.remaining[this.selected] === 0) this.endRun(); // finished a thread mid-run: settle now
    },
    endRun() {
      clearTimeout(this.runTimer);
      const r = this.run; this.run = null;
      if (r && r.cells.length) { this.pushUndo(r); this.commit(); }
    },
    wrongThread(c) {
      const p = this.card.pat.palette[c], n = this.card.steps[this.stepIdx].idx.indexOf(c);
      toast(`<span class="sw" style="background:${p.hex}"></span>That square takes <b>${p.symbol} ${p.code}</b> ${esc(p.name)}${n >= 0 && n < 9 ? ` — press ${n + 1}` : ''}`);
      this.pulse(c);
    },

    pushUndo(a) { this.undo.push(a); if (this.undo.length > 400) this.undo.shift(); this.redo = []; this.updateUndo(); },
    applyAction(a, invert) {
      const v = invert ? 1 - a.v : a.v;
      (v ? a.cells : a.cells.slice().reverse()).forEach(i => this.setCell(i, v));
      this.commit();
    },
    doUndo() { this.endRun(); pourStop(); const a = this.undo.pop(); if (!a) return; this.applyAction(a, true); this.redo.push(a); this.updateUndo(); },
    doRedo() { this.endRun(); pourStop(); const a = this.redo.pop(); if (!a) return; this.applyAction(a, false); this.undo.push(a); this.updateUndo(); },
    updateUndo() {}, // undo/redo stay on ⌘Z / ⇧⌘Z; no buttons in the minimal panel

    liveProgress() { this.updateProgress(); this.updateThreads(); this.renderTrackerLite(); },
    renderTrackerLite() {
      const st = this.card.steps[this.stepIdx]; if (!st || !$('stepBar')) return;
      const left = this.stepLeft(this.stepIdx), pct = Math.round((1 - left / st.total) * 100);
      $('stepBar').style.width = pct + '%'; $('stepCount').textContent = `${st.total - left} / ${st.total}`;
      const now = document.querySelector('.part.is-now'); if (now) { now.style.setProperty('--pct', pct + '%'); now.querySelector('small').textContent = pct + '%'; }
    },

    commit() {
      store.save(this.card, this.order);
      const prevStep = this.stepIdx;
      this.stepIdx = this.computeStep();
      const S = this.card.steps;
      if (this.stepIdx !== prevStep) {
        if (this.stepIdx > prevStep && this.stepIdx < S.length) {
          sound.snap();
          toast(`✓ <b>${esc(S[prevStep].title)}</b> fitted — <b>${esc(S[this.stepIdx].title)}</b> unlocked: ${esc(S[this.stepIdx].sub)}`, 3000);
        }
        this.renderThreads(); this.fullDraw();
        const t = $('assembly'); if (t) { t.classList.remove('snap'); void t.offsetWidth; t.classList.add('snap'); }
      }
      if (this.stepIdx >= S.length) {
        this.updateProgress(); this.renderTracker();
        if (!this.finished) { this.finished = true; this.setNeedle(false, true); track('card_finished', { drink: this.card.id }); finale.play(this.card); }
        return;
      }
      this.finished = false;
      if (!this.unlocked(this.selected) || this.remaining[this.selected] === 0) {
        const was = this.card.pat.palette[this.selected], up = this.needleUp;
        const next = this.firstOpenThread();
        if (next !== this.selected) {
          if (this.stepIdx === prevStep && was) toast(`<span class="sw" style="background:${was.hex}"></span>✓ ${was.code} done — threaded ${this.card.pat.palette[next].symbol} ${this.card.pat.palette[next].code}`);
          this.select(next, true); this.setNeedle(up, true);
        }
      }
      this.updateProgress(); this.updateThreads(); this.renderTracker(); this.syncCursor();
    },
    updateProgress() {
      const P = this.card.pat; const left = this.remaining.reduce((a, b) => a + b, 0), done = P.total - left;
      $('stBar').style.width = (done / P.total * 100) + '%';
      $('stCount').textContent = `${done} / ${P.total}`;
      const sb = $('sendBtn'), ready = left === 0;
      sb.disabled = !ready; sb.querySelector('.sl').textContent = ready ? 'Send this card' : `Send · ${Math.floor(done / P.total * 100)}% stitched`;
      sb.title = ready ? 'Open the finished card to write a note and send it' : 'Finish every stitch to send it';
    },
    reset() {
      this.endRun(); pourStop();
      const cells = this.order.slice(); if (!cells.length) return;
      if (!confirm(`Unpick all ${cells.length} stitches on ${this.card.name}? You can undo this.`)) return;
      const a = { cells, v: 0 }; this.pushUndo(a); this.applyAction(a, false);
    },
    peek() {},
  };
  function animStep() {
    const now = performance.now();
    studio.anim.forEach((st, i) => { studio.drawCell(i, now); if (now - st >= ANIM_MS) studio.anim.delete(i); });
    studio.animRaf = studio.anim.size ? requestAnimationFrame(animStep) : 0;
  }

  /* ---------- pour to fill: press & hold still on a big patch → fills bottom-up; release pauses ---------- */
  const POUR_HOLD_MS = 320, POUR_MIN = 12, POUR_ROW_MS = 80;
  const pour = { hold: null, active: null, lastX: 0, lastY: 0 };
  function pourArm(e, c) {
    pourCancelHold();
    if (studio.tool !== 'needle' || studio.finished) return;
    if (studio.card.pat.cells[c.i] !== studio.selected) return;
    pour.hold = { x: e.clientX, y: e.clientY, t: setTimeout(() => pourStart(c.i, e.clientX, e.clientY), POUR_HOLD_MS) };
  }
  function pourCancelHold() { if (pour.hold) { clearTimeout(pour.hold.t); pour.hold = null; } }
  function pourStart(seed, px, py) {
    const P = studio.card.pat, col = P.cells[seed], W = P.W;
    pour.hold = null;
    const seen = new Uint8Array(P.cells.length), stack = [seed], region = []; seen[seed] = 1;
    while (stack.length) { // connected patch of this colour (stitched or not) = the vessel
      const j = stack.pop(); region.push(j); const x = j % W;
      for (const n of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (n >= 0 && n < P.cells.length && !seen[n] && P.cells[n] === col) { seen[n] = 1; stack.push(n); }
    }
    const todo = region.filter(j => !studio.stitched[j]);
    if (region.length < POUR_MIN || !todo.length) return;
    studio.endRun();
    const rows = new Map(); todo.forEach(j => { const y = (j / W) | 0; if (!rows.has(y)) rows.set(y, []); rows.get(y).push(j); });
    const ys = [...rows.keys()].sort((a, b) => b - a); // bottom row first, like liquid
    pour.active = { rows: ys.map(y => rows.get(y).sort((a, b) => a - b)), r: 0, last: 0, action: { cells: [], v: 1 }, x: px, y: py };
    hoverEl.dataset.state = 'pour'; studio.syncCursor('<span class="pouring" aria-hidden="true"></span> Pouring… release to pause');
    if (reduceMotion.matches) { while (pour.active.r < pour.active.rows.length) pourRow(); pourStop(); return; }
    requestAnimationFrame(pourTick);
  }
  function pourRow() {
    const a = pour.active, row = a.rows[a.r++];
    row.forEach(j => { if (studio.setCell(j, 1, true)) a.action.cells.push(j); });
    sound.pour(a.r / a.rows.length);
    studio.liveProgress();
  }
  function pourTick(now) {
    const a = pour.active; if (!a) return;
    if (now - a.last >= POUR_ROW_MS) { a.last = now; pourRow(); }
    if (a.r >= a.rows.length) { pourStop(); return; }
    requestAnimationFrame(pourTick);
  }
  function pourStop() {
    pourCancelHold();
    const a = pour.active; pour.active = null;
    if (!a) return;
    hoverEl.dataset.state = 'match';
    if (a.action.cells.length) { studio.pushUndo(a.action); studio.commit(); } else studio.syncCursor();
  }

  /* ---------- pointer input ---------- */
  const PAT = () => studio.card.pat;
  function cellAt(x, y) {
    const r = board.getBoundingClientRect();
    const cx = Math.floor((x - r.left) / r.width * PAT().W), cy = Math.floor((y - r.top) / r.height * PAT().H);
    if (cx < 0 || cy < 0 || cx >= PAT().W || cy >= PAT().H) return null;
    return { x: cx, y: cy, i: cy * PAT().W + cx };
  }
  function walk(a, b, fn) { // every cell between a and b, so fast movement never skips boxes
    let x0 = a.x, y0 = a.y; const dx = Math.abs(b.x - x0), dy = -Math.abs(b.y - y0), sx = x0 < b.x ? 1 : -1, sy = y0 < b.y ? 1 : -1; let err = dx + dy;
    for (;;) { fn(y0 * PAT().W + x0); if (x0 === b.x && y0 === b.y) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  function moveHover(c) {
    if (!c || studio.tool === 'hand' || studio.peeking || studio.finished) { hoverEl.hidden = true; return; }
    hoverEl.hidden = false;
    hoverEl.style.transform = `translate(${c.x * studio.cs}px, ${c.y * studio.cs}px)`;
    if (pour.active) return;
    const pc = PAT().cells[c.i];
    hoverEl.dataset.state = pc < 0 ? 'empty' : studio.stitched[c.i] ? 'sewn' : pc === studio.selected ? 'match' : 'other';
    hoverEl.style.setProperty('--thread', PAT().palette[studio.selected].hex);
  }

  let last = null, drag = null, pan = null, spaceHeld = false;
  const touches = new Map(); let pinch = null;
  function stitchAlong(e) {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of (evs.length ? evs : [e])) {
      const c = cellAt(ev.clientX, ev.clientY);
      if (!c) { last = null; continue; }
      if (last) walk(last, c, i => studio.tryCell(i, false)); else studio.tryCell(c.i, false);
      last = c;
    }
  }

  board.addEventListener('pointerdown', e => {
    if (!studio.card || studio.peeking || studio.finished || e.button === 2) return;
    sound.ensure();
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { // second finger → pan / pinch
        drag = null; last = null; studio.endRun(); pourStop();
        const [a, b] = [...touches.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cs: studio.cs, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        return;
      }
      if (touches.size > 2) return;
    }
    board.setPointerCapture(e.pointerId);
    if (studio.tool === 'hand' || spaceHeld || e.button === 1) { pan = { x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop }; board.classList.add('grabbing'); return; }
    const c = cellAt(e.clientX, e.clientY); if (!c) return;
    if (studio.tool === 'needle' && !studio.needleUp) studio.setNeedle(true);
    drag = { id: e.pointerId, type: e.pointerType };
    last = c; studio.tryCell(c.i, true);
    pourArm(e, c);
    moveHover(c);
  });

  board.addEventListener('pointermove', e => {
    if (!studio.card) return;
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const [a, b] = [...touches.values()];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(a.x - b.x, a.y - b.y);
        wrap.scrollLeft -= mx - pinch.mx; wrap.scrollTop -= my - pinch.my; pinch.mx = mx; pinch.my = my;
        const want = Math.round(pinch.cs * d / pinch.d);
        if (want !== studio.cs) studio.setZoom(want, { x: mx, y: my });
        return;
      }
    }
    if (pan) { wrap.scrollLeft = pan.sl - (e.clientX - pan.x); wrap.scrollTop = pan.st - (e.clientY - pan.y); return; }
    if (studio.peeking || studio.finished) return;
    if (pour.hold && Math.hypot(e.clientX - pour.hold.x, e.clientY - pour.hold.y) > 6) pourCancelHold();
    if (pour.active) { if (Math.hypot(e.clientX - pour.active.x, e.clientY - pour.active.y) > 14) pourStop(); else return; }
    const c = cellAt(e.clientX, e.clientY);
    if (e.pointerType === 'mouse') moveHover(c);
    const hoverStitch = e.pointerType === 'mouse' && studio.tool === 'needle' && studio.needleUp;
    if (drag || hoverStitch) stitchAlong(e);
  });

  const endPointer = e => {
    if (e.pointerType === 'touch') { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; }
    if (pan) { pan = null; board.classList.remove('grabbing'); }
    pourStop();
    if (drag && drag.id === e.pointerId) {
      drag = null;
      if (!(e.pointerType === 'mouse' && studio.tool === 'needle' && studio.needleUp)) { last = null; studio.endRun(); }
    }
  };
  board.addEventListener('pointerup', endPointer);
  board.addEventListener('pointercancel', endPointer);
  board.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { last = null; hoverEl.hidden = true; studio.endRun(); } });
  board.addEventListener('contextmenu', e => e.preventDefault());
  wrap.addEventListener('wheel', e => {
    if (!studio.card || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault(); studio.setZoom(studio.cs * (e.deltaY < 0 ? 1.12 : 0.89), { x: e.clientX, y: e.clientY });
  }, { passive: false });

  /* ---------- controls ---------- */
  $('needleBtn').onclick = () => studio.setNeedle(!studio.needleUp);
  /* a short guide the first time a card's canvas opens (per visit): stitching is by gliding, which isn't obvious */
  const coach = {
    seen: new Set(),
    show(on) {
      const el = $('coach'); el.hidden = !on; if (!on) return;
      const touch = matchMedia('(hover: none)').matches;
      $('coachSteps').innerHTML = touch
        ? '<li><b>Tap</b> a thread ' + (matchMedia('(max-width: 760px)').matches ? 'below' : 'on the right') + ' to pick it up</li><li><b>Press and drag</b> across the glowing squares — each one you cross gets a stitch</li><li><b>Lift</b> your finger to pause, any time</li>'
        : '<li><b>Click</b> the chart to pick up the needle</li><li><b>Glide</b> over the glowing squares — each one you pass gets a stitch</li><li><b>Click</b> again to put the needle down</li>';
    },
    done() { $('coach').hidden = true; if (studio.card) this.seen.add(studio.card.id); },
  };
  $('coachGo').onclick = () => { coach.done(); studio.setNeedle(true); };
  $('sendBtn').onclick = () => { if (studio.finished) finale.show(studio.card, { assemble: true }); };
  const soundBtn = $('soundBtn');
  const syncSound = () => { soundBtn.setAttribute('aria-pressed', prefs.sound); soundBtn.setAttribute('aria-label', prefs.sound ? 'Mute sounds' : 'Unmute sounds'); soundBtn.querySelector('.ico').textContent = prefs.sound ? '♪' : '✕'; soundBtn.title = prefs.sound ? 'Sound on (S)' : 'Muted (S)'; };
  soundBtn.onclick = () => { prefs.sound = !prefs.sound; store.setPref('sound', prefs.sound); syncSound(); };
  syncSound();

  document.addEventListener('keydown', e => {
    if (!$('finale').hidden) { if (e.key === 'Escape' && !e.target.closest('input, textarea')) closeFinale(); return; }
    if (!studio.card || $('studio').hidden) return;
    if (e.target.closest('input, textarea')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? studio.doRedo() : studio.doUndo(); return; }
    if (mod) return;
    if (/^[1-9]$/.test(e.key)) { const st = studio.card.steps[studio.stepIdx]; const k = st && st.idx[+e.key - 1]; if (k !== undefined) { studio.select(k, true); studio.setNeedle(true); } return; }
    const k = e.key.toLowerCase();
    if (k === 'escape') { if (studio.needleUp) studio.setNeedle(false); else if (studio.tool !== 'needle') studio.setTool('needle'); }
    else if (k === 'n') { studio.tool === 'needle' ? studio.setNeedle(!studio.needleUp) : (studio.setTool('needle'), studio.setNeedle(true)); }
    else if (k === '=' || k === '+') studio.setZoom(studio.cs + 4); else if (k === '-') studio.setZoom(studio.cs - 4); else if (k === '0') studio.fit();
    else if (k === 's') soundBtn.click();
    else if (k === ' ' && !e.repeat && e.target === document.body) { e.preventDefault(); spaceHeld = true; board.dataset.pan = '1'; }
  });
  document.addEventListener('keyup', e => {
    if (e.key === ' ') { spaceHeld = false; delete board.dataset.pan; }
  });
  let resizeT; window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (studio.card && !$('studio').hidden) studio.setZoom(studio.cs); }, 120); });
  window.addEventListener('pagehide', () => { if (studio.card) { pourStop(); studio.endRun(); } });

  /* ========================= FINALE: clink, fizz, flip into a card ========================= */
  const fizzCv = $('fizz');
  function playFizz(card, done) {
    const r = frame.getBoundingClientRect(), d = DPR();
    fizzCv.width = r.width * d; fizzCv.height = r.height * d;
    fizzCv.style.width = r.width + 'px'; fizzCv.style.height = r.height + 'px';
    const x = fizzCv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    const P = card.pat, cw = r.width / P.W;
    const liquid = []; let top = P.H; // bubbles start in the liquid and rise to its surface
    for (let i = 0; i < P.cells.length; i++) { const c = P.cells[i]; if (c < 0) continue; const kind = card.steps[card.stepOf[c]].kind; if (kind === 'spirit' || kind === 'mixer' || kind === 'ice') { liquid.push(i); top = Math.min(top, (i / P.W) | 0); } }
    const src = liquid.length ? liquid : [...P.cells.keys()].filter(i => P.cells[i] >= 0);
    const bubbles = Array.from({ length: 70 }, () => {
      const i = src[(Math.random() * src.length) | 0];
      return { x: ((i % P.W) + Math.random()) * cw, y: (((i / P.W) | 0) + 1) * cw, top: top * cw + Math.random() * cw, r: cw * (0.12 + Math.random() * 0.22), v: cw * (0.06 + Math.random() * 0.1), wob: Math.random() * 6, delay: Math.random() * 700 };
    });
    const t0 = performance.now(), DUR = 1500;
    const tick = now => {
      const t = now - t0; x.clearRect(0, 0, r.width, r.height);
      bubbles.forEach(b => {
        if (t < b.delay) return;
        if (b.y > b.top) { b.y -= b.v * 2.2; b.x += Math.sin((t + b.wob * 100) / 120) * 0.25; }
        x.globalAlpha = 0.85 * Math.max(0, 1 - Math.max(0, t - 900) / 600);
        x.strokeStyle = '#ffffff'; x.lineWidth = Math.max(1, b.r * 0.35);
        x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.stroke();
        x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, 7); x.fill();
      });
      x.globalAlpha = 1;
      if (t < DUR) requestAnimationFrame(tick); else { x.clearRect(0, 0, r.width, r.height); done(); }
    };
    requestAnimationFrame(tick);
  }

  const finale = {
    card: null, hoverFlipped: false,
    play(card) {
      sound.clink();
      if (reduceMotion.matches) { setTimeout(() => this.show(card, { instant: true }), 250); return; }
      sound.fizz();
      setTimeout(() => playFizz(card, () => {
        frame.classList.add('flip-away');
        setTimeout(() => this.show(card, { assemble: true }), 340);
      }), 380);
    },
    /* card paper + art, in the current card stock and this drink's thread tones */
    paint() {
      const card = this.card, L = stickerLayout(card), st = $('cardFront').querySelector('.art-stack');
      st.style.setProperty('--st-pad', L.pad.toFixed(4));
      [$('cardFront'), $('cardBack')].forEach(el => paintTones(el, card));
      renderStatic($('cardDrink'), card, true, 7, prefs.fabric, 'final');
      renderStatic($('backThumb'), card, true, 2, prefs.fabric, 'final');
      if (!$('finale').hidden) stk.relayout();
    },
    show(card, opts = {}) {
      this.card = card; this.received = !!opts.received; this.sent = 0;
      let m = opts.received || store.msg(card.id), fresh = '';
      // a card that has already gone out starts over: same stitches, a new note for a new person
      if (!this.received && m.sent) { fresh = m.to || 'someone'; m = { to: '', text: '', stk: null }; store.setMsg(card.id, m); }
      const [l1 = '', l2 = ''] = String(m.text || '').split('\n');
      $('msgTo').value = m.to || ''; $('msgText').value = l1; $('msgText2').value = l2;
      $('msgTo').readOnly = $('msgText').readOnly = $('msgText2').readOnly = this.received;
      $('finale').dataset.mode = this.received ? 'received' : 'own';
      $('dlBtn').hidden = $('copyBtn').hidden = this.received; $('backBtn').hidden = !this.received; $('againBtn').hidden = true;
      const touch = matchMedia('(hover: none)').matches;
      $('finaleNote').textContent = this.received ? (touch ? 'Tap the drink for the recipe.' : 'Click the drink for the recipe.')
        : (touch ? 'Tap a sticker beside the card to stick it on · tap the drink for the recipe · tap outside to go back.' : 'Click a sticker beside the card to stick it on · click the drink for the recipe · click outside to go back.');
      $('finale').querySelector('.pill').lastChild.textContent = this.received ? ' Someone stitched you a drink' : ' Poured · ready to give';
      typer.reset();
      $('cardName').textContent = card.name;
      this.paint();
      const R = card.drink.recipe;
      $('backName').textContent = card.name; $('backGlass').textContent = R.glass;
      $('backIngredients').innerHTML = R.ingredients.map(([amt, item]) => `<li><span class="amt">${esc(amt)}</span><span>${esc(item)}</span></li>`).join('');
      $('backMethod').innerHTML = R.method.map(t => `<li>${esc(t)}</li>`).join('');
      $('backSteps').innerHTML = card.steps.map(st => `<span>${STEP_ICONS[st.kind]} ${esc(st.title)}</span>`).join('<i aria-hidden="true">·</i>');
      const c3 = $('card3d'); c3.classList.remove('is-flipped', 'flip-in', 'assembling'); this.hoverFlipped = false;
      $('cardFront').setAttribute('aria-hidden', false); $('cardBack').setAttribute('aria-hidden', true);
      const el = $('finale'); el.hidden = false; el.classList.toggle('instant', !!opts.instant);
      stk.load(m.stk, this.received);
      if (fresh) setTimeout(() => toast(`Fresh card — the last one went to ${fresh}. Who's this one for?`), 400);
      const focus = () => el.querySelector('.finale-inner').focus({ preventScroll: true });
      if (opts.assemble && !reduceMotion.matches) assembleCard(focus); else { focus(); slapSticker(); }
    },
    hide() { $('finale').hidden = true; frame.classList.remove('flip-away'); stopAssemble(); },
    flipped() { return $('card3d').classList.contains('is-flipped'); },
    flip() {
      const c3 = $('card3d'); c3.classList.remove('flip-in');
      const back = c3.classList.toggle('is-flipped');
      $('cardFront').setAttribute('aria-hidden', back); $('cardBack').setAttribute('aria-hidden', !back);
    },
    saveMsg() { if (this.card && !this.received) store.setMsg(this.card.id, { to: $('msgTo').value.trim(), text: noteText(), stk: stk.data(), sent: this.sent || 0 }); },
    markSent() { // a link copied or an image saved counts as sent; next time this card opens fresh
      if (this.received) return;
      if (!this.sent) store.bumpSent(this.card.id);
      this.sent = Date.now(); this.saveMsg(); $('againBtn').hidden = false;
    },

    /* the paper of a face, painted onto a canvas the same way the CSS paints it */
    paper(x, W, H, rad) {
      const f = FABRICS[prefs.fabric], t = cardTones(this.card), [a1, a2] = f.g;
      roundRect(x, 0, 0, W, H, rad); x.clip();
      x.fillStyle = f.base; x.fillRect(0, 0, W, H);
      const g1 = x.createRadialGradient(W * 0.5, -H * 0.05, 0, W * 0.5, -H * 0.05, H * 0.75);
      g1.addColorStop(0, rgba(t.g1, a1)); g1.addColorStop(1, rgba(t.g1, 0)); x.fillStyle = g1; x.fillRect(0, 0, W, H);
      const g2 = x.createRadialGradient(W, H, 0, W, H, H * 0.62);
      g2.addColorStop(0, rgba(t.g2, a2)); g2.addColorStop(1, rgba(t.g2, 0)); x.fillStyle = g2; x.fillRect(0, 0, W, H);
    },
    async download() { // keepsake PNG: front (drink + note + stickers) and back (recipe) side by side
      const card = this.card, P = card.pat, S = 3, cs = 7 * S, pad = 24 * S;
      // sticker positions are kept relative to the drink, so they land on the same stitches in the image
      const SL = STICKERS.LIST, fEl = $('cardFront'), art = fEl.querySelector('.art-stack'), drink = $('cardDrink');
      const fwDom = fEl.offsetWidth, axDom = art.offsetLeft + drink.offsetLeft, ayDom = art.offsetTop + drink.offsetTop, awDom = drink.offsetWidth || 1;
      const placed = stk.items().map(it => ({ ...it }));
      const imgs = {};
      await Promise.all([...new Set(placed.filter(it => !SL[it.k].text).map(it => it.k))].map(k => new Promise(res => {
        const im = new Image(); im.onload = () => { imgs[k] = im; res(); }; im.onerror = () => res();
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(STICKERS.standalone(k));
      })));
      const L = stickerLayout(card), fw = P.W * cs, headroom = Math.round(L.pad * fw);
      const faceW = fw + pad * 2, faceH = P.H * cs + headroom + pad * 2 + 198 * S, gap = 28 * S;
      const cv = document.createElement('canvas'); cv.width = faceW * 2 + gap * 3; cv.height = faceH + gap * 2;
      const x = cv.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
      const face = (ox, draw) => { x.save(); x.translate(ox, gap); this.paper(x, faceW, faceH, 18 * S); draw(); x.restore(); };
      const ink = FABRICS[prefs.fabric].ink, muted = prefs.fabric === 'light' ? '#6b6b72' : '#a1a4a5', tw = TYPE_FONT;
      const m = this.received ? { to: $('msgTo').value, text: noteText() } : store.msg(card.id);
      const drawStk = it => {
        const k = fw / awDom, cx = pad + (it.x * fwDom - axDom) * k, cy = pad + headroom + (it.y * fwDom - ayDom) * k;
        const w = it.w * fwDom * k, sp = SL[it.k], h = w * sp.vb[1] / sp.vb[0], rot = (it.r || 0) * Math.PI / 180;
        if (sp.text) { drawHoloText(x, sp, cx, cy, w, rot); return; }
        if (!imgs[it.k]) return;
        x.save(); x.translate(cx, cy); x.rotate(rot); x.drawImage(imgs[it.k], -w / 2, -h / 2, w, h); x.restore();
      };
      face(gap, () => {
        placed.filter(it => it.b).forEach(drawStk);
        const art = document.createElement('canvas'); renderStatic(art, card, true, cs, prefs.fabric, 'final', true); x.drawImage(art, pad, pad + headroom);
        let y = pad + headroom + P.H * cs + 34 * S; x.textAlign = 'left';
        x.fillStyle = ink; x.font = `${32 * S}px "Instrument Serif", Georgia, serif`; x.fillText(card.name, pad, y);
        y += 38 * S; x.font = `${17 * S}px ${tw}`; x.fillText(`Dear ${m.to || 'you'},`, pad, y);
        y += 30 * S; wrapText(x, m.text || 'Stitched for you, one tiny × at a time.', pad, y, fw, 28 * S, 2);
        x.fillStyle = muted; x.textAlign = 'right'; x.font = `${16 * S}px ${tw}`; x.fillText('— I owe you one', faceW - pad, faceH - pad);
        placed.filter(it => !it.b).forEach(drawStk);
      });
      face(gap * 2 + faceW, () => {
        const R = card.drink.recipe; let y = pad + 26 * S; x.textAlign = 'left';
        x.fillStyle = muted; x.font = `500 ${11 * S}px Inter, system-ui`; x.fillText('THE RECIPE', pad, y);
        y += 46 * S; x.fillStyle = ink; x.font = `${42 * S}px "Instrument Serif", Georgia, serif`; x.fillText(card.name, pad, y);
        y += 28 * S; x.fillStyle = muted; x.font = `${14 * S}px Inter, system-ui`; x.fillText(R.glass, pad, y);
        y += 46 * S; x.font = `500 ${11 * S}px Inter, system-ui`; x.fillText('INGREDIENTS', pad, y);
        R.ingredients.forEach(([a, it]) => { y += 28 * S; x.fillStyle = ink; x.font = `600 ${15 * S}px Inter, system-ui`; x.fillText(a, pad, y); x.font = `${15 * S}px Inter, system-ui`; x.fillText(it, pad + 96 * S, y); });
        y += 46 * S; x.fillStyle = muted; x.font = `500 ${11 * S}px Inter, system-ui`; x.fillText('METHOD', pad, y);
        R.method.forEach((t, n) => { y += 28 * S; x.fillStyle = ink; x.font = `${15 * S}px Inter, system-ui`; y = wrapText(x, `${n + 1}.  ${t}`, pad, y, fw, 22 * S, 3); });
      });
      try {
        cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${card.id}-card.png`; a.click(); setToastSafe(); track('card_downloaded', { drink: card.id }); finale.markSent(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
      } catch (e) { toast('This browser would not save the stickers into the image'); }
      function setToastSafe() { toast('Card saved as an image'); }
    },
  };
  const TYPE_FONT = '"Courier Prime", "Courier New", ui-monospace, monospace';
  const b64u = { enc: str => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    dec: str => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0))) };
  /* Share links are short: <site>/c/<n>/#<packed>. Each c/<n>/ page carries that drink's preview image for
     chat apps and social sites, then forwards to #/card/<id>/<packed>. The note and stickers are packed as
     bytes (name \0 note \0 then 2–4 bytes per sticker) rather than JSON; "_" marks the packed form, and old
     JSON links (which start "ey") still open. SHARE_IDS order is fixed — the c/<n>/ pages depend on it. */
  const track = (n, p) => { try { window.stats && window.stats.track(n, p); } catch (e) {} };
  const SHARE_IDS = ['negroni-twist', 'emerald-martini', 'pink-rocks', 'old-fashioned', 'bordeaux', 'aviation', 'manhattan-rose', 'midori-sour', 'sunset-fizz', 'golden-lager', 'cuba-libre', 'lime-kamikaze'];
  const SK = ['hny', 'y2027', 'flower', 'spark'];
  const u8b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64u8 = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  function packCard(m, list) {
    const te = new TextEncoder(), out = [...te.encode(m.to || ''), 0, ...te.encode(m.text || ''), 0];
    list.forEach(i => {
      const ki = SK.indexOf(i.k); if (ki < 0) return;
      out.push(ki | (i.b ? 4 : 0) | (i.auto ? 8 : 0));
      if (!i.auto) out.push(Math.round(clampN(i.x, 0, 1) * 250), Math.round(clampN(i.y, 0, 2.5) * 100));
      out.push((Math.round(i.r) + 128) & 255);
    });
    return '_' + u8b64(Uint8Array.from(out));
  }
  function unpackCard(str) { // → the same shape the JSON links used: { t, m, s: [[k, x‰, y‰, r, b]] }
    const u = b64u8(str.slice(1)), td = new TextDecoder(), i = u.indexOf(0), j = u.indexOf(0, i + 1);
    if (i < 0 || j < 0) throw new Error('bad link');
    const s = []; let p = j + 1;
    while (p < u.length) {
      const f = u[p++], k = SK[f & 3], b = f & 4 ? 1 : 0;
      if (f & 8) s.push([k, -1, -1, u[p++] - 128, b]);
      else { const x = u[p++], y = u[p++]; s.push([k, x * 4, y * 10, u[p++] - 128, b]); }
    }
    return { t: td.decode(u.slice(0, i)), m: td.decode(u.slice(i + 1, j)), s };
  }
  function shareLink(card) {
    const m = store.msg(card.id), n = SHARE_IDS.indexOf(card.id) + 1, data = packCard(m, stk.data());
    const root = location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
    if (!n) return root + `#/card/${card.id}/${data}`;
    return root + `c/${n}/` + (location.protocol === 'file:' ? 'index.html' : '') + '#' + data;
  }
  async function copyLink() {
    const url = shareLink(finale.card);
    try { await navigator.clipboard.writeText(url); }
    catch (e) { const t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (er) {} t.remove(); }
    const b = $('copyBtn'); b.textContent = 'Link copied ✓'; clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = 'Copy link'; }, 1800);
    toast('Link copied — the note and stickers travel inside the link'); track('link_copied', { drink: finale.card.id }); finale.markSent();
  }
  function wrapText(x, text, X, Y, maxW, lh, maxLines) {
    const lines = []; String(text).split('\n').forEach(par => {
      let line = ''; par.split(/\s+/).forEach(w => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
      lines.push(line);
    });
    lines.slice(0, maxLines).forEach((l, n) => x.fillText(l, X, Y + n * lh));
    return Y + (Math.min(lines.length, maxLines) - 1) * lh;
  }
  /* Where the sticker sits, in units of the art width. It tucks behind the drink so the glass's bowl
     (first row at least 30% filled) covers only the bottom of "New Year"; tall drinks get headroom. */
  const ST_W = 0.84, ST_H = ST_W * 244 / 360;
  function stickerLayout(card) {
    const { W, H, cells } = card.pat; let bowl = H;
    for (let y = 0; y < H && bowl === H; y++) { let n = 0; for (let x = 0; x < W; x++) if (cells[y * W + x] >= 0) n++; if (n >= W * 0.3) bowl = y; }
    let top = bowl / W + ST_H * 0.22 - ST_H; const pad = Math.max(0, 0.02 - top); top += pad;
    return { top, pad };
  }
  /* holographic lettering stickers, drawn for the downloaded image (canvas keeps the page's serif) */
  function drawHoloText(x, sp, cx, cy, w, rot) {
    const [VW, VH] = sp.vb, k = w / VW, mid = VW / 2, lines = sp.text.lines;
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(k, k); x.translate(-VW / 2, -VH / 2);
    x.font = `${sp.text.size}px "Instrument Serif", Georgia, serif`; x.textAlign = 'center'; x.lineJoin = 'round';
    const holo = x.createLinearGradient(0, 0, VW, VH); STICKERS.HOLO.forEach((c, i) => holo.addColorStop(i / 6, c));
    const all = (fill, stroke, lw) => lines.forEach(([t, y]) => { if (lw) { x.lineWidth = lw; x.strokeStyle = stroke; x.strokeText(t, mid, y); } x.fillStyle = fill; x.fillText(t, mid, y); });
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 10; x.shadowOffsetY = 5; all('#f4f1fa', '#f4f1fa', 40);
    x.shadowColor = 'transparent'; all(holo, holo, 32);
    const gl = x.createLinearGradient(0, 0, VW, VH * 0.5); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); gl.addColorStop(0.47, 'rgba(255,255,255,.55)'); gl.addColorStop(0.54, 'rgba(255,255,255,0)');
    all(gl, gl, 32); all('#131216');
    x.restore();
  }
  function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

  /* ---------- reward: the card assembles itself out of tiny thread-coloured particles ----------
     A snapshot of the card front (paper, stitched drink, name, note) is sampled into ~3px particles.
     They pour out of the "Poured" pill at the top, swirl, and settle into place top-down; then the real
     card fades in underneath and the particles dissolve. */
  let asm = null;
  function slapSticker() { stk.slapAll(); }
  function stopAssemble() { if (!asm) return; cancelAnimationFrame(asm.raf); asm.cv.remove(); $('card3d').classList.remove('assembling'); asm = null; }
  function assembleCard(done) {
    stopAssemble();
    const c3 = $('card3d'); c3.classList.add('assembling');
    const fr = $('cardFront').getBoundingClientRect(), W = Math.round(fr.width), H = Math.round(fr.height);
    if (!W || !H) { c3.classList.remove('assembling'); done(); return; }
    // 1 · snapshot of the front face
    const snap = document.createElement('canvas'); snap.width = W; snap.height = H;
    const sx = snap.getContext('2d'); sx.save(); finale.paper(sx, W, H, 20); sx.restore();
    const art = $('cardDrink'), ar = art.getBoundingClientRect(); sx.drawImage(art, ar.left - fr.left, ar.top - fr.top, ar.width, ar.height);
    const text = (el, str, alpha = 1) => { if (!str) return; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); sx.globalAlpha = alpha; sx.font = cs.font; sx.fillStyle = cs.color === 'rgba(0, 0, 0, 0)' ? FABRICS[prefs.fabric].ink : cs.color; sx.textBaseline = 'top'; sx.fillText(str, r.left - fr.left, r.top - fr.top + 2); sx.globalAlpha = 1; };
    text($('cardName'), card_name());
    text(document.querySelector('#cardFront .dear'), 'Dear');
    text($('msgTo'), $('msgTo').value || $('msgTo').placeholder, $('msgTo').value ? 1 : 0.45);
    text($('msgText'), $('msgText').value || $('msgText').placeholder, $('msgText').value ? 1 : 0.45);
    text($('msgText2'), $('msgText2').value);
    text(document.querySelector('#cardFront .owe'), '— I owe you one', 0.7);
    function card_name() { return finale.card.name; }
    const data = sx.getImageData(0, 0, W, H).data;
    // 2 · particles
    const step = W * H > 260000 ? 4 : 3, size = step + 0.4, pill = document.querySelector('#finale .pill').getBoundingClientRect();
    const ox = pill.left + pill.width / 2, oy = pill.top + pill.height / 2, ps = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const o = (y * W + x) * 4; if (data[o + 3] < 40) continue;
      const tx = fr.left + x, ty = fr.top + y, fy = y / H;
      const a0 = Math.random() * Math.PI * 2, r0 = Math.random() * 26;
      ps.push({ sx: ox + Math.cos(a0) * r0, sy: oy + Math.sin(a0) * r0 * 0.4, tx, ty,
        cx: (ox + tx) / 2 + (Math.random() - 0.5) * W * 0.9, cy: Math.min(oy, ty) + (ty - oy) * (0.15 + Math.random() * 0.3),
        d: fy * 520 + Math.random() * 380, dur: 620 + Math.random() * 420, r: data[o], g: data[o + 1], b: data[o + 2] });
    }
    const cv = document.createElement('canvas'); cv.className = 'assemble-cv'; cv.width = innerWidth; cv.height = innerHeight;
    $('finale').appendChild(cv);
    const x = cv.getContext('2d');
    asm = { cv, raf: 0 };
    sound.shimmer();
    const t0 = performance.now(), END = Math.max(...ps.map(p => p.d + p.dur));
    let revealed = false;
    const frameFn = now => {
      const t = now - t0;
      x.clearRect(0, 0, cv.width, cv.height);
      const fade = t > END ? Math.max(0, 1 - (t - END) / 320) : 1;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]; let k = (t - p.d) / p.dur; if (k <= 0) continue; if (k > 1) k = 1;
        const e = 1 - Math.pow(1 - k, 3), u = 1 - e;
        const px = u * u * p.sx + 2 * u * e * p.cx + e * e * p.tx, py = u * u * p.sy + 2 * u * e * p.cy + e * e * p.ty;
        const sz = size * (0.35 + 0.65 * e);
        x.globalAlpha = Math.min(1, k * 2.5) * fade;
        x.fillStyle = `rgb(${p.r},${p.g},${p.b})`; x.fillRect(px, py, sz, sz);
      }
      if (!revealed && t > END - 120) { revealed = true; c3.classList.remove('assembling'); slapSticker(); }
      if (t < END + 340) asm.raf = requestAnimationFrame(frameFn); else { stopAssemble(); done(); }
    };
    asm.raf = requestAnimationFrame(frameFn);
  }

  const noteText = () => { const a = $('msgText').value, b = $('msgText2').value; return b ? a + '\n' + b : a; };

  /* ---------- stickers on the card ----------
     Positions are in card-widths (x and y), so they survive any card size. The Happy New Year sticker
     starts "auto": tucked behind the drink where stickerLayout puts it, until someone moves it.
     Front stickers sit above everything; "behind" ones sit between the paper and the stitches. */
  const stk = (() => {
    const SL = STICKERS.LIST, KINDS = Object.keys(SL), face = $('cardFront'), back = $('stkBack'), front = $('stkFront');
    const table = $('stickerTable'), row = table.parentElement;
    const LOOSE_W = { hny: 150, y2027: 104, flower: 74, spark: 62 }; // px, as they lie beside the card
    let items = [], sel = null, drag = null, lastTouch = 0, lastDrag = 0, ro = false, zTop = 1, spots = {};
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
    const ratio = () => face.offsetHeight / (face.offsetWidth || 1);
    const hnyW = () => { const art = face.querySelector('.art-stack'); return ST_W * art.offsetWidth / (face.offsetWidth || 1); };
    const widthOf = it => it.k === 'hny' ? hnyW() : SL[it.k].w;
    function autoSpot() {
      const art = face.querySelector('.art-stack'), L = stickerLayout(finale.card), fw = face.offsetWidth || 1, aw = art.offsetWidth;
      return { x: (art.offsetLeft + aw / 2) / fw, y: (art.offsetTop + (L.top + ST_H / 2) * aw) / fw };
    }
    function place(it) {
      if (it.auto) Object.assign(it, autoSpot());
      it.w = widthOf(it);
      const st = it.el.style;
      st.left = `calc(${it.x.toFixed(4)} * 100cqw)`; st.top = `calc(${it.y.toFixed(4)} * 100cqw)`; st.width = `calc(${it.w.toFixed(4)} * 100cqw)`;
      st.setProperty('--r', `${it.r}deg`);
    }
    function make(it) {
      const d = document.createElement('div'); d.className = 'stk'; d.dataset.k = it.k;
      d.innerHTML = STICKERS.svg(it.k) + (ro ? '' : `<button type="button" class="stk-off" aria-label="Take the ${SL[it.k].label} sticker off the card" title="Take it off the card"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`);
      if (!ro) { d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${SL[it.k].label} sticker. Drag or use the arrow keys to move it, Delete to take it off.`); }
      it.el = d; d.style.zIndex = ++zTop; (it.b ? back : front).appendChild(d); place(it); return d;
    }
    function select(it) {
      if (sel === it) return;
      if (sel && sel.el) sel.el.classList.remove('sel');
      sel = it || null;
      if (sel) { sel.el.classList.add('sel'); sel.el.style.zIndex = ++zTop; }
    }
    function save() { finale.saveMsg(); }
    function pickSpot(k) { // somewhere around the drink (never over the note), far from stickers already there
      const art = face.querySelector('.art-stack'), artB = (art.offsetTop + art.offsetHeight) / (face.offsetWidth || 1);
      const w = SL[k].w, h = w * SL[k].vb[1] / SL[k].vb[0]; let best = { x: 0.5, y: 0.3 }, bs = -1;
      for (let n = 0; n < 18; n++) {
        const x = 0.06 + w * 0.35 + Math.random() * (0.88 - w * 0.7), y = 0.04 + h * 0.4 + Math.random() * Math.max(0.05, artB - 0.04 - h * 0.85);
        const sc = Math.min(2, ...items.map(i => Math.hypot(i.x - x, i.y - y))) + Math.random() * 0.08;
        if (sc > bs) { bs = sc; best = { x, y }; }
      }
      return best;
    }
    function slap(d, delay) { d.classList.remove('slap'); void d.offsetWidth; d.style.animationDelay = delay + 'ms'; d.classList.add('slap'); }

    /* the loose stickers lying beside the card */
    table.innerHTML = KINDS.map(k => `<button type="button" class="loose" data-k="${k}">${STICKERS.svg(k)}</button>`).join('');
    const looseEl = k => table.querySelector(`.loose[data-k="${k}"]`);
    function shuffleSpots() { // a fresh, random scatter each time the card opens
      const order = KINDS.slice().sort(() => Math.random() - 0.5);
      spots = {}; order.forEach((k, i) => { spots[k] = { slot: i, jx: rnd(-1, 1), jy: rnd(-1, 1), r: Math.round(rnd(-18, 18)) }; });
    }
    function layoutTable() {
      if (table.hidden) return;
      const rr = row.getBoundingClientRect(), cr = $('cardStage').getBoundingClientRect(), side = (rr.width - cr.width) / 2;
      const strip = side < 150; row.classList.toggle('strip', strip);
      const W = table.clientWidth, H = strip ? table.clientHeight : cr.height;
      KINDS.forEach(k => {
        const s = spots[k], el = looseEl(k), w = LOOSE_W[k] * (strip ? 0.78 : 1); let x, y;
        if (strip) { x = W * (0.125 + 0.25 * s.slot) + s.jx * 10; y = H / 2 + s.jy * 10; }
        else {
          const left = s.slot < 2, zoneC = left ? side / 2 : rr.width - side / 2;
          x = zoneC + s.jx * Math.max(0, (side - w) / 2 - 12) * 0.6;
          y = H * [0.26, 0.7, 0.34, 0.76][s.slot] + s.jy * H * 0.06;
        }
        el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; el.style.setProperty('--r', s.r + 'deg');
      });
      syncLoose();
    }
    function syncLoose() {
      KINDS.forEach(k => {
        const el = looseEl(k), on = items.some(i => i.k === k);
        el.classList.toggle('used', on);
        el.setAttribute('aria-label', on ? `Take the ${SL[k].label} sticker off the card` : `Stick the ${SL[k].label} sticker on the card`);
        el.title = on ? 'On the card — click to take it back' : 'Click, or drag it onto the card';
      });
    }
    function fly(k, from, to, done) { // a copy of the sticker travels between the table and the card
      if (reduceMotion.matches) { done(); return; }
      const g = document.createElement('div'); g.className = 'stk-fly'; g.innerHTML = STICKERS.svg(k);
      g.style.left = to.x + 'px'; g.style.top = to.y + 'px'; g.style.width = to.w + 'px';
      document.body.appendChild(g);
      const s0 = from.w / to.w, dx = from.x - to.x, dy = from.y - to.y;
      const an = g.animate([
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${from.r}deg) scale(${s0})` },
        { transform: `translate(-50%,-50%) translate(${dx * 0.45}px,${dy * 0.45 - 46}px) rotate(${(from.r + to.r) / 2}deg) scale(${(s0 + 1) / 2 * 1.12})`, offset: 0.55 },
        { transform: `translate(-50%,-50%) rotate(${to.r}deg) scale(1)` }], { duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)' });
      an.onfinish = () => { g.remove(); done(); };
    }
    const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    function add(k) {
      if (ro || items.some(i => i.k === k)) return;
      const it = k === 'hny' ? { k, auto: true, r: -6, b: true, x: 0.5, y: 0.3 } : { k, ...pickSpot(k), r: Math.round(rnd(-14, 14)), b: false, auto: false };
      items.push(it); make(it); it.el.style.visibility = 'hidden'; syncLoose(); lastTouch = performance.now();
      const lo = looseEl(k), fw = face.getBoundingClientRect().width;
      fly(k, { ...centre(lo), w: parseFloat(lo.style.width), r: spots[k].r }, { ...centre(it.el), w: it.w * fw, r: it.r }, () => {
        it.el.style.visibility = ''; if (!reduceMotion.matches) slap(it.el, 0); sound.snap();
      });
      save();
    }
    function giveBack(it) {
      if (ro || !it || !items.includes(it)) return;
      const lo = looseEl(it.k), fw = face.getBoundingClientRect().width, from = { ...centre(it.el), w: it.w * fw, r: it.r };
      items = items.filter(i => i !== it); if (sel === it) sel = null; it.el.remove(); sound.pat();
      fly(it.k, from, { ...centre(lo), w: parseFloat(lo.style.width), r: spots[it.k].r }, () => {
        syncLoose(); lo.classList.remove('back-home'); void lo.offsetWidth; lo.classList.add('back-home');
      });
      save();
    }
    table.addEventListener('click', e => {
      const b = e.target.closest('.loose'); if (!b) return; e.stopPropagation();
      if (performance.now() - lastDrag < 250) return; // that was the end of a drag, not a click
      const on = items.find(i => i.k === b.dataset.k); on ? giveBack(on) : add(b.dataset.k);
    });
    /* with a mouse, a loose sticker can also be dragged straight onto the card and dropped where you let go */
    let tdrag = null;
    table.addEventListener('pointerdown', e => {
      const b = e.target.closest('.loose'); if (!b || ro || e.pointerType === 'touch' || e.button !== 0) return;
      if (items.some(i => i.k === b.dataset.k)) return; // already on the card: a click takes it back
      tdrag = { k: b.dataset.k, b, id: e.pointerId, sx: e.clientX, sy: e.clientY, g: null };
      try { b.setPointerCapture(e.pointerId); } catch (er) {}
    });
    table.addEventListener('pointermove', e => {
      const d = tdrag; if (!d || e.pointerId !== d.id) return;
      if (!d.g) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return;
        d.w = (d.k === 'hny' ? hnyW() : SL[d.k].w) * face.getBoundingClientRect().width;
        d.g = document.createElement('div'); d.g.className = 'stk-fly'; d.g.innerHTML = STICKERS.svg(d.k);
        d.g.style.width = d.w + 'px'; d.g.style.transform = `translate(-50%,-50%) rotate(${spots[d.k].r}deg) scale(1.06)`;
        document.body.appendChild(d.g); d.b.classList.add('lifted');
      }
      d.g.style.left = e.clientX + 'px'; d.g.style.top = e.clientY + 'px';
    });
    const tend = e => {
      const d = tdrag; if (!d || e.pointerId !== d.id) return; tdrag = null;
      if (!d.g) return; // a plain click: the click handler sticks it on
      lastDrag = performance.now(); d.g.remove();
      const fr = face.getBoundingClientRect(), u = fr.width || 1;
      const over = e.type === 'pointerup' && e.clientX > fr.left && e.clientX < fr.right && e.clientY > fr.top && e.clientY < fr.bottom;
      if (over) {
        const it = { k: d.k, x: clamp((e.clientX - fr.left) / u, 0.02, 0.98), y: clamp((e.clientY - fr.top) / u, 0.02, ratio() - 0.02), r: spots[d.k].r, b: d.k === 'hny', auto: false };
        items.push(it); make(it); d.b.classList.remove('lifted'); syncLoose(); lastTouch = performance.now();
        if (!reduceMotion.matches) slap(it.el, 0); sound.snap(); save();
      } else { // dropped off the card: it drifts back to where it was lying
        fly(d.k, { x: e.clientX, y: e.clientY, w: d.w, r: spots[d.k].r }, { ...centre(d.b), w: parseFloat(d.b.style.width), r: spots[d.k].r }, () => d.b.classList.remove('lifted'));
      }
    };
    table.addEventListener('pointerup', tend); table.addEventListener('pointercancel', tend);

    face.addEventListener('click', e => { const b = e.target.closest('.stk-off'); if (!b) return; e.stopPropagation(); giveBack(items.find(i => i.el === b.closest('.stk'))); });
    face.addEventListener('pointerdown', e => {
      if (ro || e.target.closest('.stk-off')) return;
      const d = e.target.closest('.stk'), it = d && items.find(i => i.el === d);
      if (!it) { select(null); return; }
      e.preventDefault(); select(it); lastTouch = performance.now();
      drag = { it, id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: it.x, y0: it.y, u: face.getBoundingClientRect().width || 1, moved: false };
      try { d.setPointerCapture(e.pointerId); } catch (er) {}
      d.classList.add('drag');
    });
    face.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = (e.clientX - drag.sx) / drag.u, dy = (e.clientY - drag.sy) / drag.u;
      if (!drag.moved && Math.hypot(dx, dy) * drag.u < 3) return;
      const it = drag.it; drag.moved = true; it.auto = false;
      it.x = clamp(drag.x0 + dx, 0.02, 0.98); it.y = clamp(drag.y0 + dy, 0.02, ratio() - 0.02);
      place(it); lastTouch = performance.now();
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const was = drag; drag = null; was.it.el.classList.remove('drag');
      lastTouch = performance.now(); if (was.moved) lastDrag = lastTouch;
      const fr = face.getBoundingClientRect(), off = e.clientX < fr.left || e.clientX > fr.right || e.clientY < fr.top || e.clientY > fr.bottom;
      if (was.moved && off) { giveBack(was.it); return; } // dragged off the card: back to where it was lying
      if (was.moved) { save(); sound.pat(); select(null); } // a tap leaves it selected, so the × shows on touch
    };
    face.addEventListener('pointerup', end); face.addEventListener('pointercancel', end);
    face.addEventListener('focusin', e => { const d = e.target.closest && e.target.closest('.stk'); if (d) select(items.find(i => i.el === d)); });
    face.addEventListener('keydown', e => {
      const d = e.target.closest && e.target.closest('.stk'); if (!d || !sel || ro || e.target.closest('.stk-off')) return;
      const step = e.shiftKey ? 0.04 : 0.01, it = sel; let moved = false, used = true;
      if (e.key === 'ArrowLeft') { it.x -= step; moved = true; } else if (e.key === 'ArrowRight') { it.x += step; moved = true; }
      else if (e.key === 'ArrowUp') { it.y -= step; moved = true; } else if (e.key === 'ArrowDown') { it.y += step; moved = true; }
      else if (e.key === 'Delete' || e.key === 'Backspace') { giveBack(it); $('msgText').focus(); }
      else if (e.key === 'Escape') { select(null); d.blur(); }
      else used = false;
      if (!used) return;
      e.preventDefault(); e.stopPropagation();
      if (moved) { it.auto = false; it.x = clamp(it.x, 0.02, 0.98); it.y = clamp(it.y, 0.02, ratio() - 0.02); }
      if (items.includes(it)) { place(it); save(); }
    });
    return {
      load(list, readOnly) {
        ro = !!readOnly; face.classList.toggle('stk-ro', ro); select(null); drag = null;
        items.forEach(i => i.el.remove()); items = []; zTop = 1;
        (Array.isArray(list) ? list : [{ k: 'hny', auto: true, r: -6, b: true }]).forEach(s => {
          if (!SL[s.k] || items.some(i => i.k === s.k)) return; // each sticker once
          const it = { k: s.k, x: +s.x || 0.5, y: +s.y || 0.3, r: +s.r || 0, b: !!s.b, auto: !!s.auto };
          items.push(it); make(it);
        });
        table.hidden = ro; shuffleSpots(); layoutTable();
      },
      data: () => items.map(({ k, x, y, r, b, auto }) => auto ? { k, auto: true, r, b } : { k, x: +x.toFixed(4), y: +y.toFixed(4), r, b }),
      items: () => items.map(({ k, x, y, r, b, w }) => ({ k, x, y, r, b, w })),
      relayout() { items.forEach(place); layoutTable(); },
      slapAll() { if (reduceMotion.matches || !items.length) return; items.forEach((it, n) => slap(it.el, n * 110)); setTimeout(() => sound.snap(), 260); },
      busy: () => !!drag || performance.now() - lastTouch < 700,
      dragging: () => !!drag || !!tdrag || performance.now() - lastDrag < 250,
      select: it => select(it),
    };
  })();

  /* ---------- the note: typed like a typewriter, under a little lamp that follows the caret ----------
     Each field's own text is transparent; an "ink" layer on top renders the same text so new keys can
     strike in. The lamp slides along a rail beneath the note to the caret and warms the line it's on. */
  const typer = (() => {
    const note = $('note'), lamp = $('lamp'), glow = $('lampGlow');
    const fields = [$('msgTo'), $('msgText'), $('msgText2')];
    const prev = new Map(fields.map(f => [f, '']));
    let idleT = 0;
    function render(f, animate) {
      const ink = f.parentElement.querySelector('.tw-ink'), v = f.value, old = prev.get(f);
      let a = 0; while (a < old.length && a < v.length && old[a] === v[a]) a++;
      const added = animate ? v.length - old.length : 0, caret = f === document.activeElement ? f.selectionStart : -1;
      let html = '';
      for (let i = 0; i <= v.length; i++) {
        if (i === caret) html += '<span class="tw-caret"></span>';
        if (i === v.length) break;
        const ch = v[i], j = ((Math.imul(i + 7, 2654435761) >>> 0) % 7) - 3; // fixed per-letter wobble, like worn type
        if (ch === '\n') { html += '\n'; continue; }
        const cls = added > 0 && i >= a && i < a + added ? 'k new' : 'k';
        html += `<span class="${cls}" style="--j:${j * 0.18}px;--o:${0.86 + ((j + 3) % 3) * 0.06}">${ch === ' ' ? ' ' : esc(ch)}</span>`;
      }
      ink.innerHTML = html; prev.set(f, v);
    }
    function moveLamp(f) {
      const mark = f.parentElement.querySelector('.tw-caret'); if (!mark) return;
      const nr = note.getBoundingClientRect(), r = mark.getBoundingClientRect();
      const x = r.left - nr.left, y = r.top - nr.top + r.height / 2;
      lamp.style.transform = `translateX(${x}px)`;
      glow.style.transform = `translate(${x}px, ${y}px)`;
    }
    function light(f) { note.classList.add('lit'); clearTimeout(idleT); render(f, false); moveLamp(f); }
    function strike() { note.classList.remove('strike'); void note.offsetWidth; note.classList.add('strike'); }
    fields.forEach(f => {
      f.addEventListener('focus', () => light(f));
      f.addEventListener('blur', () => { idleT = setTimeout(() => note.classList.remove('lit'), 500); render(f, false); });
      f.addEventListener('beforeinput', () => { f.dataset.before = f.value; f.dataset.sel = f.selectionStart; });
      f.addEventListener('keydown', e => { // Enter = carriage return to the next line
        if (e.key !== 'Enter' || f.readOnly) return; e.preventDefault(); sound.carriage();
        const nx = fields[fields.indexOf(f) + 1]; if (nx) nx.focus(); else f.blur();
      });
      f.addEventListener('input', e => {
        if (f.scrollWidth > f.clientWidth + 1) { // each line must fit on the card
          f.value = f.dataset.before || ''; const p = +f.dataset.sel || f.value.length; f.setSelectionRange(p, p);
          if (f === fields[1] && !fields[2].value) { // end of the first line: ding, carriage return, keep typing below
            const v = f.value, sp = v.lastIndexOf(' '), typed = e.data && e.data.trim() ? e.data : '';
            let carry = '';
            if (typed && f.selectionStart === v.length && sp > 0 && v.length - sp < 16) { carry = v.slice(sp + 1); f.value = v.slice(0, sp); } // wrap the unfinished word too
            sound.bell(); render(f, false); fields[2].focus(); sound.carriage();
            if (carry + typed) { fields[2].value = carry + typed; const n = fields[2].value.length; fields[2].setSelectionRange(n, n); fields[2].dispatchEvent(new Event('input')); }
            return;
          }
          sound.bell(); note.classList.remove('full'); void note.offsetWidth; note.classList.add('full');
          render(f, false); moveLamp(f); return;
        }
        render(f, true); moveLamp(f); strike(); sound.key(e.inputType && e.inputType.startsWith('delete') ? 'back' : e.data === ' ' ? 'space' : 'key'); finale.saveMsg();
      });
      ['keyup', 'click', 'select'].forEach(ev => f.addEventListener(ev, () => { if (document.activeElement === f) { render(f, false); moveLamp(f); } }));
    });
    return { reset() { fields.forEach(f => { prev.set(f, f.value); render(f, false); }); note.classList.remove('lit', 'strike'); } };
  })();

  /* Hover the drink to spin the card over to the recipe; move off the card and it turns back.
     Listeners sit on the non-rotating stage so the turning card can't flicker its own hover.
     The note area never triggers it, so you can still click in and write. */
  (() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const overArt = e => { const r = $('cardDrink').getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    $('cardFront').addEventListener('pointermove', e => { $('cardFront').style.cursor = !e.target.closest('.stk, input') && overArt(e) ? 'pointer' : ''; });
    $('cardBack').addEventListener('click', () => { finale.hoverFlipped = false; if (finale.flipped()) finale.flip(); if (fine.matches && !finale.received) $('msgText').focus({ preventScroll: true }); });
    $('cardFront').addEventListener('click', e => { // click the drink (not a sticker) to turn the card over to the recipe
      if (asm || finale.flipped() || e.target.closest('.stk, input') || stk.dragging()) return;
      if (overArt(e)) { finale.hoverFlipped = false; finale.flip(); }
    });
  })();
  $('dlBtn').onclick = () => finale.download();
  $('copyBtn').onclick = () => copyLink();
  $('againBtn').onclick = () => { // same stitches, a clean card for the next person
    const c = finale.card; store.setMsg(c.id, { to: '', text: '', stk: null });
    finale.show(c, {}); $('msgTo').focus({ preventScroll: true }); toast('Fresh card, same stitches — who is it for?');
  };
  $('backBtn').onclick = () => { location.hash = '#/'; };
  const closeFinale = () => { if (finale.received) location.hash = '#/'; else finale.hide(); };
  $('finaleClose').onclick = () => closeFinale();
  // anywhere outside the card (and its buttons) takes you back to the stitching
  $('finale').addEventListener('click', e => { if (asm || stk.dragging()) return; if (!e.target.closest('.card-stage, .finale-actions, .loose')) closeFinale(); });
  window.addEventListener('resize', () => { if (!$('finale').hidden) stk.relayout(); });

  /* ========================= ROUTER ========================= */
  function route() {
    const rc = location.hash.match(/^#\/card\/([\w-]+)\/([\w-]+)/);
    if (rc && byId[rc[1]]) { // a card someone sent: show it, read-only (stitch replay arrives in stage 4)
      let msg = { to: '', text: '' };
      try {
        const d = rc[2][0] === '_' ? unpackCard(rc[2]) : JSON.parse(b64u.dec(rc[2])), cl = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
        const st = Array.isArray(d.s) ? d.s.slice(0, 12).filter(a => Array.isArray(a) && STICKERS.LIST[a[0]]).map(a => a[1] < 0
          ? { k: a[0], auto: true, r: cl(a[3], -180, 180), b: !!a[4] }
          : { k: a[0], x: cl(a[1] / 1000, 0, 1), y: cl(a[2] / 1000, 0, 3), r: cl(a[3], -180, 180), b: !!a[4] }) : null;
        msg = { to: String(d.t || '').slice(0, 24), text: String(d.m || '').split('\n').slice(0, 2).map(l => l.slice(0, 60)).join('\n'), stk: st };
      } catch (e) {}
      if (studio.card) { pourStop(); studio.endRun(); }
      studio.card = null; document.body.classList.remove('in-studio');
      $('gallery').hidden = true; $('studio').hidden = true;
      finale.show(byId[rc[1]], { received: msg, assemble: true });
      track('page_view', { page_title: 'Received · ' + byId[rc[1]].name }); track('received_open', { drink: rc[1] });
      return;
    }
    const m = location.hash.match(/^#\/stitch\/([\w-]+)/);
    const card = m && byId[m[1]];
    if (studio.card) { pourStop(); studio.endRun(); }
    finale.hide();
    if (card) {
      if (!QA) store.setMsg(card.id, { to: '', text: '', stk: null }); // each visit to a card starts a fresh note + stickers; stitches persist
      $('gallery').hidden = true; $('studio').hidden = false;
      document.body.classList.add('in-studio');
      studio.open(card);
      track('page_view', { page_title: 'Stitch · ' + card.name });
    } else {
      studio.card = null; document.body.classList.remove('in-studio');
      $('studio').hidden = true; $('gallery').hidden = false; document.title = '12ish';
      renderGallery(); window.scrollTo(0, 0);
      track('page_view', { page_title: '12ish · Gallery' });
    }
  }
  window.addEventListener('hashchange', route);
  document.body.dataset.card = prefs.fabric;
  syncThemeToggles();
  route();
  if (document.fonts) document.fonts.ready.then(() => { if (studio.card) studio.fullDraw(); });

  window.__sampler = { CARDS, studio, orders, sound, finale, pour };
})();
