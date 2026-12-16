import * as THREE from 'three';

interface RingEntry {
  group: THREE.Group;
  speedX: number;
  speedY: number;
  speedZ: number;
}

export class ArcaneRings {
  public readonly group = new THREE.Group();
  private readonly rings: RingEntry[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(isLowTier = false) {
    const radialSegments = isLowTier ? 6 : 8;
    const tubularSegments = isLowTier ? 80 : 160;
    const dotFactor = isLowTier ? 0.5 : 1;
    const configs = [
      {
        radius: 5.0,
        tube: 0.006,
        tiltX: 1.08,
        tiltY: 0.25,
        tiltZ: 0.15,
        color: 0x60a5fa,
        opacity: 0.11,
        dotCount: 96,
        speedX: 0.02,
        speedY: 0.055,
        speedZ: 0.03,
      },
      {
        radius: 6.4,
        tube: 0.005,
        tiltX: 1.24,
        tiltY: -0.35,
        tiltZ: 0.4,
        color: 0x1558c9,
        opacity: 0.14,
        dotCount: 120,
        speedX: -0.018,
        speedY: -0.045,
        speedZ: 0.035,
      },
    ];

    for (const cfg of configs) {
      const ringGroup = new THREE.Group();
      ringGroup.rotation.set(cfg.tiltX, cfg.tiltY, cfg.tiltZ);

      const torusGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, radialSegments, tubularSegments);
      const torusMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const torus = new THREE.Mesh(torusGeo, torusMat);
      ringGroup.add(torus);
      this.disposables.push(torusGeo, torusMat);

      const dotsCount = Math.max(24, Math.round(cfg.dotCount * dotFactor));
      const positions = new Float32Array(dotsCount * 3);
      for (let i = 0; i < dotsCount; i++) {
        const angle = (i / dotsCount) * Math.PI * 2;
        const r = cfg.radius + (i % 4 === 0 ? 0.09 : 0.0);
        positions[i * 3] = Math.cos(angle) * r;
        positions[i * 3 + 1] = Math.sin(angle) * r;
        positions[i * 3 + 2] = 0;
      }
      const dotsGeo = new THREE.BufferGeometry();
      dotsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const dotsMat = new THREE.PointsMaterial({
        color: cfg.color,
        size: 0.032,
        transparent: true,
        opacity: cfg.opacity * 1.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dots = new THREE.Points(dotsGeo, dotsMat);
      ringGroup.add(dots);
      this.disposables.push(dotsGeo, dotsMat);

      this.group.add(ringGroup);
      this.rings.push({
        group: ringGroup,
        speedX: cfg.speedX,
        speedY: cfg.speedY,
        speedZ: cfg.speedZ,
      });
    }

    this.group.position.set(0, 0.35, -8.5);
  }

  public update(dt: number, mouseX: number, mouseY: number, pageScroll: number, reducedMotion: boolean): void {
    const motionScale = reducedMotion ? 0.15 : 1.0;
    for (const entry of this.rings) {
      entry.group.rotation.x += entry.speedX * dt * motionScale;
      entry.group.rotation.y += entry.speedY * dt * motionScale;
      entry.group.rotation.z += entry.speedZ * dt * motionScale;
    }

    this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, -mouseX * 0.7, 0.05);
    this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, 0.35 + mouseY * 0.5 - pageScroll * 1.1, 0.05);
  }

  public dispose(): void {
    for (const d of this.disposables) d.dispose();
  }
}
