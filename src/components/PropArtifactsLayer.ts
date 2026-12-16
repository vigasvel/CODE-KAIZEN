export type PropDepth = 'far' | 'mid' | 'near';

export interface PropPlacement {
  file: string;
  alt: string;
  depth: PropDepth;
  /** CSS positioning classes (top/left/right/bottom) */
  posClass: string;
  /** Desktop pixel width */
  widthPx: number;
  /** Initial static tilt angle in degrees */
  baseRotateDeg: number;
  /** Organic levitation bob amplitude in px */
  bobPx: number;
  /** Organic angular rock in degrees */
  rockDeg: number;
  /** Randomized animation duration in seconds (6s-12s) */
  durationSec: number;
  /** Negative animation delay so phases are staggered */
  delaySec: number;
  /** Hide on <768px mobile if near inner edge */
  hideOnMobile?: boolean;
  /** Optional subtle starlight pulse class */
  isStar?: boolean;
}

export type SectionId = 'hero' | 'format' | 'schedule' | 'criteria' | 'faq' | 'contact';

export const SECTION_PROPS: Record<SectionId, PropPlacement[]> = {
  hero: [
    {
      file: 'glasses.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[13%] left-[2%] md:left-[3.5%]',
      widthPx: 112,
      baseRotateDeg: -11,
      bobPx: 11,
      rockDeg: 4,
      durationSec: 8.4,
      delaySec: -2.1,
    },
    {
      file: 'celestial-star.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[24%] left-[12%]',
      widthPx: 22,
      baseRotateDeg: 14,
      bobPx: 8,
      rockDeg: 5,
      durationSec: 7.2,
      delaySec: -4.0,
      isStar: true,
      hideOnMobile: true,
    },
    {
      file: 'deathly-hallows.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[14%] left-[2.5%] md:left-[5%]',
      widthPx: 110,
      baseRotateDeg: -7,
      bobPx: 12,
      rockDeg: 4.5,
      durationSec: 11.4,
      delaySec: -5.2,
    },
    {
      file: 'lightning-bolt.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[15%] right-[3%] md:right-[5.5%]',
      widthPx: 54,
      baseRotateDeg: 12,
      bobPx: 12,
      rockDeg: 4,
      durationSec: 9.8,
      delaySec: -3.6,
    },
  ],
  format: [
    {
      file: 'time-turner.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[2%] right-[1.5%] md:right-[3%]',
      widthPx: 118,
      baseRotateDeg: -9,
      bobPx: 13,
      rockDeg: 5.5,
      durationSec: 7.8,
      delaySec: -1.7,
    },
    {
      file: 'potion-book.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[4%] left-[1%] md:left-[2.5%]',
      widthPx: 102,
      baseRotateDeg: -10,
      bobPx: 11,
      rockDeg: 3.2,
      durationSec: 10.6,
      delaySec: -6.1,
      hideOnMobile: true,
    },
    {
      file: 'spellbooks-stack.png',
      alt: '',
      depth: 'mid',
      posClass: 'bottom-[2%] right-[1%] md:right-[2.5%]',
      widthPx: 142,
      baseRotateDeg: 6,
      bobPx: 12,
      rockDeg: 3,
      durationSec: 11.1,
      delaySec: -4.5,
    },
    {
      file: 'celestial-star.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[48%] right-[9%]',
      widthPx: 18,
      baseRotateDeg: 0,
      bobPx: 9,
      rockDeg: 6,
      durationSec: 6.8,
      delaySec: -2.2,
      isStar: true,
      hideOnMobile: true,
    },
  ],
  schedule: [
    {
      file: 'deluminator.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[14%] left-[1%] md:left-[2.5%]',
      widthPx: 128,
      baseRotateDeg: -16,
      bobPx: 12,
      rockDeg: 4,
      durationSec: 8.6,
      delaySec: -3.1,
      hideOnMobile: true,
    },
    {
      file: 'hogwarts-ticket.png',
      alt: '',
      depth: 'near',
      posClass: 'bottom-[12%] left-[1%] md:left-[3%]',
      widthPx: 132,
      baseRotateDeg: -14,
      bobPx: 16,
      rockDeg: 5,
      durationSec: 7.4,
      delaySec: -0.9,
    },
    {
      file: 'resurrection-stone.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[22%] right-[1.5%] md:right-[3%]',
      widthPx: 82,
      baseRotateDeg: 10,
      bobPx: 13,
      rockDeg: 4.5,
      durationSec: 9.5,
      delaySec: -5.4,
    },
    {
      file: 'chocolate-frog.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[14%] right-[1.5%] md:right-[3.5%]',
      widthPx: 86,
      baseRotateDeg: 15,
      bobPx: 11,
      rockDeg: 4,
      durationSec: 10.2,
      delaySec: -2.6,
      hideOnMobile: true,
    },
    {
      file: 'celestial-star.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[54%] left-[8%]',
      widthPx: 20,
      baseRotateDeg: 22,
      bobPx: 8,
      rockDeg: 5,
      durationSec: 7.9,
      delaySec: -1.1,
      isStar: true,
      hideOnMobile: true,
    },
  ],
  criteria: [
    {
      file: 'sorting-hat.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[8%] left-[-1%] md:left-[1.5%]',
      widthPx: 196,
      baseRotateDeg: -8,
      bobPx: 14,
      rockDeg: 3.5,
      durationSec: 11.8,
      delaySec: -3.8,
    },
    {
      file: 'triwizard-cup.png',
      alt: '',
      depth: 'mid',
      posClass: 'bottom-[6%] left-[1%] md:left-[3%]',
      widthPx: 116,
      baseRotateDeg: -6,
      bobPx: 12,
      rockDeg: 3,
      durationSec: 9.0,
      delaySec: -6.4,
    },
    {
      file: 'gryffindor-sword.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[10%] right-[1%] md:right-[3%]',
      widthPx: 62,
      baseRotateDeg: 11,
      bobPx: 16,
      rockDeg: 3,
      durationSec: 10.4,
      delaySec: -2.4,
    },
    {
      file: 'monster-book.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[8%] right-[1%] md:right-[2.5%]',
      widthPx: 148,
      baseRotateDeg: 14,
      bobPx: 12,
      rockDeg: 4.5,
      durationSec: 8.8,
      delaySec: -4.9,
      hideOnMobile: true,
    },
    {
      file: 'celestial-star.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[52%] right-[10%]',
      widthPx: 24,
      baseRotateDeg: -12,
      bobPx: 9,
      rockDeg: 5.5,
      durationSec: 6.6,
      delaySec: -3.3,
      isStar: true,
      hideOnMobile: true,
    },
  ],
  faq: [
    {
      file: 'potion-bottle.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[12%] left-[1.5%] md:left-[4%]',
      widthPx: 64,
      baseRotateDeg: -9,
      bobPx: 13,
      rockDeg: 4,
      durationSec: 8.2,
      delaySec: -1.5,
    },
    {
      file: 'beans-box.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[10%] left-[1%] md:left-[3%]',
      widthPx: 92,
      baseRotateDeg: 11,
      bobPx: 11,
      rockDeg: 3.5,
      durationSec: 10.9,
      delaySec: -5.7,
      hideOnMobile: true,
    },
    {
      file: 'beaters-bat.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[14%] right-[2%] md:right-[4.5%]',
      widthPx: 42,
      baseRotateDeg: 24,
      bobPx: 14,
      rockDeg: 4.5,
      durationSec: 9.6,
      delaySec: -2.9,
      hideOnMobile: true,
    },
    {
      file: 'wizarding-orb.png',
      alt: '',
      depth: 'mid',
      posClass: 'bottom-[12%] right-[1.5%] md:right-[3.5%]',
      widthPx: 74,
      baseRotateDeg: -7,
      bobPx: 15,
      rockDeg: 4,
      durationSec: 7.5,
      delaySec: -4.2,
    },
  ],
  contact: [
    {
      file: 'slytherin-locket.png',
      alt: '',
      depth: 'mid',
      posClass: 'top-[16%] left-[1.5%] md:left-[4%]',
      widthPx: 72,
      baseRotateDeg: 7,
      bobPx: 14,
      rockDeg: 5,
      durationSec: 8.9,
      delaySec: -2.0,
    },
    {
      file: 'ministry-seal.png',
      alt: '',
      depth: 'far',
      posClass: 'top-[22%] right-[1.5%] md:right-[4%]',
      widthPx: 102,
      baseRotateDeg: -10,
      bobPx: 10,
      rockDeg: 5,
      durationSec: 11.6,
      delaySec: -6.0,
    },
    {
      file: 'celestial-star.png',
      alt: '',
      depth: 'far',
      posClass: 'bottom-[18%] left-[11%]',
      widthPx: 20,
      baseRotateDeg: 8,
      bobPx: 8,
      rockDeg: 5,
      durationSec: 7.0,
      delaySec: -1.8,
      isStar: true,
      hideOnMobile: true,
    },
  ],
};

export function renderSectionProps(sectionId: SectionId): string {
  const items = SECTION_PROPS[sectionId];
  const nodes = items
    .map((item) => {
      const mobileAttr = item.hideOnMobile ? 'data-mobile-hide="true"' : '';
      const starClass = item.isStar ? 'prop-star-pulse' : '';
      return `
        <div
          class="prop-artifact prop-depth-${item.depth} ${item.posClass}"
          data-prop-depth="${item.depth}"
          ${mobileAttr}
          style="--prop-w:${item.widthPx}px; --prop-rot:${item.baseRotateDeg}deg; --prop-bob:${item.bobPx}px; --prop-rock:${item.rockDeg}deg; --prop-dur:${item.durationSec}s; --prop-delay:${item.delaySec}s;"
        >
          <div class="prop-float ${starClass}">
            <img
              src="./assets/props/${item.file}"
              alt="${item.alt}"
              loading="lazy"
              decoding="async"
              draggable="false"
              class="prop-sprite select-none"
            />
          </div>
        </div>
      `;
    })
    .join('');

  return `<div class="prop-layer pointer-events-none absolute inset-0 overflow-visible z-10" aria-hidden="true">${nodes}</div>`;
}

export function renderFlyingQuidditchLayer(): string {
  return `
    <div id="quidditch-flight-layer" class="pointer-events-none fixed inset-0 z-[17] overflow-hidden" aria-hidden="true">
      <div id="flying-broom-rider" class="flying-artifact flying-broom-rider">
        <img
          src="./assets/props/harry-broom-rider.png"
          alt=""
          decoding="async"
          draggable="false"
          class="w-full h-auto select-none"
        />
      </div>
      <div id="flying-snitch" class="flying-artifact flying-snitch">
        <div class="snitch-rig">
          <img
            src="./assets/props/snitch-wing-left.png"
            alt=""
            decoding="async"
            draggable="false"
            class="snitch-part snitch-wing-left select-none"
          />
          <img
            src="./assets/props/snitch-wing-right.png"
            alt=""
            decoding="async"
            draggable="false"
            class="snitch-part snitch-wing-right select-none"
          />
          <img
            src="./assets/props/snitch-body.png"
            alt=""
            decoding="async"
            draggable="false"
            class="snitch-part snitch-body-orb select-none"
          />
        </div>
      </div>
    </div>
  `;
}
