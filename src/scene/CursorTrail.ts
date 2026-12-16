import * as THREE from 'three';

const vertexShader = /* glsl */ `
  attribute float aLife;
  attribute float aSize;
  attribute float aColorMix;

  uniform float uPixelRatio;

  varying float vLife;
  varying float vColorMix;

  void main() {
    vLife = aLife;
    vColorMix = aColorMix;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * max(0.1, aLife) * uPixelRatio * (12.0 / max(1.0, -mvPosition.z));
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  varying float vLife;
  varying float vColorMix;

  void main() {
    if (vLife <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 7.0) + smoothstep(0.45, 0.05, d) * 0.4;
    vec3 blue = vec3(0.376, 0.647, 0.980); // #60A5FA
    vec3 ice  = vec3(0.878, 0.949, 0.996); // #E0F2FE
    vec3 col  = mix(blue, ice, vColorMix) * 1.65;

    gl_FragColor = vec4(col, core * vLife);
  }
`;

export class CursorTrail {
  public readonly points: THREE.Points;
  private readonly maxParticles: number;
  private readonly positions: Float32Array;
  private readonly velocities: Float32Array;
  private readonly lives: Float32Array;
  private readonly decays: Float32Array;
  private readonly sizes: Float32Array;
  private readonly colorMixes: Float32Array;
  private readonly material: THREE.ShaderMaterial;
  private readonly isTouchDevice: boolean;
  private cursor = 0;

  private readonly posAttr: THREE.BufferAttribute;
  private readonly lifeAttr: THREE.BufferAttribute;
  private readonly sizeAttr: THREE.BufferAttribute;
  private readonly colorAttr: THREE.BufferAttribute;

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpDir = new THREE.Vector3();

  constructor(isLowTier = false) {
    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    this.maxParticles = isLowTier ? 96 : 180;

    this.positions = new Float32Array(this.maxParticles * 3);
    this.velocities = new Float32Array(this.maxParticles * 3);
    this.lives = new Float32Array(this.maxParticles);
    this.decays = new Float32Array(this.maxParticles);
    this.sizes = new Float32Array(this.maxParticles);
    this.colorMixes = new Float32Array(this.maxParticles);

    const geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3);
    this.lifeAttr = new THREE.BufferAttribute(this.lives, 1);
    this.sizeAttr = new THREE.BufferAttribute(this.sizes, 1);
    this.colorAttr = new THREE.BufferAttribute(this.colorMixes, 1);

    geometry.setAttribute('position', this.posAttr);
    geometry.setAttribute('aLife', this.lifeAttr);
    geometry.setAttribute('aSize', this.sizeAttr);
    geometry.setAttribute('aColorMix', this.colorAttr);

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
  }

  private screenToWorld(clientX: number, clientY: number, camera: THREE.PerspectiveCamera, targetZ = 1.8): THREE.Vector3 {
    const ndcX = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ndcY = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    this.tmpVec.set(ndcX, ndcY, 0.5).unproject(camera);
    this.tmpDir.copy(this.tmpVec).sub(camera.position).normalize();
    const distance = (targetZ - camera.position.z) / this.tmpDir.z;
    return this.tmpVec.copy(camera.position).addScaledVector(this.tmpDir, distance);
  }

  public spawnPointerSpark(clientX: number, clientY: number, camera: THREE.PerspectiveCamera): void {
    if (this.isTouchDevice) return;
    const world = this.screenToWorld(clientX, clientY, camera, 1.8);
    this.emitParticle(
      world.x + (Math.random() - 0.5) * 0.08,
      world.y + (Math.random() - 0.5) * 0.08,
      world.z,
      (Math.random() - 0.5) * 0.45,
      0.22 + Math.random() * 0.48,
      (Math.random() - 0.5) * 0.2,
      8 + Math.random() * 9,
      1.6 + Math.random() * 0.8
    );
  }

  public burstAtScreenPos(
    clientX: number,
    clientY: number,
    camera: THREE.PerspectiveCamera,
    count = 16,
    speed = 2.6
  ): void {
    const world = this.screenToWorld(clientX, clientY, camera, 1.8);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.85) * speed;
      this.emitParticle(
        world.x,
        world.y,
        world.z,
        Math.cos(angle) * mag,
        Math.sin(angle) * mag + 0.4,
        (Math.random() - 0.5) * mag * 0.5,
        10 + Math.random() * 12,
        1.2 + Math.random() * 0.9
      );
    }
  }

  private emitParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    decay: number
  ): void {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.maxParticles;

    this.positions[i * 3] = x;
    this.positions[i * 3 + 1] = y;
    this.positions[i * 3 + 2] = z;

    this.velocities[i * 3] = vx;
    this.velocities[i * 3 + 1] = vy;
    this.velocities[i * 3 + 2] = vz;

    this.lives[i] = 1.0;
    this.decays[i] = decay;
    this.sizes[i] = size;
    this.colorMixes[i] = Math.random();
  }

  public update(dt: number): void {
    let anyAlive = false;
    for (let i = 0; i < this.maxParticles; i++) {
      if (this.lives[i] <= 0.005) {
        this.lives[i] = 0;
        continue;
      }
      anyAlive = true;
      this.positions[i * 3] += this.velocities[i * 3] * dt;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt;
      this.velocities[i * 3] *= 0.95;
      this.velocities[i * 3 + 1] = this.velocities[i * 3 + 1] * 0.95 - 0.35 * dt;
      this.velocities[i * 3 + 2] *= 0.95;
      this.lives[i] = Math.max(0, this.lives[i] - this.decays[i] * dt);
    }

    if (anyAlive) {
      this.posAttr.needsUpdate = true;
      this.lifeAttr.needsUpdate = true;
      this.sizeAttr.needsUpdate = true;
      this.colorAttr.needsUpdate = true;
    }
  }

  public setPixelRatio(pr: number): void {
    this.material.uniforms.uPixelRatio.value = pr;
  }

  public dispose(): void {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}
