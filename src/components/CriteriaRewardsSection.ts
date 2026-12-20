import { ICONS } from './icons.ts';
import { renderSectionProps } from './PropArtifactsLayer.ts';

interface CriterionItem {
  index: string;
  title: string;
  summary: string;
  bullets: string[];
  angleDeg: number;
  xPct: number;
  yPct: number;
}

export const CRITERIA_ITEMS: CriterionItem[] = [
  {
    index: '01',
    title: 'Understanding',
    summary: 'Workflow clarity & architecture',
    bullets: [
      'Clear grasp of the AI-assisted workflow used.',
      'Clean structure behind the website built.',
    ],
    angleDeg: 0,
    xPct: 50,
    yPct: 12,
  },
  {
    index: '02',
    title: 'Applying',
    summary: 'Vibe coding & agent execution',
    bullets: [
      'Effective use of vibe coding techniques taught.',
      'Smart application of hidden AI agent workflows.',
    ],
    angleDeg: 72,
    xPct: 84,
    yPct: 37,
  },
  {
    index: '03',
    title: 'Creativity',
    summary: 'Visual craft & theme vision',
    bullets: [
      'Thoughtful visual direction and layout polish.',
      'Imaginative interpretation of the common theme.',
    ],
    angleDeg: 144,
    xPct: 71,
    yPct: 82,
  },
  {
    index: '04',
    title: 'Uniqueness',
    summary: 'Originality beyond templates',
    bullets: [
      'Distinctive execution and interactive personality.',
      'Stands clearly apart from generic outputs.',
    ],
    angleDeg: 216,
    xPct: 29,
    yPct: 82,
  },
  {
    index: '05',
    title: 'Completion',
    summary: 'Shipped & demo-ready build',
    bullets: [
      'Functional, cohesive website completed in 60 mins.',
      'Ready for live demonstration during judging.',
    ],
    angleDeg: 288,
    xPct: 16,
    yPct: 37,
  },
];

export function renderCriteriaRewardsSection(): string {
  const vertexNodes = CRITERIA_ITEMS.map((item, idx) => {
    const isActive = idx === 0;
    const bulletsHtml = item.bullets.map((b) => `<li>${b}</li>`).join('');
    return `
      <article
        class="pentagon-vertex ${isActive ? 'is-active' : ''} editorial-panel text-left"
        style="left: ${item.xPct}%; top: ${item.yPct}%;"
      >
        <div class="flex items-center justify-between gap-2">
          <button
            type="button"
            data-clock-index="${idx}"
            aria-pressed="${isActive ? 'true' : 'false'}"
            class="pentagon-vertex-btn font-mono text-xs font-semibold tracking-[0.14em] tabular-nums text-left cursor-pointer focus-visible:outline-none"
          >
            <span class="pentagon-index">${item.index}</span>
            <span class="sr-only"> &mdash; ${item.title}</span>
          </button>
          <span class="pentagon-dot w-1.5 h-1.5 rounded-full" aria-hidden="true"></span>
        </div>
        <h3 class="font-title text-sm md:text-base font-semibold text-on-surface mt-1">
          ${item.title}
        </h3>
        <p class="pentagon-summary font-body text-xs text-on-surface-muted mt-0.5">
          ${item.summary}
        </p>
        <ul class="pentagon-bullets editorial-bullets text-xs text-on-surface-container mt-2">
          ${bulletsHtml}
        </ul>
      </article>
    `;
  }).join('');

  const mobileTabs = CRITERIA_ITEMS.map(
    (item, idx) => `
      <button
        type="button"
        data-clock-mobile-index="${idx}"
        aria-pressed="${idx === 0 ? 'true' : 'false'}"
        class="pentagon-mobile-tab ${idx === 0 ? 'is-active' : ''} min-h-[44px] px-3.5 py-2 rounded-[3px] font-mono text-xs border transition-colors"
      >
        ${item.index} &bull; ${item.title}
      </button>
    `
  ).join('');

  return `
    <section id="criteria" class="section-editorial relative z-30 w-full">
      ${renderSectionProps('criteria')}
      <div class="relative z-20 max-w-6xl mx-auto px-5 md:px-8 flex flex-col gap-10">
        <div class="flex flex-col items-center text-center gap-3 max-w-3xl mx-auto">
          <span class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.2em]">
            EVALUATION &amp; RECOGNITION
          </span>
          <h2 class="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-on-surface tracking-[0.06em] text-balance">
            HOW YOUR BUILD IS JUDGED
          </h2>
          <ul class="editorial-bullets editorial-bullets-centered text-sm md:text-base text-on-surface-muted">
            <li>Five equal evaluation dimensions arranged around the rotating wizarding clock dial.</li>
            <li>Select any vertex or watch the clock highlight each criterion in turn.</li>
          </ul>
          <button
            id="clock-autoplay-toggle"
            type="button"
            aria-pressed="false"
            class="mt-1 inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-3.5 py-1.5 rounded-[3px] bg-surface-container/80 border border-white/12 text-silver-light hover:border-primary hover:text-lumos-ice font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            Pause Dial
          </button>
        </div>

        <!-- Desktop Interactive Pentagonal Wizarding Clock Dial -->
        <div id="pentagon-clock-stage" class="hidden md:block relative w-full max-w-[820px] h-[630px] mx-auto select-none">
          <!-- Rotating Celestial Clockwork SVG + Wizarding Motifs inside Dial -->
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
            <div class="pentagon-dial-core relative w-[390px] h-[390px] flex items-center justify-center">
              <!-- Outer Slow-Rotating Arcane Astrolabe & Pentagon Conduit -->
              <svg viewBox="0 0 400 400" class="absolute inset-0 w-full h-full overflow-visible">
                <defs>
                  <radialGradient id="dialGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#1558C9" stop-opacity="0.22" />
                    <stop offset="65%" stop-color="#071530" stop-opacity="0.12" />
                    <stop offset="100%" stop-color="#030407" stop-opacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="200" cy="200" r="186" fill="url(#dialGlow)" />
                <circle cx="200" cy="200" r="176" fill="none" stroke="rgba(96, 165, 250, 0.22)" stroke-width="1" stroke-dasharray="4 7" class="clock-ring-cw" />
                <circle cx="200" cy="200" r="154" fill="none" stroke="rgba(224, 242, 254, 0.16)" stroke-width="1" />
                <circle cx="200" cy="200" r="126" fill="none" stroke="rgba(21, 88, 201, 0.35)" stroke-width="1.2" stroke-dasharray="14 6 3 6" class="clock-ring-ccw" />
                <!-- Pentagon Frame Connecting the 5 Vertices -->
                <polygon
                  points="200,34 358,149 298,334 102,334 42,149"
                  fill="none"
                  stroke="rgba(96, 165, 250, 0.28)"
                  stroke-width="1.2"
                />
                <!-- Subtle 5-pointed Celestial Star Geometry -->
                <polygon
                  points="200,52 288,320 58,154 342,154 112,320"
                  fill="none"
                  stroke="rgba(224, 242, 254, 0.1)"
                  stroke-width="0.9"
                />
                <!-- Roman-style Arcane Tick Marks at 12 Positions -->
                <g stroke="rgba(147, 197, 253, 0.38)" stroke-width="1.2">
                  <line x1="200" y1="20" x2="200" y2="30" />
                  <line x1="290" y1="44" x2="285" y2="53" />
                  <line x1="356" y1="110" x2="347" y2="115" />
                  <line x1="380" y1="200" x2="370" y2="200" />
                  <line x1="356" y1="290" x2="347" y2="285" />
                  <line x1="290" y1="356" x2="285" y2="347" />
                  <line x1="200" y1="380" x2="200" y2="370" />
                  <line x1="110" y1="356" x2="115" y2="347" />
                  <line x1="44" y1="290" x2="53" y2="285" />
                  <line x1="20" y1="200" x2="30" y2="200" />
                  <line x1="44" y1="110" x2="53" y2="115" />
                  <line x1="110" y1="44" x2="115" y2="53" />
                </g>
              </svg>

              <!-- Extracted Harry Potter Wizarding Motifs Inside the Dial -->
              <img
                src="/assets/props/deathly-hallows.png"
                alt=""
                class="clock-motif-hallows absolute w-24 h-auto pointer-events-none select-none"
                decoding="async"
              />
              <img
                src="/assets/props/time-turner.png"
                alt=""
                class="clock-motif-timeturner absolute w-20 h-auto pointer-events-none select-none"
                decoding="async"
              />
              <img
                src="/assets/props/celestial-star.png"
                alt=""
                class="clock-motif-star absolute w-6 h-auto pointer-events-none select-none"
                decoding="async"
              />

              <!-- Rotating Clock Hand Pointing to Active Vertex -->
              <div id="pentagon-clock-hand" class="pentagon-clock-hand absolute inset-0 flex items-center justify-center">
                <div class="pentagon-hand-needle"></div>
              </div>

              <!-- Center Clock Hub Readout -->
              <div class="relative z-10 flex flex-col items-center justify-center w-20 h-20 rounded-full bg-surface/90 border border-spell-core/45 shadow-[0_0_24px_rgba(21,88,201,0.45)]">
                <span id="pentagon-hub-index" class="font-mono text-sm font-semibold text-lumos-ice tabular-nums">01</span>
                <span class="font-mono text-xs uppercase tracking-[0.12em] text-spell-core">PILLAR</span>
              </div>
            </div>
          </div>

          <!-- 5 Criteria Nodes Around the Pentagon Vertices -->
          ${vertexNodes}
        </div>

        <!-- Mobile Interactive Pentagonal Dial + Active Criterion Card (< 768px) -->
        <div id="pentagon-mobile-stage" class="md:hidden flex flex-col items-center gap-5">
          <div class="relative w-56 h-56 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 240 240" class="absolute inset-0 w-full h-full">
              <circle cx="120" cy="120" r="106" fill="none" stroke="rgba(96, 165, 250, 0.25)" stroke-width="1" stroke-dasharray="3 6" class="clock-ring-cw" />
              <circle cx="120" cy="120" r="82" fill="none" stroke="rgba(21, 88, 201, 0.35)" stroke-width="1" class="clock-ring-ccw" />
              <polygon points="120,24 211,90 176,198 64,198 29,90" fill="none" stroke="rgba(96, 165, 250, 0.35)" stroke-width="1.2" />
            </svg>
            <img
              src="/assets/props/deathly-hallows.png"
              alt=""
              class="clock-motif-hallows absolute w-16 h-auto pointer-events-none select-none"
              decoding="async"
            />
            <div id="pentagon-mobile-hand" class="pentagon-clock-hand absolute inset-0 flex items-center justify-center">
              <div class="pentagon-hand-needle pentagon-hand-needle-sm"></div>
            </div>
            <div class="relative z-10 w-12 h-12 rounded-full bg-surface/90 border border-spell-core/45 flex items-center justify-center">
              <span id="pentagon-mobile-hub-index" class="font-mono text-xs font-semibold text-lumos-ice">01</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2">
            ${mobileTabs}
          </div>

          <article id="pentagon-mobile-card" class="editorial-panel-featured w-full p-5 flex flex-col gap-2.5">
            <div class="flex items-center justify-between">
              <span id="pentagon-mobile-card-index" class="font-mono text-xs text-spell-core">01</span>
              <span class="font-mono text-xs uppercase tracking-[0.14em] text-on-surface-muted">ACTIVE CRITERION</span>
            </div>
            <h3 id="pentagon-mobile-card-title" class="font-title text-lg font-semibold text-on-surface">
              ${CRITERIA_ITEMS[0].title}
            </h3>
            <ul id="pentagon-mobile-card-bullets" class="editorial-bullets text-sm text-on-surface-container">
              ${CRITERIA_ITEMS[0].bullets.map((b) => `<li>${b}</li>`).join('')}
            </ul>
          </article>
        </div>

        <!-- Rewards Split Panel -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch pt-2 perspective-stage">
          <article class="editorial-panel-featured spotlight-card tilt-3d-card p-6 md:p-8 h-full flex flex-col gap-3">
            <div class="flex items-center justify-between gap-3">
              <span class="font-mono text-xs uppercase text-spell-core tracking-[0.16em]">
                TOP 3 WINNERS
              </span>
              <span class="text-spell-core" aria-hidden="true">
                ${ICONS.trophy('w-4 h-4')}
              </span>
            </div>
            <h3 class="font-headline font-bold text-xl md:text-2xl text-on-surface tracking-wide text-balance">
              Prizes, Winner Certificates &amp; Recognition
            </h3>
            <ul class="editorial-bullets text-sm md:text-base text-on-surface-container">
              <li>Exciting prizes awarded to the top three sprint builders.</li>
              <li>Official Winner Certificates and live stage recognition at KPRIET, Coimbatore.</li>
            </ul>
          </article>

          <article class="editorial-panel spotlight-card tilt-3d-card p-6 md:p-8 h-full flex flex-col gap-3">
            <div class="flex items-center justify-between gap-3">
              <span class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.16em]">
                ALL PARTICIPANTS
              </span>
              <span class="text-on-surface-muted" aria-hidden="true">
                ${ICONS.award('w-4 h-4')}
              </span>
            </div>
            <h3 class="font-headline font-bold text-xl md:text-2xl text-on-surface tracking-wide text-balance">
              Workshop Completion Certificate
            </h3>
            <ul class="editorial-bullets text-sm md:text-base text-on-surface-container">
              <li>Every attendee receives an official Workshop Completion Certificate.</li>
              <li>Leave with the live working website you built during the 60-minute sprint.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  `;
}
