import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { detectSceneTier, isWebGLAvailable } from './three/webgl';

/**
 * Lightweight ambient 3D metallic spare-parts ecosystem for the Workflow section.
 * Depicts floating AC compressor cylinder, copper cooling coil, washer drum ring,
 * precision bearing, sensors, and glowing supply-network paths.
 */
export function WorkflowPartsScene3D({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container || !isWebGLAvailable()) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(320, mount.clientWidth);
    let height = Math.max(360, mount.clientHeight);
    let tier = detectSceneTier(width);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: tier !== 'mobile',
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'desktop' ? 1.6 : 1.2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 50);
    camera.position.set(0, 0, 11.5);

    scene.add(new THREE.AmbientLight(0xd2e4e0, 0.35));
    const tealLight = new THREE.PointLight(0x35b7a1, 24, 28, 1.4);
    tealLight.position.set(-5, 4, 6);
    scene.add(tealLight);
    const goldLight = new THREE.PointLight(0xd9b77e, 18, 28, 1.4);
    goldLight.position.set(5, -3, 5);
    scene.add(goldLight);

    // Shared PBR metallic materials (reused across parts for performance)
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9fb3ba,
        metalness: 0.94,
        roughness: 0.24,
        transparent: true,
        opacity: 0.42,
      }),
    );
    const tealMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x35b7a1,
        metalness: 0.88,
        roughness: 0.28,
        transparent: true,
        opacity: 0.4,
      }),
    );
    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9b77e,
        metalness: 0.95,
        roughness: 0.22,
        transparent: true,
        opacity: 0.38,
      }),
    );
    const wireMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0x35b7a1, transparent: true, opacity: 0.16 }),
    );

    const root = new THREE.Group();
    scene.add(root);

    // 1. AC Compressor Cylinder Assembly (upper left)
    const compressor = new THREE.Group();
    compressor.position.set(-5.2, 2.3, -1.6);
    const compBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 1.65, 24)), steelMat);
    const compCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2)), tealMat);
    compCap.position.y = 0.82;
    compressor.add(compBody, compCap);
    root.add(compressor);

    // 2. Refrigerator Cooling Coil Loop (lower left)
    const coil = new THREE.Mesh(trackGeo(new THREE.TorusKnotGeometry(0.85, 0.085, 64, 10, 2, 3)), brassMat);
    coil.position.set(-4.6, -2.5, -2.2);
    root.add(coil);

    // 3. Washing Machine Drum Ring (upper right)
    const drumGroup = new THREE.Group();
    drumGroup.position.set(5.4, 2.0, -2.0);
    const drumOuter = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.15, 0.09, 16, 48)), steelMat);
    const drumInner = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.72, 0.055, 12, 36)), tealMat);
    drumGroup.add(drumOuter, drumInner);
    root.add(drumGroup);

    // 4. Precision Bearing (lower right)
    const bearing = new THREE.Group();
    bearing.position.set(4.8, -2.4, -1.4);
    const bRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.72, 0.14, 14, 36)), brassMat);
    const ballGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 10));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ball = new THREE.Mesh(ballGeo, steelMat);
      ball.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0);
      bearing.add(ball);
    }
    bearing.add(bRing);
    root.add(bearing);

    // 5. Supply-Network Glowing Paths Connecting Parts
    const paths = [
      new THREE.CatmullRomCurve3([
        compressor.position.clone(),
        new THREE.Vector3(-1.8, 1.1, -3.0),
        new THREE.Vector3(1.8, 0.8, -2.8),
        drumGroup.position.clone(),
      ]),
      new THREE.CatmullRomCurve3([
        coil.position.clone(),
        new THREE.Vector3(-1.2, -1.2, -3.4),
        new THREE.Vector3(1.9, -0.8, -2.6),
        bearing.position.clone(),
      ]),
      new THREE.CatmullRomCurve3([
        compressor.position.clone(),
        new THREE.Vector3(-2.6, 0, -2.2),
        coil.position.clone(),
      ]),
      new THREE.CatmullRomCurve3([
        drumGroup.position.clone(),
        new THREE.Vector3(2.8, -0.2, -2.2),
        bearing.position.clone(),
      ]),
    ];

    paths.forEach((curve) => {
      const pts = curve.getPoints(36);
      const lineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
      root.add(new THREE.Line(lineGeo, wireMat));
    });

    // 6. Floating Valve/Sensor Nodes (desktop/tablet instanced)
    const nodeCount = tier === 'mobile' ? 16 : 36;
    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
    const nodeInst = new THREE.InstancedMesh(nodeGeo, tealMat, nodeCount);
    const dummy = new THREE.Object3D();
    const seeds: Array<{ x: number; y: number; z: number; sp: number; ph: number }> = [];
    for (let i = 0; i < nodeCount; i++) {
      const x = ((i * 73) % 100) / 100 * 14 - 7;
      const y = ((i * 41) % 100) / 100 * 7 - 3.5;
      const z = -((i * 19) % 100) / 100 * 4 - 1.5;
      seeds.push({ x, y, z, sp: 0.4 + (i % 5) * 0.14, ph: i * 0.7 });
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      nodeInst.setMatrixAt(i, dummy.matrix);
    }
    nodeInst.instanceMatrix.needsUpdate = true;
    root.add(nodeInst);

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let isVisible = false;
    let destroyed = false;
    let rafId = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const drawFrame = (t: number, dt: number) => {
      smoothX += (pointerX - smoothX) * Math.min(1, dt * 3.5);
      smoothY += (pointerY - smoothY) * Math.min(1, dt * 3.5);

      root.rotation.y = smoothX * 0.08;
      root.rotation.x = smoothY * 0.05;

      compressor.rotation.y = t * 0.22;
      compressor.position.y = 2.3 + Math.sin(t * 0.6) * 0.18;

      coil.rotation.x = t * 0.18;
      coil.rotation.y = -t * 0.14;

      drumGroup.rotation.z = t * 0.26;
      drumGroup.rotation.y = Math.sin(t * 0.35) * 0.25;

      bearing.rotation.z = -t * 0.32;
      bearing.rotation.x = Math.cos(t * 0.4) * 0.2;

      for (let i = 0; i < nodeCount; i++) {
        const s = seeds[i];
        dummy.position.set(
          s.x + Math.sin(t * s.sp + s.ph) * 0.16,
          s.y + Math.cos(t * s.sp + s.ph) * 0.2,
          s.z,
        );
        dummy.rotation.set(t * 0.3 + s.ph, t * 0.25, 0);
        dummy.updateMatrix();
        nodeInst.setMatrixAt(i, dummy.matrix);
      }
      nodeInst.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (destroyed || !isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, clock.getDelta());
      drawFrame(clock.elapsedTime, dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !prefersReduced && rafId === 0) {
          clock.getDelta();
          rafId = window.requestAnimationFrame(loop);
        } else if (!isVisible && rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onResize = () => {
      if (destroyed) return;
      width = Math.max(320, mount.clientWidth);
      height = Math.max(360, mount.clientHeight);
      tier = detectSceneTier(width);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (prefersReduced) drawFrame(0, 0.016);
    };

    if (prefersReduced) {
      drawFrame(0, 0.016);
    } else {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [containerRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

export default WorkflowPartsScene3D;
