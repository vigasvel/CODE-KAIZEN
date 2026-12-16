import * as THREE from 'three';

const shockwaveVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const shockwaveFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uProgress;
  uniform float uOpacity;

  void main() {
    if (uOpacity <= 0.01) discard;
    vec2 p = vUv - vec2(0.5);
    float dist = length(p) * 2.0;

    float radius = mix(0.04, 0.92, uProgress);
    float ring1 = exp(-pow((dist - radius) * 38.0, 2.0));
    float ring2 = exp(-pow((dist - radius * 0.76) * 44.0, 2.0)) * 0.5;
    float coreFlash = exp(-dist * 7.5) * (1.0 - smoothstep(0.0, 0.35, uProgress));

    vec3 cobalt = vec3(0.082, 0.345, 0.788) * 1.45;
    vec3 ice    = vec3(0.878, 0.949, 0.996) * 2.15;

    vec3 col = cobalt * (ring1 + ring2) + ice * (ring1 * 0.55 + coreFlash);
    float alpha = clamp((ring1 + ring2 + coreFlash) * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

const glitterVertexShader = /* glsl */ `
  attribute float aLife;
  attribute float aSize;
  attribute float aTwinkle;

  uniform float uPixelRatio;
  uniform float uTime;

  varying float vLife;
  varying float vTwinkle;

  void main() {
    vLife = aLife;
    vTwinkle = 0.4 + 0.6 * abs(sin(uTime * 13.0 + aTwinkle));

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * (0.35 + 0.65 * aLife) * uPixelRatio * (11.0 / max(1.0, -mvPosition.z));
  }
`;

const glitterFragmentShader = /* glsl */ `
  precision highp float;

  varying float vLife;
  varying float vTwinkle;

  void main() {
    if (vLife <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float diamond = exp(-(abs(uv.x) + abs(uv.y)) * 10.5);
    float core = exp(-d * 8.2);
    float shape = max(diamond, core * 0.8);

    // Physical temperature cooling: white-hot core -> Electric Cobalt -> silver-blue ash
    vec3 ash    = vec3(0.36, 0.48, 0.66);
    vec3 cobalt = vec3(0.082, 0.345, 0.788) * 1.55;
    vec3 hot    = vec3(1.55, 1.80, 2.20);

    vec3 col = vLife < 0.45
      ? mix(ash, cobalt, vLife / 0.45)
      : mix(cobalt, hot, (vLife - 0.45) / 0.55);

    gl_FragColor = vec4(col * (0.7 + 0.55 * vTwinkle), shape * vLife * vTwinkle);
  }
`;

export class BlastSystem {
  public readonly group = new THREE.Group();

  private readonly shockwaveMesh: THREE.Mesh;
  private readonly shockwaveMat: THREE.ShaderMaterial;

  private readonly count: number;
  private readonly positions: Float32Array;
  private readonly velocities: Float32Array;
  private readonly lives: Float32Array;
  private readonly decays: Float32Array;
  private readonly sizes: Float32Array;
  private readonly twinkles: Float32Array;
  private readonly phases: Float32Array;

  private readonly glitterGeometry: THREE.BufferGeometry;
  private readonly glitterMaterial: THREE.ShaderMaterial;
  private lastTriggerScroll = 0;

  constructor(isLowTier: boolean) {
    this.count = isLowTier ? 128 : 540;

    const planeGeo = new THREE.PlaneGeometry(12.5, 12.5);
    this.shockwaveMat = new THREE.ShaderMaterial({
      vertexShader: shockwaveVertexShader,
      fragmentShader: shockwaveFragmentShader,
      uniforms: {
        uProgress: { value: 0 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shockwaveMesh = new THREE.Mesh(planeGeo, this.shockwaveMat);
    this.shockwaveMesh.position.set(0, 0.05, 0.5);
    this.group.add(this.shockwaveMesh);

    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.lives = new Float32Array(this.count);
    this.decays = new Float32Array(this.count);
    this.sizes = new Float32Array(this.count);
    this.twinkles = new Float32Array(this.count);
    this.phases = new Float32Array(this.count);

    this.glitterGeometry = new THREE.BufferGeometry();
    this.glitterGeometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.glitterGeometry.setAttribute('aLife', new THREE.BufferAttribute(this.lives, 1));
    this.glitterGeometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    this.glitterGeometry.setAttribute('aTwinkle', new THREE.BufferAttribute(this.twinkles, 1));

    this.glitterMaterial = new THREE.ShaderMaterial({
      vertexShader: glitterVertexShader,
      fragmentShader: glitterFragmentShader,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uTime: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const glitterPoints = new THREE.Points(this.glitterGeometry, this.glitterMaterial);
    glitterPoints.frustumCulled = false;
    this.group.add(glitterPoints);
  }

  public triggerDetonation(origin: THREE.Vector3, intensity = 1.0): void {
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3] = origin.x + (Math.random() - 0.5) * 0.14;
      this.positions[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.14;
      this.positions[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.14;

      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.78;
      const speed = (2.4 + Math.pow(Math.random(), 0.75) * 12.0) * intensity;

      this.velocities[i * 3] = Math.cos(theta) * Math.cos(phi) * speed;
      this.velocities[i * 3 + 1] = Math.sin(theta) * Math.cos(phi) * speed * 0.8 + 1.05;
      this.velocities[i * 3 + 2] = Math.sin(phi) * speed * 0.65;

      this.lives[i] = 1.0;
      this.decays[i] = 0.38 + Math.random() * 0.52;
      // Razor-fine sparks & metallic dust
      this.sizes[i] = 3.5 + Math.pow(Math.random(), 1.6) * 7.5;
      this.twinkles[i] = Math.random() * Math.PI * 2;
      this.phases[i] = Math.random() * Math.PI * 2;
    }

    this.glitterGeometry.attributes.position.needsUpdate = true;
    this.glitterGeometry.attributes.aLife.needsUpdate = true;
    this.glitterGeometry.attributes.aSize.needsUpdate = true;
    this.glitterGeometry.attributes.aTwinkle.needsUpdate = true;
  }

  public update(dt: number, time: number, scroll: number, blastOrigin: THREE.Vector3, reducedMotion: boolean): void {
    this.glitterMaterial.uniforms.uTime.value = time;

    if (!reducedMotion) {
      if (scroll >= 0.75 && this.lastTriggerScroll < 0.75) {
        this.triggerDetonation(blastOrigin, 1.0);
      } else if (scroll <= 0.71 && this.lastTriggerScroll > 0.71) {
        this.triggerDetonation(blastOrigin, 0.7);
      }
    }
    this.lastTriggerScroll = scroll;

    if (scroll > 0.72 && scroll < 0.96) {
      const p = THREE.MathUtils.clamp((scroll - 0.72) / 0.24, 0, 1);
      const env = Math.sin(p * Math.PI);
      this.shockwaveMesh.visible = true;
      this.shockwaveMesh.position.copy(blastOrigin);
      this.shockwaveMat.uniforms.uProgress.value = p;
      this.shockwaveMat.uniforms.uOpacity.value = env * 0.85;
    } else {
      this.shockwaveMesh.visible = false;
      this.shockwaveMat.uniforms.uOpacity.value = 0;
    }

    let anyAlive = false;
    const damp = Math.pow(0.18, dt); // realistic air resistance
    for (let i = 0; i < this.count; i++) {
      if (this.lives[i] <= 0.005) {
        this.lives[i] = 0;
        continue;
      }
      anyAlive = true;

      // Subtle curl drift during cooling fall
      const ph = this.phases[i];
      const curlX = Math.sin(time * 2.6 + ph + this.positions[i * 3 + 1]) * 0.35;
      const curlZ = Math.cos(time * 2.2 + ph + this.positions[i * 3]) * 0.35;

      this.positions[i * 3] += (this.velocities[i * 3] + curlX) * dt;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
      this.positions[i * 3 + 2] += (this.velocities[i * 3 + 2] + curlZ) * dt;

      this.velocities[i * 3] *= damp;
      this.velocities[i * 3 + 1] = this.velocities[i * 3 + 1] * damp - 1.55 * dt;
      this.velocities[i * 3 + 2] *= damp;

      this.lives[i] = Math.max(0, this.lives[i] - this.decays[i] * dt);
    }

    if (anyAlive) {
      this.glitterGeometry.attributes.position.needsUpdate = true;
      this.glitterGeometry.attributes.aLife.needsUpdate = true;
    }
  }

  public setPixelRatio(pr: number): void {
    this.glitterMaterial.uniforms.uPixelRatio.value = pr;
  }

  public dispose(): void {
    this.shockwaveMesh.geometry.dispose();
    this.shockwaveMat.dispose();
    this.glitterGeometry.dispose();
    this.glitterMaterial.dispose();
  }
}
