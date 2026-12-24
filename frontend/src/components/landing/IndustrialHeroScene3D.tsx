import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  createBrushedMetalTexture,
  createCalibratedTicksGeometry,
  createGearGeometry,
  createParticleSpriteTexture,
  createRotorDiscGeometry,
} from './three/geometries';
import { detectSceneTier, isWebGLAvailable } from './three/webgl';

export interface IndustrialHeroScene3DProps {
  /** Normalized 0..1 scroll progress ref driven by GSAP ScrollTrigger (zero React re-renders). */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Normalized -1..1 mouse coordinates ref for smooth 3D parallax & tilt. */
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  /** Optional callback fired if WebGL is unavailable or context is lost. */
  onUnavailable?: () => void;
}

/**
 * Full-bleed interactive Three.js exploded-view industrial assembly:
 * - Outer precision ring gear, planetary satellite gears, ball bearing raceway with orbiting chrome spheres,
 *   drilled brake/clutch rotor disc, central splined shaft, champagne-brass locking collar, and 8 hex bolts.
 * - Realistic PBR studio reflections via RoomEnvironment + brushed metal bump map.
 * - Scroll-controlled CAD exploded view + camera flight, mouse-responsive damping, floating dust particles.
 * - Tiered performance for desktop/tablet/mobile, IntersectionObserver pause, reduced-motion static frame,
 *   full resource disposal, and automatic WebGL fallback.
 */
export function IndustrialHeroScene3D({
  scrollProgressRef,
  mouseRef,
  onUnavailable,
}: IndustrialHeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!isWebGLAvailable()) {
      onUnavailable?.();
      return undefined;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(320, container.clientWidth);
    let height = Math.max(320, container.clientHeight);
    let tier = detectSceneTier(width);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: tier !== 'mobile',
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnavailable?.();
      return undefined;
    }

    const maxDpr = tier === 'desktop' ? 2 : tier === 'tablet' ? 1.5 : 1.25;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onUnavailable?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Track disposable resources for guaranteed zero-leak cleanup
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T | null): T | null => {
      if (t) textures.push(t);
      return t;
    };

    const scene = new THREE.Scene();

    // Procedural studio HDR environment reflections (100% local, zero network requests)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    const getBaseCameraZ = (t: typeof tier) => (t === 'desktop' ? 8.2 : t === 'tablet' ? 9.4 : 11.4);
    camera.position.set(0, 0.1, getBaseCameraZ(tier));

    // Cinematic three-point industrial studio lighting
    const ambient = new THREE.AmbientLight(0xd2e4e0, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const mintRim = new THREE.PointLight(0x35b7a1, 22, 22, 1.5);
    mintRim.position.set(4.6, 2.2, 3.8);
    scene.add(mintRim);

    const brassRim = new THREE.PointLight(0xd9b77e, 18, 22, 1.5);
    brassRim.position.set(-4.8, -2.5, 4.2);
    scene.add(brassRim);

    const backLight = new THREE.DirectionalLight(0x35b7a1, 0.9);
    backLight.position.set(-3, 2, -6);
    scene.add(backLight);

    // Shared brushed metal bump texture
    const brushedTex = trackTex(createBrushedMetalTexture());

    // Authentic PARTSPHERE industrial PBR materials
    const gunmetalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2a3b44,
        metalness: 0.92,
        roughness: 0.32,
        bumpMap: brushedTex ?? undefined,
        bumpScale: 0.012,
      }),
    );

    const machinedSteelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9cb1b8,
        metalness: 0.95,
        roughness: 0.22,
        bumpMap: brushedTex ?? undefined,
        bumpScale: 0.01,
      }),
    );

    const chromeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6eff2,
        metalness: 1.0,
        roughness: 0.09,
      }),
    );

    const anodizedPetrolMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x11494a,
        metalness: 0.85,
        roughness: 0.28,
        emissive: 0x072628,
        emissiveIntensity: 0.45,
      }),
    );

    const champagneBrassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9b77e,
        metalness: 0.93,
        roughness: 0.26,
        bumpMap: brushedTex ?? undefined,
        bumpScale: 0.008,
      }),
    );

    const mintWireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x35b7a1,
        transparent: true,
        opacity: 0.42,
      }),
    );

    const brassWireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xd9b77e,
        transparent: true,
        opacity: 0.38,
      }),
    );

    const mintGlowRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x35b7a1,
        transparent: true,
        opacity: 0.28,
      }),
    );

    // Master stage pivot (handles responsive right-side framing on desktop)
    const stageGroup = new THREE.Group();
    const applyStagePosition = (t: typeof tier) => {
      if (t === 'desktop') {
        stageGroup.position.set(2.35, -0.02, 0);
        stageGroup.scale.setScalar(1.0);
      } else if (t === 'tablet') {
        stageGroup.position.set(1.2, -0.1, -0.4);
        stageGroup.scale.setScalar(0.86);
      } else {
        stageGroup.position.set(0, 0.25, -0.9);
        stageGroup.scale.setScalar(0.76);
      }
    };
    applyStagePosition(tier);
    scene.add(stageGroup);

    // Inner interactive assembly (handles mouse tilt & base cinematic angle)
    const assemblyGroup = new THREE.Group();
    assemblyGroup.rotation.set(0.28, -0.52, 0.14);
    stageGroup.add(assemblyGroup);

    // ─── LAYER 1: Outer Machined Precision Ring Gear (back) ───────────────────────────
    const outerGearGroup = new THREE.Group();
    const outerGearGeo = trackGeo(
      createGearGeometry({
        outerRadius: 2.08,
        rootRadius: 1.84,
        boreRadius: 1.46,
        teeth: 26,
        thickness: 0.24,
        bevel: 0.032,
      }),
    );
    const outerGearMesh = new THREE.Mesh(outerGearGeo, gunmetalMat);
    outerGearGroup.add(outerGearMesh);

    const outerAccentRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.66, 0.024, 14, 72)),
      champagneBrassMat,
    );
    outerAccentRing.position.z = 0.14;
    outerGearGroup.add(outerAccentRing);
    assemblyGroup.add(outerGearGroup);

    // ─── LAYER 2: Planetary Satellite Gear Train ────────────────────────────────────
    const planetaryGroup = new THREE.Group();
    const sunGearGeo = trackGeo(
      createGearGeometry({
        outerRadius: 0.72,
        rootRadius: 0.58,
        boreRadius: 0.28,
        teeth: 12,
        thickness: 0.28,
        bevel: 0.028,
      }),
    );
    const sunGearMesh = new THREE.Mesh(sunGearGeo, champagneBrassMat);
    planetaryGroup.add(sunGearMesh);

    const satGearGeo = trackGeo(
      createGearGeometry({
        outerRadius: 0.52,
        rootRadius: 0.41,
        boreRadius: 0.14,
        teeth: 10,
        thickness: 0.26,
        bevel: 0.024,
        spokeCount: 5,
        spokeInnerRadius: 0.18,
        spokeOuterRadius: 0.36,
      }),
    );
    const satPinGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 16));
    const satelliteGears: THREE.Group[] = [];
    for (let i = 0; i < 3; i += 1) {
      const ang = (i * Math.PI * 2) / 3;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(ang) * 1.12, Math.sin(ang) * 1.12, 0);
      const gearMesh = new THREE.Mesh(satGearGeo, anodizedPetrolMat);
      const pinMesh = new THREE.Mesh(satPinGeo, chromeMat);
      pinMesh.rotation.x = Math.PI / 2;
      pivot.add(gearMesh, pinMesh);
      satelliteGears.push(pivot);
      planetaryGroup.add(pivot);
    }
    assemblyGroup.add(planetaryGroup);

    // ─── LAYER 3: Precision Ball Bearing Sub-Assembly ───────────────────────────────
    const bearingGroup = new THREE.Group();
    const outerRace = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.38, 0.125, 22, 64)),
      machinedSteelMat,
    );
    const innerRace = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.92, 0.105, 22, 64)),
      gunmetalMat,
    );
    const cageRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.15, 0.028, 12, 64)),
      champagneBrassMat,
    );
    bearingGroup.add(outerRace, innerRace, cageRing);

    const ballGeo = trackGeo(new THREE.SphereGeometry(0.135, 20, 20));
    const ballsGroup = new THREE.Group();
    const ballCount = tier === 'mobile' ? 10 : 12;
    for (let i = 0; i < ballCount; i += 1) {
      const ang = (i * Math.PI * 2) / ballCount;
      const ball = new THREE.Mesh(ballGeo, chromeMat);
      ball.position.set(Math.cos(ang) * 1.15, Math.sin(ang) * 1.15, 0);
      ballsGroup.add(ball);
    }
    bearingGroup.add(ballsGroup);
    assemblyGroup.add(bearingGroup);

    // ─── LAYER 4: Ventilated Slotted Automotive Rotor Disc ──────────────────────────
    const rotorGroup = new THREE.Group();
    const rotorMesh = new THREE.Mesh(
      trackGeo(createRotorDiscGeometry(1.56, 0.72, 0.12)),
      machinedSteelMat,
    );
    const rotorFlange = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.82, 0.24, 36)),
      anodizedPetrolMat,
    );
    rotorFlange.rotation.x = Math.PI / 2;
    rotorFlange.position.z = 0.04;
    const mintRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.58, 0.014, 10, 84)),
      mintGlowRingMat,
    );
    rotorGroup.add(rotorMesh, rotorFlange, mintRing);
    assemblyGroup.add(rotorGroup);

    // ─── LAYER 5: Central Drive Shaft, Brass Collar & Exploding Hex Bolts ───────────
    const shaftGroup = new THREE.Group();
    const coreShaft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 32)),
      machinedSteelMat,
    );
    coreShaft.rotation.x = Math.PI / 2;
    const shaftCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.31, 0.18, 6)),
      chromeMat,
    );
    shaftCap.rotation.x = Math.PI / 2;
    shaftCap.position.z = 0.7;

    const brassCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.45, 0.075, 16, 40)),
      champagneBrassMat,
    );
    brassCollar.position.z = 0.22;

    const shaftGlow = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.39, 0.012, 8, 48)),
      mintGlowRingMat,
    );
    shaftGlow.position.z = 0.45;
    shaftGroup.add(coreShaft, shaftCap, brassCollar, shaftGlow);
    assemblyGroup.add(shaftGroup);

    // 8 radial hex fasteners that explode radially & forward on scroll
    const boltHeadGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 6));
    const boltShankGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.34, 12));
    const bolts: Array<{ group: THREE.Group; dirX: number; dirY: number; baseR: number }> = [];
    const boltsContainer = new THREE.Group();
    const boltCount = 8;
    for (let i = 0; i < boltCount; i += 1) {
      const ang = (i * Math.PI * 2) / boltCount;
      const bGroup = new THREE.Group();
      const head = new THREE.Mesh(boltHeadGeo, champagneBrassMat);
      head.rotation.x = Math.PI / 2;
      head.position.z = 0.17;
      const shank = new THREE.Mesh(boltShankGeo, chromeMat);
      shank.rotation.x = Math.PI / 2;
      bGroup.add(head, shank);
      const dirX = Math.cos(ang);
      const dirY = Math.sin(ang);
      const baseR = 0.58;
      bGroup.position.set(dirX * baseR, dirY * baseR, 0.35);
      boltsContainer.add(bGroup);
      bolts.push({ group: bGroup, dirX, dirY, baseR });
    }
    assemblyGroup.add(boltsContainer);

    // ─── LAYER 6: CAD Calibrated Telemetry Halo Rings ───────────────────────────────
    const haloOuter = new THREE.Group();
    const outerTicks = new THREE.LineSegments(
      trackGeo(createCalibratedTicksGeometry(2.52, 72, 0.055, 0.14, 6)),
      mintWireMat,
    );
    const outerArcGeo = trackGeo(new THREE.BufferGeometry());
    const arcPts: number[] = [];
    const arcSegs = 96;
    for (let i = 0; i <= arcSegs; i += 1) {
      const a = (i / arcSegs) * Math.PI * 2;
      arcPts.push(Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0);
    }
    outerArcGeo.setAttribute('position', new THREE.Float32BufferAttribute(arcPts, 3));
    const outerArc = new THREE.LineLoop(outerArcGeo, mintWireMat);
    haloOuter.add(outerTicks, outerArc);
    stageGroup.add(haloOuter);

    const haloTilt = new THREE.Group();
    haloTilt.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    const innerTicks = new THREE.LineSegments(
      trackGeo(createCalibratedTicksGeometry(2.85, 48, 0.04, 0.11, 4)),
      brassWireMat,
    );
    haloTilt.add(innerTicks);
    stageGroup.add(haloTilt);

    // ─── LAYER 7: Volumetric Metallic Dust Particles ────────────────────────────────
    const particleCount = tier === 'desktop' ? 380 : tier === 'tablet' ? 210 : 110;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const cMint = new THREE.Color(0x35b7a1);
    const cBrass = new THREE.Color(0xd9b77e);
    const cMist = new THREE.Color(0xcbd8d2);

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3;
      const spreadX = tier === 'mobile' ? 10 : 16;
      const spreadY = tier === 'mobile' ? 9 : 11;
      particlePositions[i3] = (Math.random() - 0.5) * spreadX;
      particlePositions[i3 + 1] = (Math.random() - 0.5) * spreadY;
      particlePositions[i3 + 2] = (Math.random() - 0.5) * 10 - 1.5;

      const r = Math.random();
      const chosen = r < 0.48 ? cMint : r < 0.78 ? cBrass : cMist;
      particleColors[i3] = chosen.r;
      particleColors[i3 + 1] = chosen.g;
      particleColors[i3 + 2] = chosen.b;
    }

    const particlesGeo = trackGeo(new THREE.BufferGeometry());
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const spriteTex = trackTex(createParticleSpriteTexture());
    const particlesMat = trackMat(
      new THREE.PointsMaterial({
        size: tier === 'mobile' ? 0.085 : 0.105,
        map: spriteTex ?? undefined,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // ─── Animation State ────────────────────────────────────────────────────────────
    let isVisible = true;
    let destroyed = false;
    let rafId = 0;
    const clock = new THREE.Clock();
    let smoothScroll = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let entrance = prefersReduced ? 1 : 0;

    // Initial exploded-view positions (settles smoothly on entrance, then explodes again on scroll)
    const applyLayerTransforms = (explodeFactor: number, time: number) => {
      // Base cinematic slightly-exploded spacing so depth reads immediately at rest
      const e = 0.28 + explodeFactor * 1.15;

      outerGearGroup.position.z = -0.78 * e;
      outerGearMesh.rotation.z = time * 0.14;

      planetaryGroup.position.z = -0.18 * e;
      planetaryGroup.rotation.z = -time * 0.11;
      sunGearMesh.rotation.z = time * 0.42;
      satelliteGears.forEach((sat, idx) => {
        sat.rotation.z = -time * 0.56 + idx * 0.5;
      });

      bearingGroup.position.z = 0.48 * e;
      ballsGroup.rotation.z = time * 0.48;
      cageRing.rotation.z = -time * 0.22;

      rotorGroup.position.z = 1.04 * e;
      rotorGroup.rotation.z = time * 0.18;

      shaftGroup.position.z = 1.56 * e;
      shaftGroup.rotation.z = -time * 0.26;

      bolts.forEach((b) => {
        const rad = b.baseR + explodeFactor * 0.62;
        b.group.position.set(b.dirX * rad, b.dirY * rad, 1.58 * e + 0.36 + explodeFactor * 0.55);
        b.group.rotation.z = time * 0.7;
      });
    };

    const renderFrame = (time: number, dt: number) => {
      // Smooth entrance settle (first ~1.25s)
      if (entrance < 1) {
        entrance = Math.min(1, entrance + dt * 0.9);
      }
      const easeOut = 1 - Math.pow(1 - entrance, 3);

      // Smoothly damp scroll & pointer targets
      const targetScroll = Math.max(0, Math.min(1, scrollProgressRef.current));
      smoothScroll += (targetScroll - smoothScroll) * Math.min(1, dt * 6.5);

      const tMouseX = Math.max(-1, Math.min(1, mouseRef.current.x));
      const tMouseY = Math.max(-1, Math.min(1, mouseRef.current.y));
      smoothMouseX += (tMouseX - smoothMouseX) * Math.min(1, dt * 4.5);
      smoothMouseY += (tMouseY - smoothMouseY) * Math.min(1, dt * 4.5);

      // Entrance begins exploded & zoomed slightly back, then locks into crisp presentation
      const entranceExplode = (1 - easeOut) * 0.65;
      const explodeFactor = smoothScroll + entranceExplode;

      applyLayerTransforms(explodeFactor, time);

      // Subtle continuous breathing + pointer-driven 3D tilt + scroll camera orbit
      const floatY = Math.sin(time * 0.75) * 0.08;
      assemblyGroup.position.y = floatY;
      assemblyGroup.scale.setScalar(0.86 + easeOut * 0.14);

      const targetRotY = -0.52 + smoothMouseX * 0.42 + smoothScroll * 0.85;
      const targetRotX = 0.28 + smoothMouseY * 0.28 - smoothScroll * 0.25;
      assemblyGroup.rotation.y += (targetRotY - assemblyGroup.rotation.y) * Math.min(1, dt * 6);
      assemblyGroup.rotation.x += (targetRotX - assemblyGroup.rotation.x) * Math.min(1, dt * 6);
      assemblyGroup.rotation.z = 0.14 + Math.sin(time * 0.38) * 0.03;

      // Calibrated telemetry halos counter-rotate gently
      haloOuter.rotation.z = -time * 0.08 + smoothScroll * 0.5;
      haloOuter.position.z = -0.35 - smoothScroll * 0.4;
      haloTilt.rotation.z = time * 0.06;
      haloTilt.rotation.y = Math.PI * 0.14 + smoothMouseX * 0.18;

      // Atmospheric particles drift & respond subtly to pointer parallax
      particles.rotation.y = time * 0.02 + smoothMouseX * 0.12;
      particles.rotation.x = Math.sin(time * 0.04) * 0.05 + smoothMouseY * 0.08;

      // Scroll-controlled camera fly-in & slight vertical lift
      const baseZ = getBaseCameraZ(tier);
      camera.position.z = baseZ - smoothScroll * 1.65 + (1 - easeOut) * 1.1;
      camera.position.x = smoothMouseX * 0.35;
      camera.position.y = 0.1 - smoothMouseY * 0.2 + smoothScroll * 0.45;
      camera.lookAt(stageGroup.position.x * 0.22, 0, 0);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (destroyed) return;
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      renderFrame(elapsed, dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReduced || destroyed || rafId !== 0 || !isVisible) return;
      clock.getDelta(); // reset delta spike after pause
      rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Initial render
    if (prefersReduced) {
      applyLayerTransforms(0.15, 0.8);
      camera.position.set(0, 0.1, getBaseCameraZ(tier));
      camera.lookAt(stageGroup.position.x * 0.22, 0, 0);
      renderer.render(scene, camera);
    } else {
      renderFrame(0, 0.016);
      startLoop();
    }

    // Resize observer
    const onResize = () => {
      if (destroyed || !container) return;
      width = Math.max(320, container.clientWidth);
      height = Math.max(320, container.clientHeight);
      const nextTier = detectSceneTier(width);
      tier = nextTier;
      applyStagePosition(tier);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'desktop' ? 2 : tier === 'tablet' ? 1.5 : 1.25));
      renderer.setSize(width, height);
      if (prefersReduced) {
        camera.position.set(0, 0.1, getBaseCameraZ(tier));
        camera.lookAt(stageGroup.position.x * 0.22, 0, 0);
        renderer.render(scene, camera);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Pause rendering whenever scrolled off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    return () => {
      destroyed = true;
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mouseRef, onUnavailable, scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-full h-full pointer-events-none select-none"
    />
  );
}

export default IndustrialHeroScene3D;
