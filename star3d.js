// Estrela magaRAW em 3D de verdade (three.js): a estrela de 4 pontas lapidada (sobe até um bico no centro, dos dois lados),
// girando sem parar. Igual para todo mundo; se o navegador não tiver WebGL, fica a imagem parada.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.querySelector('.emblem');
const canvas = box && box.querySelector('canvas.star-canvas');
if (canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    // contorno da estrela: 4 pontas com lados curvos para dentro (como a estrela do dono)
    const s = new THREE.Shape();
    const tip = 1, pinch = 0.16;
    s.moveTo(0, tip);
    s.quadraticCurveTo(pinch, pinch, tip, 0);
    s.quadraticCurveTo(pinch, -pinch, 0, -tip);
    s.quadraticCurveTo(-pinch, -pinch, -tip, 0);
    s.quadraticCurveTo(-pinch, pinch, 0, tip);
    // lapidação: cada lado é um leque do contorno até um bico no centro (frente e costas)
    const pts = s.getSpacedPoints(320);
    const h = 0.26, pos = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      pos.push(0, 0, h, a.x, a.y, 0, b.x, b.y, 0);
      pos.push(0, 0, -h, b.x, b.y, 0, a.x, a.y, 0);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6, emissive: 0x3b1a8a, emissiveIntensity: 0.45,
      metalness: 0.35, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.4, side: THREE.DoubleSide,
    });
    const star = new THREE.Mesh(geo, mat);
    const holder = new THREE.Group();
    holder.add(star);
    scene.add(holder);

    scene.add(new THREE.AmbientLight(0xc4b5fd, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 4);
    scene.add(key);
    const warm = new THREE.PointLight(0xff7a1a, 14, 12);
    warm.position.set(-2.5, -2, 2);
    scene.add(warm);
    const rim = new THREE.PointLight(0xa78bfa, 18, 12);
    rim.position.set(2.5, 1, -2.5);
    scene.add(rim);

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    };

    const t0 = performance.now();
    const frame = (now) => {
      const t = (now - t0) / 1000;
      resize();
      holder.rotation.y = (t / 10) * Math.PI * 2; // uma volta a cada 10 s
      holder.rotation.x = Math.sin(t * 0.6) * 0.08; // leve balanço
      holder.position.y = Math.sin(t * Math.PI / 3) * 0.06; // flutua (6 s)
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    box.classList.add('webgl');
  } catch (e) {
    // sem WebGL: fica a imagem
  }
}
