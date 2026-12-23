import { ICONS } from './icons.ts';
import { renderSectionProps } from './PropArtifactsLayer.ts';
import { UNSTOP_REGISTRATION_URL } from '../config/event.ts';

export function renderHeroSection(): string {
  return `
    <section id="hero" class="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-18 md:pt-20 pb-6 md:pb-8">
      ${renderSectionProps('hero')}
      <!-- Upper Balanced Stage: Vertically Centered Between Top Bar & 3D Wand -->
      <div class="relative z-30 flex-[1.08] flex flex-col items-center justify-center px-5 md:px-8 pt-6 md:pt-8">
        <div id="hero-top-zone" class="max-w-4xl mx-auto w-full flex flex-col items-center text-center gap-4">
          <div class="relative inline-block">
            <h1 id="hero-title" class="font-display font-black text-[clamp(2.7rem,7.2vw,5.2rem)] leading-[1.04] tracking-[0.09em] hero-title-wizarding text-balance">
              CODE KAIZEN
            </h1>
            <canvas
              id="hero-title-snow-canvas"
              class="pointer-events-none absolute z-10"
              aria-hidden="true"
            ></canvas>
          </div>

          <p class="font-body text-sm sm:text-base md:text-lg leading-relaxed text-silver-light max-w-2xl text-balance">
            From Prompt to Published: Vibe Coding Your Own Website. An AI-driven software development workshop-cum-competition with live vibe coding and a 1-hour build sprint.
          </p>

          <div class="font-mono text-xs leading-relaxed text-silver-light/90 max-w-2xl flex flex-col gap-0.5">
            <span>Friday, Feb 26, 2027 | 10:30 AM &ndash; 1:00 PM IST | Dept. of CSE, KPRIET, Coimbatore</span>
            <span>INR 100 per participant | Bring your own laptop (mandatory) | Limited seats</span>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3.5 pt-1.5">
            <a
              href="${UNSTOP_REGISTRATION_URL}"
              target="_blank"
              rel="noopener noreferrer"
              class="cta-magnetic cta-cobalt inline-flex items-center justify-center gap-2.5 min-h-[44px] px-7 py-3 text-on-primary font-body text-sm md:text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
            >
              <span>Register on Unstop</span>
              ${ICONS.externalLink('w-4 h-4')}
            </a>

            <a
              href="#format"
              class="cta-magnetic editorial-panel inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-silver-light font-body text-sm md:text-base font-medium hover:text-white hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core transition-colors"
            >
              <span>View Details</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Lower Open Focal Stage for the 3D WebGL Wand -->
      <div id="hero-wand-zone" class="relative z-20 flex-1 flex flex-col items-center justify-center px-6 min-h-[200px] md:min-h-[240px]">
        <div id="hero-wand-anchor" class="w-full max-w-[580px] h-40 md:h-48 pointer-events-none" aria-hidden="true"></div>
      </div>

      <div id="scroll-prompt" class="relative z-30 flex flex-col items-center gap-2 pb-1">
        <span class="font-mono text-xs uppercase text-silver-light/85 tracking-[0.24em]">
          SCROLL TO CAST
        </span>
        <div class="relative w-px h-8 bg-white/20 overflow-hidden">
          <div class="scroll-beam-line w-full h-1/2 bg-gradient-to-b from-transparent via-lumos-ice to-primary"></div>
        </div>
      </div>
    </section>
  `;
}
