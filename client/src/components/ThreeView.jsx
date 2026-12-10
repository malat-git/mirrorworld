import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { api } from "@/lib/api";

const COLORS = {
  stage: 0x7c3aed,
  seating: 0xbfdbfe,
  registration: 0xd97706,
  food: 0xea580c,
  entrance: 0x16a34a,
  exit: 0xdc2626,
  wall: 0x475569,
  path: 0xbbf7d0,
};

const CHAIR_SPACING = 0.9;
const MAX_CHAIRS = 6000;

function addBox(group, size, color, pos) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshStandardMaterial({ color })
  );
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function buildLayout(space) {
  const group = new THREE.Group();
  const L = space.lengthM;
  const W = space.widthM;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(L, W),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const edge = 0xffffff;
  addBox(group, [L, 0.4, 0.2], edge, [0, 0.2, -W / 2]);
  addBox(group, [L, 0.4, 0.2], edge, [0, 0.2, W / 2]);
  addBox(group, [0.2, 0.4, W], edge, [-L / 2, 0.2, 0]);
  addBox(group, [0.2, 0.4, W], edge, [L / 2, 0.2, 0]);

  const chairs = [];

  for (const o of space.objects || []) {
    const cx = o.x + o.w / 2 - L / 2;
    const cz = o.y + o.h / 2 - W / 2;

    if (o.kind === "stage") {
      addBox(group, [o.w, 1, o.h], COLORS.stage, [cx, 0.5, cz]);
      addBox(group, [o.w, 3, 0.2], 0x1e1b4b, [cx, 2.5, o.y - W / 2 + 0.1]);
    } else if (o.kind === "seating") {
      addBox(group, [o.w, 0.05, o.h], COLORS.seating, [cx, 0.025, cz]);
      const cols = Math.max(1, Math.floor(o.w / CHAIR_SPACING));
      const rows = Math.max(1, Math.floor(o.h / CHAIR_SPACING));
      const x0 = o.x - L / 2 + (o.w - (cols - 1) * CHAIR_SPACING) / 2;
      const z0 = o.y - W / 2 + (o.h - (rows - 1) * CHAIR_SPACING) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          chairs.push([x0 + c * CHAIR_SPACING, z0 + r * CHAIR_SPACING]);
        }
      }
    } else if (o.kind === "registration" || o.kind === "food") {
      addBox(group, [o.w, 1, o.h], COLORS[o.kind], [cx, 0.5, cz]);
      addBox(group, [o.w + 0.1, 0.08, o.h + 0.1], 0x334155, [cx, 1.04, cz]);
    } else if (o.kind === "entrance" || o.kind === "exit") {
      addBox(group, [o.w, 0.05, o.h], COLORS[o.kind], [cx, 0.025, cz]);
      addBox(group, [0.15, 2.6, 0.15], COLORS[o.kind], [cx - o.w / 2, 1.3, cz]);
      addBox(group, [0.15, 2.6, 0.15], COLORS[o.kind], [cx + o.w / 2, 1.3, cz]);
      addBox(group, [o.w + 0.15, 0.3, 0.15], COLORS[o.kind], [cx, 2.65, cz]);
    } else if (o.kind === "wall") {
      addBox(group, [o.w, 3, o.h], COLORS.wall, [cx, 1.5, cz]);
    } else if (o.kind === "path") {
      addBox(group, [o.w, 0.03, o.h], COLORS.path, [cx, 0.02, cz]);
    }
  }

  const count = Math.min(chairs.length, MAX_CHAIRS);
  if (count > 0) {
    const mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.5, 0.45, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x2563eb }),
      count
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      dummy.position.set(chairs[i][0], 0.27, chairs[i][1]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.castShadow = true;
    group.add(mesh);
  }

  return group;
}

export default function ThreeView({ spaceId }) {
  const mountRef = useRef(null);
  const [space, setSpace] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api(`/spaces/${spaceId}`)
      .then((data) => {
        if (!cancelled) setSpace(data.space);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  useEffect(() => {
    if (!space || !mountRef.current) return;
    const mount = mountRef.current;

    const L = space.lengthM;
    const W = space.widthM;
    const maxDim = Math.max(L, W);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setError("Your browser could not start WebGL, so the 3D view is not available.");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8f0fa);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
    camera.position.set(0, maxDim * 0.8, maxDim * 0.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 5;
    controls.maxDistance = maxDim * 3;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(maxDim * 0.5, maxDim, maxDim * 0.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -maxDim;
    sun.shadow.camera.right = maxDim;
    sun.shadow.camera.top = maxDim;
    sun.shadow.camera.bottom = -maxDim;
    sun.shadow.camera.far = maxDim * 4;
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun);

    scene.add(buildLayout(space));

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [space]);

  return (
    <div className="space-y-2">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!space && !error && <p className="text-sm text-slate-500">Loading 3D view...</p>}
      <div
        ref={mountRef}
        className="h-[480px] w-full overflow-hidden rounded-lg border bg-blue-50"
      />
      <p className="text-xs text-slate-500">
        Left mouse: rotate · Right mouse: move · Scroll: zoom. This view shows the last saved layout.
      </p>
    </div>
  );
}