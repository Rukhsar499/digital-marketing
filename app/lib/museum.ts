import * as THREE from "three";
import { LAST_INDEX } from "./works";

export interface MuseumCallbacks {
  /** Called when the nearest work index changes. */
  onIndex: (index: number) => void;
  /** Called every frame with progress in 0..1 along the walk. */
  onProgress: (progress: number) => void;
}

export interface MuseumController {
  goTo: (index: number) => void;
  dispose: () => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const ITEM_KINDS = [
  { kind: "vase", color: "#1e4fbf" },
  { kind: "chair", color: "#c8322b" },
  { kind: "stool", color: "#d43a2a" },
  { kind: "teapot", color: "#1a1a1a" },
] as const;

/** Draws a simple placeholder object onto a canvas and returns it as a texture. */
function itemTexture(kind: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "#e9e3d6";
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = color;
    if (kind === "vase") {
      g.beginPath();
      g.ellipse(128, 200, 52, 80, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(108, 90, 40, 40);
    } else if (kind === "chair") {
      g.fillRect(80, 60, 96, 110);
      g.fillRect(90, 170, 76, 20);
      g.fillRect(90, 190, 12, 90);
      g.fillRect(154, 190, 12, 90);
    } else if (kind === "stool") {
      g.fillRect(60, 170, 136, 24);
      g.fillRect(74, 194, 12, 90);
      g.fillRect(170, 194, 12, 90);
    } else {
      g.beginPath();
      g.arc(120, 200, 70, 0, Math.PI * 2);
      g.fill();
      g.fillRect(180, 180, 40, 14);
      g.fillRect(110, 110, 20, 14);
    }
  }
  return new THREE.CanvasTexture(canvas);
}

/** Adds the hall, columns, sculpture, framed works, and bench to the scene. */
function buildHall(scene: THREE.Scene): void {
  const HALL_LEN = 70;
  const HALL_Z = -25;

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2d2b2, roughness: 0.9, side: THREE.DoubleSide });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.12, metalness: 0.05 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.4 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xd9c7a4, roughness: 0.95 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xe8a317, roughness: 0.5 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1d1812, roughness: 0.6 });

  // Floor and skylight ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, HALL_LEN), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, HALL_Z);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(12, HALL_LEN),
    new THREE.MeshBasicMaterial({ color: 0xcfe3ef, side: THREE.DoubleSide }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 6, HALL_Z);
  scene.add(ceiling);

  const gridPts: THREE.Vector3[] = [];
  for (let x = -6; x <= 6; x += 1.2) gridPts.push(new THREE.Vector3(x, 6.01, 10), new THREE.Vector3(x, 6.01, -60));
  for (let z = 10; z >= -60; z -= 2) gridPts.push(new THREE.Vector3(-6, 6.01, z), new THREE.Vector3(6, 6.01, z));
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(gridPts),
      new THREE.LineBasicMaterial({ color: 0x2b2620 }),
    ),
  );

  // Walls
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL_LEN, 6), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-6, 3, HALL_Z);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL_LEN, 6), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(6, 3, HALL_Z);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Rough stone columns with slight surface distortion
  const roughColumn = (rTop: number, rBottom: number, height: number, x: number, z: number) => {
    const geo = new THREE.CylinderGeometry(rTop, rBottom, height, 40, 10);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x0 = pos.getX(i);
      const y0 = pos.getY(i);
      const z0 = pos.getZ(i);
      const k = Math.sin(y0 * 2.3) * 0.08 + Math.cos(x0 * 7) * 0.04;
      pos.setXYZ(i, x0 * (1 + k), y0, z0 * (1 + k));
    }
    geo.computeVertexNormals();
    const col = new THREE.Mesh(geo, stone);
    col.position.set(x, height / 2, z);
    col.castShadow = true;
    col.receiveShadow = true;
    scene.add(col);
  };
  roughColumn(1.0, 1.2, 6, -4.2, -8);
  roughColumn(0.45, 0.5, 2.4, -3.6, -14);

  // Plinth and sculpture
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.5, 64), cream);
  plinth.position.set(0, 0.25, -14);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(0.6, 0.2, 128, 16), cream);
  sculpture.scale.setScalar(0.7);
  sculpture.position.set(0, 1.4, -14);
  sculpture.castShadow = true;
  scene.add(sculpture);

  // Framed works on the right wall
  const WALL_X = 5.94;
  const positions = [-4, -8, -12, -18, -24, -30, -36, -42];
  positions.forEach((z, i) => {
    const { kind, color } = ITEM_KINDS[i % ITEM_KINDS.length];

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.9), frameMat);
    frame.position.set(WALL_X, 2.2, z);
    scene.add(frame);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 1.0),
      new THREE.MeshStandardMaterial({ map: itemTexture(kind, color), roughness: 0.7 }),
    );
    art.rotation.y = -Math.PI / 2;
    art.position.set(WALL_X - 0.035, 2.2, z);
    scene.add(art);
  });

  // Bench
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 2.2), yellow);
  bench.position.set(3.6, 0.5, -12);
  bench.castShadow = true;
  bench.receiveShadow = true;
  scene.add(bench);
}

/** Creates the Three.js museum on a canvas and returns a controller for it. */
export function createMuseum(canvas: HTMLCanvasElement, callbacks: MuseumCallbacks): MuseumController {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9dcc3);
  scene.fog = new THREE.Fog(0xe9dcc3, 22, 65);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);

  // Lights
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0xd8c3a0, 0.9));
  const sun = new THREE.DirectionalLight(0xffe9c2, 2.4);
  sun.position.set(8, 14, -6);
  sun.target.position.set(0, 0, -20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60 });
  scene.add(sun, sun.target);

  buildHall(scene);

  // Camera path: a gentle weave past the sculpture
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 1.6, 10),
    new THREE.Vector3(-1.2, 1.6, -2),
    new THREE.Vector3(-2.4, 1.6, -10),
    new THREE.Vector3(-2.6, 1.6, -16),
    new THREE.Vector3(-1.0, 1.6, -26),
    new THREE.Vector3(1.4, 1.6, -38),
    new THREE.Vector3(0.0, 1.6, -52),
  ]);

  // Input state
  let target = 0;
  let current = 0;
  let mouseX = 0;
  let lastTouchY: number | null = null;
  let lastIndex = -1;
  let frameId = 0;

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    target = clamp(target + e.deltaY * 0.0003, 0, 1);
  };
  const onTouchStart = (e: TouchEvent) => {
    lastTouchY = e.touches[0].clientY;
  };
  const onTouchMove = (e: TouchEvent) => {
    const y = e.touches[0].clientY;
    if (lastTouchY !== null) target = clamp(target + (lastTouchY - y) * 0.0012, 0, 1);
    lastTouchY = y;
  };
  const onMouseMove = (e: MouseEvent) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  };
  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: true });
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("resize", onResize);

  const loop = () => {
    current += (target - current) * 0.06;
    const p = clamp(current, 0, 1);

    const pos = curve.getPointAt(p);
    const look = curve.getPointAt(clamp(p + 0.02, 0, 1));
    camera.position.set(pos.x, 1.6, pos.z);
    look.y = 1.3;
    look.x -= mouseX * 0.4;
    camera.lookAt(look);

    renderer.render(scene, camera);
    callbacks.onProgress(p);

    const index = clamp(Math.round(target * LAST_INDEX), 0, LAST_INDEX);
    if (index !== lastIndex) {
      lastIndex = index;
      callbacks.onIndex(index);
    }

    frameId = requestAnimationFrame(loop);
  };
  loop();

  return {
    goTo: (index: number) => {
      target = clamp(index / LAST_INDEX, 0, 1);
    },
    dispose: () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial && m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
    },
  };
}
