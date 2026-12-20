import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { CastleBackdrop } from './CastleBackdrop.ts';
import { ArcaneRings } from './ArcaneRings.ts';
import { EmbersSystem } from './EmbersSystem.ts';
import { SnowSystem } from './SnowSystem.ts';
import { CursorTrail } from './CursorTrail.ts';
import { WandMesh } from './WandMesh.ts';
import { DnaHelixSystem } from './DnaHelixSystem.ts';
import { BlastSystem } from './BlastSystem.ts';

export interface ArcaneSceneController {
  setScrollProgress(progress: number): void;
  setPageScroll(progress: number): void;
  spawnUiSparks(clientX: number, clientY: number, count?: number, speed?: number): void;
}

export class ArcaneScene implements ArcaneSceneController {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly composer: EffectComposer | null;
  private readonly bloomPass: UnrealBloomPass | null;

  private readonly castleBackdrop: CastleBackdrop;
  private readonly arcaneRings: ArcaneRings;
  private readonly embersSystem: EmbersSystem;
  private readonly snowSystem: SnowSystem;
  private readonly cursorTrail: CursorTrail;
  private readonly wand: WandMesh;
  private readonly dnaHelix: DnaHelixSystem;
  private readonly blastSystem: BlastSystem;

  private readonly flightCurve: THREE.CatmullRomCurve3;
  private readonly convergencePoint = new THREE.Vector3(0, 0.05, 0.5);
  private readonly tmpWandPos = new THREE.Vector3();
  private readonly tmpWandTip = new THREE.Vector3();

  private width = window.innerWidth;
  private height = window.innerHeight;
  private lastHandledWidth = window.innerWidth;
  private lastHandledHeight = window.innerHeight;
  private isNarrowViewport = window.innerWidth < 768;
  private isMobile = window.innerWidth < 768 || (navigator.maxTouchPoints ?? 0) > 0;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private isLowTier =
    this.isMobile ||
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
    this.reducedMotion;
  private pixelRatio = this.isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

  private isTabVisible = !document.hidden;
  private isHeroVisible = true;
  private isContextLost = false;
  private heroObserver: IntersectionObserver | null = null;

  private heroScrollProgress = 0;
  private pageScrollProgress = 0;
  private targetMouseX = 0;
  private targetMouseY = 0;
  private mouseX = 0;
  private mouseY = 0;

  private lastFrameTimeMs = 0;
  private elapsed = 0;
  private rafId = 0;
  private lastPointerSparkTime = 0;
  private wandHeroAnchorY = -1.25;

  private readonly onResizeBound = () => this.handleResize();
  private readonly onMouseMoveBound = (e: MouseEvent) => this.handleMouseMove(e);
  private readonly onVisibilityChangeBound = () => this.handleVisibilityChange();
  private readonly onContextLostBound = (e: Event) => this.handleContextLost(e);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.3;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030407);

    this.camera = new THREE.PerspectiveCamera(45, this.width / Math.max(1, this.height), 0.1, 100);
    this.camera.position.set(0, 0, this.isNarrowViewport ? 9.2 : 7.5);

    // High-contrast chiaroscuro lighting: low ambient keeps shadow side deep dark ebony,
    // while strong upper icy-white & cobalt rim/key lights sculpt the ridges & leading contour
    const ambient = new THREE.AmbientLight(0x0c162b, 0.95);
    this.scene.add(ambient);

    const moonRimLight = new THREE.DirectionalLight(0xe0f2fe, 5.8);
    moonRimLight.position.set(-3.5, 5.5, -1.8);
    this.scene.add(moonRimLight);

    const cobaltRimLight = new THREE.DirectionalLight(0x1558c9, 3.6);
    cobaltRimLight.position.set(2.8, -3.6, -2.0);
    this.scene.add(cobaltRimLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 5.2);
    keyLight.position.set(2.2, 5.2, 4.8);
    this.scene.add(keyLight);

    // Post-processing: bypassed on mobile for direct WebGL rendering; half-resolution bloom on desktop
    if (!this.isMobile) {
      this.composer = new EffectComposer(this.renderer);
      const renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(renderPass);

      const halfW = Math.max(1, Math.floor(this.width * 0.5));
      const halfH = Math.max(1, Math.floor(this.height * 0.5));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(halfW, halfH),
        0.74,
        0.44,
        0.82
      );
      this.composer.addPass(this.bloomPass);

      const outputPass = new OutputPass();
      this.composer.addPass(outputPass);
    } else {
      this.composer = null;
      this.bloomPass = null;
    }

    // 3D Layers
    this.castleBackdrop = new CastleBackdrop(this.isLowTier);
    this.castleBackdrop.resize(this.width, this.height, this.pixelRatio);
    this.scene.add(this.castleBackdrop.group);

    this.arcaneRings = new ArcaneRings(this.isLowTier);
    this.scene.add(this.arcaneRings.group);

    this.embersSystem = new EmbersSystem(this.isLowTier);
    this.embersSystem.setPixelRatio(this.pixelRatio);
    this.scene.add(this.embersSystem.points);

    this.snowSystem = new SnowSystem(this.isLowTier);
    this.snowSystem.setPixelRatio(this.pixelRatio);
    this.scene.add(this.snowSystem.points);

    this.cursorTrail = new CursorTrail(this.isLowTier);
    this.cursorTrail.setPixelRatio(this.pixelRatio);
    this.scene.add(this.cursorTrail.points);

    this.wand = new WandMesh(this.isLowTier);
    this.scene.add(this.wand.group);

    this.dnaHelix = new DnaHelixSystem(this.isLowTier);
    this.dnaHelix.setPixelRatio(this.pixelRatio);
    this.scene.add(this.dnaHelix.group);

    this.blastSystem = new BlastSystem(this.isLowTier);
    this.blastSystem.setPixelRatio(this.pixelRatio);
    this.scene.add(this.blastSystem.group);

    this.updateHeroWandAnchor();
    this.flightCurve = this.buildFlightCurve();

    window.addEventListener('resize', this.onResizeBound, { passive: true });
    if (!this.isMobile) {
      window.addEventListener('mousemove', this.onMouseMoveBound, { passive: true });
    }
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound, false);

    const heroEl = document.getElementById('hero');
    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      this.heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          this.isHeroVisible = entry.isIntersecting;
          this.syncRenderLoopState();
        },
        { threshold: 0 }
      );
      this.heroObserver.observe(heroEl);
    }

    this.syncRenderLoopState();
  }

  private buildFlightCurve(): THREE.CatmullRomCurve3 {
    const spreadX = this.isNarrowViewport ? 1.35 : 2.55;
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, this.wandHeroAnchorY, 0.2),
      new THREE.Vector3(-spreadX * 0.85, -0.32, 1.35),
      new THREE.Vector3(spreadX * 0.95, 0.44, -0.5),
      new THREE.Vector3(-spreadX * 0.55, 0.22, 1.4),
      new THREE.Vector3(0.0, 0.05, 0.55),
    ]);
  }

  private updateHeroWandAnchor(): void {
    const anchorEl = document.getElementById('hero-wand-anchor');
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      if (rect.height > 0) {
        const centerY = rect.top + rect.height * 0.54;
        const ndcY = -(centerY / Math.max(1, this.height)) * 2 + 1;
        const dist = this.camera.position.z - 0.2;
        const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) * dist;
        this.wandHeroAnchorY = THREE.MathUtils.clamp(ndcY * halfH, -1.55, -0.55);
        return;
      }
    }
    this.wandHeroAnchorY = this.isNarrowViewport ? -0.92 : -0.82;
  }

  public setScrollProgress(progress: number): void {
    this.heroScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setPageScroll(progress: number): void {
    this.pageScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public spawnUiSparks(clientX: number, clientY: number, count = 12, speed = 2.2): void {
    if (this.reducedMotion) return;
    this.cursorTrail.burstAtScreenPos(clientX, clientY, this.camera, count, speed);
  }

  private handleMouseMove(e: MouseEvent): void {
    this.targetMouseX = e.clientX / Math.max(1, this.width) - 0.5;
    this.targetMouseY = e.clientY / Math.max(1, this.height) - 0.5;

    const now = performance.now();
    if (!this.reducedMotion && now - this.lastPointerSparkTime > 20) {
      this.lastPointerSparkTime = now;
      this.cursorTrail.spawnPointerSpark(e.clientX, e.clientY, this.camera);
    }
  }

  private handleResize(): void {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    if (
      nextWidth === this.lastHandledWidth &&
      Math.abs(nextHeight - this.lastHandledHeight) <= 120
    ) {
      return;
    }

    this.lastHandledWidth = nextWidth;
    this.lastHandledHeight = nextHeight;
    this.width = nextWidth;
    this.height = nextHeight;
    this.isNarrowViewport = this.width < 768;
    this.isMobile = this.width < 768 || (navigator.maxTouchPoints ?? 0) > 0;
    this.pixelRatio = this.isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    this.camera.aspect = this.width / Math.max(1, this.height);
    this.camera.position.z = this.isNarrowViewport ? 9.2 : 7.5;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    if (this.composer && this.bloomPass) {
      this.composer.setPixelRatio(this.pixelRatio);
      this.composer.setSize(this.width, this.height);
      this.bloomPass.setSize(
        Math.max(1, Math.floor(this.width * 0.5)),
        Math.max(1, Math.floor(this.height * 0.5))
      );
    }

    this.castleBackdrop.resize(this.width, this.height, this.pixelRatio);
    this.embersSystem.setPixelRatio(this.pixelRatio);
    this.snowSystem.setPixelRatio(this.pixelRatio);
    this.cursorTrail.setPixelRatio(this.pixelRatio);
    this.dnaHelix.setPixelRatio(this.pixelRatio);
    this.blastSystem.setPixelRatio(this.pixelRatio);

    if (this.heroScrollProgress < 0.05) {
      this.updateHeroWandAnchor();
      this.flightCurve.points[0].y = this.wandHeroAnchorY;
      this.flightCurve.updateArcLengths();
    }
  }

  private updateWandTransform(): { flightT: number } {
    const p = this.heroScrollProgress;
    let wandOpacity = 1.0;
    let flightT = 0.0;
    const baseScale = this.isNarrowViewport ? 0.84 : 1.06;

    if (p <= 0.02) {
      const bob = this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.6) * 0.08;
      this.wand.group.position.set(0, this.wandHeroAnchorY + bob, 0.2);
      this.wand.group.rotation.set(
        0.18 + this.mouseY * 0.42,
        -0.38 + this.mouseX * 0.58,
        -0.06 + (this.reducedMotion ? 0 : Math.sin(this.elapsed * 1.1) * 0.045)
      );
      this.wand.group.scale.setScalar(baseScale);
    } else if (p <= 0.75) {
      flightT = THREE.MathUtils.clamp((p - 0.02) / 0.73, 0, 1);
      this.flightCurve.getPointAt(flightT, this.tmpWandPos);
      this.wand.group.position.copy(this.tmpWandPos);

      this.wand.group.rotation.set(
        0.25 + Math.sin(flightT * Math.PI * 2) * 0.65 + this.mouseY * 0.25,
        -0.38 + flightT * Math.PI * 3.4 + this.mouseX * 0.25,
        -0.12 + Math.sin(flightT * Math.PI * 1.5) * 0.58
      );

      const flyScale = baseScale * (1.0 + Math.sin(flightT * Math.PI) * 0.22);
      this.wand.group.scale.setScalar(flyScale);
    } else {
      flightT = 1.0;
      const disT = THREE.MathUtils.clamp((p - 0.75) / 0.14, 0, 1);
      wandOpacity = Math.max(0, 1 - disT);

      this.wand.group.position.copy(this.convergencePoint);
      this.wand.group.rotation.set(
        0.18,
        -0.38 + Math.PI * 3.4 + disT * 0.85,
        -0.12 + disT * 0.25
      );
      this.wand.group.scale.setScalar(baseScale * (1.0 + disT * 0.2));
    }

    this.wand.updateTipEffects(this.elapsed, wandOpacity);
    return { flightT };
  }

  private handleContextLost(e: Event): void {
    e.preventDefault();
    this.isContextLost = true;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.canvas.style.display = 'none';
  }

  private handleVisibilityChange(): void {
    this.isTabVisible = !document.hidden;
    this.syncRenderLoopState();
  }

  private syncRenderLoopState(): void {
    const shouldRun = !this.isContextLost && this.isTabVisible && this.isHeroVisible;
    if (shouldRun && this.rafId === 0) {
      this.lastFrameTimeMs = performance.now();
      this.renderFrame();
    } else if (!shouldRun && this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private renderFrame = (): void => {
    if (this.isContextLost || !this.isTabVisible || !this.isHeroVisible) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.renderFrame);

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTimeMs) / 1000));
    this.lastFrameTimeMs = now;
    this.elapsed += dt;

    this.mouseX = THREE.MathUtils.lerp(this.mouseX, this.targetMouseX, 0.075);
    this.mouseY = THREE.MathUtils.lerp(this.mouseY, this.targetMouseY, 0.075);

    const camTargetX = this.mouseX * 0.58;
    const camTargetY = -this.mouseY * 0.4;
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, camTargetX, 0.08);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, camTargetY, 0.08);
    this.camera.lookAt(0, 0, 0);

    this.castleBackdrop.update(
      this.elapsed,
      this.mouseX,
      this.mouseY,
      this.pageScrollProgress,
      this.reducedMotion
    );
    this.arcaneRings.update(
      dt,
      this.mouseX,
      this.mouseY,
      this.pageScrollProgress,
      this.reducedMotion
    );
    this.embersSystem.update(this.elapsed, this.mouseX, this.mouseY, this.reducedMotion);
    this.snowSystem.update(this.elapsed, this.mouseX, this.mouseY, this.reducedMotion);
    this.cursorTrail.update(dt);

    const { flightT } = this.updateWandTransform();
    this.wand.getTipWorldPosition(this.tmpWandTip);

    this.dnaHelix.update(
      this.elapsed,
      this.heroScrollProgress,
      this.tmpWandTip,
      this.flightCurve,
      flightT,
      this.reducedMotion
    );

    this.blastSystem.update(
      dt,
      this.elapsed,
      this.heroScrollProgress,
      this.convergencePoint,
      this.reducedMotion
    );

    if (!this.isMobile && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.heroObserver?.disconnect();

    this.castleBackdrop.dispose();
    this.arcaneRings.dispose();
    this.embersSystem.dispose();
    this.snowSystem.dispose();
    this.cursorTrail.dispose();
    this.wand.dispose();
    this.dnaHelix.dispose();
    this.blastSystem.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
