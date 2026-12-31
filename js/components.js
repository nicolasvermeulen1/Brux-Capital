import { all, between, calm } from './utils.js';
import { countUp } from './reveal.js';
import { t } from './i18n.js';

if (!calm && 'IntersectionObserver' in window) all('.film').forEach(film => {
  let video = film.querySelector('video');
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) {
      video.pause();
      return;
    }
    let attempt = video.play();
    if (attempt) attempt.catch(() => {});
  }).observe(film);
});

all('[data-tabs]').forEach((group, g) => {
  let items = Array.from(group.children).filter(el => el.id);
  let list = document.createElement('div');
  let tabs = [];
  list.className = 'tabs';
  list.setAttribute('role', 'tablist');

  function select(index, focus) {
    tabs.forEach((tab, i) => {
      let on = i === index;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      items[i].hidden = !on;
      items[i].classList.remove('is-new');
    });
    let pic = items[index].querySelector('.pic');
    if (focus !== undefined) {
      pic.classList.remove('is-in');
      void pic.offsetWidth;
      pic.classList.add('is-in');
      items[index].classList.add('is-new');
      all('[data-count]', items[index]).forEach(countUp);
    }
    if (focus) tabs[index].focus();
  }

  items.forEach((item, i) => {
    let tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.id = 'tab-' + g + '-' + i;
    tab.textContent = item.querySelector('h3, h4').textContent;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', item.id);
    item.classList.add('tab-panel');
    item.setAttribute('role', 'tabpanel');
    item.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => select(i, false));
    tabs.push(tab);
    list.appendChild(tab);
  });
  list.addEventListener('keydown', e => {
    let step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    let now = tabs.indexOf(document.activeElement);
    select((now + step + tabs.length) % tabs.length, true);
  });
  group.insertBefore(list, items[0]);
  group.classList.add('is-ready');
  select(0);
});

let ventures = document.querySelector('.ventures');
if (ventures) {
  let measure = document.createElement('div');
  measure.className = 'measure';
  measure.setAttribute('role', 'group');
  measure.setAttribute('aria-label', t('returns'));
  ['social', 'financial'].forEach(key => {
    let button = document.createElement('button');
    button.type = 'button';
    button.textContent = t(key);
    button.setAttribute('aria-pressed', key === 'social');
    button.addEventListener('click', () => {
      ventures.setAttribute('data-measure', key);
      all('button', measure).forEach(b => b.setAttribute('aria-pressed', b === button));
    });
    measure.appendChild(button);
  });
  ventures.classList.add('has-measure');
  ventures.parentNode.insertBefore(measure, ventures);
}

all('.reel').forEach(reel => {
  let track = reel.querySelector('.reel-track');
  let slides = Array.from(track.children);
  let bar = document.createElement('div');
  bar.className = 'reel-bar';
  bar.innerHTML = '<span class="reel-count" aria-hidden="true"></span><span class="reel-line" aria-hidden="true"><i></i></span>' +
    `<button type="button" class="arrow arrow-back" aria-label="${t('previous')}"></button><button type="button" class="arrow" aria-label="${t('next')}"></button>`;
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

if (!calm && window.matchMedia('(hover: hover)').matches) {
  all('.btn').forEach(button => {
    button.addEventListener('mousemove', e => {
      let box = button.getBoundingClientRect();
      button.style.transform = 'translate(' + ((e.clientX - box.left - box.width / 2) * .16).toFixed(1) + 'px,' + ((e.clientY - box.top - box.height / 2) * .28).toFixed(1) + 'px)';
    });
    button.addEventListener('mouseleave', () => { button.style.transform = ''; });
  });
}
