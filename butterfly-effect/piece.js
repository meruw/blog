/* meruw.dev: how long a forecast lasts, for the note about Butterfly Effect.
 *
 * For each of twelve initial differences, from a tenth to a trillionth, a group of atmospheres follows the equations of
 * Lorenz until they part. The bars are how long that takes, on average over 24 beginnings; choosing one draws the
 * atmospheres of the beginning closest to its average, one line each.
 */
(function () {
  'use strict';
  const M = window.MERUW, { min, max, abs, floor, round } = Math, box = document.querySelector('.forecast'), bars = document.querySelector('.horizon'), said = document.querySelector('.said'), MANY = 40, H = .01, LONG = 45, STEPS = LONG / H, KEEP = 5;
  const slope = (p, o) => { o[0] = 10 * (p[1] - p[0]); o[1] = p[0] * (28 - p[2]) - p[1]; o[2] = p[0] * p[1] - 8 / 3 * p[2]; return o; }, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], d = [0, 0, 0], q = [0, 0, 0];
  function step(p) { slope(p, a); for (let i = 0; i < 3; i++) q[i] = p[i] + a[i] * H / 2; slope(q, b); for (let i = 0; i < 3; i++) q[i] = p[i] + b[i] * H / 2; slope(q, c); for (let i = 0; i < 3; i++) q[i] = p[i] + c[i] * H; slope(q, d); for (let i = 0; i < 3; i++) p[i] += H / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]); }
  const start = [1, 1, 25]; for (let i = 0; i < 2500; i++) step(start);
  // how long two of them stay together, on average over many beginnings, and the beginning closest to that average
  const starts = Array.from({ length: 24 }, () => { for (let i = 0; i < 700; i++) step(start); return start.slice(); }), pair = (from, k) => { const p = from.slice(), o = from.slice(); o[0] += 10 ** -k; for (let n = 0; n < STEPS; n++) { if (abs(p[0] - o[0]) > 5) return n * H; step(p); step(o); } return LONG; };
  function run(k) { const each = starts.map(s => pair(s, k)), mean = each.reduce((s, x) => s + x, 0) / each.length, start = starts[each.reduce((best, x, i) => abs(x - mean) < abs(each[best] - mean) ? i : best, 0)]; const all = Array.from({ length: MANY }, (_, i) => [start[0] + 10 ** -k * (i / (MANY - 1) - .5), start[1], start[2]]), lines = all.map(() => new Float32Array(STEPS / KEEP + 1)); let parted = 0; for (let n = 0; n <= STEPS; n++) { if (n % KEEP === 0) all.forEach((p, i) => { lines[i][n / KEEP] = p[0]; }); if (!parted) { let lo = 1e9, hi = -1e9; for (const p of all) { lo = min(lo, p[0]); hi = max(hi, p[0]); } if (hi - lo > 5) parted = n * H; } for (const p of all) step(p); } return { lines, parted: parted || LONG, mean }; }
  const runs = Array.from({ length: 12 }, (_, i) => run(i + 1)); let at = 5, drawn = 0; const words = ['a tenth', 'a hundredth', 'a thousandth', 'a ten-thousandth', 'a hundred-thousandth', 'a millionth', 'a ten-millionth', 'a hundred-millionth', 'a billionth', 'a ten-billionth', 'a hundred-billionth', 'a trillionth'];
  const mix = (p, r, k) => p.map((v, i) => v + (r[i] - v) * k), { rgb, pack } = M.voxel;
  const stage = M.stage(box, { rate: 30, tall: w => w < 260 ? 90 : 120, draw(v, t, dt, still) {
    const dark = document.documentElement.dataset.now === 'dark', ends = (dark ? ['#7596c8', '#ecebf2', '#e58aa6'] : ['#234c71', '#8b62a8', '#e58aa6']).map(rgb), { lines, parted } = runs[at], mid = v.h / 2, z = v.h / 46; drawn = still ? 1 : min(1, drawn + dt / 2.6); const to = v.w * drawn;
    for (let i = 0; i < MANY; i++) { const k = i / (MANY - 1), ink = pack(k < .5 ? mix(ends[0], ends[1], k * 2) : mix(ends[1], ends[2], k * 2 - 1)); let was = null; for (let x = 0; x < to; x++) { const y = round(mid - lines[i][floor(x / v.w * STEPS / KEEP)] * z); if (was === null) was = y; const s = y < was ? 1 : -1; for (let j = y; ; j += s) { if (M.grain[(j & 63) << 6 | (x + i * 7) & 63] > (parted / LONG * v.w > x ? 120 : 150)) v.dot(x, j, i, ink); if (j === was) break; } was = y; } }
    const x = round(parted / LONG * v.w); if (x < to) for (let y = 0; y < v.h; y += 3) v.dot(x, y, 99, pack(rgb(dark ? '#ecebf2' : '#161616')));
  } });
  const buttons = runs.map((r, i) => { const o = document.createElement('button'), f = document.createElement('i'), n = document.createElement('small'); o.type = 'button'; f.style.height = `calc((100% - 1.7rem) * ${r.mean / runs[11].mean})`; n.innerHTML = `10<sup>−${i + 1}</sup>`; o.append(f, n); o.setAttribute('aria-label', `A difference of ${words[i]}: together for ${r.mean.toFixed(1)}`); o.addEventListener('click', () => pick(i)); bars.append(o); return o; });
  function pick(i) { at = i; drawn = 0; buttons.forEach((o, n) => o.setAttribute('aria-pressed', String(n === i))); said.textContent = `Starting ${words[i]} apart, they stay together for about ${runs[i].mean.toFixed(1)} units of time.`; if (stage.still) stage.again(); } pick(5);
})();
