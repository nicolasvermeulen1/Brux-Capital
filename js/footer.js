import { all, between, calm, smooth } from './utils.js';

let footer = document.querySelector('.site-footer');
let footerLinks = all('.footer-nav a');
let footerPics = all('.footer-x img');
let footerMark = footer.querySelector('.footer-brand');
let rising = footer.querySelector('.x');
let strokeEnd = rising.getAttribute('d').match(/-?[\d.]+/g).map(Number);
let strokeStart = rising.getAttribute('data-rest').match(/-?[\d.]+/g).map(Number);
let strokeShape = rising.getAttribute('d').split(/-?[\d.]+/);
let footerAt = -1;
let touched = false;

function showFooter(at) {
  if (at === footerAt) return;
  footerPics.forEach((pic, i) => {
    pic.classList.toggle('is-under', i === footerAt);
    pic.classList.toggle('is-shown', i === at);
  });
  footerLinks.forEach((link, i) => link.classList.toggle('is-on', i === at));
  footerAt = at;
}

footerLinks.forEach((link, i) => {
  ['mouseenter', 'focus'].forEach(type => {
    link.addEventListener(type, () => {
      touched = true;
      showFooter(i);
    });
  });
});
showFooter(0);

export function moveFooter(h) {
  if (calm) return;
  let box = footer.getBoundingClientRect();
  if (box.top > h) {
    touched = false;
    return;
  }
  if (!touched) {
    let t = between((h * .8 - box.top) / (box.height - h * .2), 0, .999);
    showFooter(Math.floor(t * footerPics.length));
  }
  let mark = footerMark.getBoundingClientRect();
  let grown = between((h - mark.top - mark.height * .35) / (mark.height * .75), 0, 1);
  grown = smooth(grown);
  rising.setAttribute('d', strokeShape.map((part, i) => {
    return i < strokeEnd.length ? part + (strokeStart[i] + (strokeEnd[i] - strokeStart[i]) * grown).toFixed(1) + ' ' : part;
  }).join(''));
}
