/* 12ish — visit stats (Google Analytics 4), opt-in.
   Nothing loads until the visitor taps Allow; the choice is kept in localStorage and can be changed from the
   footer. Only page names and a handful of actions (with the drink id) are sent. Every URL is stripped of its
   ?query and #hash first, so a card's note, names and stickers (which travel after the #) never leave the page.
   Stats stay off for file:// and ?qa test runs — events are logged to window.__stats there instead. */
(() => {
  const ID = 'G-E5JEJ7GZZ4', KEY = 'xsc2:pref:stats';
  const live = /^https?:$/.test(location.protocol) && !/[?&]qa/.test(location.search);
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const put = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const clean = () => location.origin + location.pathname; // never the #card payload
  let loaded = false, queue = [];

  function load() {
    if (loaded || !live) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('set', { page_location: clean() });
    gtag('config', ID, { send_page_view: false, page_location: clean(), allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    queue.forEach(([n, p]) => send(n, p)); queue = [];
  }
  function send(name, params) { gtag('set', { page_location: clean() }); gtag('event', name, { ...params, page_location: clean() }); }

  function track(name, params = {}) {
    if (!live) { (window.__stats = window.__stats || []).push([name, params]); return; }
    const c = get();
    if (c === 'yes') { load(); send(name, params); }
    else if (c === null && queue.length < 30) queue.push([name, params]); // held until they choose; dropped on "No thanks"
  }
  function clearCookies() {
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga/.test(n)).forEach(n => {
      [location.hostname, '.' + location.hostname.split('.').slice(-2).join('.')].forEach(d => {
        document.cookie = `${n}=; Max-Age=0; path=/; domain=${d}`; }); document.cookie = `${n}=; Max-Age=0; path=/`; });
  }
  function choose(v) {
    put(v); ask.hidden = true; syncPref();
    if (v === 'yes') load(); else { queue = []; clearCookies(); if (loaded) location.reload(); }
  }

  const ask = document.getElementById('statsAsk'), pref = document.getElementById('statsPref');
  function syncPref() { if (pref) pref.textContent = get() === 'yes' ? 'Visit stats: on' : 'Visit stats: off'; }
  if (ask) {
    document.getElementById('statsYes').onclick = () => choose('yes');
    document.getElementById('statsNo').onclick = () => choose('no');
    ask.hidden = get() !== null;
  }
  if (pref) pref.onclick = () => choose(get() === 'yes' ? 'no' : 'yes');
  syncPref();
  if (get() === 'yes') load();

  window.stats = { track };
})();
