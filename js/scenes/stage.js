import { calm } from '../utils.js';

export let small = window.matchMedia('(max-width: 899px)');
export let pointer = { x: 0, y: 0, px: -9999, py: -9999, moved: false };

export let SKY = 0xB3C2E6;

window.addEventListener('pointermove', e => {
  pointer.x = e.clientX / window.innerWidth * 2 - 1;
  pointer.y = e.clientY / window.innerHeight * 2 - 1;
  pointer.px = e.clientX;
  pointer.py = e.clientY;
  pointer.moved = true;
}, { passive: true });

export let tempo = { beat: 1 };

export function toward(now, goal, rate) {
  return calm ? goal : now + (goal - now) * (1 - Math.pow(1 - rate, tempo.beat));
}

export function makeRenderer(box, ratio) {
  let renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  box.appendChild(renderer.domElement);
  return renderer;
}

export function pixelCamera(camera, w, h) {
  camera.aspect = w / h;
  camera.fov = 32;
  camera.position.z = h / 2 / Math.tan(camera.fov * Math.PI / 360);
  camera.near = 10;
  camera.far = camera.position.z * 3;
  camera.updateProjectionMatrix();
}
