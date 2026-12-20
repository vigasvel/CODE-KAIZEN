import { ICONS } from './icons.ts';
import { renderSectionProps } from './PropArtifactsLayer.ts';

const FAQ_ITEMS = [
  {
    question: 'Is this an individual or team event?',
    bullets: [
      'Code Kaizen is strictly an individual workshop-cum-competition.',
      'Entry fee is INR 100 per person with limited seats available.',
    ],
    openByDefault: true,
  },
  {
    question: 'What hardware or setup do I need to bring?',
    bullets: [
      'Bringing your own laptop and charger is mandatory for all participants.',
      'Wi-Fi and power supply are provided at KPRIET, Coimbatore.',
    ],
    openByDefault: false,
  },
  {
    question: 'Do I need advanced coding experience to participate?',
    bullets: [
      'No advanced coding background is required.',
      'The 45-minute industry session walks through building a website from scratch using vibe coding and hidden AI agents before the 1-hour sprint.',
    ],
    openByDefault: false,
  },
  {
    question: 'Can I interact with the resource person during the event?',
    bullets: [
      'Yes—participants have direct personal interaction with the resource person throughout the entire session and sprint.',
      'Designed for practical tricks, real-world tips, and hands-on technical exposure.',
    ],
    openByDefault: false,
  },
  {
    question: 'Are refreshments and certificates included in the INR 100 fee?',
    bullets: [
      'Yes, refreshments are provided for all attendees.',
      'Top 3 winners receive prizes, Winner Certificates, and recognition; every participant receives a Workshop Completion Certificate.',
    ],
    openByDefault: false,
  },
];

export function renderEssentialsFaqSection(): string {
  const faqMarkup = FAQ_ITEMS.map((item, idx) => {
    const bulletsHtml = item.bullets.map((b) => `<li>${b}</li>`).join('');
    const panelId = `faq-panel-${idx}`;
    return `
      <div class="faq-item ${item.openByDefault ? 'is-open' : ''} editorial-panel overflow-hidden transition-colors duration-200">
        <button
          type="button"
          class="faq-trigger w-full min-h-[44px] px-5 md:px-6 py-4 md:py-4.5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          aria-expanded="${item.openByDefault ? 'true' : 'false'}"
          aria-controls="${panelId}"
        >
          <span class="font-title text-base md:text-[17px] font-medium text-on-surface">
            ${item.question}
          </span>
          <span class="faq-plus-icon text-on-surface-muted shrink-0 inline-flex items-center justify-center">
            ${ICONS.plus('w-4 h-4')}
          </span>
        </button>
        <div id="${panelId}" class="faq-panel">
          <div class="faq-panel-inner">
            <div class="px-5 md:px-6 pb-4.5 pl-8 md:pl-9 relative">
              <div class="faq-accent-bar absolute left-5 md:left-6 top-0 bottom-4.5 w-0.5 bg-primary" aria-hidden="true"></div>
              <ul class="editorial-bullets text-sm md:text-[15px] text-on-surface-container leading-relaxed">
                ${bulletsHtml}
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <section id="faq" class="section-editorial relative z-30 w-full">
      ${renderSectionProps('faq')}
      <div class="relative z-20 max-w-6xl mx-auto px-5 md:px-8 flex flex-col gap-10">
        <div class="flex flex-col items-center text-center gap-3 max-w-3xl mx-auto">
          <span class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.2em]">
            BEFORE YOU ARRIVE
          </span>
          <h2 class="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-on-surface tracking-[0.06em] text-balance">
            ESSENTIALS &amp; FAQ
          </h2>
          <ul class="editorial-bullets editorial-bullets-centered text-sm md:text-base text-on-surface-muted">
            <li>Friday, Feb 26, 2027 &bull; 10:30 AM &ndash; 1:00 PM IST &bull; KPRIET, Coimbatore</li>
            <li>INR 100 / Person (Refreshments Included) &bull; Limited Seats</li>
          </ul>
        </div>

        <!-- 4-Column Essentials Strip -->
        <div class="editorial-panel spotlight-card w-full px-5 py-5 md:px-7 md:py-5.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-white/10">
          <div class="lg:pr-6 flex flex-col gap-1">
            <span class="font-mono text-xs uppercase tracking-[0.14em] text-on-surface-muted inline-flex items-center gap-1.5">
              ${ICONS.laptop('w-3.5 h-3.5 text-spell-core')}
              <span>HARDWARE</span>
            </span>
            <span class="font-body text-sm font-medium text-silver-light">
              Bring Your Own Laptop (Mandatory)
            </span>
          </div>

          <div class="lg:px-6 flex flex-col gap-1">
            <span class="font-mono text-xs uppercase tracking-[0.14em] text-on-surface-muted inline-flex items-center gap-1.5">
              ${ICONS.wifi('w-3.5 h-3.5 text-spell-core')}
              <span>INFRASTRUCTURE</span>
            </span>
            <span class="font-body text-sm font-medium text-silver-light">
              Wi-Fi &amp; Power Supply Provided
            </span>
          </div>

          <div class="lg:px-6 flex flex-col gap-1">
            <span class="font-mono text-xs uppercase tracking-[0.14em] text-on-surface-muted inline-flex items-center gap-1.5">
              ${ICONS.ticket('w-3.5 h-3.5 text-spell-core')}
              <span>ENTRY &amp; REFRESHMENTS</span>
            </span>
            <span class="font-body text-sm font-medium text-silver-light tabular-nums">
              INR 100 / Person &bull; Refreshments Included
            </span>
          </div>

          <div class="lg:pl-6 flex flex-col gap-1">
            <span class="font-mono text-xs uppercase tracking-[0.14em] text-on-surface-muted inline-flex items-center gap-1.5">
              ${ICONS.users('w-3.5 h-3.5 text-spell-core')}
              <span>MENTORSHIP</span>
            </span>
            <span class="font-body text-sm font-medium text-silver-light">
              Direct personal interaction with the resource person
            </span>
          </div>
        </div>

        <!-- Accessible Animated FAQ Accordion -->
        <div class="max-w-[780px] w-full mx-auto flex flex-col gap-3">
          ${faqMarkup}
        </div>
      </div>
    </section>
  `;
}
