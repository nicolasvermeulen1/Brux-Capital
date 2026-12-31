import { between, calm, smooth } from './utils.js';

let small = window.matchMedia('(max-width: 899px)');
let pointer = { x: 0, y: 0, px: -9999, py: -9999, moved: false };

let SKY = 0xB3C2E6;

window.addEventListener('pointermove', e => {
  pointer.x = e.clientX / window.innerWidth * 2 - 1;
  pointer.y = e.clientY / window.innerHeight * 2 - 1;
  pointer.px = e.clientX;
  pointer.py = e.clientY;
  pointer.moved = true;
}, { passive: true });

let beat = 1;

function toward(now, goal, rate) {
  return calm ? goal : now + (goal - now) * (1 - Math.pow(1 - rate, beat));
}

function makeRenderer(box, ratio) {
  let renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratio));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  box.appendChild(renderer.domElement);
  return renderer;
}

function pixelCamera(camera, w, h) {
  camera.aspect = w / h;
  camera.fov = 32;
  camera.position.z = h / 2 / Math.tan(camera.fov * Math.PI / 360);
  camera.near = 10;
  camera.far = camera.position.z * 3;
  camera.updateProjectionMatrix();
}

function heroFilm(box) {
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

function gather(box) {
  let section = box.closest('section');
  let circles = box.getAttribute('data-from') === 'circles';
  let renderer = makeRenderer(box, 2);
  let scene = new THREE.Scene();
  let camera = new THREE.PerspectiveCamera(32, 1, 10, 5000);
  let count = small.matches ? 4200 : 11000;
  let geometry = new THREE.BufferGeometry();
  let start = new Float32Array(count * 3);
  let end = new Float32Array(count * 3);
  let seed = new Float32Array(count);
  let w = 0, h = 0, p = 0;
  let centre = { x: 0, y: 0 };

  let material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: {
      p: { value: 0 }, time: { value: 0 }, dot: { value: 3 },
      pointer: { value: new THREE.Vector2(-9999, -9999) }
    },
    vertexShader: [
      'attribute vec3 goal; attribute float seed;',
      'uniform float p, time, dot; uniform vec2 pointer;',
      'varying float vSeed; varying float vNear;',
      'void main() {',
      '  float t = clamp((p * 1.5 - seed * .5), 0., 1.); t = t * t * (3. - 2. * t);',
      '  vec3 at = mix(position, goal, t);',
      '  float arc = sin(t * 3.14159);',
      '  at.xy += vec2(-(goal.y - position.y), goal.x - position.x) * arc * .22;',
      '  at.z += arc * 160. * (seed - .3);',
      '  float loose = mix(9., 1.1, t);',
      '  at.x += sin(time * .6 + seed * 40.) * loose; at.y += cos(time * .5 + seed * 70.) * loose;',
      '  vec2 away = at.xy - pointer; float d = length(away);',
      '  at.xy += away / max(d, 1.) * smoothstep(130., 0., d) * 60.;',
      '  vSeed = seed; vNear = t;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.);',
      '  gl_PointSize = dot * (.6 + seed * .8);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying float vSeed; varying float vNear;',
      'void main() {',
      '  vec3 sky = vec3(.702, .761, .902); vec3 frost = vec3(.94, .955, .98);',
      '  gl_FragColor = vec4(mix(sky, frost, step(.72, vSeed)), mix(.35 + vSeed * .45, .95, vNear));',
      '}'
    ].join('\n')
  });
  let points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  box.classList.add('is-3d');

  function lay() {
    let tall = small.matches ? h * .78 : h * .74;
    centre.x = small.matches ? 0 : w * .225;
    centre.y = small.matches ? 0 : -h * .02;
    let rings = small.matches ? 5 : 7;
    for (let i = 0; i < count; i++) {
      seed[i] = (i * .61803) % 1;
      let a = Math.random(), b = Math.random();
      if (circles) {
        let ring = i % rings;
        let angle = a * Math.PI * 2;
        let r = Math.min(w, h) * (.052 + (ring % 3) * .016) * (b > .35 ? 1 - Math.random() * .06 : Math.sqrt(Math.random()));
        let far = tall * (.3 + (ring % 2) * .16);
        let where = ring / rings * Math.PI * 2 + .4;
        start[i * 3] = centre.x + Math.cos(where) * far * (small.matches ? 1 : .98) + Math.cos(angle) * r;
        start[i * 3 + 1] = centre.y + Math.sin(where) * far * .95 + Math.sin(angle) * r;
        start[i * 3 + 2] = 0;
      } else {
        start[i * 3] = small.matches ? (a - .5) * w * 1.05 : (a * .56 - .04) * w;
        start[i * 3 + 1] = (b - .5) * h * 1.05;
        start[i * 3 + 2] = (Math.random() - .5) * 260;
      }
      let y, x;
      if (i % 5) {
        y = (Math.random() - .5) * tall * .84;
        x = -.63 * y + (Math.random() - .5) * tall * .235;
      } else {
        y = (Math.random() - .46) * tall * 1.02;
        x = .84 * y + (Math.random() - .5) * tall * .032;
      }
      end[i * 3] = centre.x + x;
      end[i * 3 + 1] = centre.y + y;
      end[i * 3 + 2] = (Math.random() - .5) * 30;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(start, 3));
    geometry.setAttribute('goal', new THREE.BufferAttribute(end, 3));
    geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    geometry.attributes.position.needsUpdate = geometry.attributes.goal.needsUpdate = true;
  }

  return {
    size(nw, nh) {
      let again = Math.abs(nw - w) > 2 || Math.abs(nh - h) > 140;
      w = nw; h = nh;
      renderer.setSize(w, h, false);
      pixelCamera(camera, w, h);
      material.uniforms.dot.value = (small.matches ? 2 : 2.5) * renderer.getPixelRatio();
      if (again) lay();
    },
    draw(time) {
      let rect = section.getBoundingClientRect();
      let room = section.offsetHeight - window.innerHeight;
      let goal = calm ? 1 : room > 60 ? between((-rect.top / room - .06) / .72, 0, 1) : between(1 - rect.top / (window.innerHeight * .5), 0, 1);
      p = toward(p, goal, .09);
      let own = box.getBoundingClientRect();
      material.uniforms.p.value = p;
      material.uniforms.time.value = calm ? 0 : time;
      if (!small.matches) material.uniforms.pointer.value.set(pointer.px - own.left - w / 2, h / 2 - (pointer.py - own.top));
      points.rotation.y = calm ? 0 : pointer.x * .05;
      renderer.render(scene, camera);
    }
  };
}

function light(renderer) {
  let room = new THREE.Scene();
  let panel = (color, strength, w, h, x, y, z) => {
    let mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.background = new THREE.Color(0x1c2438);
  panel(0xffffff, 6, 2.4, 9, -7, 3, 4);
  panel(0xdfe8ff, 4, 2, 10, 8, 1, 2);
  panel(0xffffff, 5, 12, 2, 0, 9, 2);
  panel(0xb3c2e6, 1.4, 5, 3, 2, 2, 9);
  panel(0xffe7cc, 3, 6, 2, 3, -7, 5);
  panel(0x0e1116, 1, 8, 8, 0, 0, -9);
  let maker = new THREE.PMREMGenerator(renderer);
  let studio = maker.fromScene(room, .035).texture;
  maker.dispose();
  return studio;
}

function beam(slope, half, top, bottom, depth, material) {
  let outline = new THREE.Shape();
  outline.moveTo(slope * top - half, top);
  outline.lineTo(slope * bottom - half, bottom);
  outline.lineTo(slope * bottom + half, bottom);
  outline.lineTo(slope * top + half, top);
  let round = Math.min(half * .3, .035);
  let geometry = new THREE.ExtrudeGeometry(outline, { depth: depth, bevelEnabled: true, bevelThickness: round, bevelSize: round, bevelSegments: 4 });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, material);
}

function sculpture(box) {
  let follow = box.getAttribute('data-follow');
  let section = box.closest('section');
  let onBlue = follow !== 'scroll';
  let renderer = makeRenderer(box, 2);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  let scene = new THREE.Scene();
  let camera = new THREE.PerspectiveCamera(26, 1, .1, 60);
  scene.environment = light(renderer);

  let blade = new THREE.MeshPhysicalMaterial({ color: onBlue ? 0x5F7FDA : 0x1B2C95, roughness: .26, metalness: .15, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: onBlue ? .8 : .45 });
  let steel = new THREE.MeshStandardMaterial({ color: 0xF1F4F8, roughness: .2, metalness: 1, envMapIntensity: 1.7 });
  let bold = beam(-.63, .43, 1.5, -1.5, .3, blade);
  let fine = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, 4.75, 48), steel);
  fine.geometry.rotateZ(-Math.atan(.84));
  fine.geometry.translate(.084, .1, 0);
  bold.receiveShadow = bold.castShadow = fine.castShadow = true;
  let group = new THREE.Group();
  group.add(bold, fine);
  scene.add(group);

  let sun = new THREE.DirectionalLight(0xffffff, onBlue ? .62 : .5);
  sun.position.set(-3, 3.4, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -.0008;
  sun.shadow.normalBias = .02;
  ['left', 'bottom'].forEach(side => { sun.shadow.camera[side] = -3; });
  ['right', 'top'].forEach(side => { sun.shadow.camera[side] = 3; });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  scene.add(sun);
  let lamp = new THREE.PointLight(0xffffff, onBlue ? 1.1 : 1.6, 5, 2);
  scene.add(lamp);

  let now = { x: .1, y: calm ? -.4 : -1, apart: calm ? 0 : .9 };
  box.classList.add('is-3d');

  return {
    size(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = Math.max(9.6, 9 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    draw(time) {
      let turn = -.42 + Math.sin(time * .45) * .16;
      let apart = 0;
      if (follow === 'meet') {
        let p = between((window.innerHeight * .75 - section.getBoundingClientRect().top) / (window.innerHeight * .9), 0, 1);
        apart = 1.1 * (1 - smooth(p));
      }
      if (follow === 'scroll') {
        let rect = section.getBoundingClientRect();
        let p = between(-rect.top / Math.max(section.offsetHeight - window.innerHeight, 1), 0, 1);
        apart = .85 * (1 - smooth(between(p * 1.25, 0, 1)));
        turn = -.95 + smooth(p) * .65 + Math.sin(time * .45) * .06;
      }
      if (follow === 'tabs') {
        let open = Array.from(section.querySelectorAll('.tab')).findIndex(tab => tab.getAttribute('aria-selected') === 'true');
        turn = [-.75, .05, .7][Math.max(open, 0)] + Math.sin(time * .45) * .08;
      }
      if (follow === 'pointer') {
        let own = box.getBoundingClientRect();
        let far = Math.hypot(pointer.px - own.left - own.width / 2, pointer.py - own.top - own.height / 2);
        apart = pointer.moved && !small.matches ? between((far - 90) / 420, 0, 1) * 1.2 : .4 + Math.sin(time * .8) * .4;
      }
      if (calm) { apart = 0; turn = -.42; }
      now.y = toward(now.y, turn + pointer.x * .32, .045);
      now.x = toward(now.x, .08 + pointer.y * .16, .045);
      now.apart = toward(now.apart, apart, .05);
      group.rotation.set(now.x, now.y, 0);
      bold.position.set(-now.apart * .55, now.apart * .35, -now.apart * .9);
      fine.position.set(now.apart * .6, -now.apart * .3, .27 + now.apart * .9);
      bold.rotation.y = now.apart * .35;
      fine.rotation.y = -now.apart * .5;
      lamp.position.set(-.6 + Math.sin(time * .5) * .9 + pointer.x * .8, .9 - Math.sin(time * .5) * 1.3, 1.5);
      renderer.render(scene, camera);
    }
  };
}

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
  beat = between((ms - last) / 16.7, .2, 12);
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
