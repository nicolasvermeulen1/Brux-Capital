import { moveHeader } from './navigation.js';
import { drift } from './reveal.js';
import { moveSections } from './sections.js';
import { moveFooter } from './footer.js';
import { openHero } from './hero.js';
import './film.js';
import './tabs.js';
import './impact.js';
import './investments.js';
import './buttons.js';
import './form.js';
import './cookies.js';

let waiting = false;

function onScroll() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => {
    let h = window.innerHeight;
    moveHeader();
    drift();
    moveSections(h);
    moveFooter(h);
    openHero();
    waiting = false;
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
window.addEventListener('load', onScroll);
onScroll();
