/* meruw.dev: a little of each project beside its note, in the list of notes.
 *
 * Each one rests until its note is under the pointer, or in the middle of the screen where there is no pointer, and then
 * does what the project does: the flowers become the code, the cat walks its song, the atmospheres part. `go`, from 0 to 1,
 * is how far into its gesture it is. Without scripts the list is just a list.
 */
(function () {
  'use strict';
  const M = window.MERUW, { stand, turn, move, grow, mood, pack, rgb } = M.voxel, { min, max, abs, sin, cos, floor, round, exp, hypot, PI } = Math, night = () => document.documentElement.dataset.now === 'dark';
  const mix = (a, b, k) => a + (b - a) * k, soft = u => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); }, some = (i, k = 1) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); }, ink = c => pack(rgb(c)), light = () => mood(night() ? '#101b33' : '#1c3a63', '#ffffff', 0);
  const PLUM = '#8b62a8', LILAC = '#b9a4d6', ROSE = '#e58aa6', BLUE = '#6f8fd0', PAPER = '#eef1fa', STEM = '#4b7f8c', TINTS = [['violet', '#6474bd'], ['rose', '#b77fa6'], ['daisy', '#eef1fa'], ['dahlia', '#8b62a8'], ['peony', '#c98bb0']];

  // ---- one for each note ----
  const BITS = {
    // a thread in a knot comes undone
    'hard-parts': () => (v, t, go) => {
      const a = ink(ROSE), b = ink(night() ? '#a35a78' : '#b8607f'), k = 1 - soft(go), cx = v.w / 2, cy = v.h * .52, N = 1500;
      for (let i = 0; i < N; i++) { const s = i / N, in_ = soft((s - .1) / .16) * soft((.9 - s) / .16) * k, q = s * PI * 2, x = mix(s * v.w, cx + sin(q * 5 + .4 + sin(t * .5) * .06) * v.w * .25 * (.7 + .3 * sin(q * 2)), in_), y = mix(cy + sin(s * 9 + t * .9) * 4, cy + sin(q * 7 + 1.2) * v.h * .33 * (.75 + .25 * cos(q * 3)), in_), z = sin(q * 11) * 9; for (let j = 0; j < 2; j++) v.dot(x, y + j, z, z < -3.5 && in_ > .5 || j ? b : a); }
    },
    // the versions of a page come out from behind the last one
    lookback: () => (v, t, go) => {
      light(); const u = v.w / 15.5, k = soft(go), base = turn(stand(v.w * .5, v.h * .53, 0, u, .16), 1, .3);
      for (let i = 0; i < 3; i++) {
        const o = i - 1, m = move(base, o * mix(.75, 2.75, k), o * mix(-.5, -.75, k), o * 1.7), flat = (at, size, c) => v.box(m, at, size, c, 1, true); flat([0, 0, -.1], [8.1, 6, .2], i === 2 ? '#8b7fb0' : '#a9a3c4'); flat([0, -.3, .05], [7.8, 5.1, .2], i === 2 ? '#fbfaff' : '#eceaf6'); flat([0, 2.6, .06], [7.8, .72, .2], i === 2 ? LILAC : '#d3c8e6'); for (let q = 0; q < 3; q++) flat([-3.4 + q * .55, 2.6, .2], [.28, .28, .1], '#ffffff');
        if (i === 0) v.box(turn(turn(move(m, -2.1, -.6, 1), 1, .6), 0, .3), [0, 0, 0], [1.6, 1.6, 1.6], '#c9488a');
        if (i === 1) for (let x = 0; x < 4; x++) for (let y = -2; y < 2; y++) if (some(x * 3 + y, 4) > .34) v.box(m, [-3.2 + x * .72, -.2 + y * .72, .3], [.7, .7, .3], '#4a4a6e', 1, true);
        if (i === 2) for (let x = -2; x < 3; x++) { const h = 1.5 + some(x, 7) * 1.2, [kind, c] = TINTS[(x + 5) % 5]; v.box(m, [x * 1.35, -2.7 + h / 2, .4], [.2, h, .2], STEM); M.flower(v, turn(grow(move(m, x * 1.35, -2.6 + h, .5), 1.6), 0, 1.1), kind, c === '#eef1fa' ? '#d9c7ea' : c, 1); }
      }
    },
    // many guesses gather around one
    'all-claude-forecasting-bot': () => (v, t, go) => {
      light(); const k = soft(go), u = v.w / 17, m = turn(stand(v.w * .5, v.h * .86, 0, u, .32), 1, -.42), wide = mix(4.2, 1.35, k); v.box(m, [0, -.15, 0], [14.6, .3, 2.2], PAPER);
      for (let i = -6; i < 7; i++) { const h = .35 + mix(4.6, 8, k) * exp(-i * i / (2 * wide * wide)) * (1 + (1 - k) * .22 * sin(t * 1.3 + i * 1.9)); v.box(m, [i * 1.06, h / 2, 0], [.84, h, 1.2], i ? abs(i) % 2 ? BLUE : '#8c84c9' : ROSE); }
    },
    // the cat gets up and walks along the song
    oniria: () => { let at = 0; return (v, t, go, dt) => {
      light(); at += dt * 6.4 * go; const u = v.h / 6.1, G = 17, s = at * G, home = v.w * .36, ground = v.h - 9, line = x => ground + sin((x + s) * .035) * 2.4, path = ink(ROSE); for (let x = 0; x < v.w; x++) { v.dot(x, line(x), 0, path); if (M.grain[((x + s | 0) & 63) | 640] > 90) v.dot(x, line(x) + 1, 0, path); }
      for (let i = floor(s / 36) - 1; i * 36 - s < v.w + 20; i++) { const x = i * 36 + some(i) * 18 - s, h = 20 + some(i, 2) * 30, [kind, c] = TINTS[floor(some(i, 4) * 5)], sway = sin(t * .9 + i) * 1.6; for (let q = 0; q < h; q += 4) v.box(stand(x + sway * (q / h) ** 2, line(x) - q - 2, -80, 1, .3), [0, 0, 0], [2, 5, 2], STEM, .6); M.flower(v, move(turn(stand(x + sway, line(x) - h, -78, 14 + some(i, 3) * 8, 1.15), 1, some(i, 5)), 0, .2, 0), kind, c, 1, .6); }
      let hop = 0, bat = 0; for (let i = max(0, floor(s / 92) - 2); i * 92 - s < v.w; i++) { const d = (v.w * .8 + i * 92 - s - home - 14) / G, x = home + 14 + d * G; if (i % 2) { hop = max(hop, abs(d) < 1.9 ? cos(d / 1.9 * PI / 2) : 0); const m = turn(stand(x, line(x) - 3.5, 100, u, .2), 1, .5); v.box(m, [0, 0, 0], [.5, .5, 1.5], '#9a7f8e'); v.box(m, [0, 0, .77], [.34, .34, .06], '#d9c3cb'); } else { bat = max(bat, d < .9 && d > -1.3 ? sin((.9 - d) / 2.2 * PI) : 0); const gone = max(0, -d), far = gone * G * 2.1 * exp(-gone * .12), r = 6.5; if (gone < 5) v.ball(x + 12 + far, line(x) - r + 1 - abs(sin(gone * 1.5)) * 9 * exp(-gone * .5), 140, r * (1 - soft((gone - 3) / 2)), ROSE, '#f5bccb', (x + far * 1.4) / r); } }
      M.cat(v, turn(stand(home, line(home) + 1.5 - hop * u * 1.15, 120, u, .2), 1, -.5), { step: at * PI / 2, sit: 1 - soft(go * 1.6), time: t, hop, bat, gaze: [-.12, .05] });
    }; },
    // atmospheres that begin together, and part
    'butterfly-effect': () => {
      const fly = off => { let [x, y, z] = [2.1 + off, 3.4, 22], out = []; for (let i = 0; i < 9000; i++) { const h = .006, dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - 8 / 3 * z; x += dx * h; y += dy * h; z += dz * h; if (i > 3400) out.push([x, y, z]); } return out; }, [A, B, C] = [0, 1e-3, -2e-3].map(fly), N = A.length, LONG = 2300;
      return (v, t, go) => {
        const k = soft(go), head = floor(LONG + t * 210) % (N - LONG) + LONG, u = v.h / 54, a = sin(t * .4) * .3, c = cos(a), s = sin(a), one = night() ? [226, 222, 244] : [108, 84, 150], tints = [rgb(PLUM), rgb('#5f9fe0'), rgb(ROSE)].map(q => pack(one.map((o, i) => mix(o, q[i], k))));
        [A, B, C].forEach((path, w) => { for (let i = 0; i < LONG; i++) { const at = head - i, p = A[at], q = path[at], x = mix(p[0], q[0], k), y = mix(p[1], q[1], k), z = mix(p[2], q[2], k), px = v.w / 2 + (x * c + y * s) * u * 1.12, py = v.h * .97 - z * u, g = M.grain[(py & 63) << 6 | px & 63] / 255; if (g > 1.05 - (i / LONG) ** 1.5) continue; v.dot(px, py, -i, tints[w]); } });
      };
    },
    // the cat of the channel in its soup
    'catsoup-publisher': () => (v, t, go) => {
      light(); const u = v.h / 7, k = soft(go), m = turn(stand(v.w * .5, v.h - 6, 0, u, .4), 1, -.5), rise = mix(-.1, .55, k) + sin(t * 1.2) * .05, round_ = (y, h, r, c, mild) => { for (let q = 0; q < 4; q++) v.box(turn(m, 1, q * PI / 8), [0, y, 0], [r * 1.9, h, r * .8], c, 1, mild), v.box(turn(m, 1, q * PI / 8), [0, y, 0], [r * .8, h, r * 1.9], c, 1, mild); };
      round_(.15, .3, 1.35, BLUE); round_(.6, .65, 1.95, BLUE); round_(1.2, .7, 2.5, BLUE); round_(1.66, .28, 2.75, '#a9bdf0'); round_(1.78, .1, 2.4, '#efb6c4', true);
      M.cat(v, move(m, -.1, rise - .1, 0), { sit: 1, time: t, reach: k * .25, gaze: [-.1 - .25 * sin(t * .7) * k, .1] });
      for (const [x, z, c] of [[1.6, .7, '#8fb59a'], [.5, 1.8, '#8fb59a'], [-1.3, 1.5, ROSE]]) v.box(turn(m, 1, x), [x, 1.88 + .04 * sin(t * 1.6 + x), z], [.42, .12, .42], c);
      const steam = ink(night() ? '#8d90ad' : '#b7bccf'); for (let i = 0; i < 3; i++) for (let q = 0; q < 26; q++) { const p = q / 26, y = v.h * .36 - p * v.h * .34, x = v.w * (.26 + i * .24) + sin(p * 7 + t * 1.5 + i * 2) * 3; if (some(q + i * 31 + floor(t * 3), 3) > .35 + p * .6) v.dot(x, y, 200, steam); }
    },
    // the eye goes up until the flowers are the code
    flowers4u: () => (v, t, go) => { const k = soft(go); M.bed(v, t, [mix(.62, PI / 2, k), mix(-.62, 0, k)]); },
    // the face on the page of the journal is asked again how it feels
    'cadete-mente': () => { let feel = 1; return (v, t, go, dt) => {
      light(); const u = v.h / 8.2, m = turn(turn(stand(v.w * .5, v.h * .55, 0, u, .18), 1, -.42 + .06 * sin(t * .6)), 2, .05), want = go > .3 ? [1, .35, -.25, -.9, .5][floor(t * .9) % 5] : 1; feel += (want - feel) * min(1, dt * 7);
      v.box(m, [0, 0, -.2], [5.6, 6.8, .5], PLUM); v.box(m, [.12, 0, .12], [5.1, 6.4, .3], '#fbfaff'); for (let y = -2.6; y < 2.8; y += .87) v.box(m, [-2.75, y, .2], [.62, .22, .5], '#d8cfe6');
      for (let y = -4; y < 5; y++) { const w = [3, 5, 7, 9, 9, 9, 7, 5, 3][y + 4]; v.box(m, [.25, 1 + y * .36, .34], [w * .36, .37, .22], '#f2d58e'); } const dot = (x, y, c = '#4a3c56') => v.box(m, [.25 + x * .36, 1 + y * .36, .5], [.37, .37, .12], c), shut = t % 4.3 < .16;
      for (const e of [-1, 1]) { if (!shut) dot(e * 1.6, 1); dot(e * 2.9, -.4, '#efb0aa'); } for (let x = -2; x < 3; x++) dot(x, -1.7 + feel * (x * x - 2) * .42);
      for (let i = 0; i < 3; i++) v.box(m, [.25 - (i === 2 ? .7 : 0), -1.5 - i * .62, .3], [i === 2 ? 2.2 : 3.6, .2, .1], '#cdd3ea');
    }; }
  };

  // ---- beside its note ----
  const touch = matchMedia('(hover: none)').matches, all = [];
  for (const li of document.querySelectorAll('.list li')) {
    const name = li.querySelector('a').getAttribute('href').replace(/\//g, ''), make = BITS[name]; if (!make) continue; const box = document.createElement('div'), paint = make(), one = { li, want: 0, go: 0 }; box.className = 'bit'; li.prepend(box); all.push(one);
    const stage = M.stage(box, { rate: name === 'flowers4u' ? 14 : 20, tall: w => round(w * (name === 'flowers4u' ? .82 : .76)), draw(v, t, dt, still) { one.go = still ? one.want : one.go + (one.want - one.go) * min(1, dt * 3.2); if (abs(one.want - one.go) < .004) one.go = one.want; paint(v, still ? 2 : t, one.go, dt); } });
    one.set = k => { if (one.want === k) return; one.want = k; if (stage.still) stage.again(); }; if (!touch) { li.addEventListener('pointerenter', () => one.set(1)); li.addEventListener('pointerleave', () => one.set(0)); } li.addEventListener('focusin', () => one.set(1)); li.addEventListener('focusout', () => one.set(0));
  }
  if (touch) { let due = 0; const look = () => { due = 0; let best = null, near = innerHeight * .3; for (const o of all) { const r = o.li.getBoundingClientRect(), d = abs(r.top + r.height / 2 - innerHeight * .45); if (d < near) { near = d; best = o; } } for (const o of all) o.set(+(o === best)); }; addEventListener('scroll', () => { due = due || requestAnimationFrame(look); }, { passive: true }); look(); }
})();
