/**
 * Gently falls snow over the "CODE KAIZEN" hero headline and accumulates a crisp
 * organic frost/snow cap along the upper edges of the actual letter contours.
 */

interface FallingFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface TopLedge {
  x: number;
  y: number;
  maxCap: number;
  cap: number;
}

export class HeroSnowCap {
  private readonly h1: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly reducedMotion: boolean;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private ledges: TopLedge[] = [];
  private flakes: FallingFlake[] = [];
  private rafId = 0;
  private lastTime = 0;
  private resizeTimer = 0;
  private isTabVisible = !document.hidden;
  private isHeroVisible = true;
  private heroObserver: IntersectionObserver | null = null;

  private readonly onResizeBound = () => {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => this.rebuildSurface(), 140);
  };
  private readonly onVisibilityChangeBound = () => {
    this.isTabVisible = !document.hidden;
    this.syncLoopState();
  };

  constructor(h1: HTMLElement, canvas: HTMLCanvasElement) {
    this.h1 = h1;
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not obtain 2D context for HeroSnowCap');
    }
    this.ctx = ctx;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.rebuildSurface();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.rebuildSurface());
    }
    window.addEventListener('resize', this.onResizeBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChangeBound);

    const heroEl = document.getElementById('hero') ?? this.h1;
    if (typeof IntersectionObserver !== 'undefined') {
      this.heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          this.isHeroVisible = entry.isIntersecting;
          this.syncLoopState();
        },
        { threshold: 0 }
      );
      this.heroObserver.observe(heroEl);
    }

    if (!this.reducedMotion) {
      this.syncLoopState();
    } else {
      this.drawFrame(0);
    }
  }

  private sampleLineBoxes(): Array<{ text: string; left: number; top: number; width: number; height: number }> {
    const h1Rect = this.h1.getBoundingClientRect();
    const textNode = this.h1.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
      return [];
    }

    const raw = (textNode.textContent || '').trim();
    if (!raw) return [];

    // Group characters by line Y using DOM Range rects so 1-line desktop and
    // wrapped 2-line mobile layouts align pixel-for-pixel.
    const fullText = textNode.textContent || '';
    const lineGroups: Array<{ top: number; bottom: number; left: number; right: number; chars: string[] }> = [];

    for (let i = 0; i < fullText.length; i++) {
      const ch = fullText[i];
      if (ch === '\n') continue;
      const range = document.createRange();
      range.setStart(textNode, i);
      range.setEnd(textNode, i + 1);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && ch.trim() === '') continue;

      let group = lineGroups.find((g) => Math.abs(g.top - rect.top) < rect.height * 0.45);
      if (!group && rect.height > 0) {
        group = { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, chars: [] };
        lineGroups.push(group);
      }
      if (group) {
        group.left = Math.min(group.left, rect.left);
        group.right = Math.max(group.right, rect.right);
        group.top = Math.min(group.top, rect.top);
        group.bottom = Math.max(group.bottom, rect.bottom);
        group.chars.push(ch);
      }
    }

    return lineGroups
      .map((g) => ({
        text: g.chars.join('').trim(),
        left: g.left - h1Rect.left,
        top: g.top - h1Rect.top,
        width: g.right - g.left,
        height: g.bottom - g.top,
      }))
      .filter((l) => l.text.length > 0);
  }

  private rebuildSurface(): void {
    const rect = this.h1.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    // Slight top/side overhang padding so snow drifts cleanly onto upper serifs
    const padX = 16;
    const padTop = 18;
    const padBottom = 10;

    this.width = Math.ceil(rect.width + padX * 2);
    this.height = Math.ceil(rect.height + padTop + padBottom);
    const isMobile = window.innerWidth < 768 || (navigator.maxTouchPoints ?? 0) > 0;
    this.dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.left = `${-padX}px`;
    this.canvas.style.top = `${-padTop}px`;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Render identical typography onto an offscreen canvas to locate exact letter top-ledges
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = this.width;
    maskCanvas.height = this.height;
    const mCtx = maskCanvas.getContext('2d');
    if (!mCtx) return;

    const cs = getComputedStyle(this.h1);
    mCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    mCtx.fillStyle = '#ffffff';
    mCtx.textBaseline = 'middle';

    const lines = this.sampleLineBoxes();
    const letterSpacingPx = parseFloat(cs.letterSpacing) || 0;
    const ctxWithSpacing = mCtx as CanvasRenderingContext2D & { letterSpacing?: string };

    for (const line of lines) {
      const centerY = padTop + line.top + line.height * 0.52;
      if (typeof ctxWithSpacing.letterSpacing === 'string') {
        ctxWithSpacing.letterSpacing = cs.letterSpacing;
        mCtx.textAlign = 'center';
        mCtx.fillText(line.text, padX + line.left + line.width * 0.5, centerY);
      } else {
        mCtx.textAlign = 'left';
        let curX = padX + line.left;
        for (const ch of line.text) {
          mCtx.fillText(ch, curX, centerY);
          curX += mCtx.measureText(ch).width + letterSpacingPx;
        }
      }
    }

    const imgData = mCtx.getImageData(0, 0, this.width, this.height).data;
    const ledges: TopLedge[] = [];

    // Scan each column to find top-facing surface rims (restricted to upper 58% of each line so bottom swashes stay clean)
    for (let x = 2; x < this.width - 2; x++) {
      let inSolid = false;
      let runLedges = 0;
      for (let y = 4; y < this.height - 2; y++) {
        const alpha = imgData[(y * this.width + x) * 4 + 3];
        if (alpha > 110 && !inSolid) {
          inSolid = true;
          const inUpperCrown = lines.some(
            (ln) => y >= padTop + ln.top - 4 && y <= padTop + ln.top + ln.height * 0.58
          );
          if (!inUpperCrown) continue;

          // Ensure at least 4px of empty sky above this ledge so tight inner serifs stay legible
          let clearAbove = true;
          for (let cy = 1; cy <= 4; cy++) {
            if (imgData[((y - cy) * this.width + x) * 4 + 3] > 80) {
              clearAbove = false;
              break;
            }
          }
          if (clearAbove && runLedges < 2) {
            const noise = Math.sin(x * 0.14) * 0.45 + Math.cos(x * 0.31) * 0.35 + 0.8;
            const maxCap = runLedges === 0 ? 2.4 + Math.max(0, noise) * 1.6 : 1.4;
            ledges.push({
              x,
              y,
              maxCap,
              // Start with a delicate initial frost rim that thickens as falling snow lands
              cap: this.reducedMotion ? maxCap : maxCap * 0.5,
            });
            runLedges++;
          }
        } else if (alpha < 50) {
          inSolid = false;
        }
      }
    }

    this.ledges = ledges;

    // Seed gentle local snowflakes above/around the headline (reduced density on mobile & desktop)
    const flakeCount = this.width < 460 ? 12 : 40;
    this.flakes = [];
    for (let i = 0; i < flakeCount; i++) {
      this.flakes.push(this.createFlake(Math.random() * this.height));
    }
  }

  private createFlake(startY = -4): FallingFlake {
    return {
      x: Math.random() * this.width,
      y: startY,
      vx: (Math.random() - 0.5) * 12,
      vy: 18 + Math.random() * 22,
      r: 0.9 + Math.random() * 1.5,
      alpha: 0.35 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    };
  }

  private drawFrame(dt: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Update falling flakes & accumulate smoothly onto matching letter top-ledges
    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      f.phase += dt * 2.2;
      f.x += (f.vx + Math.sin(f.phase) * 10) * dt;
      f.y += f.vy * dt;

      // Check if flake lands near any top ledge of CODE KAIZEN
      let landed = false;
      if (dt > 0) {
        const fx = Math.round(f.x);
        for (let j = 0; j < this.ledges.length; j++) {
          const l = this.ledges[j];
          if (Math.abs(l.x - fx) <= 2 && Math.abs(f.y - (l.y - l.cap)) < 2.8) {
            // Deposit snow smoothly across a tiny neighborhood so caps stay organic
            for (let k = Math.max(0, j - 3); k <= Math.min(this.ledges.length - 1, j + 3); k++) {
              const neighbor = this.ledges[k];
              const falloff = 1 - Math.abs(neighbor.x - fx) / 4;
              if (falloff > 0) {
                neighbor.cap = Math.min(neighbor.maxCap, neighbor.cap + 0.45 * falloff);
              }
            }
            landed = true;
            break;
          }
        }
      }

      if (landed || f.y > this.height + 4 || f.x < -8 || f.x > this.width + 8) {
        this.flakes[i] = this.createFlake(-4);
      }

      // Draw falling flake
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(224, 242, 254, ${f.alpha.toFixed(2)})`;
      ctx.fill();
    }

    // 2. Render settled snow & icy frost cap along upper letter contours
    for (let i = 0; i < this.ledges.length; i++) {
      const l = this.ledges[i];
      if (l.cap <= 0.25) continue;

      // Subtle cool-cobalt shadow right under the snow edge
      ctx.fillStyle = 'rgba(21, 88, 201, 0.32)';
      ctx.fillRect(l.x, l.y - 0.5, 1.3, 1.4);

      // Soft crystalline snow cap sitting on top of the letter rim
      const grad = ctx.createLinearGradient(l.x, l.y - l.cap, l.x, l.y + 0.8);
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.94)');
      grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.88)');
      grad.addColorStop(1.0, 'rgba(147, 197, 253, 0.45)');
      ctx.fillStyle = grad;
      ctx.fillRect(l.x, l.y - l.cap, 1.35, l.cap + 0.7);
    }

    ctx.restore();
  }

  private syncLoopState(): void {
    if (this.reducedMotion) return;
    const shouldRun = this.isTabVisible && this.isHeroVisible;
    if (shouldRun && this.rafId === 0) {
      this.lastTime = performance.now();
      this.loop();
    } else if (!shouldRun && this.rafId !== 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private loop = (): void => {
    if (!this.isTabVisible || !this.isHeroVisible) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.drawFrame(dt);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    window.clearTimeout(this.resizeTimer);
    window.removeEventListener('resize', this.onResizeBound);
    document.removeEventListener('visibilitychange', this.onVisibilityChangeBound);
    this.heroObserver?.disconnect();
  }
}
