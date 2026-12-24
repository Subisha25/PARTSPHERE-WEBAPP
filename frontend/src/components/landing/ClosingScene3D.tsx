import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { detectSceneTier, isWebGLAvailable } from './three/webgl';

/**
 * Lightweight 3D gyroscopic industrial core for the Final CTA closing stage.
 * Interlocking anodized petrol, brushed steel, and champagne-brass gimbal rings.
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

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 0, 7.6);

    scene.add(new THREE.AmbientLight(0xd2e4e0, 0.35));
    const mintLight = new THREE.PointLight(0x35b7a1, 20, 20, 1.5);
    mintLight.position.set(4, 3, 5);
    scene.add(mintLight);
    const brassLight = new THREE.PointLight(0xd9b77e, 14, 20, 1.5);
    brassLight.position.set(-4, -2, 4);
    scene.add(brassLight);

    const gyro = new THREE.Group();
    scene.add(gyro);

    const ringOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.55, 0.032, 14, 96)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x35b7a1,
          metalness: 0.9,
          roughness: 0.25,
          transparent: true,
          opacity: 0.55,
        }),
      ),
    );
    ringOuter.rotation.x = Math.PI * 0.35;

    const ringMid = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.05, 0.042, 16, 84)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd9b77e,
          metalness: 0.94,
          roughness: 0.24,
          transparent: true,
          opacity: 0.48,
        }),
      ),
    );
    ringMid.rotation.y = Math.PI * 0.28;

    const ringInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.52, 0.055, 16, 72)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x8ea6b0,
          metalness: 0.96,
          roughness: 0.2,
          transparent: true,
          opacity: 0.36,
        }),
      ),
    );

    const coreWire = new THREE.LineSegments(
      trackGeo(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.95, 1))),
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0x35b7a1,
          transparent: true,
          opacity: 0.2,
        }),
      ),
    );

    gyro.add(ringOuter, ringMid, ringInner, coreWire);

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
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const renderOnce = (t: number, dt: number) => {
      smoothX += (pointerX - smoothX) * Math.min(1, dt * 4);
      smoothY += (pointerY - smoothY) * Math.min(1, dt * 4);

      ringOuter.rotation.z = t * 0.14;
      ringMid.rotation.x = t * 0.2 + 0.4;
      ringInner.rotation.y = -t * 0.24;
      ringInner.rotation.x = Math.sin(t * 0.3) * 0.35;
      coreWire.rotation.y = t * 0.18;
      coreWire.rotation.x = -t * 0.12;

      gyro.rotation.y = smoothX * 0.35;
      gyro.rotation.x = smoothY * 0.22;
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (destroyed || !isVisible) {
        rafId = 0;
        return;
      }
      renderOnce(clock.elapsedTime, Math.min(0.05, clock.getDelta()));
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || destroyed || rafId !== 0 || !isVisible) return;
      clock.getDelta();
      rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          if (prefersReduced) renderOnce(0.6, 0.016);
          else startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    if (!prefersReduced) {
      container.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const onResize = () => {
      if (destroyed || !mount) return;
      width = Math.max(320, mount.clientWidth);
      height = Math.max(320, mount.clientHeight);
      tier = detectSceneTier(width);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'desktop' ? 1.75 : 1.25));
      renderer.setSize(width, height);
      if (prefersReduced) renderOnce(0.6, 0.016);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      stopLoop();
      observer.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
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
      className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
    />
  );
}

export default ClosingScene3D;
