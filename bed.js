/* meruw.dev: a garden that is also a code, for the note about flowers4u and for its place in the list of notes.
 *
 * Every dark square of the code is one of its flowers, block by block; the height of each only shows from the side. Drag to
 * walk around it, or look from above, where it can be scanned: it opens flowers.meruw.dev.
 */
(function () {
  'use strict';
  const M = window.MERUW, { stand, turn, move, grow, mood } = M.voxel, { min, max, sin, PI, floor } = Math, box = document.querySelector('.garden'), button = document.querySelector('.above');
  const CODE = 'juikf a7yo1 el7j1 ekfvh ejj31 a6kox jvfy7 1uyo a7wzy 4syta hcbrv zxwp 6ufz5 eow82 c452z et9kd dd2pg 2lu8 jujip a5r83 ejbp0 ejt1f eik5p a69yp jvy15'.split(' ').map(r => parseInt(r, 36).toString(2).padStart(25, '0'));
  const some = (x, y, k) => { const s = sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - floor(s); }, KINDS = [['rose', '#97487e'], ['violet', '#4f56a6'], ['peony', '#9a5488'], ['dahlia', '#66408a'], ['daisy', '#6663a3']], flowers = [];
  CODE.forEach((r, y) => [...r].forEach((d, x) => { if (d === '1') { const bed = KINDS[floor((sin(x * .31 + 1) + sin(y * .27) + some(x, y, 1) * .9 + 2) * 1.1) % 5]; flowers.push({ x: x - 12, z: y - 12, kind: bed[0], colour: bed[1], tall: 1.5 + 1.1 * (1 + sin(x * .42) * sin(y * .37 + 1)) + some(x, y, 2) * .9, phase: some(x, y, 3) * 6 }); } }));
  // painted on v as it is seen from `view`: how high the eye is, and how far around
  M.bed = (v, t, view) => {
    mood(document.documentElement.dataset.now === 'dark' ? '#101b33' : '#1c3a63', '#ffffff', 0); const high = max(0, sin(view[0]) - .58) / .42, near = min(v.w / 46, v.h / 31), far = floor(min(v.w / 31, v.h / 31)), u = near + (far - near) * high * high, m = turn(stand(v.w / 2, v.h * (.5 + .015 * (1 - high)), 0, u, view[0]), 1, view[1]), wind = 1 - high;
    v.box(m, [0, -.2, 0], [31, .4, 31], '#e9edf9'); v.box(m, [0, -.5, 0], [31.8, .5, 31.8], '#a99ad0');
    if (high < .3) M.cat(v, turn(grow(move(m, -7.5, 0, 13.9), .62), 1, -.5), { sit: 1, time: t, gaze: [-.5, .3] });      // it is gone when the code is read
    for (const f of flowers) { const p = move(m, f.x, 0, f.z), lean = wind * (sin(t * 1.1 + f.phase * .3 + f.x * .3) * .05), top = turn(p, 2, lean); v.box(top, [0, (f.tall - .4) / 2, 0], [.16, f.tall - .4, .16], '#527f7a'); if (high < .97) v.box(turn(move(top, 0, f.tall * .45, 0), 1, f.phase), [.26, 0, 0], [.42, .12, .24], '#6f9f92'); M.flower(v, grow(move(top, 0, f.tall, 0), 1 + .1 * high, 1, 1 + .1 * high), f.kind, f.colour, 1, 1, true); }
  };
  if (!box) return;

  const SIDE = [.62, -.62], TOP = [PI / 2, 0], ease = u => u * u * (3 - 2 * u); let view = SIDE.slice(), from = null, to = null, since = 0, above = false, drag = null;
  const stage = M.stage(box, { rate: 24, tall: w => min(330, Math.round(w * (w < 260 ? 1.08 : .74)), max(200, document.documentElement.clientHeight / 2 - 70 | 0)), draw(v, t, dt, still) {
    if (to) { since += still ? 9 : dt / 1.5; const k = ease(min(1, since)); view = from.map((a, i) => a + (to[i] - a) * k); if (since >= 1) to = null; }
    M.bed(v, t, view);
  } });
  const say = () => { button.textContent = above ? 'Back to the garden' : 'Look from above'; };
  function go(up) { above = up; from = [view[0], ((view[1] + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI]; to = up ? [TOP[0], Math.round(from[1] / (PI / 2)) * PI / 2] : SIDE; since = 0; say(); if (stage.still) stage.again(); }
  button.addEventListener('click', () => go(!above)); say();
  stage.cv.style.cursor = 'grab'; stage.cv.style.touchAction = 'pan-y'; stage.cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, ...view]; to = null; stage.cv.setPointerCapture(e.pointerId); });
  stage.cv.addEventListener('pointermove', e => { if (!drag) return; view = [max(.3, min(PI / 2, drag[2] + (e.clientY - drag[1]) * .006)), drag[3] + (e.clientX - drag[0]) * .008]; above = view[0] > 1.5; say(); if (stage.still) stage.again(); }); for (const n of ['pointerup', 'pointercancel']) stage.cv.addEventListener(n, () => { drag = null; });
})();
