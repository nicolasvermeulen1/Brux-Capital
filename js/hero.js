import { all, between, calm, setClip, smooth, wide } from './utils.js';

let hero = document.querySelector('.hero');
let heroFilm = hero && hero.querySelector('.hero-film');
let heroVideo = hero && hero.querySelector('video');
let heroText = hero && hero.querySelector('.hero-text');
let drawn = calm ? 1 : 0;

function stroke(cx, cy, slope, half, top, bottom) {
  let at = y => cx + slope * (y - cy);
  let points = [[at(top) - half, top], [at(top) + half, top], [at(bottom) + half, bottom], [at(bottom) - half, bottom]];
  return 'M' + points.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
}

export function openHero() {
  if (!hero) return;
  let w = heroFilm.offsetWidth;
  let h = heroFilm.offsetHeight;
  let room = hero.offsetHeight - window.innerHeight;
  let p = calm || room <= 0 ? 0 : between(window.scrollY / (room * .92), 0, 1);
  let eased = smooth(p);
  let top = (wide.matches ? 96 : Math.max(h * .43, heroText.offsetHeight + 28)) * (1 - eased);
  let span = h - top;
  let place = !wide.matches ? .46 : w < 1600 ? .72 : .745;
  let cx = w * (place + (.5 - place) * eased);
  let cy = top + span / 2;
  let bold = span * .115 + (w / 2 + span * .4) * eased;
  let fine = span * .024 + w * .3 * eased;
  heroFilm.shape = { cx: cx, cy: cy, top: top, span: span, bold: bold, fine: fine, eased: eased, drawn: drawn, shift: wide.matches ? 0 : h * .2 * (1 - eased), aside: wide.matches ? 0 : (w - h * 16 / 9) * .28 * (1 - eased) };
  moveHeroText(p);
  if (heroFilm.classList.contains('is-3d')) {
    setClip(heroFilm, 'none');
    return;
  }
  let path = stroke(cx, cy, .63, bold, top + span * .1 * (1 - eased), top + span * (.1 * (1 - eased) + (1 - .1 * (1 - eased)) * drawn));
  path += stroke(cx, cy, -.84, fine, h - span * drawn, h);
  setClip(heroFilm, `path('${path}')`);
  heroVideo.style.objectPosition = wide.matches ? '' : (50 + 28 * (1 - eased)).toFixed(1) + '% 50%';
  heroVideo.style.transform = 'translateY(' + heroFilm.shape.shift.toFixed(1) + 'px)';
}

function moveHeroText(p) {
  if (calm) return;
  all('h1 > span', heroText).forEach((line, i) => {
    line.style.transform = 'translateX(' + (p * [-30, 22, -14][i]).toFixed(2) + 'vw)';
  });
  heroText.style.transform = 'translateY(' + (-p * 200).toFixed(1) + 'px)';
  heroText.style.opacity = between(1 - p * 3.2, 0, 1);
  heroText.style.visibility = p > .4 ? 'hidden' : 'visible';
}

if (hero && !calm) {
  let begin = null;
  requestAnimationFrame(function draw(now) {
    if (begin === null) begin = now;
    let t = between((now - begin - 250) / 1500, 0, 1);
    drawn = 1 - Math.pow(1 - t, 4);
    openHero();
    if (t < 1) requestAnimationFrame(draw);
  });
}
