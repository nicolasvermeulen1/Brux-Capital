import { all, between, calm } from './utils.js';
import { lang } from './i18n.js';

function splitWords(el, make) {
  let count = 0;
  Array.from(el.childNodes).forEach(node => {
    let holder = node.nodeType === 3 ? document.createDocumentFragment() : node;
    let parts = node.textContent.split(/(\s+)/);
    if (node.nodeType !== 3) node.textContent = '';
    parts.forEach(part => {
      if (!part) return;
      holder.appendChild(/\S/.test(part) ? make(part, count++) : document.createTextNode(' '));
    });
    if (node.nodeType === 3) el.replaceChild(holder, node);
  });
}

if (!calm) {
  all('.split').forEach(el => {
    splitWords(el, (word, i) => {
      let outer = document.createElement('span');
      let inner = document.createElement('span');
      outer.className = 'w';
      inner.textContent = word;
      inner.style.transitionDelay = i * 45 + 'ms';
      outer.appendChild(inner);
      return outer;
    });
  });
  all('.lit').forEach(el => {
    splitWords(el, word => {
      let span = document.createElement('span');
      span.className = 'l';
      span.textContent = word;
      return span;
    });
  });
}
all('.hero h1 > span').forEach(line => {
  let inner = document.createElement('b');
  while (line.firstChild) inner.appendChild(line.firstChild);
  line.appendChild(inner);
});

let revealed = all('.split, .rise, .pic, .footer-brand');
let counters = all('[data-count]');

export function countUp(el) {
  let full = el.textContent;
  let match = full.match(/\d(?:[\d.,\s]*\d)?/);
  if (calm || !match || el.dataset.counted) return;
  el.dataset.counted = true;
  let raw = match[0];
  let point = lang === 'fr' ? ',' : '.';
  let [whole, part = ''] = raw.split(point);
  let target = parseFloat(whole.replace(/\D/g, '') + '.' + part);
  let locale = { minimumFractionDigits: part.length, maximumFractionDigits: part.length };
  let start = null;
  el.style.minHeight = el.offsetHeight + 'px';
  requestAnimationFrame(function step(now) {
    if (start === null) start = now;
    let t = between((now - start) / 1300, 0, 1);
    let value = target * (1 - Math.pow(1 - t, 3));
    let text = value.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', locale);
    el.textContent = t < 1 ? full.replace(raw, text) : full;
    if (t < 1) requestAnimationFrame(step);
  });
}

if ('IntersectionObserver' in window) {
  let watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      watcher.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  revealed.forEach(el => watcher.observe(el));

  let countWatcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      countWatcher.unobserve(entry.target);
      countUp(entry.target);
    });
  }, { threshold: .6 });
  counters.forEach(el => countWatcher.observe(el));
} else {
  revealed.forEach(el => el.classList.add('is-in'));
}

let drifting = calm ? [] : all('.pic[data-drift]').map(el => ({ el: el, img: el.querySelector('img') }));
let lit = calm ? [] : all('.lit').map(el => ({ el: el, words: all('.l', el) }));

export function drift() {
  let h = window.innerHeight;
  drifting.forEach(item => {
    let box = item.el.getBoundingClientRect();
    if (box.bottom < -50 || box.top > h + 50) return;
    let t = (box.top + box.height / 2 - h / 2) / (h / 2 + box.height / 2);
    item.img.style.transform = 'translateY(' + (t * -6).toFixed(2) + '%) scale(1.14)';
  });
  lit.forEach(item => {
    let box = item.el.getBoundingClientRect();
    if (box.top > h || box.bottom < 0) return;
    let t = between((h * .88 - box.top) / (h * .3 + box.height * .4), 0, 1);
    let edge = t * (item.words.length + 6);
    item.words.forEach((word, i) => {
      word.style.opacity = between(edge - i, .4, 1);
    });
  });
}
