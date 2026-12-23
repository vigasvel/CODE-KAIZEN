import { ICONS } from './icons.ts';
import { renderSectionProps } from './PropArtifactsLayer.ts';
import {
  REGISTRATION_DEADLINE_LABEL,
  UNSTOP_REGISTRATION_URL,
} from '../config/event.ts';

interface Coordinator {
  name: string;
  role: string;
  phoneDisplay: string;
  phoneHref: string;
  email?: string;
  linkedin?: string;
}

const FACULTY_COORDINATORS: Coordinator[] = [
  {
    name: 'Dr. Priya V',
    role: 'Associate Professor, Computer Science and Engineering',
    phoneDisplay: '+91 99654 18490',
    phoneHref: 'tel:+919965418490',
  },
  {
    name: 'Dr. Ambika M',
    role: 'Assistant Professor III, Computer Science and Engineering',
    phoneDisplay: '+91 87546 06290',
    phoneHref: 'tel:+918754606290',
  },
];

const STUDENT_COORDINATORS: Coordinator[] = [
  {
    name: 'Sathya R V',
    role: 'Student Coordinator, Department of Computer Science and Engineering',
    email: 'zylan6476@gmail.com',
    linkedin: 'https://www.linkedin.com/in/sathya-07-r-v/',
    phoneDisplay: '+91 76049 03115',
    phoneHref: 'tel:+917604903115',
  },
  {
    name: 'Vigasvel R',
    role: 'Student Coordinator, Department of Computer Science and Engineering',
    phoneDisplay: '+91 90473 15372',
    phoneHref: 'tel:+919047315372',
  },
];

function renderCoordinatorCard(coord: Coordinator): string {
  const extras =
    coord.email || coord.linkedin
      ? `
      <div class="flex flex-wrap items-center gap-3 pt-1">
        ${
          coord.email
            ? `<a href="mailto:${coord.email}" class="inline-flex items-center gap-1.5 font-mono text-xs text-silver-light hover:text-spell-core transition-colors">
                ${ICONS.mail('w-3.5 h-3.5 text-spell-core')}
                <span>${coord.email}</span>
              </a>`
            : ''
        }
        ${coord.email && coord.linkedin ? `<span class="text-white/20" aria-hidden="true">|</span>` : ''}
        ${
          coord.linkedin
            ? `<a href="${coord.linkedin}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 font-mono text-xs text-silver-light hover:text-spell-core transition-colors">
                <span>LinkedIn</span>
                ${ICONS.externalLink('w-3 h-3')}
              </a>`
            : ''
        }
      </div>
    `
      : '';

  return `
    <article class="editorial-panel spotlight-card tilt-3d-card p-6 h-full flex flex-col justify-between gap-5">
      <div class="flex flex-col gap-1.5">
        <h4 class="font-title text-lg md:text-xl font-semibold text-on-surface">${coord.name}</h4>
        <ul class="editorial-bullets text-sm text-on-surface-muted leading-relaxed">
          <li>${coord.role}</li>
        </ul>
        ${extras}
      </div>

      <!-- Dedicated Dark Phone Action Bar -->
      <div class="rounded-[3px] bg-black/50 border border-white/8 px-3.5 py-2 flex items-center justify-between gap-3">
        <a
          href="${coord.phoneHref}"
          class="tel-link items-center gap-2 min-h-[44px] md:min-h-0 font-mono text-sm text-silver-light tabular-nums hover:text-white transition-colors"
        >
          <span class="text-spell-core">${ICONS.phone('w-3.5 h-3.5')}</span>
          <span>${coord.phoneDisplay}</span>
        </a>

        <button
          type="button"
          data-copy-phone="${coord.phoneDisplay}"
          class="copy-phone-btn inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 px-3 py-2 md:px-2.5 md:py-1 rounded-[3px] bg-surface-container border border-white/12 text-on-surface-container hover:border-white/30 hover:text-white font-mono text-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          aria-label="Copy phone number ${coord.phoneDisplay}"
        >
          <span class="copy-icon-default">${ICONS.copy('w-3.5 h-3.5')}</span>
          <span class="copy-icon-done hidden text-spell-core">${ICONS.check('w-3.5 h-3.5')}</span>
          <span class="copy-label">Copy</span>
        </button>
      </div>
    </article>
  `;
}

export function renderEventChannelsSection(): string {
  return `
    <!-- Standalone Mid-Page Official Event Channels Panel -->
    <section
      id="channels"
      class="relative z-30 max-w-6xl px-5 md:px-8 w-full"
      style="margin-block: 5rem 6rem; margin-inline: auto;"
    >
      <div
        aria-label="Official Code Kaizen event channels"
        class="editorial-panel spotlight-card w-full max-w-4xl mx-auto p-5 md:p-6 flex flex-col gap-4 text-left"
      >
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-white/10 pb-3 text-center sm:text-left">
          <span class="font-mono text-xs uppercase tracking-[0.18em] text-spell-core">
            OFFICIAL EVENT CHANNELS
          </span>
          <span class="font-mono text-xs text-on-surface-muted">
            Updates, community announcements &amp; direct queries
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          <!-- Column 1: WhatsApp -->
          <a
            href="https://chat.whatsapp.com/G4COWicITwRDqUa9qr9th2"
            target="_blank"
            rel="noopener noreferrer"
            class="group rounded-[3px] bg-black/50 border border-white/10 hover:border-primary/60 p-3.5 flex flex-col justify-between gap-2.5 min-w-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-spell-core">
                ${ICONS.whatsapp('w-3.5 h-3.5')}
                <span>WHATSAPP</span>
              </span>
              <span class="text-on-surface-muted group-hover:text-lumos-ice transition-colors">
                ${ICONS.externalLink('w-3.5 h-3.5')}
              </span>
            </div>
            <span class="font-body text-sm font-medium text-silver-light group-hover:text-white transition-colors">
              Join Event Group
            </span>
          </a>

          <!-- Column 2: Instagram -->
          <a
            href="https://www.instagram.com/algo15_codekaizen"
            target="_blank"
            rel="noopener noreferrer"
            class="group rounded-[3px] bg-black/50 border border-white/10 hover:border-primary/60 p-3.5 flex flex-col justify-between gap-2.5 min-w-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-spell-core">
                ${ICONS.instagram('w-3.5 h-3.5')}
                <span>INSTAGRAM</span>
              </span>
              <span class="text-on-surface-muted group-hover:text-lumos-ice transition-colors">
                ${ICONS.externalLink('w-3.5 h-3.5')}
              </span>
            </div>
            <span class="font-body text-sm font-medium text-silver-light group-hover:text-white transition-colors">
              Follow Event Updates
            </span>
          </a>

          <!-- Column 3: Email + One-Click Copy -->
          <div class="rounded-[3px] bg-black/50 border border-white/10 hover:border-primary/50 p-3.5 flex flex-col justify-between gap-2.5 min-w-0 transition-colors">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-spell-core">
                ${ICONS.mail('w-3.5 h-3.5')}
                <span>EMAIL</span>
              </span>
              <button
                type="button"
                data-copy-text="codekaizen@kpriet.ac.in"
                class="copy-text-btn inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 px-3 py-2 md:px-2.5 md:py-1 rounded-[3px] bg-surface-container border border-white/12 text-on-surface-container hover:border-white/30 hover:text-white font-mono text-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
                aria-label="Copy email address codekaizen@kpriet.ac.in"
              >
                <span class="copy-icon-default">${ICONS.copy('w-3 h-3')}</span>
                <span class="copy-icon-done hidden text-spell-core">${ICONS.check('w-3 h-3')}</span>
                <span class="copy-label">Copy</span>
              </button>
            </div>
            <a
              href="mailto:codekaizen@kpriet.ac.in"
              class="tel-link items-center min-h-[44px] md:min-h-0 font-mono text-xs text-silver-light hover:text-white break-all transition-colors w-fit max-w-full"
            >
              codekaizen@kpriet.ac.in
            </a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderCoordinatorsFooterSection(): string {
  const facultyCards = FACULTY_COORDINATORS.map(renderCoordinatorCard).join('');
  const studentCards = STUDENT_COORDINATORS.map(renderCoordinatorCard).join('');

  return `
    <section id="contact" class="section-editorial relative z-30 w-full">
      ${renderSectionProps('contact')}
      <div class="relative z-20 max-w-6xl mx-auto px-5 md:px-8 flex flex-col gap-10">
        <div class="flex flex-col items-center text-center gap-3 max-w-3xl mx-auto">
          <span class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.2em]">
            POINT OF CONTACT
          </span>
          <h2 class="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-on-surface tracking-[0.06em] text-balance">
            EVENT COORDINATORS
          </h2>
          <ul class="editorial-bullets editorial-bullets-centered text-sm md:text-base text-on-surface-muted">
            <li>Department of Computer Science and Engineering, KPRIET, Coimbatore</li>
          </ul>
        </div>

        <!-- Faculty Coordinators -->
        <div class="flex flex-col gap-3.5 max-w-4xl mx-auto w-full perspective-stage">
          <h3 class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.18em] text-center">
            FACULTY COORDINATORS
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            ${facultyCards}
          </div>
        </div>

        <!-- Student Coordinators -->
        <div class="flex flex-col gap-3.5 max-w-4xl mx-auto w-full pt-1 perspective-stage">
          <h3 class="font-mono text-xs uppercase text-on-surface-muted tracking-[0.18em] text-center">
            STUDENT COORDINATORS
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            ${studentCards}
          </div>
        </div>
      </div>
    </section>

    <!-- Closing Registration Band -->
    <section id="register" class="section-editorial relative z-30 max-w-4xl mx-auto px-5 md:px-8 text-center flex flex-col items-center">
      <div class="editorial-panel spotlight-card w-full px-6 py-10 md:px-12 md:py-12 flex flex-col items-center gap-4">
        <h2 class="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-on-surface tracking-[0.05em] text-balance">
          READY TO VIBE CODE YOUR OWN WEBSITE?
        </h2>
        <ul class="editorial-bullets editorial-bullets-centered font-mono text-xs md:text-sm text-on-surface-muted">
          <li>Friday, February 26, 2027 &bull; 10:30 AM &ndash; 1:00 PM IST</li>
          <li>KPRIET, Coimbatore &bull; INR 100 / Person &bull; Bring Your Own Laptop (Mandatory)</li>
          <li>Registration Deadline: ${REGISTRATION_DEADLINE_LABEL} &bull; Limited Seats</li>
        </ul>
        <div class="pt-2 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="${UNSTOP_REGISTRATION_URL}"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-magnetic cta-cobalt inline-flex items-center justify-center gap-2.5 min-h-[44px] px-8 py-3.5 text-on-primary font-body text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            <span>Register on Unstop &mdash; INR 100</span>
            ${ICONS.externalLink('w-4 h-4')}
          </a>

          <button
            id="open-register-modal"
            type="button"
            class="cta-magnetic editorial-panel inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3.5 text-silver-light font-body text-sm md:text-base font-medium hover:text-white hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core transition-colors"
          >
            <span>Entry &amp; Coordinator Details</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Minimal Organizer Footer -->
    <footer class="border-t border-white/10 relative z-30 max-w-6xl mx-auto px-5 md:px-8 py-10 text-center flex flex-col items-center gap-5">
      <div class="flex flex-col items-center gap-2">
        <span class="font-headline font-bold text-base md:text-lg text-on-surface tracking-[0.18em]">CODE KAIZEN</span>
        <ul class="editorial-bullets editorial-bullets-centered text-sm text-on-surface-container max-w-2xl">
          <li>Hosted by the Department of Computer Science and Engineering, KPR Institute of Engineering and Technology (KPRIET), Coimbatore, Tamil Nadu.</li>
        </ul>
      </div>

      <!-- Centered Footer Contact Card -->
      <div
        aria-label="Official Code Kaizen contact channels"
        class="editorial-panel spotlight-card w-full max-w-md mx-auto p-5 md:p-6 flex flex-col items-center gap-4 text-center"
      >
        <div class="flex flex-col items-center gap-1 border-b border-white/10 pb-3.5 w-full">
          <span class="font-mono text-xs uppercase tracking-[0.18em] text-spell-core">
            OFFICIAL EVENT CHANNELS
          </span>
          <span class="font-mono text-xs text-on-surface-muted">
            Announcements, community &amp; direct queries
          </span>
        </div>

        <div class="flex items-center justify-center gap-3.5 flex-wrap w-full">
          <a
            href="https://chat.whatsapp.com/G4COWicITwRDqUa9qr9th2"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join Code Kaizen WhatsApp group"
            title="WhatsApp"
            class="inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-black/55 border border-white/12 text-silver-light hover:border-primary hover:bg-primary/15 hover:text-lumos-ice transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            ${ICONS.whatsapp('w-5 h-5')}
          </a>

          <a
            href="https://www.instagram.com/algo15_codekaizen"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Code Kaizen on Instagram"
            title="Instagram"
            class="inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-black/55 border border-white/12 text-silver-light hover:border-primary hover:bg-primary/15 hover:text-lumos-ice transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            ${ICONS.instagram('w-5 h-5')}
          </a>

          <a
            href="mailto:codekaizen@kpriet.ac.in"
            aria-label="Email Code Kaizen at codekaizen@kpriet.ac.in"
            title="codekaizen@kpriet.ac.in"
            class="inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-black/55 border border-white/12 text-silver-light hover:border-primary hover:bg-primary/15 hover:text-lumos-ice transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            ${ICONS.mail('w-5 h-5')}
          </a>

          <button
            type="button"
            data-copy-text="codekaizen@kpriet.ac.in"
            aria-label="Copy email address codekaizen@kpriet.ac.in"
            title="Copy codekaizen@kpriet.ac.in"
            class="copy-text-btn inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-black/55 border border-white/12 text-on-surface-muted hover:border-primary hover:bg-primary/15 hover:text-lumos-ice transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            <span class="copy-icon-default">${ICONS.copy('w-4 h-4')}</span>
            <span class="copy-icon-done hidden text-spell-core">${ICONS.check('w-4 h-4')}</span>
            <span class="copy-label sr-only">Copy</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col items-center gap-1">
        <a
          href="${UNSTOP_REGISTRATION_URL}"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[3px] border border-primary/45 bg-primary/15 text-lumos-ice hover:bg-primary/25 hover:border-primary font-mono text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
        >
          <span>Register on Unstop</span>
          ${ICONS.externalLink('w-3.5 h-3.5')}
        </a>
        <span class="font-mono text-xs text-on-surface-muted/75">
          Code Kaizen &bull; February 26, 2027 &bull; KPRIET, Coimbatore
        </span>
      </div>
      <span id="copy-live-status" class="sr-only" aria-live="polite"></span>
    </footer>
  `;
}

export function renderRegisterModal(): string {
  return `
    <!-- Registration Details Modal -->
    <div
      id="register-modal"
      hidden
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 md:bg-black/80 md:backdrop-blur-sm"
    >
      <div class="editorial-panel w-full max-w-lg max-h-[90dvh] overflow-y-auto p-6 md:p-8 flex flex-col gap-5 relative">
        <button
          id="close-register-modal"
          type="button"
          aria-label="Close registration details"
          class="absolute top-3 right-3 w-11 h-11 md:w-9 md:h-9 rounded-[3px] bg-surface-container border border-white/12 text-on-surface-muted hover:text-white hover:border-white/30 inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
        >
          ${ICONS.close('w-4 h-4')}
        </button>

        <div class="flex flex-col gap-1 pr-10">
          <span class="font-mono text-xs uppercase tracking-[0.16em] text-spell-core">
            SEAT RESERVATION &amp; DETAILS
          </span>
          <h3 id="register-modal-title" class="font-display font-bold text-xl md:text-2xl text-on-surface tracking-wide">
            CODE KAIZEN REGISTRATION
          </h3>
        </div>

        <ul class="editorial-bullets rounded-[3px] bg-black/50 border border-white/10 p-4 font-mono text-xs text-on-surface-container">
          <li><span class="text-spell-core">DATE:</span> Friday, February 26, 2027 (10:30 AM &ndash; 1:00 PM IST)</li>
          <li><span class="text-spell-core">VENUE:</span> KPRIET, Coimbatore</li>
          <li><span class="text-spell-core">ENTRY:</span> INR 100 / Person (Individual &bull; Refreshments Included)</li>
          <li><span class="text-spell-core">DEADLINE:</span> ${REGISTRATION_DEADLINE_LABEL}</li>
          <li><span class="text-spell-core">MANDATORY:</span> Bring Your Own Laptop &amp; Charger</li>
        </ul>

        <ul class="editorial-bullets text-sm text-on-surface-container leading-relaxed">
          <li>Seats are limited and assigned on an individual basis.</li>
          <li>Complete your registration on Unstop, and reach out via WhatsApp or our student coordinators below for queries.</li>
        </ul>

        <div class="flex flex-col gap-3">
          <a
            href="${UNSTOP_REGISTRATION_URL}"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-cobalt inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[3px] text-on-primary font-mono text-xs font-semibold"
          >
            <span>Register on Unstop</span>
            ${ICONS.externalLink('w-3.5 h-3.5')}
          </a>

          <a
            href="https://chat.whatsapp.com/G4COWicITwRDqUa9qr9th2"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[3px] bg-surface-container text-silver-light font-mono text-xs font-medium border border-white/15 hover:border-primary/60 hover:text-white transition-colors"
          >
            ${ICONS.whatsapp('w-4 h-4')}
            <span>Join Official WhatsApp Group</span>
            ${ICONS.externalLink('w-3.5 h-3.5')}
          </a>

          <div class="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:+917604903115"
              class="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[3px] bg-surface-container text-silver-light font-mono text-xs font-medium border border-white/15 hover:border-white/30 transition-colors"
            >
              ${ICONS.phone('w-3.5 h-3.5')}
              <span>Sathya R V &bull; +91 76049 03115</span>
            </a>
            <a
              href="tel:+919047315372"
              class="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[3px] bg-surface-container text-silver-light font-mono text-xs font-medium border border-white/15 hover:border-white/30 transition-colors"
            >
              ${ICONS.phone('w-3.5 h-3.5')}
              <span>Vigasvel R &bull; +91 90473 15372</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}
