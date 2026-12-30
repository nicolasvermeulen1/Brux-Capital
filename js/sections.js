import { all, between, calm, pinned, setClip, smooth, through, wide } from './utils.js';

let growing = calm ? [] : all('.grow');
let sliding = calm ? [] : all('[data-slide]');
let columns = calm ? [] : all('.mosaic-col');
let mosaic = document.querySelector('.mosaic');
let passage = calm ? null : document.querySelector('.passage');
let cards = calm ? [] : all('.card');

let stepped = calm ? [] : all('[data-steps]').map(el => {
  let steps = all('.step', el);
  el.classList.add('is-stepped');
  return { el: el, steps: steps, pics: all('.thought-pics img', el), at: -1 };
});

function showStep(item, at) {
  if (at === item.at) return;
  item.at = at;
  item.el.setAttribute('data-at', at);
  item.steps.forEach((step, i) => {
    step.classList.toggle('is-on', i === at);
    step.classList.toggle('is-past', i < at);
  });
  item.pics.forEach((pic, i) => pic.classList.toggle('is-shown', i <= at));
}

let cross = calm ? null : document.querySelector('.cross');
let blade = cross && cross.querySelector('.cross-pic');
let rod = null;
if (cross) {
  rod = blade.cloneNode(true);
  rod.setAttribute('aria-hidden', 'true');
  rod.firstElementChild.alt = '';
  blade.parentNode.insertBefore(rod, blade.nextSibling);
  cross.classList.add('is-crossing');
}

function moveCross(h) {
  let box = cross.getBoundingClientRect();
  if (box.top > h || box.bottom < 0) return;
  let p = pinned(cross, h);
  let w = blade.offsetWidth;
  let tall = blade.offsetHeight;
  let scale = Math.max(w / 1100, tall / 619);
  let open = between((p - .4) / .36, 0, 1);
  open = open * open * open;

  function cut(el, slope, half, top, bottom) {
    let points = [[top, -half], [top, half], [bottom, half], [bottom, -half]].map(point => {
      let x = 538.5 + slope * (point[0] - 310) + point[1];
      return (w / 2 + (x - 550) * scale).toFixed(1) + 'px ' + (tall / 2 + (point[0] - 309.5) * scale).toFixed(1) + 'px';
    });
    let clip = 'polygon(' + points.join(', ') + ')';
    setClip(el, clip);
  }
  let up = smooth((p - .02) / .22);
  let down = smooth((p - .14) / .22);
  cut(blade, .539, 55 + open * 900, 88 - open * 400, 88 + down * 455 + open * 400);
  cut(rod, -.665, 6 + open * 500, 550 - up * 518 - open * 400, 550 + open * 400);
  cross.querySelector('.grow img').style.transform = 'scale(' + (1 + p * .12).toFixed(3) + ')';
  cross.classList.toggle('is-open', p > .8);
}

export function moveSections(h) {
  growing.forEach(el => {
    let box = el.getBoundingClientRect();
    if (box.bottom < 0 || box.top > h) return;
    let t = 1 - between((h - box.top) / (h * .75), 0, 1);
    let side = (t * t * (wide.matches ? 22 : 12)).toFixed(2);
    let clip = 'inset(' + (t * 9).toFixed(2) + '% ' + side + '% 0 ' + side + '%)';
    setClip(el.firstElementChild, clip);
  });
  sliding.forEach((el, i) => {
    let t = through(el, h);
    if (t === null) return;
    el.style.transform = 'translateX(' + ((.5 - t) * (i % 2 ? -14 : 14)).toFixed(2) + 'vw)';
  });
  if (columns.length) {
    let t = through(mosaic, h);
    if (t !== null) columns.forEach((col, i) => {
      let room = col.offsetHeight - mosaic.offsetHeight;
      col.style.transform = 'translateY(' + (-room * (i === 1 ? 1 - t : t)).toFixed(1) + 'px)';
    });
  }
  if (passage) {
    let t = between((pinned(passage, h) - .18) / .56, 0, 1);
    let eased = smooth(t);
    let second = passage.querySelectorAll('.practice')[1];
    let lean = h * .63 / passage.offsetWidth * 100;
    let edge = 100 - eased * (100 + lean);
    let clip = 'polygon(' + edge.toFixed(2) + '% 0, 100% 0, 100% 100%, ' + (edge + lean).toFixed(2) + '% 100%)';
    setClip(second, clip);
    all('.practice-pic img', passage).forEach((img, i) => {
      img.style.transform = 'scale(' + (1.12 - (i ? eased : 1 - eased) * .1).toFixed(3) + ') translateX(' + (i ? (1 - eased) * 5 : -eased * 5).toFixed(2) + '%)';
    });
    passage.classList.toggle('is-second', eased > .5);
  }
  if (cross) moveCross(h);
  stepped.forEach(item => {
    let count = item.steps.length;
    showStep(item, Math.min(Math.floor(pinned(item.el, h) * count), count - 1));
  });
  cards.forEach((card, i) => {
    let next = cards[i + 1];
    if (!next) return;
    let t = between(1 - (next.getBoundingClientRect().top - card.getBoundingClientRect().top) / card.offsetHeight, 0, 1);
    card.style.transform = 'scale(' + (1 - t * .06).toFixed(4) + ')';
  });
}

if (passage) all('.practice', passage).forEach((practice, i) => {
  practice.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    practice.parentNode.scrollTop = 0;
    window.scrollTo(0, passage.getBoundingClientRect().top + window.scrollY + (passage.offsetHeight - window.innerHeight) * (i ? .85 : .05));
  });
});

if (cross) cross.addEventListener('focusin', e => {
  if (!e.target.matches(':focus-visible')) return;
  cross.firstElementChild.scrollTop = 0;
  window.scrollTo(0, cross.getBoundingClientRect().top + window.scrollY + (cross.offsetHeight - window.innerHeight) * .92);
});
