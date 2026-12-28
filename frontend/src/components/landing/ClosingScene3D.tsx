import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { detectSceneTier, isWebGLAvailable } from './three/webgl';

interface MicroPartNode {
  ox: number;
  oy: number;
  oz: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  rz: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  scale: number;
  speed: number;
  phase: number;
  meshIdx: number;
  instanceIdx: number;
}

/**
 * Builds a crisp miniature 8-tooth extruded gear geometry with center bore.
 */
function createMiniGearGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const teeth = 8;
  const innerR = 0.036;
  const outerR = 0.052;
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 0.5) / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x0 = Math.cos(a0) * r;
    const y0 = Math.sin(a0) * r;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.016, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

/**
 * Builds a miniature washer / ring with flat face & hollow center.
 */
function createMiniWasherGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.044, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.024, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled: false });
  geo.center();
  return geo;
}

function readThemeHex(cssVar: string, fallback: string): number {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(raw)) {
      return parseInt(raw.slice(1), 16);
    }
  } catch {
    // ignore DOM errors
  }
  return parseInt(fallback.slice(1), 16);
}

/**
 * Dense field of tiny PARTSPHERE-inspired 3D mechanical spare-part objects:
 * - Miniature toothed gears
 * - Tiny hex nuts
 * - Precision bearing rings
 * - Miniature flat washers
 * - Small compressor bolts / cylindrical pins
 * - Tiny mechanical discs / rotors
 * - Micro metallic bearing balls (NOT oversized spheres!)
 *
 * Uses 7 shared InstancedMesh layers with full WebGL disposal on unmount.
 */
export function ClosingScene3D({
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
    let height = Math.max(320, mount.clientHeight);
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'desktop' ? 1.75 : 1.25));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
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

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0, 8.8);

    // Subtle restrained metallic lighting
    const accentHex = readThemeHex('--color-accent', '#35B7A1');
    const secondaryHex = readThemeHex('--color-secondary', '#147D72');
    const primaryHex = readThemeHex('--color-primary', '#102A35');

    scene.add(new THREE.AmbientLight(0xcddde0, 0.45));
    const tealLight = new THREE.PointLight(accentHex, 30, 30, 1.35);
    tealLight.position.set(4.8, 3.0, 5.5);
    scene.add(tealLight);
    const goldLight = new THREE.PointLight(0xd9b77e, 24, 28, 1.35);
    goldLight.position.set(-4.8, -2.4, 5.0);
    scene.add(goldLight);
    const rimLight = new THREE.PointLight(0xc4d4da, 16, 26, 1.4);
    rimLight.position.set(0, 4.2, 3.2);
    scene.add(rimLight);

    // 7 distinct tiny mechanical spare-part geometries (shared across instances!)
    const partGeos = [
      trackGeo(createMiniGearGeometry()),                              // 0: Tiny gear
      trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 6)),    // 1: Tiny hex nut
      trackGeo(new THREE.TorusGeometry(0.042, 0.012, 8, 20)),          // 2: Bearing ring
      trackGeo(createMiniWasherGeometry()),                            // 3: Flat washer
      trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.068, 8)),    // 4: Small bolt / pin
      trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.011, 12)),   // 5: Mechanical disc / rotor
      trackGeo(new THREE.SphereGeometry(0.022, 8, 8)),                 // 6: Micro bearing ball
    ];

    const sharedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.9,
        roughness: 0.22,
      }),
    );

    const totalTarget = tier === 'mobile' ? 196 : tier === 'tablet' ? 385 : 686;
    const perMesh = Math.max(12, Math.floor(totalTarget / partGeos.length));
    const meshes: THREE.InstancedMesh[] = partGeos.map((geo) => {
      const m = new THREE.InstancedMesh(geo, sharedMat, perMesh);
      scene.add(m);
      return m;
    });

    const palette = [
      new THREE.Color(accentHex),     // Teal
      new THREE.Color(0xd9b77e),      // Muted gold
      new THREE.Color(0xb8c6cc),      // Silver
      new THREE.Color(0x52646d),      // Dark metallic grey
      new THREE.Color(secondaryHex),  // Emerald teal
      new THREE.Color(primaryHex).lerp(new THREE.Color(0x3b6374), 0.45), // Navy highlight
    ];

    const nodes: MicroPartNode[] = [];
    const dummy = new THREE.Object3D();
    const totalCount = perMesh * partGeos.length;

    // Distribute uniformly using a jittered golden-ratio phyllotaxis + depth layers across the entire canvas
    const cols = tier === 'mobile' ? 14 : tier === 'tablet' ? 22 : 34;
    const rows = Math.ceil(totalCount / cols);
    const spanX = tier === 'mobile' ? 9.5 : 15.6;
    const spanY = tier === 'mobile' ? 7.8 : 7.8;

    let globalIdx = 0;
    for (let mIdx = 0; mIdx < partGeos.length; mIdx++) {
      for (let iIdx = 0; iIdx < perMesh; iIdx++) {
        const shuffled = (globalIdx * 137) % totalCount;
        const c = shuffled % cols;
        const r = Math.floor(shuffled / cols);
        const jx = Math.sin(globalIdx * 12.9898) * 0.24;
        const jy = Math.cos(globalIdx * 78.233) * 0.22;

        const ox = ((c + 0.5) / cols - 0.5) * spanX + jx;
        const oy = ((r + 0.5) / rows - 0.5) * spanY + jy;
        const oz = ((globalIdx * 29) % 100) / 100 * 3.8 - 2.9;

        // Slightly smaller particles near center text zone for crisp readability
        const centerDist = Math.hypot(ox / 4.2, oy / 1.9);
        const sizeMod = centerDist < 1.0 ? 0.62 + centerDist * 0.28 : 0.85 + ((globalIdx * 19) % 100) / 100 * 0.45;

        const node: MicroPartNode = {
          ox,
          oy,
          oz,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          rx: ((globalIdx * 7) % 100) / 100 * Math.PI,
          ry: ((globalIdx * 13) % 100) / 100 * Math.PI,
          rz: ((globalIdx * 17) % 100) / 100 * Math.PI,
          spinX: (globalIdx % 2 === 0 ? 1 : -1) * (0.18 + (globalIdx % 5) * 0.08),
          spinY: (globalIdx % 3 === 0 ? 1 : -1) * (0.22 + (globalIdx % 4) * 0.09),
          spinZ: (globalIdx % 4 === 0 ? -1 : 1) * (0.14 + (globalIdx % 6) * 0.06),
          scale: sizeMod,
          speed: 0.35 + ((globalIdx * 11) % 100) / 100 * 0.45,
          phase: globalIdx * 0.37,
          meshIdx: mIdx,
          instanceIdx: iIdx,
        };
        nodes.push(node);

        dummy.position.set(ox, oy, oz);
        dummy.rotation.set(node.rx, node.ry, node.rz);
        dummy.scale.setScalar(sizeMod);
        dummy.updateMatrix();
        meshes[mIdx].setMatrixAt(iIdx, dummy.matrix);
        meshes[mIdx].setColorAt(iIdx, palette[(globalIdx + mIdx) % palette.length]);

        globalIdx++;
      }
      meshes[mIdx].instanceMatrix.needsUpdate = true;
      const instColor = meshes[mIdx].instanceColor;
      if (instColor) instColor.needsUpdate = true;
    }

    let pointerX = 99;
    let pointerY = 99;
    let isVisible = false;
    let destroyed = false;
    let rafId = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerX = nx * (spanX * 0.5);
      pointerY = ny * (spanY * 0.5);
    };

    const onPointerLeave = () => {
      pointerX = 99;
      pointerY = 99;
    };

    const renderOnce = (t: number) => {
      const repulseR = 2.25;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const driftX = n.ox + Math.sin(t * n.speed + n.phase) * 0.12;
        const driftY = n.oy + Math.cos(t * n.speed * 0.85 + n.phase) * 0.11;

        const dx = n.x - pointerX;
        const dy = n.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < repulseR && dist > 0.01) {
          const wave = 1 + Math.sin(dist * 4.2 - t * 6.0) * 0.25;
          const force = (1 - dist / repulseR) * 0.075 * wave;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }

        // Smooth damped spring return to home coordinate
        n.vx += (driftX - n.x) * 0.06;
        n.vy += (driftY - n.y) * 0.06;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;

        dummy.position.set(n.x, n.y, n.oz + Math.sin(t * 0.5 + n.phase) * 0.1);
        dummy.rotation.set(
          n.rx + t * n.spinX,
          n.ry + t * n.spinY,
          n.rz + t * n.spinZ,
        );
        dummy.scale.setScalar(n.scale);
        dummy.updateMatrix();
        meshes[n.meshIdx].setMatrixAt(n.instanceIdx, dummy.matrix);
      }

      for (let m = 0; m < meshes.length; m++) {
        meshes[m].instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (destroyed || !isVisible) {
        rafId = 0;
        return;
      }
      clock.getDelta();
      renderOnce(clock.elapsedTime);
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
      { threshold: 0.04 },
    );
    observer.observe(container);

    const onResize = () => {
      if (destroyed) return;
      width = Math.max(320, mount.clientWidth);
      height = Math.max(320, mount.clientHeight);
      tier = detectSceneTier(width);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (prefersReduced) renderOnce(0);
    };

    if (prefersReduced) {
      renderOnce(0);
    } else {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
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

export default ClosingScene3D;
