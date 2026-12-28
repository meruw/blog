/* meruw.dev: two screens of Cadete Mente, for the note about it.
 *
 * Rebuilt for the browser from the layout of the app (register an entry, the diary and the summary of a pupil), in English
 * and with invented entries. The rules work like those of the app, over a short list of English words. Nothing written here
 * is stored or sent.
 */
(function () {
  'use strict';
  const app = document.querySelector('.cadete'), $ = q => app.querySelector(q), KINDS = {
    Happiness: 'happy cheerful glad excited motivated enthusiastic grateful proud joyful', Sadness: 'sad cried cry crying depressed discouraged unmotivated empty', Anger: 'angry annoyed furious irritated frustrated mad upset', Fear: 'fear scared afraid terrified insecure frightened',
    Anxiety: 'anxiety anxious stress stressed worried nervous distressed', Calm: 'calm relaxed peaceful', Loneliness: 'alone lonely misunderstood isolated',
  }, EMOTION = new Map(Object.entries(KINDS).flatMap(([k, w]) => w.split(' ').map(x => [x, k]))), COLOUR = { Happiness: '#006400', Calm: '#006400', Anxiety: '#FFC107', Loneliness: '#FFC107', Sadness: '#F44336', Anger: '#F44336', Fear: '#F44336' }, NONE = 'Unclassified';
  const GOOD = new Set((KINDS.Happiness + ' ' + KINDS.Calm + ' loved supported confident good great').split(' ')), BAD = new Set((KINDS.Sadness + ' ' + KINDS.Anger + ' ' + KINDS.Fear + ' ' + KINDS.Anxiety + ' tired bored ignored rejected guilty confused').split(' ')), SMALL = new Set('the and but for with was were had has have not all you your his her its our their they them she him that this there then than when what who because from about into out off too very just today yesterday day felt feel feels feeling did does got get went how some any one can could would will more much are been also after before while over again like'.split(' '));
  const PHRASES = { 5: ['How good to see you this happy! 🌟', 'Keep enjoying your day. 😊', 'Your good mood is catching. ✨'], 4: ['Glad you are well! 😄', 'Keep it up, you are doing great! 💪', 'Enjoy the rest of the day! 🌞'], 3: ['Thank you for sharing how you feel. 🤗', 'It is fine to have neutral days. 🌀', 'Everything adds up, keep going. 🔄'], 2: ['Remember that it is okay not to be okay. 💛', 'Tomorrow can be a better day. 🌈', 'Talking helps, count on me. 🫂'], 1: ['You are not alone, we are here for you. 🫂', 'It is brave of you to share this. 🛡️', 'Take your time, you deserve some calm. 🌿'] };

  // ---- the rules ----
  const words = t => t.toLowerCase().split(/[^\p{L}\p{N}']+/u).filter(Boolean), most = list => { const n = new Map(); for (const w of list) n.set(w, (n.get(w) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1]).map(([w]) => w); };
  const emotion = t => most(words(t).map(w => EMOTION.get(w)).filter(Boolean))[0] || NONE, keys = t => most(words(t).filter(w => w.length > 2 && !SMALL.has(w))).slice(0, 5).join(', ');
  const tone = t => { const w = words(t).filter(x => x.length > 2 && !SMALL.has(x)); return Math.max(-1, Math.min(1, w.reduce((s, x, i) => s + (1 + i / w.length) * (GOOD.has(x) ? 1 : BAD.has(x) ? -1 : 0), 0) / 10)); };      // what is said last weighs more
  const moment = d => { const h = d.getHours(); return h >= 8 && h < 11 ? 'Start of classes' : h >= 11 && h < 13 ? 'After break' : h === 13 ? 'End of classes' : 'Outside class hours'; };
  const entry = (rate, text, helped, at) => ({ rate, text, helped, at, moment: moment(at), kind: emotion(text), keys: keys(text), tone: tone(text) });

  // ---- the diary ----
  const ago = (days, h, m) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, m, 0, 0); return d; }, two = n => String(n).padStart(2, '0'), when = d => `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
  const diary = [entry(4, 'I was nervous before the maths test, but I was happy with how it went, and happy at break too.', false, ago(4, 9, 40)), entry(2, 'I got angry because we lost the match.', true, ago(3, 12, 15)), entry(3, 'We painted the wall of the yard.', false, ago(2, 13, 20)), entry(5, 'My friends shared their lunch with me and I was calm all morning.', false, ago(1, 11, 50))]; let open = null, rate = 0;
  const make = (tag, text, name) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (name) e.className = name; return e; };
  function show() {
    const list = $('.entries-app'); list.replaceChildren(...diary.slice().reverse().map(e => {
      const li = make('li'), b = make('button', undefined, 'entry'), side = make('span', undefined, 'side'); b.type = 'button'; b.setAttribute('aria-expanded', String(open === e)); side.append(make('small', when(e.at)), make('span', e.text, 'said'), make('b', `Emotion: ${e.kind}`)); b.append(make('span', `⭐ ${e.rate}`, 'star'), side); b.addEventListener('click', () => { open = open === e ? null : e; show(); list.children[diary.length - 1 - diary.indexOf(e)].querySelector('button').focus({ preventScroll: true }); }); li.append(b);
      if (open === e) { const more = make('div', undefined, 'more'); more.append(make('p', `⭐ Rating: ${e.rate}/5`), make('p', `🎭 Emotion: ${e.kind}`), make('p', `🔑 Key words: ${e.keys || 'none'}`), make('p', `🕒 Moment of the day: ${e.moment}`), make('p', `🧑‍🏫 ${e.helped ? 'Written with help' : 'Written without help'}`)); if (e.kind === NONE || e.byHand) { const l = make('label', 'Assign an emotion by hand '), s = make('select'); s.append(new Option('Choose', '')); for (const k of Object.keys(KINDS)) s.append(new Option(k, k, false, k === e.kind)); s.addEventListener('change', () => { if (s.value) { e.kind = s.value; e.byHand = true; show(); } }); l.append(s); more.append(l); } li.append(more); } return li;
    }));
    const mean = diary.reduce((s, e) => s + e.rate * 2 * .95 + Math.max(0, e.tone) * .05, 0) / diary.length; $('.mean').textContent = `Average rating: ${mean.toFixed(2)} / 10`; $('.many').textContent = `Entries: ${diary.length}`; $('.state').textContent = diary.length < 5 ? 'Not enough entries yet to say anything' : mean < 4 ? '😞 May need emotional support' : mean < 7 ? '😐 Stable' : '😄 Healthy';
    $('.bars').replaceChildren(...diary.slice(-14).map(e => { const b = make('span'), i = make('i'), d = make('small', `${two(e.at.getDate())}/${two(e.at.getMonth() + 1)}`); i.style.height = e.rate * 20 + '%'; i.style.background = COLOUR[e.kind] || '#888'; i.title = `${e.rate * 2} · ${e.kind}`; b.append(i, d); return b; })); $('.warn').hidden = !(diary.length >= 5 && mean < 4);
  }

  // ---- a new entry ----
  const text = $('textarea'), note = $('.note-app'), faces = [...app.querySelectorAll('.faces button')], help = $('.helped');
  for (const f of faces) f.addEventListener('click', () => { rate = +f.value; for (const o of faces) o.setAttribute('aria-pressed', String(o === f)); const p = PHRASES[rate]; note.textContent = p[Math.random() * p.length | 0]; });
  $('form').addEventListener('submit', e => { e.preventDefault(); if (!rate || !text.value.trim()) { note.textContent = 'Fill in every field before saving.'; return; } open = entry(rate, text.value.trim(), help.checked, new Date()); diary.push(open); if (diary.length > 30) diary.shift(); rate = 0; text.value = ''; help.checked = false; note.textContent = 'Saved in the diary.'; for (const o of faces) o.setAttribute('aria-pressed', 'false'); show(); $('.entries-app').scrollTop = 0; });
  show();
})();
