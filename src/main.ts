import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { ArcaneScene, type ArcaneSceneController } from './scene/ArcaneScene.ts';
import { renderNavbar } from './components/Navbar.ts';
import { renderHeroSection } from './components/HeroSection.ts';
import { renderFormatScheduleSection } from './components/FormatScheduleSection.ts';
import { renderCriteriaRewardsSection } from './components/CriteriaRewardsSection.ts';
import { renderEssentialsFaqSection } from './components/EssentialsFaqSection.ts';
import {
  renderCoordinatorsFooterSection,
  renderEventChannelsSection,
  renderRegisterModal,
} from './components/CoordinatorsFooterSection.ts';
import { renderFlyingQuidditchLayer } from './components/PropArtifactsLayer.ts';
import { HeroSnowCap } from './components/HeroSnowCap.ts';
import { initUiInteractions } from './components/interactions.ts';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function mountLayout(): void {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = [
    '<div id="page-shell">',
    renderNavbar(),
    renderFlyingQuidditchLayer(),
    '<main id="main-content" class="overflow-x-clip">',
    renderHeroSection(),
    renderFormatScheduleSection(),
    renderCriteriaRewardsSection(),
    renderEssentialsFaqSection(),
    renderEventChannelsSection(),
    renderCoordinatorsFooterSection(),
    '</main>',
    '</div>',
    renderRegisterModal(),
  ].join('\n');
}

function setupQuidditchFlight(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rider = document.getElementById('flying-broom-rider');
  const snitch = document.getElementById('flying-snitch');
  if (!rider || !snitch) return;

  if (reducedMotion) {
    rider.style.transform = 'translate3d(4vw, 62vh, 0) rotate(-6deg)';
    snitch.style.transform = 'translate3d(84vw, 20vh, 0) rotate(-10deg)';
    return;
  }

  let initialized = false;
  let curRx = 0;
  let curRy = 0;
  let curBank = -4;
  let curSx = 0;
  let curSy = 0;
  let curSnitchBank = 0;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let isMobile = vw < 768;
  window.addEventListener(
    'resize',
    () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 768;
    },
    { passive: true }
  );

  let lastMs = performance.now();
  let elapsed = 0;

  gsap.ticker.add(() => {
    if (document.hidden) {
      lastMs = performance.now();
      return;
    }

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
    lastMs = now;
    elapsed += dt;

    // Frame-rate-independent exponential smoothing factor
    const smooth = 1 - Math.exp(-6.0 * dt);

    // 1. Harry Broom-Rider: calm, continuous figure-8 glide with damped pitch (no frame-delta jitter)
    const rPhase = elapsed * 0.19;
    const halfRider = isMobile ? 44 : 73;
    const targetRx = vw * (0.5 + Math.sin(rPhase) * (isMobile ? 0.34 : 0.42)) - halfRider;
    const targetRy = vh * (0.54 + Math.sin(rPhase * 2.0 + 0.5) * 0.18);

    const vxNorm = Math.cos(rPhase);
    const vyNorm = Math.cos(rPhase * 2.0 + 0.5);
    const flipX = vxNorm >= 0 ? 1 : -1;
    const targetBank = Math.max(-11, Math.min(11, vyNorm * 10));

    // 2. Winged Golden Snitch: lively curved darting flight with damped banking
    const sSurge = elapsed * 0.48 + Math.sin(elapsed * 1.25) * 0.55;
    const halfSnitch = isMobile ? 37 : 60;
    const targetSx =
      vw * (0.5 + Math.cos(sSurge) * (isMobile ? 0.36 : 0.42) + Math.sin(elapsed * 1.8) * 0.04) -
      halfSnitch;
    const targetSy =
      vh * (0.34 + Math.sin(sSurge * 1.5 + 1.0) * 0.22 + Math.cos(elapsed * 2.5) * 0.05);

    if (!initialized) {
      curRx = targetRx;
      curRy = targetRy;
      curBank = targetBank;
      curSx = targetSx;
      curSy = targetSy;
      curSnitchBank = 0;
      initialized = true;
    } else {
      curRx += (targetRx - curRx) * smooth;
      curRy += (targetRy - curRy) * smooth;
      curBank += (targetBank - curBank) * (1 - Math.exp(-4.5 * dt));

      const sdx = (targetSx - curSx) / Math.max(1, vw * dt);
      const sdy = (targetSy - curSy) / Math.max(1, vh * dt);
      const targetSnitchBank =
        Math.max(-16, Math.min(16, sdx * 6 + sdy * 4)) + Math.sin(elapsed * 3.8) * 2.5;
      curSnitchBank += (targetSnitchBank - curSnitchBank) * smooth;

      curSx += (targetSx - curSx) * smooth;
      curSy += (targetSy - curSy) * smooth;
    }

    rider.style.transform = `translate3d(${curRx.toFixed(2)}px, ${curRy.toFixed(2)}px, 0) scaleX(${flipX}) rotate(${curBank.toFixed(2)}deg)`;

    const depthScale = 0.94 + Math.sin(elapsed * 1.1) * 0.08;
    snitch.style.transform = `translate3d(${curSx.toFixed(2)}px, ${curSy.toFixed(2)}px, 0) rotate(${curSnitchBank.toFixed(2)}deg) scale(${depthScale.toFixed(3)})`;
  });
}

function setupScrollChoreography(scene: ArcaneSceneController, lenis: Lenis | null): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroSection = document.getElementById('hero');
  const heroTopZone = document.getElementById('hero-top-zone');
  const scrollPrompt = document.getElementById('scroll-prompt');
  const formatSection = document.getElementById('format');
  const revealContent = document.getElementById('reveal-content');
  const navbar = document.getElementById('main-navbar');

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      if (lenis && !reducedMotion) {
        lenis.scrollTo(target, { offset: id === '#hero' ? 0 : -84 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Full-document architectural parallax scroll for the Gothic castle backdrop
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      scene.setPageScroll(self.progress);
    },
  });

  // Navbar contrast shift on scroll
  ScrollTrigger.create({
    start: 'top -24',
    onEnter: () => navbar?.classList.add('is-scrolled'),
    onLeaveBack: () => navbar?.classList.remove('is-scrolled'),
  });

  // Scroll-Spy Active Link Indicator
  const spyTargets = ['format', 'schedule', 'criteria', 'faq', 'contact'];
  const navLinks = new Map<string, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>('.nav-link[data-nav-target]').forEach((el) => {
    const key = el.getAttribute('data-nav-target');
    if (key) navLinks.set(key, el);
  });

  const setActiveNav = (activeId: string | null) => {
    navLinks.forEach((link, key) => {
      link.classList.toggle('is-active', key === activeId);
    });
  };

  spyTargets.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
      ...(id === 'schedule' ? { onLeaveBack: () => setActiveNav('format') } : {}),
    });
  });

  if (heroSection) {
    ScrollTrigger.create({
      trigger: heroSection,
      start: 'top top',
      end: 'bottom 55%',
      onEnterBack: () => setActiveNav(null),
    });
  }

  const scrim = document.querySelector<HTMLElement>('.readability-scrim');

  // Tight, zero-dead-space pinned Hero -> Format & Schedule transition (end: "+=70%")
  if (heroSection && !reducedMotion) {
    if (scrim) {
      scrim.style.opacity = '0.22';
    }
    if (formatSection) {
      formatSection.classList.add('has-pin-overlap');
    }
    if (revealContent) {
      gsap.set(revealContent, { opacity: 0, y: 28, scale: 0.96 });
      revealContent.style.pointerEvents = 'none';
    }

    ScrollTrigger.create({
      trigger: heroSection,
      start: 'top top',
      end: '+=70%',
      pin: true,
      pinSpacing: true,
      scrub: 0.38,
      onUpdate: (self) => {
        const p = self.progress;
        scene.setScrollProgress(p);

        if (scrim) {
          const t = Math.max(0, Math.min(1, (p - 0.4) / 0.35));
          scrim.style.opacity = String(0.22 + 0.78 * t);
        }

        if (scrollPrompt) {
          scrollPrompt.style.opacity = String(Math.max(0, 1 - p * 7));
        }

        if (heroTopZone) {
          const heroFade = Math.max(0, Math.min(1, (p - 0.02) / 0.34));
          heroTopZone.style.opacity = String(1 - heroFade);
          heroTopZone.style.transform = `translate3d(0, ${(-heroFade * 36).toFixed(1)}px, 0)`;
          heroTopZone.style.pointerEvents = heroFade > 0.85 ? 'none' : 'auto';
        }

        if (revealContent) {
          const unveil = Math.max(0, Math.min(1, (p - 0.45) / 0.35));
          const eased = 1 - Math.pow(1 - unveil, 3);
          revealContent.style.opacity = String(eased);
          revealContent.style.transform = `translate3d(0, ${((1 - eased) * 28).toFixed(1)}px, 0) scale(${(0.96 + eased * 0.04).toFixed(4)})`;
          revealContent.style.pointerEvents = eased > 0.1 ? 'auto' : 'none';
        }
      },
    });
  } else {
    if (scrim) {
      scrim.style.opacity = '1';
    }
    if (revealContent) {
      gsap.set(revealContent, { opacity: 1, y: 0, scale: 1 });
    }
  }

  // Lumos Conduit Vertical Spine + Scroll-Reactive Scale-Up & Return per Timeline Item
  const scheduleEl = document.getElementById('schedule');
  const threadBeam = document.getElementById('lumos-thread-beam');
  if (scheduleEl && threadBeam) {
    const steps = Array.from(scheduleEl.querySelectorAll<HTMLElement>('.timeline-step'));

    if (reducedMotion) {
      threadBeam.style.transform = 'scaleY(1)';
      steps.forEach((s) => s.classList.add('is-lit'));
    } else {
      ScrollTrigger.create({
        trigger: scheduleEl,
        start: 'top 74%',
        end: 'bottom 68%',
        scrub: 0.28,
        onUpdate: (self) => {
          threadBeam.style.transform = `scaleY(${self.progress.toFixed(4)})`;
        },
      });

      steps.forEach((step) => {
        // Reveal / light node once reached
        ScrollTrigger.create({
          trigger: step,
          start: 'top 82%',
          onEnter: () => {
            if (!step.classList.contains('is-lit')) {
              step.classList.add('is-lit');
              const dot = step.querySelector('.timeline-node-dot');
              if (dot) {
                const r = dot.getBoundingClientRect();
                scene.spawnUiSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 10, 2.0);
              }
            }
          },
        });

        // Scale up smoothly when in active focus band; return to normal scale when scrolled past
        ScrollTrigger.create({
          trigger: step,
          start: 'top 64%',
          end: 'bottom 36%',
          onEnter: () => step.classList.add('is-active'),
          onLeave: () => step.classList.remove('is-active'),
          onEnterBack: () => step.classList.add('is-active'),
          onLeaveBack: () => step.classList.remove('is-active'),
        });
      });
    }
  }

  // Scroll-Linked Depth Parallax + Damped Mouse Proximity for Static Floating Prop Artifacts
  if (!reducedMotion) {
    const depthSpeed: Record<string, number> = {
      far: 0.18,
      mid: 0.35,
      near: 0.55,
    };

    document.querySelectorAll<HTMLElement>('.prop-artifact').forEach((propEl) => {
      const depth = propEl.getAttribute('data-prop-depth') || 'mid';
      const speed = depthSpeed[depth] ?? 0.35;
      const shiftPx = Math.round(speed * 180);
      const section = propEl.closest('section') || propEl.parentElement;

      if (section && section.id !== 'hero') {
        gsap.fromTo(
          propEl,
          { y: shiftPx * 0.45 },
          {
            y: -shiftPx * 0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }
    });

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch) {
      const layers = Array.from(document.querySelectorAll<HTMLElement>('.prop-layer'));
      let targetX = 0;
      let targetY = 0;
      let curX = 0;
      let curY = 0;

      window.addEventListener(
        'mousemove',
        (e) => {
          targetX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
          targetY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        },
        { passive: true }
      );

      gsap.ticker.add(() => {
        curX += (targetX - curX) * 0.06;
        curY += (targetY - curY) * 0.06;
        const tx = (-curX * 22).toFixed(2);
        const ty = (-curY * 16).toFixed(2);
        for (const layer of layers) {
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        }
      });
    }
  }
}

function bootstrap(): void {
  mountLayout();

  const canvas = document.getElementById('arcane-webgl') as HTMLCanvasElement | null;
  if (!canvas) return;

  let scene: ArcaneSceneController;
  try {
    scene = new ArcaneScene(canvas);
  } catch {
    canvas.style.display = 'none';
    scene = {
      setScrollProgress: () => {},
      setPageScroll: () => {},
      spawnUiSparks: () => {},
    };
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOrMobile =
    window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

  let lenis: Lenis | null = null;
  if (!reducedMotion && !isTouchOrMobile) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  initUiInteractions(scene, lenis);
  setupQuidditchFlight();
  setupScrollChoreography(scene, lenis);

  const heroTitle = document.getElementById('hero-title');
  const heroSnowCanvas = document.getElementById('hero-title-snow-canvas') as HTMLCanvasElement | null;
  if (heroTitle && heroSnowCanvas) {
    try {
      new HeroSnowCap(heroTitle, heroSnowCanvas);
    } catch {
      heroSnowCanvas.style.display = 'none';
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

bootstrap();
