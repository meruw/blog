/* meruw.dev: the notes by day.
 *
 * Every square is a commit, piled up on the day it was made, read from the histories of the projects by mkblog.py. The rose
 * ones have a story in the entry about what was hard, and lead to it. A note in the list lights up the squares of its project.
 * Without this script the list says the same.
 */
(function () {
  'use strict';
  const DAYS = '20260905ff 20260907ff 20260912f 20260913fff 20260914fff 20260915fffff 20260916fffffffff 20260918fffff 20260925fffff 20260926ffffffffffffffff 20260927fffffffffff 20261003fffffffffffffff 20261004ffffffff 20261008fffff 20261011fffff 20261012ffff 20261014fffffffffffff 20261017fffffffffff 20261018fffffffff 20261019fff 20261020ffff 20261022fffffffff 20261023fff 20261024ff 20261030ffffffffffffffffffff 20261101ffffff 20261104ffffpppppppppp 20261105ppppppppppppppppppppppppppp 20261106ppppptt 20261107pppttttt 20261109bbbbbbbbbbbbbbbbbbbppppppp 20261110bbbbbb 20261112pppppppppp 20261113ooooooooooooooooopp 20261114ffff 20261115ffffffffff 20261116ffffffffffffffffffffffffffffffff 20261117fffff 20261119fff 20261130mssssssss 20261201oo 20261202oooooo 20261204mm 20261205oooooommmmss 20261206fffffb 20261207m 20261218f 20261221ooooommmmmssssss 20261222ooooo 20261224ffff 20261225lllllllls 20261226lllllllllllllllssss 20261227oopltsss 20261228ssssssssss', TOLD = [{"day": "2026-11-09", "n": 12, "id": "chaos-is-not-music", "title": "Chaos is not music"}, {"day": "2026-11-13", "n": 8, "id": "the-thread-that-never-woke-up", "title": "The thread that never woke up"}, {"day": "2026-11-13", "n": 18, "id": "videos-that-arrived-empty", "title": "Videos that arrived empty"}, {"day": "2026-11-14", "n": 0, "id": "moving-the-wind", "title": "Moving the wind"}, {"day": "2026-11-16", "n": 5, "id": "a-stutter-i-could-not-see", "title": "A stutter I could not see from my desk"}, {"day": "2026-11-16", "n": 16, "id": "the-flicker-that-hid", "title": "The flicker that hid"}, {"day": "2026-12-04", "n": 0, "id": "throwing-away-good-answers", "title": "Throwing away good answers"}, {"day": "2026-12-05", "n": 2, "id": "real-songs", "title": "Real songs"}, {"day": "2026-12-22", "n": 0, "id": "too-quiet", "title": "Too quiet"}, {"day": "2026-12-24", "n": 0, "id": "one-name", "title": "One name took the garden down"}, {"day": "2026-12-25", "n": 5, "id": "one-picture-in-sixty", "title": "One picture in sixty"}], NAMES = {"f": "flowers4u", "o": "Oniria", "b": "Butterfly Effect", "l": "Lookback", "p": "CATsoup Publisher", "t": "CATsoup Trends", "m": "Forecasting bot", "s": "this site"}, box = document.querySelector('.days'); if (!box) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, cv = document.createElement('canvas'), g = cv.getContext('2d'), line = document.createElement('p'), DAY = 864e5, MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], ROSE = '#e58aa6', { min, max, floor, round, abs } = Math;
  const days = DAYS.split(' ').map(q => ({ at: Date.UTC(+q.slice(0, 4), q.slice(4, 6) - 1, +q.slice(6, 8)), made: q.slice(8) })), last = days[days.length - 1].at, first = days[0].at, MOST = max(...days.map(d => d.made.length));
  for (const s of TOLD) { const d = days.find(q => q.at === Date.parse(s.day)); (d.told = d.told || {})[s.n] = s; }
  let pitch = 5, unit = 1, cols = 0, lit = null, near = null, t0 = 0, raf = 0; line.className = 'when'; cv.setAttribute('aria-hidden', 'true'); box.append(cv, line);
  const col = d => cols - 1 - round((last - d.at) / DAY), mix = (a, b, k) => `rgb(${[0, 1, 2].map(i => round(a[i] + (b[i] - a[i]) * k))})`, rgb = c => (c = c.trim(), [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

  function fit() {
    const k = devicePixelRatio || 1, w = box.clientWidth, need = round((last - first) / DAY) + 1; pitch = max(2, min(round(5 * k), floor(w * k / need))); unit = pitch / k; cols = floor(w * k / pitch); cv.width = cols * pitch; cv.height = MOST * pitch; cv.style.width = cv.width / k + 'px'; cv.style.height = cv.height / k + 'px'; say(); draw();
  }
  function draw(ms) {
    const css = getComputedStyle(box), ink = rgb(css.getPropertyValue('--ink')), paper = rgb(css.getPropertyValue('--paper')), rest = mix(paper, ink, .3), faint = mix(paper, ink, .12), full = mix(paper, ink, .72), side = max(1, pitch - max(1, round(pitch * .2))), run = still || !t0 ? 9 : (ms - t0) / 1000; g.clearRect(0, 0, cv.width, cv.height);
    for (const d of days) {
      const x = col(d); if (x < 0) continue; const up = (run - x / cols * .9) * 46;
      for (let i = 0; i < d.made.length && i < up; i++) { const s = d.told && d.told[i], mine = lit === '*' ? s : lit === d.made[i]; g.fillStyle = s && (!lit || mine) ? ROSE : lit ? mine ? full : faint : rest; g.fillRect(x * pitch, cv.height - (i + 1) * pitch, side, side); if (s && s === near) { g.fillStyle = `rgb(${ink})`; g.fillRect(x * pitch, cv.height - (i + 1) * pitch, side, side); } }
    }
    raf = !still && t0 && run < 1.7 ? requestAnimationFrame(draw) : 0;
  }
  const again = () => { if (!raf) draw(performance.now()); };

  // ---- the line under it: the months, or the day somebody points at ----
  function say(d, s) {
    line.textContent = ''; if (!d) { const a = new Date(first); for (let q = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), 1); q <= last; q = Date.UTC(new Date(q).getUTCFullYear(), new Date(q).getUTCMonth() + 1, 1)) { const x = col({ at: q }), m = document.createElement('span'); m.textContent = MONTH[new Date(q).getUTCMonth()]; m.style.left = max(0, x) * unit + 'px'; line.append(m); } return; }
    const c = {}, w = document.createElement(s ? 'a' : 'span'), day = new Date(d.at), date = `${MONTH[day.getUTCMonth()]} ${day.getUTCDate()}`; for (const q of d.made) c[q] = (c[q] || 0) + 1; w.textContent = s ? `${date}. ${s.title}` : `${date}. ` + Object.keys(c).sort((a, b) => c[b] - c[a]).map(q => `${NAMES[q]} ${c[q]}`).join(', '); if (s) w.href = 'hard-parts/#' + s.id;
    line.append(w); w.style.left = max(0, min(col(d) * unit, box.clientWidth - w.offsetWidth)) + 'px';
  }
  function find(e) {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.x) / unit, y = (r.bottom - e.clientY) / unit, wide = e.pointerType === 'mouse' ? 1.6 : 4; let d = null, s = null, close = 1e9;
    for (const q of days) { const c = col(q), far = abs(c + .5 - x); if (far < wide && far < close) { close = far; d = q; } } close = e.pointerType === 'mouse' ? 2.6 : 6;
    for (const q of days) for (const i in q.told || {}) { const far = Math.hypot(col(q) + .5 - x, +i + .5 - y); if (far < close) { close = far; d = q; s = q.told[i]; } } return [d, s];
  }
  let shown = null; const show = (d, s) => { if (shown === d && near === s) return; shown = d; near = s; cv.style.cursor = s ? 'pointer' : ''; say(d, s); again(); };
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') show(...find(e)); }); box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') show(null, null); });
  cv.addEventListener('click', e => { const [d, s] = find(e); if (s && (e.pointerType === 'mouse' || s === near)) location.href = 'hard-parts/#' + s.id; else show(d, s); });

  for (const li of document.querySelectorAll('[data-of]')) { const on = q => () => { lit = q; again(); }; li.addEventListener('pointerenter', on(li.dataset.of)); li.addEventListener('pointerleave', on(null)); li.addEventListener('focusin', on(li.dataset.of)); li.addEventListener('focusout', on(null)); }
  addEventListener('light', () => requestAnimationFrame(again)); new ResizeObserver(fit).observe(box); fit(); if (!still) { t0 = performance.now(); draw(t0); }
})();
