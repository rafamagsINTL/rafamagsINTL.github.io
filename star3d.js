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
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    // contorno da estrela, medido na imagem original (star.webp, 480 px): centro em (240, 250),
    // pontas de cima/baixo a 180 px do centro e laterais a ~125 px (ela é mais alta que larga)
    const IMG = 480, CX = 240, CY = 250, R = 180;
    const tx = 0.64, cx = 0.21, cy = 0.13; // ponta lateral e controle da curva (lados côncavos)
    const s = new THREE.Shape();
    s.moveTo(0, 1);
    s.quadraticCurveTo(cx, cy, tx, 0);
    s.quadraticCurveTo(cx, -cy, 0, -1);
    s.quadraticCurveTo(-cx, -cy, -tx, 0);
    s.quadraticCurveTo(-cx, cy, 0, 1);
    // lapidação leve: leque do contorno até um bico no centro (frente e costas), com a imagem como textura
    const pts = s.getSpacedPoints(320);
    const h = 0.12, pos = [], uv = [];
    const U = (x) => (CX + x * R) / IMG, V = (y) => 1 - (CY - y * R) / IMG;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      pos.push(0, 0, h, a.x, a.y, 0, b.x, b.y, 0);
      pos.push(0, 0, -h, b.x, b.y, 0, a.x, a.y, 0);
      uv.push(U(0), V(0), U(a.x), V(a.y), U(b.x), V(b.y));
      uv.push(U(0), V(0), U(b.x), V(b.y), U(a.x), V(a.y));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();

    const tex = new THREE.TextureLoader().load('star.webp');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.7,
      metalness: 0.1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide,
    });
    const star = new THREE.Mesh(geo, mat);
    const holder = new THREE.Group();
    holder.add(star);
    scene.add(holder);

    scene.add(new THREE.AmbientLight(0xc4b5fd, 0.15));
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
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
      // giro rápido: em cada meia volta, 75% do tempo parada de frente (ou de costas) e 25% virando
      const T = 3, k = Math.floor(t / T), p = (t % T) / T;
      const q = p < 0.75 ? 0 : (p - 0.75) / 0.25;
      const ease = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      holder.rotation.y = (k + ease) * Math.PI;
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
