export let root = document.documentElement;
export let calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export let wide = window.matchMedia('(min-width: 900px)');

export let all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
export let between = (n, low, high) => Math.min(Math.max(n, low), high);

export function smooth(t) {
  t = between(t, 0, 1);
  return t * t * (3 - 2 * t);
}

export function through(el, h) {
  let box = el.getBoundingClientRect();
  if (box.bottom < -80 || box.top > h + 80) return null;
  return between((h - box.top) / (h + box.height), 0, 1);
}

export function pinned(el, h) {
  return between(-el.getBoundingClientRect().top / Math.max(el.offsetHeight - h, 1), 0, 1);
}

export function setClip(el, value) {
  el.style.webkitClipPath = value;
  el.style.clipPath = value;
}
