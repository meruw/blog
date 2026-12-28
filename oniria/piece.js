/* meruw.dev: a bar of drums that a cat walks along, for the note about Oniria.
 *
 * Sixteen steps and three sounds. As in the game, a kick lays a log to hop over, a snare a ball of yarn to bat, and a
 * hi-hat a butterfly to swat at. The cat walks from the start; the sound waits until it is asked for.
 */
(function () {
  'use strict';
  const M = window.MERUW, { stand, turn, move, mood } = M.voxel, { min, max, abs, sin, cos, floor, exp, PI } = Math, box = document.querySelector('.walk'), rows = [...document.querySelectorAll('.bar tbody tr')], play = document.querySelector('.play'), STEPS = 16, STEP = 60 / 104 / 4, GAP = 17;
  const bar = ['x.....x.x.......', '....x.......x...', '..x...x...x...xx'].map(r => [...r].map(c => c === 'x')), cells = rows.map((r, lane) => [...Array(STEPS)].map((_, i) => { const td = document.createElement('td'), b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${r.dataset.sound}, step ${i + 1}`); b.setAttribute('aria-pressed', String(bar[lane][i])); b.addEventListener('click', () => { bar[lane][i] = !bar[lane][i]; b.setAttribute('aria-pressed', String(bar[lane][i])); if (sound && !on) hit(lane, i, sound.currentTime); if (stage.still) stage.again(); }); td.append(b); r.append(td); return b; }));

  // ---- the sounds ----
  let sound = null, out = null, on = false, began = 0, sent = 0; const NOTES = [0, 2, 4, 7, 9, 12, 14, 16], tone = (f, at, long, loud, kind = 'sine', slide = 1) => { const o = sound.createOscillator(), g = sound.createGain(); o.type = kind; o.frequency.setValueAtTime(f, at); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, at + .11); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + long); o.connect(g).connect(out); o.start(at); o.stop(at + long + .02); };
  function hiss(at, long, loud, low) { const n = sound.createBufferSource(), f = sound.createBiquadFilter(), g = sound.createGain(), b = sound.createBuffer(1, sound.sampleRate * long, sound.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * exp(-5 * i / d.length); n.buffer = b; f.type = 'highpass'; f.frequency.value = low; g.gain.value = loud; n.connect(f).connect(g).connect(out); n.start(at); }
  function hit(lane, i, at) { const f = 261.63 * 2 ** (NOTES[(i * 3 + lane * 2) % 8] / 12); if (lane === 0) { tone(150, at, .26, .8, 'sine', .3); tone(i < 8 ? 65.4 : 49, at, .5, .28, 'triangle'); } else if (lane === 1) { hiss(at, .16, .22, 1400); tone(210, at, .12, .3, 'triangle', .7); tone(f, at, .9, .16); } else { hiss(at, .05, .1, 7000); tone(f * 2, at, .7, .07); tone(f * 4, at, .25, .02); } }
  const now = t => on ? max(0, sound.currentTime - began) : t;
  function feed() { if (!on) return; const ahead = floor((sound.currentTime - began + .15) / STEP); for (; sent <= ahead; sent++) for (let lane = 0; lane < 3; lane++) if (bar[lane][sent % STEPS]) hit(lane, sent, began + sent * STEP); setTimeout(feed, 40); }
  play.addEventListener('click', () => {
    if (on) { on = false; out.gain.setTargetAtTime(0, sound.currentTime, .03); play.textContent = 'Play with sound'; return; } sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); out = sound.createGain(); out.gain.value = .5; out.connect(sound.destination); began = sound.currentTime + .1; sent = 0; on = true; play.textContent = 'Stop'; feed();
  });

  // ---- the walk ----
  let last = 0, lit = -1; const day = { fur: '#22314f', log: '#9a7f8e', end: '#d9c3cb', yarn: '#e58aa6', band: '#f5bccb', wing: '#6fa8dc', path: '#e58aa6', stem: '#4b7f8c' }, night = { ...day, fur: '#b9c6e4', wing: '#7db8ea' }, soft = u => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); };
  const FLOWERS = ['daisy', 'violet', 'rose', 'dahlia', 'peony', 'lavender'], TINTS = { rose: '#b77fa6', daisy: '#eef1fa', lavender: '#7d7fc4', peony: '#c98bb0', dahlia: '#8b62a8', violet: '#6474bd' }, some = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
  const stage = M.stage(box, { tall: w => w < 260 ? 110 : 128, draw(v, t, dt, still) {
    const dark = document.documentElement.dataset.now === 'dark', c = dark ? night : day, time = last = now(t), at = still ? 1.2 : time / STEP, home = v.w < 260 ? 44 : 96, ground = v.h - 14, u = v.w < 260 ? 11 : 13.5; mood(dark ? '#101b33' : '#1c3a63', '#ffffff', 0); const line = x => ground + sin((x + at * GAP) * .013) * 3;
    for (let x = 0; x < v.w; x++) { const y = line(x), k = M.voxel.pack(M.voxel.rgb(c.path)); v.dot(x, y, 0, k); if (M.grain[((x + at * GAP | 0) & 63) | 640] > 90) v.dot(x, y + 1, 0, k); }
    const slow = at * GAP; for (let i = floor((slow - 40) / 31); i * 31 - slow < v.w + 30; i++) { const x = i * 31 + some(i, 1) * 22 - slow, h = 22 + some(i, 2) * 44, s = 15 + some(i, 3) * 11, kind = FLOWERS[floor(some(i, 4) * 6)], sway = sin(t * .9 + i) * 2; for (let q = 0; q < h; q += 4) v.box(stand(x + sway * (q / h) ** 2, line(x) - q - 2, -80, 1, .3), [0, 0, 0], [2, 5, 2], c.stem, .6); M.flower(v, move(turn(stand(x + sway, line(x) - h, -78, s, kind === 'lavender' ? .25 : 1.15), 1, some(i, 5)), 0, kind === 'lavender' ? 1.1 : .2, 0), kind, TINTS[kind], 1, .6); }
    let hop = 0, bat = 0, reach = 0; for (let i = floor(at) - 6; i < at + v.w / GAP + 1; i++) { if (i < 0) continue; const s = i % STEPS, d = i - at, x = home + 14 + d * GAP;      // d: how many steps are left until the cat gets there
      if (bar[0][s]) { hop = max(hop, abs(d) < 1.9 ? cos(d / 1.9 * PI / 2) : 0); const m = turn(stand(x, line(x) - 3.5, 100, u, .2), 1, .5); v.box(m, [0, 0, 0], [.5, .5, 1.5], c.log); v.box(m, [0, 0, .77], [.34, .34, .06], c.end); v.box(m, [.05, .3, -.3], [.16, .16, .16], c.stem); }
      if (bar[1][s]) { bat = max(bat, d < .9 && d > -1.3 ? sin((.9 - d) / 2.2 * PI) : 0); const gone = max(0, -d), far = gone * GAP * 2.1 * exp(-gone * .12), r = 6.5; if (gone < 5) v.ball(x + 12 + far, line(x) - r + 1 - abs(sin(gone * 1.5)) * 9 * exp(-gone * .5), 140, r * (1 - soft((gone - 3) / 2)), c.yarn, c.band, (x + far * 1.4) / r); }
      if (bar[2][s]) { reach = max(reach, d < 1 && d > -1 ? cos(d * PI / 2) : 0); const gone = max(0, -d), y = line(x) - u * 4 - gone * 9 + sin(t * 5 + i) * 2, flap = .35 + .55 * sin(t * 15 + i * 2), m = turn(turn(stand(x + 10 + gone * GAP * 1.25, y, 150, 5, .5), 1, .9), 0, .5); v.box(m, [0, 0, 0], [.3, .3, 1.7], c.fur); for (const e of [-1, 1]) { const w = turn(m, 2, e * flap); v.box(w, [e * 1.05, 0, .35], [1.9, .2, 1.4], c.wing); v.box(w, [e * .75, 0, -.8], [1.3, .2, 1], c.wing); } } }
    M.cat(v, turn(stand(home, line(home) + 1.5 - hop * u * 1.15, 120, u, .2), 1, -.5), { step: at * PI / 2, time: t, hop, bat, reach, gaze: [-.12, .05] });
    const n = floor(at) % STEPS; if (n !== lit) { for (const r of cells) { if (r[lit]) r[lit].classList.remove('now'); r[n].classList.add('now'); } lit = n; }
  } });
})();
