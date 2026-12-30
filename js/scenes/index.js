import { between, calm } from '../utils.js';
import { tempo } from './stage.js';
import heroFilm from './hero-film.js';
import gather from './gather.js';
import sculpture from './sculpture.js';

let kinds = { gather, sculpture };
let scenes = [];

function hasWebGL() {
  try {
    let canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

let list = Array.from(document.querySelectorAll('[data-scene]')).map(box => ({ box: box, make: kinds[box.getAttribute('data-scene')] }));
let film = document.querySelector('.hero-film');
if (film && !calm) list.unshift({ box: film, make: heroFilm });

function fit(item) {
  let w = item.box.clientWidth, h = item.box.clientHeight;
  if (!w || !h) return false;
  item.scene.size(w, h);
  return true;
}

let running = false;
let last = 0;
function frame(ms) {
  let busy = false;
  tempo.beat = between((ms - last) / 16.7, .2, 12);
  last = ms;
  scenes.forEach(item => {
    if (!item.on) return;
    busy = true;
    item.scene.draw(ms / 1000);
  });
  running = busy && !calm;
  if (running) requestAnimationFrame(frame);
}
function wake() {
  if (running) return;
  running = true;
  requestAnimationFrame(frame);
}

let watcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    let item = list.find(i => i.box === entry.target);
    item.on = entry.isIntersecting;
    if (item.on && !item.scene) {
      try {
        item.scene = item.make(item.box);
      } catch (e) {
        watcher.unobserve(item.box);
        item.on = false;
        item.box.classList.remove('is-3d');
        return;
      }
      scenes.push(item);
      fit(item);
    }
  });
  wake();
}, { rootMargin: '200px 0px' });
if (window.THREE && hasWebGL()) list.forEach(item => watcher.observe(item.box));

window.addEventListener('resize', () => {
  scenes.forEach(fit);
  wake();
});
if (calm) document.addEventListener('click', wake);
