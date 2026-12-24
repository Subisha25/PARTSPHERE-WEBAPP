import * as THREE from 'three';

export interface GearOptions {
  outerRadius: number;
  rootRadius: number;
  boreRadius: number;
  teeth: number;
  thickness: number;
  bevel?: number;
  spokeCount?: number;
  spokeInnerRadius?: number;
  spokeOuterRadius?: number;
}

/**
 * Generates an extruded CAD-style spur gear with beveled teeth and optional weight-reduction cutouts.
 */
export function createGearGeometry(opts: GearOptions): THREE.ExtrudeGeometry {
  const {
    outerRadius,
    rootRadius,
    boreRadius,
    teeth,
    thickness,
    bevel = 0.035,
    spokeCount = 0,
    spokeInnerRadius = 0,
    spokeOuterRadius = 0,
  } = opts;

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.8;

    const x0 = Math.cos(a0) * rootRadius;
    const y0 = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);

    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  // Center bore hole
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // Optional circular lightening cutouts (for machined aerospace/automotive aesthetic)
  if (spokeCount > 0 && spokeOuterRadius > spokeInnerRadius) {
    const rMid = (spokeInnerRadius + spokeOuterRadius) * 0.5;
    const maxHoleR = Math.min(
      (spokeOuterRadius - spokeInnerRadius) * 0.44,
      rMid * Math.sin(Math.PI / spokeCount) * 0.62,
    );
    if (maxHoleR > 0.04) {
      for (let i = 0; i < spokeCount; i += 1) {
        const ang = (i * Math.PI * 2) / spokeCount;
        const hole = new THREE.Path();
        hole.absarc(Math.cos(ang) * rMid, Math.sin(ang) * rMid, maxHoleR, 0, Math.PI * 2, true);
        shape.holes.push(hole);
      }
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.72,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

/**
 * Generates a slotted/drilled automotive rotor disc geometry.
 */
export function createRotorDiscGeometry(
  outerRadius = 1.48,
  innerRadius = 0.68,
  thickness = 0.14,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const bore = new THREE.Path();
  bore.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // Radial drilled cooling vents arranged in 10 twin-hole pairs
  const pairs = 10;
  for (let i = 0; i < pairs; i += 1) {
    const baseAngle = (i * Math.PI * 2) / pairs;
    const holeA = new THREE.Path();
    holeA.absarc(
      Math.cos(baseAngle) * (innerRadius + 0.28),
      Math.sin(baseAngle) * (innerRadius + 0.28),
      0.052,
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(holeA);

    const holeB = new THREE.Path();
    holeB.absarc(
      Math.cos(baseAngle + 0.09) * (innerRadius + 0.56),
      Math.sin(baseAngle + 0.09) * (innerRadius + 0.56),
      0.048,
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(holeB);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 48,
  });
  geo.center();
  return geo;
}

/**
 * Generates radial CAD tick marks around a precision caliper ring.
 */
export function createCalibratedTicksGeometry(
  radius: number,
  tickCount = 72,
  minorLen = 0.07,
  majorLen = 0.16,
  majorEvery = 6,
): THREE.BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i < tickCount; i += 1) {
    const angle = (i / tickCount) * Math.PI * 2;
    const isMajor = i % majorEvery === 0;
    const len = isMajor ? majorLen : minorLen;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    positions.push(cos * radius, sin * radius, 0);
    positions.push(cos * (radius + len), sin * (radius + len), 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/**
 * Creates a soft circular radial sprite texture for realistic floating atmospheric dust particles.
 */
export function createParticleSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a subtle brushed-metal bump/roughness canvas texture for machined industrial surfaces.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 1) {
    const shade = 105 + Math.floor(Math.sin(y * 0.42) * 18 + (Math.random() - 0.5) * 38);
    const clamped = Math.max(40, Math.min(220, shade));
    ctx.fillStyle = `rgb(${clamped},${clamped},${clamped})`;
    ctx.fillRect(0, y, size, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}
