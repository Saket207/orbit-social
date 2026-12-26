import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ink } from '../theme.js';
import { PRINTS, printUrl } from '../utils/postcards.js';

// Paints the planet's striped surface.
function planetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const bands = [
    [ink.blue, 0], [ink.paper, 95], [ink.blue, 130], [ink.pink, 190], [ink.paper, 235],
    [ink.red, 262], [ink.pink, 330], [ink.blue, 372], [ink.paper, 425], [ink.blue, 450],
  ];
  bands.forEach(([color, top], i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 512);
    // Whole waves only, so the left and right edges meet.
    for (let x = 0; x <= 1024; x += 8) ctx.lineTo(x, top + Math.sin((x / 1024) * Math.PI * 2 * (2 + (i % 3)) + i) * 7);
    ctx.lineTo(1024, 512);
    ctx.fill();
  });
  ctx.fillStyle = ink.marigold;
  ctx.beginPath();
  ctx.ellipse(330, 292, 62, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Flat shadows in three steps, so the 3D looks printed.
function toonSteps() {
  const texture = new THREE.DataTexture(new Uint8Array([105, 190, 255]), 3, 1, THREE.RedFormat);
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

function buildScene() {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight('#ffffff', 1.1));
  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(-4, 4, 6);
  scene.add(sun);

  const system = new THREE.Group();
  system.rotation.set(0.32, 0, -0.2);
  scene.add(system);

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 64, 48),
    new THREE.MeshToonMaterial({ map: planetTexture(), gradientMap: toonSteps() })
  );
  system.add(planet);

  [[1.65, 1.8, ink.navy], [1.8, 1.95, ink.paper], [1.95, 2.1, ink.red], [2.1, 2.2, ink.paper]].forEach(([from, to, color]) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(from, to, 128),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    ring.rotation.x = Math.PI / 2;
    system.add(ring);
  });

  const loader = new THREE.TextureLoader();
  const paper = new THREE.MeshBasicMaterial({ color: ink.paper });
  const cards = PRINTS.map(({ id }, i) => {
    const map = loader.load(printUrl(id, true));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const card = new THREE.Group();
    card.add(new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.8, 0.015), paper));
    const picture = new THREE.MeshBasicMaterial({ map });
    for (const side of [1, -1]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.7), picture);
      face.position.z = side * 0.009;
      if (side < 0) face.rotation.y = Math.PI;
      card.add(face);
    }
    card.userData.angle = (i / PRINTS.length) * Math.PI * 2;
    system.add(card);
    return card;
  });

  return { scene, system, planet, cards };
}

// A striped planet with postcards flying around it. Drag to spin it.
// This file loads on its own, after the page, because three.js is large.
export default function PlanetScene() {
  const holder = useRef(null);

  useEffect(() => {
    const element = holder.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined; // no 3D on this device: the poster behind it is enough
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    element.append(renderer.domElement);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';

    const { scene, system, planet, cards } = buildScene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let spin = 0.25;
    let turned = 0.6;
    let dragging = null;

    function draw(time = 0) {
      const t = time / 1000;
      planet.rotation.y = t * 0.12 + turned * 0.6;
      cards.forEach((card, i) => {
        const angle = card.userData.angle + turned;
        card.position.set(Math.cos(angle) * 2.75, Math.sin(t * 0.8 + i * 1.7) * 0.22, Math.sin(angle) * 2.75);
        card.rotation.set(Math.sin(t * 0.6 + i) * 0.18, Math.PI / 2 - angle + Math.sin(t * 0.5 + i) * 0.35, Math.sin(t * 0.7 + i * 2) * 0.14);
      });
      renderer.render(scene, camera);
    }

    let last = 0;
    function tick(time) {
      const step = Math.min((time - last) / 1000, 0.05);
      last = time;
      if (dragging === null) {
        spin += (0.25 - spin) * step * 1.5; // slow back down after a throw
        turned += spin * step;
      }
      draw(time);
    }

    // Always fits the whole orbit, whatever the shape of the box.
    const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = 3.5 / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1.12, camera.aspect);
      camera.updateProjectionMatrix();
      draw(last);
    });
    resize.observe(element);

    // Rest while it is off the screen.
    const visible = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting && !still ? tick : null);
    });
    visible.observe(element);
    THREE.DefaultLoadingManager.onLoad = () => draw(last);

    const down = (e) => {
      dragging = e.clientX;
      element.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (dragging === null) return;
      const change = (dragging - e.clientX) / 140;
      dragging = e.clientX;
      turned += change;
      spin = change * 30;
      if (still) draw();
    };
    const up = () => {
      dragging = null;
    };
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);

    return () => {
      THREE.DefaultLoadingManager.onLoad = undefined;
      resize.disconnect();
      visible.disconnect();
      renderer.setAnimationLoop(null);
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      system.traverse((part) => {
        part.geometry?.dispose();
        part.material?.map?.dispose();
        part.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={holder} aria-hidden style={{ width: '100%', height: '100%', touchAction: 'pan-y', cursor: 'grab' }} />;
}
