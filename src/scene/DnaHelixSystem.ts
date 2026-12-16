import * as THREE from 'three';

const strandVertexShader = /* glsl */ `
  attribute float aAlpha;
  attribute float aSize;
  attribute float aTemp;

  uniform float uPixelRatio;
  uniform float uMasterAlpha;

  varying float vAlpha;
  varying float vTemp;

  void main() {
    vAlpha = aAlpha * uMasterAlpha;
    vTemp = aTemp;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (10.5 / max(1.0, -mvPosition.z));
  }
`;

const strandFragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;
  varying float vTemp;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 7.6);
    // Temperature cooling from white-hot core near tip -> cobalt -> silver-blue ash at tail
    vec3 ash    = vec3(0.34, 0.46, 0.65);
    vec3 cobalt = vec3(0.082, 0.345, 0.788) * 1.45;
    vec3 hot    = vec3(1.35, 1.65, 2.15);

    vec3 col = vTemp < 0.5
      ? mix(ash, cobalt, vTemp * 2.0)
      : mix(cobalt, hot, (vTemp - 0.5) * 2.0);

    gl_FragColor = vec4(col, core * vAlpha);
  }
`;

export class DnaHelixSystem {
  public readonly group = new THREE.Group();

  private readonly strandSampleCount: number;
  private readonly sparkleCount: number;
  private readonly rungCount: number;

  private readonly strandPositions: Float32Array;
  private readonly strandAlphas: Float32Array;
  private readonly strandSizes: Float32Array;
  private readonly strandTemps: Float32Array;
  private readonly strandGeometry: THREE.BufferGeometry;
  private readonly strandMaterial: THREE.ShaderMaterial;

  private readonly rungPositions: Float32Array;
  private readonly rungColors: Float32Array;
  private readonly rungGeometry: THREE.BufferGeometry;
  private readonly rungMaterial: THREE.LineBasicMaterial;

  private readonly sparklePositions: Float32Array;
  private readonly sparkleAlphas: Float32Array;
  private readonly sparkleSizes: Float32Array;
  private readonly sparkleTemps: Float32Array;
  private readonly sparkleOffsets: Array<{ frac: number; angle: number; radial: number; phase: number }>;
  private readonly sparkleGeometry: THREE.BufferGeometry;

  private readonly tmpTip = new THREE.Vector3();
  private readonly tmpTrail = new THREE.Vector3();
  private readonly tmpTangent = new THREE.Vector3();
  private readonly tmpNormal = new THREE.Vector3();
  private readonly tmpBinormal = new THREE.Vector3();
  private readonly upAxis = new THREE.Vector3(0, 1, 0);

  constructor(isLowTier: boolean) {
    this.strandSampleCount = isLowTier ? 96 : 190;
    this.rungCount = isLowTier ? 14 : 28;
    this.sparkleCount = isLowTier ? 64 : 255;

    const totalStrandVerts = this.strandSampleCount * 2;
    this.strandPositions = new Float32Array(totalStrandVerts * 3);
    this.strandAlphas = new Float32Array(totalStrandVerts);
    this.strandSizes = new Float32Array(totalStrandVerts);
    this.strandTemps = new Float32Array(totalStrandVerts);

    this.strandGeometry = new THREE.BufferGeometry();
    this.strandGeometry.setAttribute('position', new THREE.BufferAttribute(this.strandPositions, 3));
    this.strandGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.strandAlphas, 1));
    this.strandGeometry.setAttribute('aSize', new THREE.BufferAttribute(this.strandSizes, 1));
    this.strandGeometry.setAttribute('aTemp', new THREE.BufferAttribute(this.strandTemps, 1));

    this.strandMaterial = new THREE.ShaderMaterial({
      vertexShader: strandVertexShader,
      fragmentShader: strandFragmentShader,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uMasterAlpha: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const strandPoints = new THREE.Points(this.strandGeometry, this.strandMaterial);
    strandPoints.frustumCulled = false;
    this.group.add(strandPoints);

    // Delicate cross-strand energy filaments
    this.rungPositions = new Float32Array(this.rungCount * 2 * 3);
    this.rungColors = new Float32Array(this.rungCount * 2 * 3);
    this.rungGeometry = new THREE.BufferGeometry();
    this.rungGeometry.setAttribute('position', new THREE.BufferAttribute(this.rungPositions, 3));
    this.rungGeometry.setAttribute('color', new THREE.BufferAttribute(this.rungColors, 3));

    this.rungMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const rungs = new THREE.LineSegments(this.rungGeometry, this.rungMaterial);
    rungs.frustumCulled = false;
    this.group.add(rungs);

    // Fine curl-drifting metallic dust weaving through helix
    this.sparklePositions = new Float32Array(this.sparkleCount * 3);
    this.sparkleAlphas = new Float32Array(this.sparkleCount);
    this.sparkleSizes = new Float32Array(this.sparkleCount);
    this.sparkleTemps = new Float32Array(this.sparkleCount);
    this.sparkleOffsets = [];

    for (let i = 0; i < this.sparkleCount; i++) {
      this.sparkleOffsets.push({
        frac: Math.random(),
        angle: Math.random() * Math.PI * 2,
        radial: 0.1 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.sparkleGeometry = new THREE.BufferGeometry();
    this.sparkleGeometry.setAttribute('position', new THREE.BufferAttribute(this.sparklePositions, 3));
    this.sparkleGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.sparkleAlphas, 1));
    this.sparkleGeometry.setAttribute('aSize', new THREE.BufferAttribute(this.sparkleSizes, 1));
    this.sparkleGeometry.setAttribute('aTemp', new THREE.BufferAttribute(this.sparkleTemps, 1));

    const sparkles = new THREE.Points(this.sparkleGeometry, this.strandMaterial);
    sparkles.frustumCulled = false;
    this.group.add(sparkles);
  }

  public update(
    time: number,
    scroll: number,
    wandTipWorld: THREE.Vector3,
    flightCurve: THREE.CatmullRomCurve3,
    flightT: number,
    reducedMotion: boolean
  ): void {
    if (scroll < 0.08 || scroll > 0.88) {
      this.group.visible = false;
      this.strandMaterial.uniforms.uMasterAlpha.value = 0;
      this.rungMaterial.opacity = 0;
      return;
    }

    let masterAlpha = 1.0;
    if (scroll < 0.16) {
      masterAlpha = (scroll - 0.08) / 0.08;
    } else if (scroll > 0.74) {
      masterAlpha = Math.max(0, 1 - (scroll - 0.74) / 0.14);
    }

    if (masterAlpha <= 0.01) {
      this.group.visible = false;
      return;
    }

    this.group.visible = true;
    this.strandMaterial.uniforms.uMasterAlpha.value = masterAlpha;
    this.rungMaterial.opacity = masterAlpha * 0.38;

    const animTime = reducedMotion ? 0 : time;
    const trailSpan = Math.min(0.54, Math.max(0.14, flightT * 0.88));
    const headBase = flightCurve.getPointAt(Math.min(1, Math.max(0, flightT)), this.tmpTip);
    const tipOffset = wandTipWorld.clone().sub(headBase);

    const rungStride = Math.floor(this.strandSampleCount / this.rungCount);
    let rungIdx = 0;

    for (let i = 0; i < this.strandSampleCount; i++) {
      const frac = i / (this.strandSampleCount - 1);
      const curveT = Math.max(0, Math.min(1, flightT - (1 - frac) * trailSpan));

      flightCurve.getPointAt(curveT, this.tmpTrail);
      this.tmpTrail.addScaledVector(tipOffset, Math.pow(frac, 1.5));

      flightCurve.getTangentAt(curveT, this.tmpTangent).normalize();
      this.tmpNormal.crossVectors(this.tmpTangent, this.upAxis);
      if (this.tmpNormal.lengthSq() < 0.001) {
        this.tmpNormal.set(1, 0, 0);
      } else {
        this.tmpNormal.normalize();
      }
      this.tmpBinormal.crossVectors(this.tmpTangent, this.tmpNormal).normalize();

      const envelope = Math.sin(frac * Math.PI * 0.92 + 0.08);
      const radius = (0.06 + 0.30 * envelope) * (0.42 + 0.58 * frac);
      const phase = frac * Math.PI * 8.0 - animTime * 3.5;

      const cosP = Math.cos(phase) * radius;
      const sinP = Math.sin(phase) * radius;

      // Subtle curl drift on tail particles
      const tailDrift = (1 - frac) * 0.08;
      const dx = Math.sin(animTime * 1.6 + frac * 10) * tailDrift;
      const dy = Math.cos(animTime * 1.4 + frac * 9) * tailDrift;

      const idxA = i * 2;
      this.strandPositions[idxA * 3] =
        this.tmpTrail.x + this.tmpNormal.x * cosP + this.tmpBinormal.x * sinP + dx;
      this.strandPositions[idxA * 3 + 1] =
        this.tmpTrail.y + this.tmpNormal.y * cosP + this.tmpBinormal.y * sinP + dy;
      this.strandPositions[idxA * 3 + 2] =
        this.tmpTrail.z + this.tmpNormal.z * cosP + this.tmpBinormal.z * sinP;

      const fade = Math.pow(frac, 0.85);
      this.strandAlphas[idxA] = fade * 0.88;
      this.strandSizes[idxA] = 4.2 + frac * 4.5;
      this.strandTemps[idxA] = 0.15 + frac * 0.55;

      const idxB = i * 2 + 1;
      this.strandPositions[idxB * 3] =
        this.tmpTrail.x - this.tmpNormal.x * cosP - this.tmpBinormal.x * sinP - dx;
      this.strandPositions[idxB * 3 + 1] =
        this.tmpTrail.y - this.tmpNormal.y * cosP - this.tmpBinormal.y * sinP - dy;
      this.strandPositions[idxB * 3 + 2] =
        this.tmpTrail.z - this.tmpNormal.z * cosP - this.tmpBinormal.z * sinP;

      this.strandAlphas[idxB] = fade * 0.92;
      this.strandSizes[idxB] = 4.0 + frac * 4.8;
      this.strandTemps[idxB] = 0.35 + frac * 0.65;

      if (i > 6 && i < this.strandSampleCount - 4 && i % rungStride === 0 && rungIdx < this.rungCount) {
        const rBase = rungIdx * 6;
        this.rungPositions[rBase] = this.strandPositions[idxA * 3];
        this.rungPositions[rBase + 1] = this.strandPositions[idxA * 3 + 1];
        this.rungPositions[rBase + 2] = this.strandPositions[idxA * 3 + 2];

        this.rungPositions[rBase + 3] = this.strandPositions[idxB * 3];
        this.rungPositions[rBase + 4] = this.strandPositions[idxB * 3 + 1];
        this.rungPositions[rBase + 5] = this.strandPositions[idxB * 3 + 2];

        const lum = Math.pow(frac, 0.9);
        this.rungColors[rBase] = 0.18 * lum;
        this.rungColors[rBase + 1] = 0.45 * lum;
        this.rungColors[rBase + 2] = 0.85 * lum;

        this.rungColors[rBase + 3] = 0.55 * lum;
        this.rungColors[rBase + 4] = 0.78 * lum;
        this.rungColors[rBase + 5] = 0.98 * lum;
        rungIdx++;
      }
    }

    for (let s = 0; s < this.sparkleCount; s++) {
      const sp = this.sparkleOffsets[s];
      const frac = sp.frac;
      const curveT = Math.max(0, Math.min(1, flightT - (1 - frac) * trailSpan));
      flightCurve.getPointAt(curveT, this.tmpTrail);
      this.tmpTrail.addScaledVector(tipOffset, Math.pow(frac, 1.5));

      flightCurve.getTangentAt(curveT, this.tmpTangent).normalize();
      this.tmpNormal.crossVectors(this.tmpTangent, this.upAxis);
      if (this.tmpNormal.lengthSq() < 0.001) this.tmpNormal.set(1, 0, 0);
      else this.tmpNormal.normalize();
      this.tmpBinormal.crossVectors(this.tmpTangent, this.tmpNormal).normalize();

      const a = sp.angle + animTime * 1.3 + frac * 4.5;
      const r = sp.radial * (0.35 + 0.65 * frac);
      this.sparklePositions[s * 3] =
        this.tmpTrail.x + (this.tmpNormal.x * Math.cos(a) + this.tmpBinormal.x * Math.sin(a)) * r;
      this.sparklePositions[s * 3 + 1] =
        this.tmpTrail.y + (this.tmpNormal.y * Math.cos(a) + this.tmpBinormal.y * Math.sin(a)) * r;
      this.sparklePositions[s * 3 + 2] =
        this.tmpTrail.z + (this.tmpNormal.z * Math.cos(a) + this.tmpBinormal.z * Math.sin(a)) * r;

      const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(animTime * 4.0 + sp.phase));
      this.sparkleAlphas[s] = Math.pow(frac, 0.9) * twinkle * 0.85;
      this.sparkleSizes[s] = 2.8 + (s % 4) * 1.1;
      this.sparkleTemps[s] = frac * 0.9;
    }

    this.strandGeometry.attributes.position.needsUpdate = true;
    this.strandGeometry.attributes.aAlpha.needsUpdate = true;
    this.strandGeometry.attributes.aSize.needsUpdate = true;
    this.strandGeometry.attributes.aTemp.needsUpdate = true;

    this.rungGeometry.attributes.position.needsUpdate = true;
    this.rungGeometry.attributes.color.needsUpdate = true;

    this.sparkleGeometry.attributes.position.needsUpdate = true;
    this.sparkleGeometry.attributes.aAlpha.needsUpdate = true;
    this.sparkleGeometry.attributes.aSize.needsUpdate = true;
    this.sparkleGeometry.attributes.aTemp.needsUpdate = true;
  }

  public setPixelRatio(pr: number): void {
    this.strandMaterial.uniforms.uPixelRatio.value = pr;
  }

  public dispose(): void {
    this.strandGeometry.dispose();
    this.rungGeometry.dispose();
    this.sparkleGeometry.dispose();
    this.strandMaterial.dispose();
    this.rungMaterial.dispose();
  }
}
