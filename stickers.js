/* Card stickers: original artwork drawn as SVG.
   - Holographic die-cut lettering: "Happy New Year" and "2027".
   - A chrome flower.
   - A gold sparkle.
   Every symbol lives once in a hidden sprite, so all copies share the same animated foil.
   STICKERS.svg(k) gives the markup for one placed copy; STICKERS.standalone(k) gives a complete SVG
   document that the download step rasterises. Text stickers are drawn on canvas instead, so they keep
   the page's serif font. */
(() => {
  const SERIF = "'Instrument Serif', Georgia, serif";
  const stops = cs => cs.map((c, i) => `<stop offset="${(i / (cs.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('');
  const HOLO = ['#ff9fe3', '#7fd6ff', '#b39aff', '#ffe08c', '#ff8fc6', '#6fe6cf', '#a48bff'];
  const DEFS = `
    <linearGradient id="holoGrad" x1="0" y1="0" x2="1" y2="1">${stops(HOLO)}
      <animateTransform attributeName="gradientTransform" type="translate" values="-0.35 -0.2; 0.35 0.2; -0.35 -0.2" dur="7s" repeatCount="indefinite"/></linearGradient>
    <linearGradient id="holoGloss" x1="0" y1="0" x2="1" y2=".35">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".46" stop-color="#fff" stop-opacity=".75"/><stop offset=".52" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset=".76" stop-color="#fff" stop-opacity=".45"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-0.6 0; 0.6 0; -0.6 0" dur="5.5s" repeatCount="indefinite"/></linearGradient>
    <linearGradient id="chromeA" x1="0" y1="0" x2=".45" y2="1">${stops(['#140f33', '#3fd2ff', '#effaff', '#8a63ff', '#ff4fae', '#ffb26b', '#2a1b5c'])}</linearGradient>
    <linearGradient id="chromeB" x1="0" y1="0" x2=".45" y2="1">${stops(['#1a1240', '#ff5fb7', '#ffe0f0', '#4fd8ff', '#7b4dff', '#ff9a5a', '#1a1240'])}</linearGradient>
    <linearGradient id="chromeC" x1="0" y1="0" x2=".45" y2="1">${stops(['#0f1a3a', '#6ff0ff', '#ffffff', '#c07bff', '#ff6fa0', '#22144a'])}</linearGradient>
    <linearGradient id="chromeStem" x1="0" y1="0" x2="0" y2="1">${stops(['#7b4dff', '#4fd8ff', '#effaff', '#ff6fa0', '#ffb26b', '#2a1b5c'])}</linearGradient>
    <radialGradient id="chromeOrb" cx=".38" cy=".32" r=".75">${stops(['#ffffff', '#ff9ad5', '#ff7a3d', '#6b2bd9'])}</radialGradient>
    <linearGradient id="goldFoil" x1="0" y1="0" x2="1" y2="1">${stops(['#fff6d8', '#f0d28f', '#b8863d', '#fff0c2', '#a87a34', '#f3dca0'])}</linearGradient>
    <filter id="holoCrinkle" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".018 .05" numOctaves="2" seed="7" result="n"/>
      <feDiffuseLighting in="n" surfaceScale="2.2" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
      <feComposite in="l" in2="SourceGraphic" operator="in" result="lc"/>
      <feBlend in="SourceGraphic" in2="lc" mode="soft-light"/>
    </filter>
    <filter id="holoShadow" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".35"/></filter>`;

  /* lettering: die-cut edge, foil, gloss, printed ink */
  const lettering = (lines, size, cx) => {
    const t = lines.map(([s, y]) => `<text x="${cx}" y="${y}">${s}</text>`).join('');
    return `<g font-family="${SERIF}" font-size="${size}" text-anchor="middle" letter-spacing="-1" stroke-linejoin="round">
      <g fill="#f4f1fa" stroke="#f4f1fa" stroke-width="40" filter="url(#holoShadow)">${t}</g>
      <g fill="url(#holoGrad)" stroke="url(#holoGrad)" stroke-width="32" filter="url(#holoCrinkle)">${t}</g>
      <g fill="url(#holoGloss)" stroke="url(#holoGloss)" stroke-width="32" opacity=".5">${t}</g>
      <g fill="#131216">${t}</g></g>`;
  };

  /* chrome flower: seven glossy petals, a chrome bead at the heart, a fine stem and a leaf */
  const C = [120, 118], PETAL = `M120 118 C 104 98 98 56 114 26 C 118 18 126 18 130 26 C 144 56 136 98 120 118 Z`;
  const petals = [[-160, .92, 'A'], [-112, 1, 'B'], [-62, .86, 'C'], [-14, 1.05, 'A'], [34, .9, 'B'], [84, 1, 'C'], [132, .88, 'A']];
  const at = (a, s) => `translate(${C[0]} ${C[1]}) rotate(${a}) scale(${s}) translate(${-C[0]} ${-C[1]})`;
  const STEM = 'M120 134 C 116 190 128 240 112 300', LEAF = 'M118 236 C 136 214 166 210 182 220 C 166 238 138 246 118 236 Z';
  const flower = `
    <g fill="#f4f1fa" stroke="#f4f1fa" stroke-linejoin="round" stroke-linecap="round" filter="url(#holoShadow)">
      ${petals.map(([a, s]) => `<path d="${PETAL}" stroke-width="18" transform="${at(a, s)}"/>`).join('')}
      <path d="${STEM}" fill="none" stroke-width="26"/><path d="${LEAF}" stroke-width="18"/><circle cx="120" cy="118" r="18" stroke-width="18"/></g>
    <path d="${STEM}" fill="none" stroke="url(#chromeStem)" stroke-width="7" stroke-linecap="round"/>
    <path d="${STEM}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75" transform="translate(-1.6 0)"/>
    <path d="${LEAF}" fill="url(#chromeB)" stroke="#1b1538" stroke-width="1.2" stroke-opacity=".5"/>
    <path d="M124 234 C 140 224 158 220 172 221" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    ${petals.map(([a, s, g]) => `<g transform="${at(a, s)}"><path d="${PETAL}" fill="url(#chrome${g})" stroke="#1b1538" stroke-width="1.4" stroke-opacity=".55"/>
      <path d="M117 102 C 108 80 108 52 118 32" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/></g>`).join('')}
    <circle cx="120" cy="118" r="18" fill="url(#chromeOrb)" stroke="#2a1b5c" stroke-width="1.2" stroke-opacity=".5"/>
    <ellipse cx="114" cy="111" rx="6" ry="4" fill="#fff" opacity=".9" transform="rotate(-30 114 111)"/>`;

  /* gold sparkle */
  const STAR = 'M100 12 C 108 72 128 92 188 100 C 128 108 108 128 100 188 C 92 128 72 108 12 100 C 72 92 92 72 100 12 Z';
  const spark = `
    <path d="${STAR}" fill="#f4f1fa" stroke="#f4f1fa" stroke-width="22" stroke-linejoin="round" filter="url(#holoShadow)"/>
    <path d="${STAR}" fill="url(#goldFoil)" stroke="#6b4c1e" stroke-width="2" stroke-opacity=".6"/>
    <path d="${STAR}" fill="url(#holoGloss)" opacity=".7"/>
    <path d="M100 40 C 104 76 112 90 132 98" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;

  // w: width as a fraction of the card's width
  const LIST = {
    hny: { label: 'Happy New Year', vb: [360, 244], w: 0.74, text: { lines: [['Happy', 96], ['New Year', 204]], size: 92 } },
    y2027: { label: '2027', vb: [300, 176], w: 0.44, text: { lines: [['2027', 128]], size: 124 } },
    flower: { label: 'Chrome flower', vb: [240, 320], w: 0.3, body: flower },
    spark: { label: 'Gold sparkle', vb: [200, 200], w: 0.19, body: spark },
  };
  Object.entries(LIST).forEach(([k, s]) => { if (s.text) s.body = lettering(s.text.lines, s.text.size, s.vb[0] / 2); });

  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sprite.setAttribute('aria-hidden', 'true'); sprite.setAttribute('class', 'stk-sprite');
  sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  sprite.innerHTML = `<defs>${DEFS}</defs>` + Object.entries(LIST).map(([k, s]) => `<symbol id="stk-${k}" viewBox="0 0 ${s.vb[0]} ${s.vb[1]}" overflow="visible">${s.body}</symbol>`).join('');
  document.body.prepend(sprite);

  window.STICKERS = {
    LIST, HOLO,
    svg: k => `<svg viewBox="0 0 ${LIST[k].vb[0]} ${LIST[k].vb[1]}" aria-hidden="true" focusable="false"><use href="#stk-${k}"/></svg>`,
    standalone: k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LIST[k].vb[0]} ${LIST[k].vb[1]}" width="${LIST[k].vb[0] * 2}" height="${LIST[k].vb[1] * 2}" overflow="visible"><defs>${DEFS}</defs>${LIST[k].body}</svg>`,
  };
})();
