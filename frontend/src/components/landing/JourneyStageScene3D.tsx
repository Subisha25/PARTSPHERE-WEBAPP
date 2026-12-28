import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { isWebGLAvailable } from './three/webgl';

function readThemeHex(cssVar: string, fallback: string): number {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(raw)) return parseInt(raw.slice(1), 16);
  } catch {
    // ignore lookup issues
  }
  return parseInt(fallback.slice(1), 16);
}

function makeCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createExtrudedGear(outerR: number, innerR: number, teeth: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 0.52) / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x0 = Math.cos(a0) * r;
    const y0 = Math.sin(a0) * r;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.44, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.14,
    bevelSize: depth * 0.1,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createShieldGeometry(scale = 1): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 1.02 * scale);
  s.lineTo(0.8 * scale, 0.7 * scale);
  s.quadraticCurveTo(0.78 * scale, -0.34 * scale, 0, -0.98 * scale);
  s.quadraticCurveTo(-0.78 * scale, -0.34 * scale, -0.8 * scale, 0.7 * scale);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.18 * scale,
    bevelEnabled: true,
    bevelThickness: 0.045 * scale,
    bevelSize: 0.04 * scale,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createCheckmarkGroup(mat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const shortBar = new THREE.Mesh(new THREE.BoxGeometry(0.13 * scale, 0.4 * scale, 0.08 * scale), mat);
  shortBar.position.set(-0.17 * scale, -0.05 * scale, 0);
  shortBar.rotation.z = Math.PI * 0.25;
  const longBar = new THREE.Mesh(new THREE.BoxGeometry(0.13 * scale, 0.74 * scale, 0.08 * scale), mat);
  longBar.position.set(0.17 * scale, 0.08 * scale, 0);
  longBar.rotation.z = -Math.PI * 0.24;
  g.add(shortBar, longBar);
  return g;
}

/**
 * 5 distinct, cinematic, carefully framed Three.js scenes for PARTSPHERE's public workflow:
 * 01 Technician Registration & Verification — Identity shield, KYC docs & laser scan
 * 02 Parts Request Submission — Multi-part appliance spare selector (gear, coil, compressor)
 * 03 Quotation Acceptance & Order Creation — Document slab, mechanical part & confirmation seal
 * 04 Packing & Dispatch — Open/taped shipping box, packing foam & moving delivery van
 * 05 Delivery Confirmation & Order Completion — Sealed parcel, pedestal & verified check medallion
 */
export function JourneyStageScene3D({ activeIndex }: { activeIndex: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeIndex);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !isWebGLAvailable()) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = Math.max(280, mount.clientWidth);
    let height = Math.max(220, mount.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const tg = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const tm = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const tt = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Generous FOV / distance so zero 3D parts clip at panel edges on any laptop aspect ratio
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    camera.position.set(0, 0.72, 7.2);
    camera.lookAt(0, -0.05, 0);

    const accentHex = readThemeHex('--color-accent', '#35B7A1');
    const secondaryHex = readThemeHex('--color-secondary', '#147D72');

    scene.add(new THREE.AmbientLight(0xd9eae6, 0.52));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4.5, 6.0, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const tealRim = new THREE.PointLight(accentHex, 28, 22, 1.35);
    tealRim.position.set(-4.5, 2.6, 4.2);
    scene.add(tealRim);

    const goldRim = new THREE.PointLight(0xd9b77e, 22, 22, 1.35);
    goldRim.position.set(4.5, -1.8, 3.8);
    scene.add(goldRim);

    // Shared PBR materials
    const tealMat = tm(new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.65, roughness: 0.24 }));
    const emeraldMat = tm(new THREE.MeshStandardMaterial({ color: secondaryHex, metalness: 0.58, roughness: 0.3 }));
    const goldMat = tm(new THREE.MeshStandardMaterial({ color: 0xd9b77e, metalness: 0.9, roughness: 0.2 }));
    const copperMat = tm(new THREE.MeshStandardMaterial({ color: 0xc47e4f, metalness: 0.88, roughness: 0.26 }));
    const steelMat = tm(new THREE.MeshStandardMaterial({ color: 0xc4d3d8, metalness: 0.92, roughness: 0.2 }));
    const darkMetalMat = tm(new THREE.MeshStandardMaterial({ color: 0x132e39, metalness: 0.72, roughness: 0.32 }));
    const kraftMat = tm(new THREE.MeshStandardMaterial({ color: 0xc59f67, metalness: 0.12, roughness: 0.74 }));
    const foamMat = tm(new THREE.MeshStandardMaterial({ color: 0xdce8e5, metalness: 0.05, roughness: 0.88 }));
    const glassMat = tm(
      new THREE.MeshStandardMaterial({
        color: accentHex,
        metalness: 0.3,
        roughness: 0.15,
        transparent: true,
        opacity: 0.38,
      }),
    );

    // Subtle ground plane with soft shadow reception
    const floor = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(14, 10)),
      tm(new THREE.ShadowMaterial({ opacity: 0.26 })),
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -1.42;
    floor.receiveShadow = true;
    scene.add(floor);

    const floorGrid = new THREE.GridHelper(6.6, 12, accentHex, 0x1b3a46);
    floorGrid.position.y = -1.41;
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = 0.2;
    scene.add(floorGrid);

    // Subtle restrained floating sparks
    const sparkCount = 48;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = Math.sin(i * 12.9) * 4.2;
      sparkPos[i * 3 + 1] = Math.cos(i * 78.2) * 2.1;
      sparkPos[i * 3 + 2] = -((i * 19) % 100) / 100 * 3.0 - 0.9;
    }
    const sparkGeo = tg(new THREE.BufferGeometry());
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(
      sparkGeo,
      tm(new THREE.PointsMaterial({ color: accentHex, size: 0.04, transparent: true, opacity: 0.38 })),
    );
    scene.add(sparks);

    const stages: THREE.Group[] = [];

    // ------------------------------------------------------------------
    // 01: TECHNICIAN REGISTRATION — 3D Shield + Fanned KYC Docs + Laser Scan
    // ------------------------------------------------------------------
    const s0 = new THREE.Group();
    const shieldBody = new THREE.Mesh(tg(createShieldGeometry(1.0)), darkMetalMat);
    shieldBody.castShadow = true;
    const shieldRim = new THREE.Mesh(tg(createShieldGeometry(1.08)), goldMat);
    shieldRim.position.z = -0.06;
    const check0 = createCheckmarkGroup(tealMat, 0.85);
    check0.position.set(0, 0.05, 0.16);
    check0.traverse((o) => {
      if (o instanceof THREE.Mesh) tg(o.geometry);
    });
    const scanBeam = new THREE.Mesh(tg(new THREE.BoxGeometry(1.95, 0.04, 0.34)), tealMat);

    const kycTex = tt(
      makeCanvasTexture(256, 320, (ctx, w, h) => {
        ctx.fillStyle = '#0D2530';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#35B7A1';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#35B7A1';
        ctx.fillRect(28, 30, 128, 18);
        ctx.fillStyle = '#D9B77E';
        ctx.fillRect(28, 68, 72, 72);
        ctx.fillStyle = '#8FA8A2';
        for (let r = 0; r < 5; r++) ctx.fillRect(28, 172 + r * 24, 192 - (r % 2) * 38, 10);
      }),
    );
    const kycDocGeo = tg(new THREE.BoxGeometry(0.95, 1.24, 0.05));
    const kycDocMat = tm(new THREE.MeshStandardMaterial({ map: kycTex, roughness: 0.38, metalness: 0.2 }));
    [-1.35, 1.35].forEach((x, idx) => {
      const doc = new THREE.Mesh(kycDocGeo, kycDocMat);
      doc.position.set(x, -0.06 + idx * 0.1, -0.45);
      doc.rotation.y = x < 0 ? 0.36 : -0.36;
      doc.rotation.z = x < 0 ? 0.06 : -0.06;
      doc.castShadow = true;
      s0.add(doc);
    });
    s0.add(shieldRim, shieldBody, check0, scanBeam);
    stages.push(s0);

    // ------------------------------------------------------------------
    // 02: PARTS REQUEST — Multi-Appliance Mechanical Spares Selection
    // ------------------------------------------------------------------
    const s1 = new THREE.Group();
    // Center: Precision AC/Washer Extruded Steel Gear
    const gearMain = new THREE.Mesh(tg(createExtrudedGear(0.84, 0.64, 10, 0.24)), steelMat);
    gearMain.castShadow = true;
    const gearHub = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.26, 0.26, 0.32, 18)), goldMat);
    gearHub.rotation.x = Math.PI * 0.5;
    s1.add(gearMain, gearHub);

    // Left: Refrigerator Copper Cooling Coil
    const coilMesh = new THREE.Mesh(tg(new THREE.TorusKnotGeometry(0.46, 0.065, 56, 10, 2, 3)), copperMat);
    coilMesh.position.set(-1.68, 0.12, -0.2);
    coilMesh.castShadow = true;
    s1.add(coilMesh);

    // Right: AC Compressor / Motor Cylinder Assembly
    const motorGrp = new THREE.Group();
    const motorBody = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.42, 0.42, 1.02, 22)), darkMetalMat);
    const motorCap = new THREE.Mesh(tg(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)), tealMat);
    motorCap.position.y = 0.51;
    const motorBase = new THREE.Mesh(tg(new THREE.BoxGeometry(0.96, 0.1, 0.82)), steelMat);
    motorBase.position.y = -0.54;
    motorGrp.add(motorBody, motorCap, motorBase);
    motorGrp.position.set(1.68, -0.02, -0.15);
    s1.add(motorGrp);

    // CAD Selection Corner Reticles framing the active center gear
    const retGeo = tg(new THREE.BoxGeometry(0.26, 0.05, 0.05));
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
      const hB = new THREE.Mesh(retGeo, tealMat);
      hB.position.set(sx * 0.96, sy * 0.96, 0.24);
      const vB = new THREE.Mesh(retGeo, tealMat);
      vB.rotation.z = Math.PI * 0.5;
      vB.position.set(sx * 1.06, sy * 0.86, 0.24);
      s1.add(hB, vB);
    });
    stages.push(s1);

    // ------------------------------------------------------------------
    // 03: QUOTATION ACCEPTANCE & ORDER CREATION — Doc + Gear + Seal Stamp
    // ------------------------------------------------------------------
    const s2 = new THREE.Group();
    const qTex = tt(
      makeCanvasTexture(384, 480, (ctx, w, h) => {
        ctx.fillStyle = '#0B222C';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#35B7A1';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#147D72';
        ctx.fillRect(24, 24, w - 48, 74);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('ORDER CONFIRMED', 42, 71);
        ctx.fillStyle = '#D9B77E';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('APPROVED QUOTATION', 42, 146);
        const lines = [
          ['AC Compressor ×1', '₹4,200'],
          ['Capacitor ×2', '₹560'],
          ['Courier & GST', '₹856'],
        ];
        lines.forEach((l, i) => {
          ctx.fillStyle = '#143846';
          ctx.fillRect(36, 178 + i * 62, w - 72, 46);
          ctx.fillStyle = '#D8E8E4';
          ctx.font = '18px monospace';
          ctx.fillText(l[0], 48, 208 + i * 62);
          ctx.fillStyle = '#35B7A1';
          ctx.fillText(l[1], 252, 208 + i * 62);
        });
        ctx.fillStyle = '#D9B77E';
        ctx.fillRect(36, 384, w - 72, 58);
        ctx.fillStyle = '#07151B';
        ctx.font = 'bold 25px monospace';
        ctx.fillText('TOTAL: ₹5,616', 64, 422);
      }),
    );
    const quoteDoc = new THREE.Mesh(
      tg(new THREE.BoxGeometry(1.88, 2.32, 0.1)),
      tm(new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.35, metalness: 0.2 })),
    );
    quoteDoc.position.set(-0.4, 0.02, -0.15);
    quoteDoc.castShadow = true;

    const orderGear = new THREE.Mesh(tg(createExtrudedGear(0.56, 0.42, 9, 0.18)), steelMat);
    orderGear.position.set(1.18, 0.42, 0.28);
    const sealStamp = new THREE.Group();
    const sealDisc = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 28)), goldMat);
    sealDisc.rotation.x = Math.PI * 0.5;
    const sealCheck = createCheckmarkGroup(emeraldMat, 0.54);
    sealCheck.position.z = 0.08;
    sealCheck.traverse((o) => {
      if (o instanceof THREE.Mesh) tg(o.geometry);
    });
    sealStamp.add(sealDisc, sealCheck);
    sealStamp.position.set(0.62, -0.58, 0.36);
    s2.add(quoteDoc, orderGear, sealStamp);
    stages.push(s2);

    // ------------------------------------------------------------------
    // 04: PACKING & DISPATCH — Spare-Part Box + Foam + Industrial Delivery Van
    // ------------------------------------------------------------------
    const s3 = new THREE.Group();
    const van = new THREE.Group();
    const cargo = new THREE.Mesh(tg(new THREE.BoxGeometry(1.85, 1.15, 1.05)), darkMetalMat);
    cargo.position.set(0.55, 0.12, 0);
    cargo.castShadow = true;
    const stripe = new THREE.Mesh(tg(new THREE.BoxGeometry(1.88, 0.15, 1.08)), tealMat);
    stripe.position.set(0.55, 0.1, 0);
    const cab = new THREE.Mesh(tg(new THREE.BoxGeometry(0.84, 0.86, 0.98)), steelMat);
    cab.position.set(1.84, -0.02, 0);
    const windshield = new THREE.Mesh(tg(new THREE.BoxGeometry(0.28, 0.42, 0.9)), glassMat);
    windshield.position.set(2.16, 0.16, 0);

    const tireGeo = tg(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 20));
    const rimGeo = tg(new THREE.CylinderGeometry(0.11, 0.11, 0.21, 12));
    const wheels: THREE.Group[] = [];
    [[0.02, 0.55], [0.02, -0.55], [1.78, 0.55], [1.78, -0.55]].forEach(([wx, wz]) => {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, darkMetalMat);
      tire.rotation.x = Math.PI * 0.5;
      const rim = new THREE.Mesh(rimGeo, goldMat);
      rim.rotation.x = Math.PI * 0.5;
      wg.add(tire, rim);
      wg.position.set(wx, -0.48, wz);
      wheels.push(wg);
      van.add(wg);
    });
    van.add(cargo, stripe, cab, windshield);
    van.position.set(0.25, 0, 0);

    const conveyor = new THREE.Mesh(tg(new THREE.BoxGeometry(2.1, 0.09, 0.78)), steelMat);
    conveyor.position.set(-1.3, -0.46, 0);

    // Packing box with white foam cushion collar & teal tape
    const parcel = new THREE.Group();
    const pBox = new THREE.Mesh(tg(new THREE.BoxGeometry(0.76, 0.62, 0.68)), kraftMat);
    pBox.castShadow = true;
    const pFoam = new THREE.Mesh(tg(new THREE.BoxGeometry(0.79, 0.1, 0.71)), foamMat);
    pFoam.position.y = 0.24;
    const pTape = new THREE.Mesh(tg(new THREE.BoxGeometry(0.79, 0.12, 0.18)), tealMat);
    pTape.position.y = 0.31;
    parcel.add(pBox, pFoam, pTape);
    s3.add(van, conveyor, parcel);
    stages.push(s3);

    // ------------------------------------------------------------------
    // 05: DELIVERY CONFIRMATION & ORDER COMPLETION — Parcel + Pedestal + Medallion
    // ------------------------------------------------------------------
    const s4 = new THREE.Group();
    const pedestal = new THREE.Mesh(tg(new THREE.CylinderGeometry(1.48, 1.65, 0.18, 36)), darkMetalMat);
    pedestal.position.y = -1.02;
    pedestal.receiveShadow = true;
    const pedGold = new THREE.Mesh(tg(new THREE.TorusGeometry(1.5, 0.032, 10, 48)), goldMat);
    pedGold.rotation.x = Math.PI * 0.5;
    pedGold.position.y = -0.92;

    const deliveredBox = new THREE.Mesh(tg(new THREE.BoxGeometry(1.24, 0.94, 1.08)), kraftMat);
    deliveredBox.position.y = -0.46;
    deliveredBox.castShadow = true;
    const bandH = new THREE.Mesh(tg(new THREE.BoxGeometry(1.27, 0.16, 1.11)), emeraldMat);
    bandH.position.y = -0.45;
    const bandV = new THREE.Mesh(tg(new THREE.BoxGeometry(0.18, 0.98, 1.11)), tealMat);
    bandV.position.y = -0.46;

    // Circular Completion Medallion + Extruded Gold Bezel + Checkmark
    const medallion = new THREE.Group();
    const medDisc = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.58, 0.58, 0.16, 36)), emeraldMat);
    medDisc.rotation.x = Math.PI * 0.5;
    const medRim = new THREE.Mesh(tg(new THREE.TorusGeometry(0.59, 0.055, 14, 48)), goldMat);
    const medCheck = createCheckmarkGroup(foamMat, 0.68);
    medCheck.position.z = 0.11;
    medCheck.traverse((o) => {
      if (o instanceof THREE.Mesh) tg(o.geometry);
    });
    medallion.add(medRim, medDisc, medCheck);
    medallion.position.set(0, 0.72, 0);

    s4.add(pedestal, pedGold, deliveredBox, bandH, bandV, medallion);
    stages.push(s4);

    // Mount all 5 stages
    stages.forEach((grp, idx) => {
      grp.visible = idx === activeRef.current;
      grp.scale.setScalar(idx === activeRef.current ? 1 : 0.001);
      scene.add(grp);
    });

    const scales = stages.map((_, idx) => (idx === activeRef.current ? 1 : 0));
    const clock = new THREE.Clock();
    let destroyed = false;
    let rafId = 0;

    const renderFrame = (t: number, dt: number) => {
      const targetIdx = Math.max(0, Math.min(stages.length - 1, activeRef.current));
      camera.position.x = Math.sin(t * 0.32) * 0.36;
      camera.position.y = 0.7 + Math.cos(t * 0.25) * 0.14;
      camera.lookAt(0, -0.05, 0);

      for (let i = 0; i < stages.length; i++) {
        const target = i === targetIdx ? 1 : 0;
        scales[i] += (target - scales[i]) * Math.min(1, dt * 8.5);
        const s = scales[i];
        stages[i].visible = s > 0.02;
        if (!stages[i].visible) continue;
        stages[i].scale.setScalar(Math.max(0.01, s));
        stages[i].rotation.y = Math.sin(t * 0.42 + i) * 0.2;
      }

      if (stages[0].visible) {
        scanBeam.position.y = Math.sin(t * 1.9) * 0.88;
      }
      if (stages[1].visible) {
        gearMain.rotation.z = t * 0.65;
        coilMesh.rotation.y = t * 0.48;
        coilMesh.rotation.x = Math.sin(t * 0.4) * 0.25;
        motorGrp.rotation.y = -t * 0.38;
      }
      if (stages[2].visible) {
        orderGear.rotation.z = t * 0.55;
        sealStamp.position.z = 0.2 + Math.max(0, Math.sin(t * 1.7)) * 0.26;
      }
      if (stages[3].visible) {
        const u = (t * 0.38) % 1;
        parcel.position.set(-2.05 + u * 2.05, -0.1, 0);
        wheels.forEach((w) => {
          w.rotation.z = -t * 2.8;
        });
      }
      if (stages[4].visible) {
        medallion.position.y = 0.72 + Math.sin(t * 1.5) * 0.1;
        medallion.rotation.y = Math.sin(t * 0.6) * 0.22;
      }

      sparks.rotation.y = t * 0.035;
      renderer.render(scene, camera);
    };

    const loop = () => {
      if (destroyed) return;
      const dt = Math.min(0.05, clock.getDelta());
      renderFrame(clock.elapsedTime, dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const onResize = () => {
      if (destroyed) return;
      width = Math.max(280, mount.clientWidth);
      height = Math.max(220, mount.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (prefersReduced) renderFrame(0, 1);
    };

    window.addEventListener('resize', onResize, { passive: true });
    if (prefersReduced) {
      renderFrame(0, 1);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      destroyed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="w-full h-full pointer-events-none" />;
}

export default JourneyStageScene3D;
