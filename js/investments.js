import { all, between, calm } from './utils.js';

all('.reel').forEach(reel => {
  let track = reel.querySelector('.reel-track');
  let slides = Array.from(track.children);
  let bar = document.createElement('div');
  bar.className = 'reel-bar';
  bar.innerHTML = '<span class="reel-count" aria-hidden="true"></span><span class="reel-line" aria-hidden="true"><i></i></span>' +
    '<button type="button" class="arrow arrow-back" aria-label="Previous"></button><button type="button" class="arrow" aria-label="Next"></button>';
  reel.appendChild(bar);
  let count = bar.querySelector('.reel-count');
  let line = bar.querySelector('i');
  let buttons = bar.querySelectorAll('button');
  let step = () => slides[1].offsetLeft - slides[0].offsetLeft;

  function show() {
    let max = track.scrollWidth - track.clientWidth;
    let t = max > 0 ? between(track.scrollLeft / max, 0, 1) : 1;
    let index = Math.round(t * (slides.length - 1));
    count.textContent = (index + 1) + ' / ' + slides.length;
    line.style.transform = 'scaleX(' + ((index + 1) / slides.length) + ')';
    buttons[0].disabled = t < .01;
    buttons[1].disabled = t > .99;
    if (calm) return;
    slides.forEach(slide => {
      let off = (slide.offsetLeft - track.scrollLeft) / track.clientWidth;
      slide.firstElementChild.firstElementChild.style.transform = 'translateX(' + (between(off, -1, 1) * -8).toFixed(2) + '%) scale(1.18)';
    });
  }
  Array.from(buttons).forEach((button, i) => {
    button.addEventListener('click', () => track.scrollBy({ left: step() * (i ? 1 : -1), behavior: calm ? 'auto' : 'smooth' }));
  });
  track.addEventListener('scroll', () => requestAnimationFrame(show), { passive: true });
  window.addEventListener('resize', show);

  let from = null;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    from = { x: e.clientX, left: track.scrollLeft };
    track.classList.add('is-held');
  });
  window.addEventListener('pointermove', e => {
    if (from) track.scrollLeft = from.left - (e.clientX - from.x);
  });
  window.addEventListener('pointerup', () => {
    if (!from) return;
    from = null;
    let left = Math.round(track.scrollLeft / step()) * step();
    track.scrollTo({ left: left, behavior: calm ? 'auto' : 'smooth' });
    setTimeout(() => track.classList.remove('is-held'), 420);
  });
  show();
});

let rows = all('.row');
function openRow(row) {
  rows.forEach(other => other.classList.toggle('is-open', other === row));
}
rows.forEach(row => {
  row.addEventListener('mouseenter', () => openRow(row));
  row.addEventListener('click', () => openRow(row));
  row.addEventListener('focus', () => openRow(row));
  row.tabIndex = 0;
});
if (rows.length) openRow(rows[0]);
