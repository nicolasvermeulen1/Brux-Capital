import { between, calm, smooth } from '../utils.js';
import { makeRenderer, pointer, small, toward } from './stage.js';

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

export default function sculpture(box) {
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
