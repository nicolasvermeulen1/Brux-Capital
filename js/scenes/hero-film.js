import { calm } from '../utils.js';
import { SKY, makeRenderer, pixelCamera, pointer, toward } from './stage.js';

export default function heroFilm(box) {
  let video = box.querySelector('video');
  let renderer = makeRenderer(box, 1.6);
  let scene = new THREE.Scene();
  let camera = new THREE.PerspectiveCamera(32, 1, 10, 5000);
  let group = new THREE.Group();
  let turn = { x: 0, y: calm ? 0 : -1.1 };
  let w = 0, h = 0;

  scene.add(group);
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  let sun = new THREE.DirectionalLight(0xffffff, .9);
  sun.position.set(-1, .8, 1.2);
  scene.add(sun);

  let still = new THREE.TextureLoader().load(video.poster);
  still.encoding = THREE.sRGBEncoding;
  let face = new THREE.MeshBasicMaterial({ map: still });
  let edge = new THREE.MeshStandardMaterial({ color: SKY, roughness: .5, side: THREE.DoubleSide });

  let film = new THREE.VideoTexture(video);
  film.encoding = THREE.sRGBEncoding;
  film.minFilter = THREE.LinearFilter;
  video.addEventListener('timeupdate', function swap() {
    if (video.readyState < 2) return;
    face.map = film;
    face.needsUpdate = true;
    video.removeEventListener('timeupdate', swap);
  });

  function bar() {
    let front = new THREE.BufferGeometry();
    front.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
    front.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2));
    front.setIndex([0, 2, 1, 0, 3, 2]);
    let sides = new THREE.BufferGeometry();
    sides.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48), 3));
    let index = [];
    for (let i = 0; i < 4; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    sides.setIndex(index);
    let a = new THREE.Mesh(front, face);
    let b = new THREE.Mesh(sides, edge);
    a.frustumCulled = b.frustumCulled = false;
    group.add(a, b);
    return { front: front, sides: sides };
  }
  let bold = bar();
  let fine = bar();

  function shape(item, s, slope, half, top, bottom, z, depth) {
    let at = y => s.cx + slope * (y - s.cy);
    let corners = [[at(top) - half, top], [at(top) + half, top], [at(bottom) + half, bottom], [at(bottom) - half, bottom]];
    let scale = Math.max(w / 16, h / 9);
    let vw = scale * 16, vh = scale * 9;
    let pos = item.front.attributes.position;
    let uv = item.front.attributes.uv;
    let side = item.sides.attributes.position;
    corners.forEach((c, i) => {
      pos.setXYZ(i, c[0] - s.cx, s.cy - c[1], z);
      uv.setXY(i, (c[0] - (w - vw) / 2 - s.aside) / vw, 1 - (c[1] - (h - vh) / 2 - s.shift) / vh);
      let n = corners[(i + 1) % 4];
      side.setXYZ(i * 4, c[0] - s.cx, s.cy - c[1], z);
      side.setXYZ(i * 4 + 1, n[0] - s.cx, s.cy - n[1], z);
      side.setXYZ(i * 4 + 2, n[0] - s.cx, s.cy - n[1], z - depth);
      side.setXYZ(i * 4 + 3, c[0] - s.cx, s.cy - c[1], z - depth);
    });
    pos.needsUpdate = uv.needsUpdate = side.needsUpdate = true;
    item.sides.computeVertexNormals();
  }

  box.classList.add('is-3d');
  return {
    size(nw, nh) {
      w = nw; h = nh;
      renderer.setSize(w, h, false);
      pixelCamera(camera, w, h);
    },
    draw(time) {
      let s = box.shape;
      if (!s) return;
      let rest = Math.max(1 - s.eased * 3, 0);
      let depth = Math.max(w * .05, 34) * rest;
      turn.y = toward(turn.y, (pointer.x * .3 + Math.sin(time * .5) * .07 - .16) * rest, .05);
      turn.x = toward(turn.x, (pointer.y * .14 + Math.cos(time * .4) * .03) * rest, .05);
      if (!rest) turn.x = turn.y = 0;
      group.rotation.set(turn.x, turn.y, 0);
      group.position.set(s.cx - w / 2, h / 2 - s.cy, 0);
      shape(bold, s, .63, s.bold, s.top + s.span * .1 * (1 - s.eased), s.top + s.span * (.1 * (1 - s.eased) + s.drawn * 1.03), 0, depth);
      shape(fine, s, -.84, s.fine, h - s.span * s.drawn, h + s.span * .12, 1, depth);
      renderer.render(scene, camera);
    }
  };
}
