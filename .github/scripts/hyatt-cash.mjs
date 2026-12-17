// Monthly: typical Google Hotels price for 2 adults + 2 children (11, 9),
// for the next two MIS breaks, via SerpApi (free plan: 250 searches/month).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KEY = process.env.SERPAPI_KEY;
if (!KEY) { console.error('SERPAPI_KEY secret is missing'); process.exit(1); }

const NIGHTS = 5;
const WINDOWS = [
  ['ski', '2027-02-13'], ['spring', '2027-03-20'], ['summer', '2027-06-30'],
  ['fall', '2027-10-23'], ['winter', '2027-12-23'],
];
const today = new Date().toISOString().slice(0, 10);
const next = WINDOWS.filter(([, d]) => d > today).slice(0, 2);
const ONLY = (process.env.ONLY || '').split(',').map(x => x.trim()).filter(Boolean);
const DEBUG = ONLY.length > 0; // test run: only these hotels, first window, writes hyatt/cash-debug.json
const hotels = JSON.parse(readFileSync('hyatt/cash-hotels.json', 'utf8')).filter(h => !DEBUG || ONLY.includes(h.c));
const debug = [];
const out = existsSync('hyatt/cash.json') ? JSON.parse(readFileSync('hyatt/cash.json', 'utf8')) : { windows: {} };
out.windows ||= {};

const addDays = (iso, n) => { const t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const words = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !['hotel', 'resort', 'spa', 'and', 'the', 'hyatt'].includes(w));
const score = (a, b) => { const A = words(a), B = new Set(words(b)); return A.length ? A.filter(w => B.has(w)).length / A.length : 0; };
const perNight = p => {
  const t = p?.total_rate?.extracted_lowest, r = p?.rate_per_night?.extracted_lowest;
  return t ? Math.round(t / NIGHTS) : (r ? Math.round(r) : null);
};

// Name of the cheapest room Google lists for 4 guests (to tell a suite from a normal room).
const roomName = p => {
  let best = null;
  for (const f of p?.featured_prices || []) for (const r of f.rooms || []) {
    const v = r.total_rate?.extracted_lowest ?? r.rate_per_night?.extracted_lowest;
    if (v && r.name && (!best || v < best[0])) best = [v, r.name];
  }
  return best ? best[1].slice(0, 80) : '';
};

let calls = 0;
for (const [key, start] of (DEBUG ? next.slice(0, 1) : next)) {
  const prices = {};
  for (const h of hotels) {
    const u = new URL('https://serpapi.com/search.json');
    Object.entries({
      engine: 'google_hotels', q: h.q, check_in_date: start, check_out_date: addDays(start, NIGHTS),
      adults: 2, children: 2, children_ages: '11,9', currency: 'EUR', gl: 'de', hl: 'en', api_key: KEY,
    }).forEach(([k, v]) => u.searchParams.set(k, v));
    calls++;
    try {
      const r = await fetch(u);
      const d = await r.json();
      if (d.error) { console.log(h.c, 'error:', d.error); continue; }
      let best = null;
      if (Array.isArray(d.properties)) {
        best = d.properties.map(p => [score(h.n, p.name || ''), p]).sort((a, b) => b[0] - a[0])[0];
        best = best && best[0] >= 0.5 ? best[1] : null;
      } else if (d.name && score(h.n, d.name) >= 0.5) best = d;
      const v = perNight(best);
      if (DEBUG) debug.push({
        c: h.c, q: h.q, kind: Array.isArray(d.properties) ? 'list' : (d.name ? 'details' : 'other'),
        top: Array.isArray(d.properties) ? d.properties.slice(0, 5).map(p => [p.name, +score(h.n, p.name || '').toFixed(2), p.rate_per_night?.extracted_lowest, p.total_rate?.extracted_lowest]) : null,
        room: roomName(d), name: d.name, rate: d.rate_per_night, total: d.total_rate, currency: d.search_parameters?.currency, keys: Object.keys(d).slice(0, 25), v,
      });
      if (v) prices[h.c] = [v, roomName(best)];
      console.log(key, h.c, v ?? 'no match');
    } catch (e) { console.log(h.c, 'failed:', e.message); }
  }
  out.windows[key] = { checked: today, nights: NIGHTS, prices };
}
if (DEBUG) writeFileSync('hyatt/cash-debug.json', JSON.stringify(debug, null, 1));
else { out.t = new Date().toISOString(); writeFileSync('hyatt/cash.json', JSON.stringify(out)); }
console.log('searches used:', calls);
