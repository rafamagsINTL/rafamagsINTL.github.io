// Estrela magaRAW em 3D de verdade (three.js), igual para todo mundo; sem WebGL fica a imagem parada.
// O contorno é o da própria imagem (star.webp): a transparência dela recorta a peça, então frente e costas
// mostram a estrela original. O volume vem de uma lapidação em cruz: cada lado sobe até um bico no centro.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.querySelector('.emblem');
const canvas = box && box.querySelector('canvas.star-canvas');
if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;

    // medidas da imagem (480 px): o cruzamento dos braços fica em (239, 235); 1 unidade = 180 px
    const IMG = 480, CX = 239, CY = 235, S = 180;
    // mesmo tamanho da imagem na tela: o canvas é 124% do emblema e a imagem ocupa 100%
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 1.05 * (1.24 * IMG / S) / 2 / Math.tan(THREE.MathUtils.degToRad(15))); // 5% mais longe: o bico chega perto da câmera

    // losango que cobre a estrela inteira (pontas nas bordas da imagem), lapidado até um bico no centro
    const tips = [[IMG - CX, 0], [0, CY], [-CX, 0], [0, -(IMG - CY)]]; // direita, cima, esquerda, baixo (px)
    const h = 0.2; // altura do bico, frente e costas
    const pos = [], uv = [];
    const front = (x, y) => [(CX + x) / IMG, 1 - (CY - y) / IMG];
    const back = (x, y) => [(CX - x) / IMG, 1 - (CY - y) / IMG]; // espelhada: de costas fica igual à frente
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = tips[i], [bx, by] = tips[(i + 1) % 4];
      pos.push(0, 0, h, ax / S, ay / S, 0, bx / S, by / S, 0);
      uv.push(...front(0, 0), ...front(ax, ay), ...front(bx, by));
      pos.push(0, 0, -h, bx / S, by / S, 0, ax / S, ay / S, 0);
      uv.push(...back(0, 0), ...back(bx, by), ...back(ax, ay));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();

    const tex = new THREE.TextureLoader().load('star.webp');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.62,
      transparent: true, alphaTest: 0.01,
      metalness: 0.1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08,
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
      const w = canvas.clientWidth, hh = canvas.clientHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(hh * renderer.getPixelRatio())) {
        renderer.setSize(w, hh, false);
        camera.aspect = w / hh;
        camera.updateProjectionMatrix();
      }
    };

    // giro: a cada meia volta fica HOLD s parada de frente (ou de costas) e vira rápido em TURN s
    const HOLD = 4.4, TURN = 0.6, P = HOLD + TURN;
    const baseY = (240 - CY) / S; // a imagem tem o centro em 240; o cruzamento dos braços fica 5 px acima
    const t0 = performance.now();
    const frame = (now) => {
      const t = (now - t0) / 1000;
      resize();
      const k = Math.floor(t / P), p = t - k * P;
      const q = p < HOLD ? 0 : (p - HOLD) / TURN;
      const ease = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      holder.rotation.y = (k + ease) * Math.PI;
      holder.rotation.x = Math.sin(t * 0.6) * 0.06; // leve balanço
      holder.position.y = baseY + Math.sin(t * Math.PI / 3) * 0.05; // flutua (6 s)
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    box.classList.add('webgl');
  } catch (e) {
    // sem WebGL: fica a imagem
  }
}
