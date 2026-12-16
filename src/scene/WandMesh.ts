import * as THREE from 'three';

function createWoodPbrTextures(isLowTier: boolean): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const scale = isLowTier ? 0.5 : 1;
  const logicalWidth = 512;
  const logicalHeight = 1024;
  const width = Math.round(logicalWidth * scale);
  const height = Math.round(logicalHeight * scale);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.scale(scale, scale);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.scale(scale, scale);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.scale(scale, scale);

  // Deep aged dark-ebony wood base so unlit shadow side stays rich & moody
  aCtx.fillStyle = '#4a2c1a';
  aCtx.fillRect(0, 0, logicalWidth, logicalHeight);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, logicalWidth, logicalHeight);

  // High-contrast roughness: matte valleys, satin-polished ridges
  rCtx.fillStyle = '#9c9c9c';
  rCtx.fillRect(0, 0, logicalWidth, logicalHeight);

  const xStep = isLowTier ? 3 : 2;
  // Longitudinal organic wood fibers with high-contrast walnut streaks
  for (let x = 0; x < logicalWidth; x += xStep) {
    const waveOffset = Math.sin(x * 0.11) * 16 + Math.cos(x * 0.25) * 6;
    const tone = (Math.sin(x * 0.19 + waveOffset * 0.05) + 1) * 0.5;
    const r = Math.round(52 + tone * 95);
    const g = Math.round(30 + tone * 55);
    const b = Math.round(16 + tone * 30);

    aCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
    aCtx.lineWidth = isLowTier ? 2.4 : 1.9;
    aCtx.beginPath();
    for (let y = 0; y <= logicalHeight; y += 14) {
      const dx = Math.sin(y * 0.02 + x * 0.06) * 4.0;
      if (y === 0) aCtx.moveTo(x + dx, y);
      else aCtx.lineTo(x + dx, y);
    }
    aCtx.stroke();

    const bumpVal = Math.round(56 + tone * 144);
    bCtx.strokeStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
    bCtx.lineWidth = isLowTier ? 2.0 : 1.6;
    bCtx.beginPath();
    for (let y = 0; y <= logicalHeight; y += 20) {
      const dx = Math.sin(y * 0.02 + x * 0.06) * 4.0;
      if (y === 0) bCtx.moveTo(x + dx, y);
      else bCtx.lineTo(x + dx, y);
    }
    bCtx.stroke();

    const roughVal = Math.round(72 + (1 - tone) * 148);
    rCtx.strokeStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
    rCtx.lineWidth = isLowTier ? 2.2 : 1.8;
    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x, logicalHeight);
    rCtx.stroke();
  }

  // Darken carved groove troughs & highlight raised grip rings along handle UV (lower 38% of texture)
  const yStep = isLowTier ? 4 : 2;
  for (let y = 0; y < logicalHeight; y += yStep) {
    const t = 1 - y / logicalHeight;
    if (t < 0.39 && t > 0.055) {
      const ht = (t - 0.055) / 0.285;
      const ridge = Math.sin(ht * Math.PI * 8);
      if (ridge < -0.15) {
        const shade = Math.min(0.62, (-ridge - 0.15) * 0.72);
        aCtx.fillStyle = `rgba(3, 2, 2, ${shade.toFixed(2)})`;
        aCtx.fillRect(0, y, logicalWidth, yStep);
      } else if (ridge > 0.35) {
        rCtx.fillStyle = 'rgba(55, 55, 55, 0.45)';
        rCtx.fillRect(0, y, logicalWidth, yStep);
      }
    }
  }

  // Selective satin wear/polish along the carved handle grip region (lower 34% of Y)
  const gripGrad = rCtx.createLinearGradient(0, 0, 0, logicalHeight);
  gripGrad.addColorStop(0.0, 'rgba(90, 90, 90, 0.35)');
  gripGrad.addColorStop(0.34, 'rgba(90, 90, 90, 0.35)');
  gripGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
  rCtx.fillStyle = gripGrad;
  rCtx.fillRect(0, 0, logicalWidth, logicalHeight);

  // Fine dark ebony pores
  const poreCount = isLowTier ? 280 : 560;
  for (let k = 0; k < poreCount; k++) {
    const kx = Math.random() * logicalWidth;
    const ky = Math.random() * logicalHeight;
    const len = 10 + Math.random() * 38;
    aCtx.strokeStyle = 'rgba(20, 10, 6, 0.3)';
    aCtx.lineWidth = 0.9;
    aCtx.beginPath();
    aCtx.moveTo(kx, ky);
    aCtx.lineTo(kx + (Math.random() - 0.5) * 2.5, ky + len);
    aCtx.stroke();

    bCtx.strokeStyle = 'rgba(32, 32, 32, 0.65)';
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.moveTo(kx, ky);
    bCtx.lineTo(kx, ky + len);
    bCtx.stroke();
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { albedoMap, bumpMap, roughnessMap };
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(224, 242, 254, 1.0)');
  grad.addColorStop(0.12, 'rgba(96, 165, 250, 0.85)');
  grad.addColorStop(0.32, 'rgba(21, 88, 201, 0.28)');
  grad.addColorStop(0.65, 'rgba(21, 88, 201, 0.05)');
  grad.addColorStop(1.0, 'rgba(3, 4, 7, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class WandMesh {
  public readonly group = new THREE.Group();
  public readonly modelGroup = new THREE.Group();
  public readonly tipAnchor = new THREE.Object3D();
  public readonly tipLight: THREE.PointLight;

  private readonly woodMaterial: THREE.MeshStandardMaterial;
  private readonly inlayMaterial: THREE.MeshStandardMaterial;
  private readonly tipCoreMaterial: THREE.MeshBasicMaterial;
  private readonly tipHaloMaterial: THREE.MeshBasicMaterial;
  private readonly tipSpriteMaterial: THREE.SpriteMaterial;
  private readonly tipSprite: THREE.Sprite;
  private readonly orbitSparks: THREE.Points;
  private readonly orbitMaterial: THREE.PointsMaterial;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(isLowTier = false) {
    const { albedoMap, bumpMap, roughnessMap } = createWoodPbrTextures(isLowTier);
    this.disposables.push(albedoMap, bumpMap, roughnessMap);

    this.woodMaterial = new THREE.MeshStandardMaterial({
      map: albedoMap,
      bumpMap,
      bumpScale: 0.062,
      roughnessMap,
      roughness: 0.32,
      metalness: 0.2,
      emissive: new THREE.Color(0x0e2244),
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 1,
    });

    this.inlayMaterial = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      metalness: 0.94,
      roughness: 0.14,
      emissive: new THREE.Color(0x1558c9),
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 1,
    });

    this.disposables.push(this.woodMaterial, this.inlayMaterial);

    const woodPoints: THREE.Vector2[] = [];
    const totalLength = 3.4;
    const yStart = -1.65;
    const steps = isLowTier ? 60 : 110;
    const woodSegments = isLowTier ? 22 : 44;
    const inlaySegments = isLowTier ? 18 : 36;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = yStart + t * totalLength;
      let r = 0.032;

      if (t < 0.055) {
        const pt = t / 0.055;
        r = 0.018 + Math.sin(pt * Math.PI * 0.88) * 0.095;
      } else if (t < 0.34) {
        const ht = (t - 0.055) / 0.285;
        const swell = Math.sin(ht * Math.PI) * 0.022;
        const ridges = Math.sin(ht * Math.PI * 8) * 0.015;
        const groove1 = Math.exp(-Math.pow((ht - 0.33) * 18, 2)) * -0.018;
        const groove2 = Math.exp(-Math.pow((ht - 0.67) * 18, 2)) * -0.018;
        r = 0.092 + swell + ridges + groove1 + groove2;
      } else if (t < 0.39) {
        const ct = (t - 0.34) / 0.05;
        r = 0.098 - ct * 0.022;
      } else {
        const st = (t - 0.39) / 0.61;
        const organicWave = Math.sin(st * Math.PI * 2.5) * 0.004 * (1 - st);
        r = 0.076 * (1 - Math.pow(st, 0.92) * 0.68) + organicWave;
        if (t > 0.975) {
          const tipT = (t - 0.975) / 0.025;
          r *= Math.sqrt(Math.max(0.0, 1 - tipT * tipT));
        }
      }

      woodPoints.push(new THREE.Vector2(Math.max(0.001, r), y));
    }

    const woodGeo = new THREE.LatheGeometry(woodPoints, woodSegments);
    woodGeo.computeVertexNormals();
    const woodMesh = new THREE.Mesh(woodGeo, this.woodMaterial);
    this.modelGroup.add(woodMesh);
    this.disposables.push(woodGeo);

    // Restrained dark-cobalt gunmetal inlays
    const inlayPositions = [
      { t: 0.055 + 0.285 * 0.33, radius: 0.094, height: 0.022 },
      { t: 0.055 + 0.285 * 0.67, radius: 0.094, height: 0.022 },
      { t: 0.355, radius: 0.103, height: 0.042 },
    ];

    for (const inlay of inlayPositions) {
      const y = yStart + inlay.t * totalLength;
      const ringProfile = [
        new THREE.Vector2(inlay.radius - 0.008, y - inlay.height * 0.5),
        new THREE.Vector2(inlay.radius, y - inlay.height * 0.25),
        new THREE.Vector2(inlay.radius + 0.003, y),
        new THREE.Vector2(inlay.radius, y + inlay.height * 0.25),
        new THREE.Vector2(inlay.radius - 0.008, y + inlay.height * 0.5),
      ];
      const inlayGeo = new THREE.LatheGeometry(ringProfile, inlaySegments);
      const inlayMesh = new THREE.Mesh(inlayGeo, this.inlayMaterial);
      this.modelGroup.add(inlayMesh);
      this.disposables.push(inlayGeo);
    }

    this.tipAnchor.position.set(0, yStart + totalLength + 0.01, 0);
    this.modelGroup.add(this.tipAnchor);

    // High-threshold HDR icy core sphere so ONLY tip & hottest sparks bloom vividly
    const coreGeo = new THREE.SphereGeometry(0.048, 24, 24);
    this.tipCoreMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(4.4, 6.0, 9.0),
      transparent: true,
      opacity: 1,
    });
    const coreMesh = new THREE.Mesh(coreGeo, this.tipCoreMaterial);
    this.tipAnchor.add(coreMesh);
    this.disposables.push(coreGeo, this.tipCoreMaterial);

    const haloGeo = new THREE.SphereGeometry(0.105, 20, 20);
    this.tipHaloMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.75, 1.45, 3.2),
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMesh = new THREE.Mesh(haloGeo, this.tipHaloMaterial);
    this.tipAnchor.add(haloMesh);
    this.disposables.push(haloGeo, this.tipHaloMaterial);

    const spriteTex = createGlowSpriteTexture();
    this.tipSpriteMaterial = new THREE.SpriteMaterial({
      map: spriteTex,
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.tipSprite = new THREE.Sprite(this.tipSpriteMaterial);
    this.tipSprite.scale.set(1.22, 1.22, 1);
    this.tipAnchor.add(this.tipSprite);
    this.disposables.push(spriteTex, this.tipSpriteMaterial);

    // Vivid directional tip point light illuminating leading shaft & carved ridges
    this.tipLight = new THREE.PointLight(0x93c5fd, 26, 16, 1.35);
    this.tipAnchor.add(this.tipLight);

    // Crisp bright orbiting sparks around tip
    const sparkCount = 12;
    const sparkPositions = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2;
      const r = 0.14 + (i % 3) * 0.035;
      sparkPositions[i * 3] = Math.cos(a) * r;
      sparkPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
      sparkPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    this.orbitMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.036,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.orbitSparks = new THREE.Points(sparkGeo, this.orbitMaterial);
    this.tipAnchor.add(this.orbitSparks);
    this.disposables.push(sparkGeo, this.orbitMaterial);

    this.modelGroup.rotation.z = -Math.PI * 0.42;
    this.group.add(this.modelGroup);
  }

  public updateTipEffects(time: number, opacity: number): void {
    const pulse = 0.92 + Math.sin(time * 3.8) * 0.14;
    this.tipSprite.scale.set(1.22 * pulse, 1.22 * pulse, 1);
    this.tipLight.intensity = 26 * pulse * opacity;

    this.orbitSparks.rotation.y = time * 2.4;
    this.orbitSparks.rotation.x = Math.sin(time * 1.4) * 0.45;

    this.woodMaterial.opacity = opacity;
    this.inlayMaterial.opacity = opacity;
    this.tipCoreMaterial.opacity = opacity;
    this.tipHaloMaterial.opacity = 0.58 * opacity;
    this.tipSpriteMaterial.opacity = opacity;
    this.orbitMaterial.opacity = 0.96 * opacity;
    this.group.visible = opacity > 0.01;
  }

  public getTipWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    this.group.updateMatrixWorld(true);
    return this.tipAnchor.getWorldPosition(out);
  }

  public dispose(): void {
    for (const d of this.disposables) d.dispose();
  }
}
