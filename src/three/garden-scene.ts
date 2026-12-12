import * as THREE from 'three';
import { sideOffset, sizeFactor, visibleArea, wrap } from './layout';

/** Parámetros visuales de la escena 3D (colores alineados con los tokens de Tailwind). */
export const sceneTheme = {
  strawberry: 0xe6266e,
  leaf: 0x5a9a3c,
  seed: 0xffe9a8,
  petal: 0xffffff,
  flowerCenter: 0xffd76a,
  heart: 0xff94b6,
  counts: { strawberries: 9, flowers: 9, hearts: 7 },
  maxPixelRatio: 1.5,
  /** Cuánto suben los objetos al bajar la página (0 = nada, 1 = igual que el contenido). */
  scrollParallax: 0.25,
} as const;

const CAMERA_Z = 14;

interface Floater {
  object: THREE.Object3D;
  /** -1 izquierda, 1 derecha. */
  side: number;
  /** Azar de 0 a 1: qué tan cerca del borde va. */
  spread: number;
  /** Altura en proporción a la pantalla: -1 y 1 son los bordes. */
  y: number;
  scale: number;
  speed: number;
  phase: number;
  spin: THREE.Vector3;
}

const createStrawberry = (): THREE.Group => {
  const group = new THREE.Group();
  const profile = [
    [0, -1], [0.25, -0.85], [0.5, -0.5], [0.68, -0.05], [0.72, 0.3], [0.6, 0.6], [0.3, 0.78], [0, 0.8],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 24),
    new THREE.MeshStandardMaterial({ color: sceneTheme.strawberry, roughness: 0.45 }),
  );
  group.add(body);

  const seedGeometry = new THREE.SphereGeometry(0.04, 6, 6);
  const seedMaterial = new THREE.MeshStandardMaterial({ color: sceneTheme.seed });
  for (let i = 0; i < 18; i++) {
    const y = -0.7 + (i % 6) * 0.22;
    const angle = i * 2.4;
    const radius = 0.68 - Math.abs(y - 0.15) * 0.35;
    const seed = new THREE.Mesh(seedGeometry, seedMaterial);
    seed.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(seed);
  }

  const leafMaterial = new THREE.MeshStandardMaterial({ color: sceneTheme.leaf, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), leafMaterial);
    leaf.scale.set(1, 0.25, 0.5);
    const angle = (i / 5) * Math.PI * 2;
    leaf.position.set(Math.cos(angle) * 0.28, 0.82, Math.sin(angle) * 0.28);
    leaf.rotation.y = -angle;
    group.add(leaf);
  }
  return group;
};

const createFlower = (): THREE.Group => {
  const group = new THREE.Group();
  const petalMaterial = new THREE.MeshStandardMaterial({ color: sceneTheme.petal, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), petalMaterial);
    petal.scale.set(1, 0.3, 0.6);
    const angle = (i / 5) * Math.PI * 2;
    petal.position.set(Math.cos(angle) * 0.32, 0, Math.sin(angle) * 0.32);
    petal.rotation.y = -angle;
    group.add(petal);
  }
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshStandardMaterial({ color: sceneTheme.flowerCenter, roughness: 0.4 }),
  );
  center.position.y = 0.06;
  group.add(center);
  group.rotation.x = Math.PI / 2.5;
  return group;
};

const createHeart = (): THREE.Mesh => {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.5);
  shape.bezierCurveTo(-0.6, -0.1, -0.6, 0.45, 0, 0.2);
  shape.bezierCurveTo(0.6, 0.45, 0.6, -0.1, 0, -0.5);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 });
  geometry.center();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: sceneTheme.heart, roughness: 0.35 }));
};

/**
 * Fondo 3D decorativo: frutillas, flores y corazones flotando.
 * Es progresivo: si WebGL falla, la página sigue funcionando sin él.
 */
export const startGardenScene = (canvas: HTMLCanvasElement, reducedMotion: boolean): (() => void) => {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, sceneTheme.maxPixelRatio));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = CAMERA_Z;

  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(4, 6, 8);
  scene.add(sun);

  /** Un poco más allá del borde, para que entren y salgan sin aparecer de golpe. */
  const EDGE = 1.25;
  const floaters: Floater[] = [];
  const spawn = (factory: () => THREE.Object3D, count: number, scale: number) => {
    for (let i = 0; i < count; i++) {
      const object = factory();
      // Se ubican hacia los costados para no competir con el contenido central.
      const side = i % 2 === 0 ? 1 : -1;
      object.position.z = -Math.random() * 8;
      object.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      scene.add(object);
      floaters.push({
        object,
        side,
        spread: Math.random(),
        // Repartidos de arriba a abajo, con algo de azar, para que no queden todos juntos.
        y: ((i + Math.random()) / count) * 2 * EDGE - EDGE,
        scale: scale * (0.7 + Math.random() * 0.6),
        speed: 0.3 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        spin: new THREE.Vector3(Math.random() * 0.3, 0.2 + Math.random() * 0.4, Math.random() * 0.2),
      });
    }
  };
  spawn(createStrawberry, sceneTheme.counts.strawberries, 0.7);
  spawn(createFlower, sceneTheme.counts.flowers, 0.6);
  spawn(createHeart, sceneTheme.counts.hearts, 0.55);

  const pointer = new THREE.Vector2();
  const onPointerMove = (e: PointerEvent) => {
    pointer.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
  };

  /** Ubica los objetos según el tamaño real de la pantalla y el scroll. */
  const place = (time: number) => {
    const size = sizeFactor(camera.aspect);
    const scrolled = reducedMotion ? 0 : (window.scrollY / canvas.clientHeight) * 2 * sceneTheme.scrollParallax;
    for (const f of floaters) {
      const { halfWidth, halfHeight } = visibleArea(CAMERA_Z - f.object.position.z, camera.fov, camera.aspect);
      f.object.scale.setScalar(f.scale * size);
      f.object.position.x = f.side * sideOffset(f.spread, camera.aspect) * halfWidth;
      f.object.position.y = wrap(f.y + scrolled, EDGE) * halfHeight + Math.sin(time * f.speed + f.phase) * 0.6 * size;
    }
  };

  const resize = () => {
    // Se mide el lienzo y no la ventana: en celular, la ventana cambia de alto
    // cada vez que se esconde la barra del navegador y el fondo daría saltos.
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    place(0);
    // Cambiar el tamaño borra el lienzo: se redibuja, porque sin animación no hay otro cuadro.
    renderer.render(scene, camera);
  };
  resize();

  const clock = new THREE.Clock();
  let frame = 0;
  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    place(clock.elapsedTime);
    for (const f of floaters) {
      f.object.rotation.x += f.spin.x * dt;
      f.object.rotation.y += f.spin.y * dt;
    }
    camera.position.x += (pointer.x * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (-pointer.y * 1.0 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };

  const onVisibility = () => {
    cancelAnimationFrame(frame);
    if (!document.hidden && !reducedMotion) frame = requestAnimationFrame(tick);
  };

  window.addEventListener('resize', resize);
  if (!reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    frame = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    renderer.dispose();
  };
};
