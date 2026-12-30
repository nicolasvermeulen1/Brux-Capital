import { between, calm } from '../utils.js';
import { makeRenderer, pixelCamera, pointer, small, toward } from './stage.js';

export default function gather(box) {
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
