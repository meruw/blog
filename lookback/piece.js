/* meruw.dev: the home page at six of its commits, for the note about Lookback. The pictures are real; the slider goes through them. */
(function () {
  'use strict';
  const range = document.querySelector('.when'), pictures = [...document.querySelectorAll('.past img')], said = document.querySelector('.commit');
  function show() { const i = +range.value; pictures.forEach((p, n) => { p.hidden = n !== i; }); said.textContent = pictures[i].dataset.commit; range.setAttribute('aria-valuetext', said.textContent); }
  range.addEventListener('input', show); show(); for (const p of pictures) p.loading = 'eager';
})();
