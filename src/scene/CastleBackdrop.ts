import * as THREE from 'three';

const skyVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPageScroll;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;

    // Subtle parallax & scroll drift in storm sky
    vec2 skyUv = uv * 1.35 - uMouse * 0.08 + vec2(0.0, uPageScroll * 0.16);
    float t = uTime * 0.035;

    vec2 q = vec2(
      fbm(skyUv + vec2(t * 0.45, 0.0)),
      fbm(skyUv + vec2(4.2, -t * 0.3))
    );
    float clouds = fbm(skyUv * 1.45 + 1.8 * q + vec2(t * 0.25, 0.0));
    float wisps  = fbm(skyUv * 2.6 - 1.3 * q + vec2(-t * 0.32, t * 0.18));

    vec3 midnight = vec3(0.0118, 0.0157, 0.0275); // #030407
    vec3 stormNavy = vec3(0.0314, 0.0784, 0.1686); // #08142B
    vec3 moonCobalt = vec3(0.18, 0.42, 0.86);
    vec3 moonSilver = vec3(0.72, 0.85, 0.98);

    // Pale moonlight breaking behind the central castle ridge
    vec2 moonPos = vec2(0.10, 0.19 - uPageScroll * 0.18) * aspect - uMouse * 0.04;
    float moonDist = length(uv - moonPos);
    float moonDisc = smoothstep(0.11, 0.035, moonDist) * 0.35;
    float moonHalo = exp(-moonDist * 2.9) * 0.52;
    float wideGlow = exp(-moonDist * 1.25) * 0.26;

    // Clouds partially occlude the moonlight for authentic storm drama
    float cloudDensity = smoothstep(0.30, 0.78, clouds);
    float lightBreak = 1.0 - cloudDensity * 0.62;

    vec3 col = mix(midnight, stormNavy, smoothstep(0.15, 0.85, vUv.y) * 0.78 + wisps * 0.22);
    col += stormNavy * clouds * 0.45;
    col += moonCobalt * wideGlow * (0.45 + 0.55 * lightBreak);
    col += mix(moonCobalt, moonSilver, 0.55) * moonHalo * lightBreak;
    col += moonSilver * moonDisc * lightBreak;

    // Fade gently into deep midnight near footer
    float footerFade = smoothstep(0.72, 1.0, uPageScroll) * 0.58;
    col = mix(col, midnight, footerFade);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const castleVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const castleFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform sampler2D uCastleMap;
  uniform float uPageScroll;

  void main() {
    vec4 tex = texture2D(uCastleMap, vUv);
    if (tex.a < 0.02) discard;

    // Sample offset toward the moon (upper-right) to detect moonlit spire & roof edges
    vec2 rimOffset = vec2(0.0018, 0.0032);
    float alphaMoonSide = texture2D(uCastleMap, clamp(vUv + rimOffset, 0.0, 1.0)).a;
    float rimMask = clamp(tex.a - alphaMoonSide, 0.0, 1.0);

    // Restrict rim light mostly to upper spires, roofs & bridge parapet
    float heightMask = smoothstep(0.24, 0.76, vUv.y);
    vec3 stoneDark = vec3(0.015, 0.024, 0.045);
    vec3 stoneMid  = vec3(0.032, 0.055, 0.105);
    vec3 rimColor  = vec3(0.310, 0.545, 1.000); // #4F8BFF moonlight edge rim

    vec3 col = mix(stoneDark, stoneMid, heightMask * 0.55);
    col += rimColor * rimMask * heightMask * 0.48;

    // Soft atmospheric fade as user reaches bottom sections
    float scrollFade = 1.0 - smoothstep(0.75, 1.0, uPageScroll) * 0.65;
    gl_FragColor = vec4(col, tex.a * scrollFade);
  }
`;

const windowVertexShader = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  attribute float aWarmth;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uFade;

  varying float vAlpha;
  varying float vWarmth;

  void main() {
    float flicker = 0.62 + 0.38 * sin(uTime * 2.1 + aPhase) * sin(uTime * 0.75 + aPhase * 1.7);
    vAlpha = flicker * uFade;
    vWarmth = aWarmth;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
  }
`;

const windowFragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;
  varying float vWarmth;

  void main() {
    if (vAlpha <= 0.02) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 6.0);
    vec3 warmAmber = vec3(0.98, 0.72, 0.30);
    vec3 paleIvory = vec3(1.00, 0.95, 0.82);
    vec3 col = mix(warmAmber, paleIvory, vWarmth);

    gl_FragColor = vec4(col, core * vAlpha * 0.92);
  }
`;

const valleyMistVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const valleyMistFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uPageScroll;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = p * 2.02 + vec2(3.1, 1.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    // Low-lying mist drifting across the cliff base & viaduct bridge arches
    float band = smoothstep(0.02, 0.24, vUv.y) * (1.0 - smoothstep(0.28, 0.64, vUv.y));
    if (band <= 0.005) discard;

    vec2 p = vec2(vUv.x * 3.8 + uTime * 0.028, vUv.y * 4.5 - uTime * 0.01);
    float n = fbm(p);
    float mist = smoothstep(0.28, 0.85, n) * band;

    vec3 mistCol = mix(vec3(0.028, 0.058, 0.125), vec3(0.082, 0.220, 0.450), n * 0.55);
    float scrollBoost = 1.0 + smoothstep(0.35, 0.9, uPageScroll) * 0.45;

    gl_FragColor = vec4(mistCol, mist * 0.48 * scrollBoost);
  }
`;

interface WindowAnchor {
  u: number;
  v: number;
  size: number;
  warmth: number;
}

function buildCastleTextureAndWindows(isLowTier: boolean): {
  texture: THREE.CanvasTexture;
  windows: WindowAnchor[];
} {
  const scale = isLowTier ? 0.5 : 1;
  const W = 2560;
  const H = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, W, H);

  const windows: WindowAnchor[] = [];
  const addWindow = (px: number, py: number, size = 2.6, warmth = Math.random()) => {
    windows.push({
      u: px / W,
      v: 1.0 - py / H,
      size,
      warmth,
    });
  };

  ctx.fillStyle = '#070b14';

  // Helper to draw a pointed Gothic tower + conical spire
  const drawTower = (
    cx: number,
    baseY: number,
    width: number,
    wallHeight: number,
    spireHeight: number,
    windowRows: number,
    hasSideTurret = false
  ) => {
    const half = width * 0.5;
    const topY = baseY - wallHeight;

    // Tower shaft
    ctx.beginPath();
    ctx.moveTo(cx - half - 4, baseY);
    ctx.lineTo(cx - half, topY);
    ctx.lineTo(cx + half, topY);
    ctx.lineTo(cx + half + 4, baseY);
    ctx.closePath();
    ctx.fill();

    // Corbelled parapet & crenellations
    ctx.fillRect(cx - half - 6, topY - 12, width + 12, 14);
    const merlons = Math.max(3, Math.floor(width / 14));
    for (let m = 0; m < merlons; m++) {
      const mx = cx - half - 4 + m * ((width + 8) / merlons);
      ctx.fillRect(mx, topY - 22, 6, 10);
    }

    // Steep conical Gothic spire + finial needle
    ctx.beginPath();
    ctx.moveTo(cx - half - 5, topY - 10);
    ctx.lineTo(cx, topY - spireHeight);
    ctx.lineTo(cx + half + 5, topY - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(cx - 1.5, topY - spireHeight - 26, 3, 28);

    if (hasSideTurret) {
      const tx = cx + half + 10;
      const ty = topY + wallHeight * 0.25;
      ctx.fillRect(tx - 11, ty - 75, 22, 85);
      ctx.beginPath();
      ctx.moveTo(tx - 15, ty - 75);
      ctx.lineTo(tx, ty - 140);
      ctx.lineTo(tx + 15, ty - 75);
      ctx.closePath();
      ctx.fill();
      addWindow(tx, ty - 48, 2.2, 0.4);
    }

    // Scatter distant pinpoint lancet windows
    for (let r = 0; r < windowRows; r++) {
      if (Math.random() > 0.72) continue;
      const wy = topY + 26 + r * ((wallHeight - 40) / Math.max(1, windowRows));
      const wx = cx + (Math.random() - 0.5) * (width * 0.52);
      addWindow(wx, wy, 2.2 + Math.random() * 1.1, Math.random());
    }
  };

  // 1. Distant Mountain Ridge Silhouette (far horizon)
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.74);
  ctx.lineTo(W * 0.11, H * 0.68);
  ctx.lineTo(W * 0.24, H * 0.73);
  ctx.lineTo(W * 0.36, H * 0.65);
  ctx.lineTo(W * 0.52, H * 0.69);
  ctx.lineTo(W * 0.72, H * 0.62);
  ctx.lineTo(W * 0.89, H * 0.69);
  ctx.lineTo(W, H * 0.64);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // 2. Curved Multi-Arch Stone Viaduct Bridge spanning the left-center ravine
  const bridgeStartX = W * 0.03;
  const bridgeEndX = W * 0.43;
  const bridgeTopY = H * 0.655;
  const bridgeDeckH = 22;
  const archCount = 7;
  const spanW = (bridgeEndX - bridgeStartX) / archCount;

  // Solid viaduct wall behind arches
  ctx.fillRect(bridgeStartX, bridgeTopY, bridgeEndX - bridgeStartX, H * 0.34);
  // Parapet crenellations
  for (let bx = bridgeStartX; bx < bridgeEndX; bx += 18) {
    ctx.fillRect(bx, bridgeTopY - 8, 9, 8);
  }

  // Carve genuine tall Gothic arch openings through the viaduct so storm sky & mist shine through
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let a = 0; a < archCount; a++) {
    const ax0 = bridgeStartX + a * spanW + 18;
    const ax1 = bridgeStartX + (a + 1) * spanW - 4;
    const midX = (ax0 + ax1) * 0.5;
    const archTop = bridgeTopY + bridgeDeckH + 14;
    const archSpringY = archTop + 34;
    const archBottom = H * 0.94;

    ctx.beginPath();
    ctx.moveTo(ax0, archBottom);
    ctx.lineTo(ax0, archSpringY);
    ctx.quadraticCurveTo(midX, archTop - 10, ax1, archSpringY);
    ctx.lineTo(ax1, archBottom);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Viaduct gatehouse turret
  drawTower(W * 0.14, bridgeTopY + 4, 44, 108, 95, 3, false);

  // 3. Jagged Rocky Cliff Promontory supporting the Main Castle (center to right)
  ctx.beginPath();
  ctx.moveTo(W * 0.34, H);
  ctx.lineTo(W * 0.39, H * 0.72);
  ctx.lineTo(W * 0.44, H * 0.64);
  ctx.lineTo(W * 0.53, H * 0.62);
  ctx.lineTo(W * 0.66, H * 0.60);
  ctx.lineTo(W * 0.78, H * 0.63);
  ctx.lineTo(W * 0.92, H * 0.70);
  ctx.lineTo(W, H * 0.76);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // 4. Grand Hall Peaked Roof & Buttressed Nave
  const hallLeft = W * 0.47;
  const hallRight = W * 0.65;
  const hallBaseY = H * 0.625;
  const hallH = 148;
  ctx.fillRect(hallLeft, hallBaseY - hallH, hallRight - hallLeft, hallH + 20);
  ctx.beginPath();
  ctx.moveTo(hallLeft - 14, hallBaseY - hallH);
  ctx.lineTo((hallLeft + hallRight) * 0.5, hallBaseY - hallH - 96);
  ctx.lineTo(hallRight + 14, hallBaseY - hallH);
  ctx.closePath();
  ctx.fill();

  // Great Hall slender ridge fleche spire
  const hallMidX = (hallLeft + hallRight) * 0.5;
  ctx.beginPath();
  ctx.moveTo(hallMidX - 14, hallBaseY - hallH - 80);
  ctx.lineTo(hallMidX, hallBaseY - hallH - 185);
  ctx.lineTo(hallMidX + 14, hallBaseY - hallH - 80);
  ctx.closePath();
  ctx.fill();

  // Great Hall tall arched lancet windows
  const hallWinCount = 7;
  for (let hw = 0; hw < hallWinCount; hw++) {
    const wx = hallLeft + 44 + hw * ((hallRight - hallLeft - 88) / (hallWinCount - 1));
    addWindow(wx, hallBaseY - hallH * 0.52, 4.2, 0.75);
    addWindow(wx, hallBaseY - hallH * 0.36, 3.6, 0.55);
  }

  // 5. Iconic Wizarding Spires, Keep & Astronomy Tower Cluster
  // Left flanking watchtower
  drawTower(W * 0.445, H * 0.64, 58, 225, 165, 6, false);
  // Central tall keep & grand needle spire
  drawTower(W * 0.575, H * 0.62, 86, 315, 250, 8, true);
  // Astronomy tower (right-center tall crooked silhouette)
  drawTower(W * 0.685, H * 0.62, 68, 268, 210, 7, true);
  // East wing battlements & turret
  ctx.fillRect(W * 0.71, H * 0.555, W * 0.13, 110);
  for (let bx = W * 0.71; bx < W * 0.84; bx += 20) {
    ctx.fillRect(bx, H * 0.545, 10, 12);
  }
  drawTower(W * 0.765, H * 0.61, 50, 182, 138, 4, false);
  drawTower(W * 0.835, H * 0.65, 42, 145, 112, 3, false);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = isLowTier ? 1 : 4;
  return { texture, windows };
}

export class CastleBackdrop {
  public readonly group = new THREE.Group();

  private readonly skyMesh: THREE.Mesh;
  private readonly skyMat: THREE.ShaderMaterial;

  private readonly castleMesh: THREE.Mesh;
  private readonly castleMat: THREE.ShaderMaterial;
  private readonly castleTex: THREE.CanvasTexture;

  private readonly windowPoints: THREE.Points;
  private readonly windowMat: THREE.ShaderMaterial;

  private readonly valleyMistMesh: THREE.Mesh;
  private readonly valleyMistMat: THREE.ShaderMaterial;

  private readonly castlePlaneW = 46;
  private readonly castlePlaneH = 23;

  constructor(isLowTier = false) {
    // 1. Storm Sky & Moonlight Layer (z = -26)
    const skyGeo = new THREE.PlaneGeometry(76, 44);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVertexShader,
      fragmentShader: skyFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPageScroll: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyMesh.position.set(0, 0, -26);
    this.skyMesh.renderOrder = -100;
    this.group.add(this.skyMesh);

    // 2. Gothic Wizarding Castle Silhouette Layer (z = -17)
    const { texture, windows } = buildCastleTextureAndWindows(isLowTier);
    this.castleTex = texture;

    const castleGeo = new THREE.PlaneGeometry(this.castlePlaneW, this.castlePlaneH);
    this.castleMat = new THREE.ShaderMaterial({
      vertexShader: castleVertexShader,
      fragmentShader: castleFragmentShader,
      uniforms: {
        uCastleMap: { value: this.castleTex },
        uPageScroll: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.castleMesh = new THREE.Mesh(castleGeo, this.castleMat);
    this.castleMesh.position.set(0, -1.35, -17);
    this.castleMesh.renderOrder = -80;
    this.group.add(this.castleMesh);

    // 3. Distant Flickering Pinpoint Castle Windows (children of castleMesh so parallax matches 1:1)
    const winPositions = new Float32Array(windows.length * 3);
    const winPhases = new Float32Array(windows.length);
    const winSizes = new Float32Array(windows.length);
    const winWarmth = new Float32Array(windows.length);

    for (let i = 0; i < windows.length; i++) {
      const w = windows[i];
      winPositions[i * 3] = (w.u - 0.5) * this.castlePlaneW;
      winPositions[i * 3 + 1] = (w.v - 0.5) * this.castlePlaneH;
      winPositions[i * 3 + 2] = 0.08;
      winPhases[i] = Math.random() * Math.PI * 2;
      winSizes[i] = w.size;
      winWarmth[i] = w.warmth;
    }

    const winGeo = new THREE.BufferGeometry();
    winGeo.setAttribute('position', new THREE.BufferAttribute(winPositions, 3));
    winGeo.setAttribute('aPhase', new THREE.BufferAttribute(winPhases, 1));
    winGeo.setAttribute('aSize', new THREE.BufferAttribute(winSizes, 1));
    winGeo.setAttribute('aWarmth', new THREE.BufferAttribute(winWarmth, 1));

    this.windowMat = new THREE.ShaderMaterial({
      vertexShader: windowVertexShader,
      fragmentShader: windowFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uFade: { value: 1 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.windowPoints = new THREE.Points(winGeo, this.windowMat);
    this.castleMesh.add(this.windowPoints);

    // 4. Low-Lying Valley Mist Layer (z = -10.5)
    const mistGeo = new THREE.PlaneGeometry(42, 18);
    this.valleyMistMat = new THREE.ShaderMaterial({
      vertexShader: valleyMistVertexShader,
      fragmentShader: valleyMistFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPageScroll: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.valleyMistMesh = new THREE.Mesh(mistGeo, this.valleyMistMat);
    this.valleyMistMesh.position.set(0, -3.2, -10.5);
    this.valleyMistMesh.renderOrder = -60;
    this.group.add(this.valleyMistMesh);
  }

  public update(time: number, mouseX: number, mouseY: number, pageScroll: number, reducedMotion: boolean): void {
    const t = reducedMotion ? 0 : time;

    this.skyMat.uniforms.uTime.value = t;
    this.skyMat.uniforms.uMouse.value.set(mouseX, -mouseY);
    this.skyMat.uniforms.uPageScroll.value = pageScroll;

    // Scroll-linked architectural parallax:
    // Hero (0): upper spires & astronomy tower framed cleanly behind text/wand
    // Mid-page (0.5): drifts smoothly past Great Hall battlements & viaduct arches
    // Footer (1.0): settles into valley mist & fades gently
    const castleTargetY = -1.35 + pageScroll * 2.85 + mouseY * 0.35;
    const castleTargetX = -mouseX * 0.55;
    const castleTargetZ = -17.0 - pageScroll * 3.2;

    this.castleMesh.position.x = THREE.MathUtils.lerp(this.castleMesh.position.x, castleTargetX, 0.06);
    this.castleMesh.position.y = THREE.MathUtils.lerp(this.castleMesh.position.y, castleTargetY, 0.06);
    this.castleMesh.position.z = THREE.MathUtils.lerp(this.castleMesh.position.z, castleTargetZ, 0.06);
    this.castleMat.uniforms.uPageScroll.value = pageScroll;

    this.windowMat.uniforms.uTime.value = t;
    this.windowMat.uniforms.uFade.value = 1.0 - THREE.MathUtils.smoothstep(pageScroll, 0.72, 1.0) * 0.75;

    this.valleyMistMesh.position.x = THREE.MathUtils.lerp(this.valleyMistMesh.position.x, -mouseX * 0.85, 0.06);
    this.valleyMistMesh.position.y = THREE.MathUtils.lerp(
      this.valleyMistMesh.position.y,
      -3.1 + pageScroll * 1.9 + mouseY * 0.45,
      0.06
    );
    this.valleyMistMat.uniforms.uTime.value = t;
    this.valleyMistMat.uniforms.uPageScroll.value = pageScroll;
  }

  public resize(width: number, height: number, pixelRatio: number): void {
    this.skyMat.uniforms.uResolution.value.set(width, height);
    this.windowMat.uniforms.uPixelRatio.value = pixelRatio;
  }

  public dispose(): void {
    this.skyMesh.geometry.dispose();
    this.skyMat.dispose();
    this.castleMesh.geometry.dispose();
    this.castleMat.dispose();
    this.castleTex.dispose();
    this.windowPoints.geometry.dispose();
    this.windowMat.dispose();
    this.valleyMistMesh.geometry.dispose();
    this.valleyMistMat.dispose();
  }
}
