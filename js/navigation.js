import { all, calm, root, wide } from './utils.js';

let header = document.querySelector('.site-header');
let menuToggle = header.querySelector('.menu-toggle');
let services = header.querySelector('.has-sub');
let subToggle = services.querySelector('.sub-toggle');
let lastY = window.scrollY;
let opening = document.querySelector('.hero');

export function moveHeader() {
  let y = window.scrollY;
  header.classList.toggle('is-solid', y > (opening && !calm ? (opening.offsetHeight - window.innerHeight) * .45 : 40));
  if (Math.abs(y - lastY) > 6) {
    header.classList.toggle('is-hidden', y > lastY && y > 260 && !(wide.matches && services.classList.contains('is-open')));
    lastY = y;
  }
}

function setServices(open) {
  services.classList.toggle('is-open', open);
  subToggle.setAttribute('aria-expanded', open);
}

function setMenu(open) {
  root.classList.toggle('menu-open', open);
  document.body.classList.toggle('is-locked', open);
  menuToggle.setAttribute('aria-expanded', open);
}

menuToggle.addEventListener('click', () => {
  setMenu(!root.classList.contains('menu-open'));
});
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

header.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !root.classList.contains('menu-open')) return;
  let links = all('a, .menu-toggle', header);
  let first = links[0], last = links[links.length - 1];
  if (document.activeElement === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
});
let hovered = false;
subToggle.addEventListener('click', () => {
  if (wide.matches) setServices(hovered || !services.classList.contains('is-open'));
});
services.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || !wide.matches) return;
  hovered = true;
  setServices(true);
});
services.addEventListener('pointerleave', e => {
  if (e.pointerType !== 'mouse' || !wide.matches) return;
  hovered = false;
  setServices(false);
});
document.addEventListener('click', e => {
  if (wide.matches && !services.contains(e.target)) setServices(false);
});
services.addEventListener('focusout', e => {
  if (wide.matches && !hovered && e.relatedTarget && !services.contains(e.relatedTarget)) setServices(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (root.classList.contains('menu-open')) {
    setMenu(false);
    menuToggle.focus();
  } else if (services.classList.contains('is-open') && wide.matches) {
    setServices(false);
    subToggle.focus();
  }
});
function onWidth() {
  setMenu(false);
  setServices(!wide.matches);
}
wide.addEventListener('change', onWidth);
onWidth();
