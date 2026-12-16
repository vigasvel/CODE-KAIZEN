import * as THREE from 'three';

const vertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTemp;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uParallax;

  varying float vAlpha;
  varying float vTemp;

  // Lightweight 3D curl-like turbulence offset
  vec3 curlDrift(vec3 p, float t) {
    return vec3(
      sin(p.y * 0.7 + t * 0.8 + p.z * 0.5),
      cos(p.z * 0.6 + t * 0.5 + p.x * 0.4) * 0.35,
      cos(p.x * 0.7 + t * 0.7 - p.y * 0.5)
    ) * 0.28;
  }

  void main() {
    vec3 pos = position;

    float yRange = 16.0;
    pos.y = mod(pos.y + 8.0 + uTime * aSpeed, yRange) - 8.0;
    pos += curlDrift(pos + vec3(aPhase), uTime);

    float depthFactor = clamp((10.0 - pos.z) * 0.08, 0.1, 1.2);
    pos.xy -= uParallax * depthFactor * 0.85;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float lifeHeight = (pos.y + 8.0) / 16.0;
    float edgeFade = smoothstep(0.0, 0.15, lifeHeight) * (1.0 - smoothstep(0.82, 1.0, lifeHeight));
    float twinkle = 0.5 + 0.5 * sin(uTime * 3.1 + aPhase);

    vAlpha = twinkle * edgeFade * 0.82;
    // Temperature cools naturally as ember rises
    vTemp = clamp(aTemp - lifeHeight * 0.45, 0.0, 1.0);

    gl_PointSize = aScale * 6.8 * uPixelRatio * (10.0 / max(1.0, -mvPosition.z));
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;
  varying float vTemp;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 7.8);

    // Physical temperature falloff: cold silver-blue ash -> Electric Cobalt -> white-hot core
    vec3 coldAsh  = vec3(0.32, 0.44, 0.62);
    vec3 cobalt   = vec3(0.082, 0.345, 0.788) * 1.35;
    vec3 whiteHot = vec3(1.15, 1.35, 1.65);

    vec3 col = vTemp < 0.55
      ? mix(coldAsh, cobalt, vTemp / 0.55)
      : mix(cobalt, whiteHot, (vTemp - 0.55) / 0.45);

    gl_FragColor = vec4(col, core * vAlpha);
  }
`;

export class EmbersSystem {
  public readonly points: THREE.Points;
  private readonly material: THREE.ShaderMaterial;

  constructor(isLowTier: boolean) {
    const count = isLowTier ? 88 : 420;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const temps = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = -12 + Math.random() * 14.5;

      // High variance razor-fine dust & embers
      scales[i] = 0.35 + Math.pow(Math.random(), 1.8) * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.18 + Math.random() * 0.46;
      temps[i] = 0.25 + Math.random() * 0.75;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aTemp', new THREE.BufferAttribute(temps, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uParallax: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
  }

  public update(time: number, mouseX: number, mouseY: number, reducedMotion: boolean): void {
    this.material.uniforms.uTime.value = reducedMotion ? time * 0.15 : time;
    this.material.uniforms.uParallax.value.set(mouseX, -mouseY);
  }

  public setPixelRatio(pr: number): void {
    this.material.uniforms.uPixelRatio.value = pr;
  }

  public dispose(): void {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}
