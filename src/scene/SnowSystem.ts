import * as THREE from 'three';

const vertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTint;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uParallax;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec3 pos = position;

    // Gentle continuous downward snowfall wrapped cleanly inside [-8.5, 8.5]
    float yRange = 17.0;
    pos.y = mod(pos.y + 8.5 - uTime * aSpeed, yRange) - 8.5;

    // Soft winter breeze sway
    pos.x += sin(uTime * 0.75 + aPhase + pos.y * 0.4) * 0.32;
    pos.z += cos(uTime * 0.55 + aPhase) * 0.2;

    float depthFactor = clamp((10.0 - pos.z) * 0.08, 0.12, 1.15);
    pos.xy -= uParallax * depthFactor * 0.7;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float lifeY = (pos.y + 8.5) / 17.0;
    float edgeFade = smoothstep(0.0, 0.14, lifeY) * (1.0 - smoothstep(0.86, 1.0, lifeY));
    float shimmer = 0.75 + 0.25 * sin(uTime * 2.2 + aPhase);

    vAlpha = edgeFade * shimmer * 0.62;
    vTint = aTint;

    gl_PointSize = aScale * 7.2 * uPixelRatio * (10.0 / max(1.0, -mvPosition.z));
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;
  varying float vTint;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft crystalline snowflake falloff (below UnrealBloomPass threshold 0.84)
    float softFlake = smoothstep(0.5, 0.08, d) * 0.85;

    vec3 pureSnow   = vec3(0.76, 0.82, 0.88);
    vec3 frostBlue  = vec3(0.60, 0.76, 0.86);
    vec3 cobaltTint = vec3(0.36, 0.58, 0.82);

    vec3 col = vTint < 0.6
      ? mix(pureSnow, frostBlue, vTint / 0.6)
      : mix(frostBlue, cobaltTint, (vTint - 0.6) / 0.4);

    gl_FragColor = vec4(col, softFlake * vAlpha);
  }
`;

export class SnowSystem {
  public readonly points: THREE.Points;
  private readonly material: THREE.ShaderMaterial;

  constructor(isLowTier: boolean) {
    const count = isLowTier ? 56 : 255;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const tints = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 23;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 17;
      positions[i * 3 + 2] = -10 + Math.random() * 13;

      scales[i] = 0.45 + Math.pow(Math.random(), 1.4) * 0.95;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.36 + Math.random() * 0.54;
      tints[i] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uParallax: { value: new THREE.Vector2(0, 0) },
      },
      transparent: true,
      depthWrite: false,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
  }

  public update(time: number, mouseX: number, mouseY: number, reducedMotion: boolean): void {
    this.material.uniforms.uTime.value = reducedMotion ? 0 : time;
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
