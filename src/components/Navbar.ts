import { ICONS } from './icons.ts';
import { UNSTOP_REGISTRATION_URL } from '../config/event.ts';

export function renderNavbar(): string {
  return `
    <header class="fixed top-3 md:top-4 inset-x-0 z-50 px-4">
      <div id="main-navbar" class="navbar-editorial max-w-6xl mx-auto px-4 md:px-6 h-13 flex items-center justify-between gap-3">
        <a href="#hero" class="shrink-0 inline-flex items-center gap-2.5 font-headline text-sm sm:text-base md:text-lg font-bold text-on-surface tracking-[0.14em] hover:text-lumos-ice transition-colors">
          <img
            src="/code-kaizen-logo.jpg"
            alt="Code Kaizen"
            width="36"
            height="36"
            decoding="async"
            class="h-9 w-9 rounded object-contain shrink-0 border border-white/10"
          />
          <span>CODE KAIZEN</span>
        </a>

        <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-8">
          <a href="#format" data-nav-target="format" class="nav-link font-body text-sm font-medium text-on-surface-muted hover:text-on-surface">Format</a>
          <a href="#schedule" data-nav-target="schedule" class="nav-link font-body text-sm font-medium text-on-surface-muted hover:text-on-surface">Schedule</a>
          <a href="#criteria" data-nav-target="criteria" class="nav-link font-body text-sm font-medium text-on-surface-muted hover:text-on-surface">Criteria &amp; Rewards</a>
          <a href="#faq" data-nav-target="faq" class="nav-link font-body text-sm font-medium text-on-surface-muted hover:text-on-surface">FAQ</a>
          <a href="#contact" data-nav-target="contact" class="nav-link font-body text-sm font-medium text-on-surface-muted hover:text-on-surface">Contact</a>
        </nav>

        <div class="shrink-0 flex items-center gap-2.5">
          <a
            href="${UNSTOP_REGISTRATION_URL}"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-magnetic cta-cobalt inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 md:h-8 px-3.5 md:px-5 text-on-primary font-body text-xs md:text-sm font-semibold tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core"
          >
            <span>Register<span class="hidden sm:inline"> on Unstop</span></span>
            ${ICONS.externalLink('w-3.5 h-3.5')}
          </a>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
            aria-controls="mobile-nav-drawer"
            class="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[3px] bg-surface-container/90 text-on-surface border border-white/10 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-spell-core transition-colors"
          >
            <span id="mobile-menu-icon-open">${ICONS.menu('w-5 h-5')}</span>
            <span id="mobile-menu-icon-close" class="hidden">${ICONS.close('w-5 h-5')}</span>
          </button>
        </div>
      </div>

      <div id="mobile-nav-drawer" hidden class="md:hidden editorial-panel max-w-6xl mx-auto mt-1.5 px-5 py-3">
        <nav aria-label="Mobile navigation" class="flex flex-col">
          <a href="#format" class="mobile-nav-link font-body text-sm font-medium text-on-surface-container hover:text-on-surface py-3 border-b border-white/8">Format</a>
          <a href="#schedule" class="mobile-nav-link font-body text-sm font-medium text-on-surface-container hover:text-on-surface py-3 border-b border-white/8">Schedule</a>
          <a href="#criteria" class="mobile-nav-link font-body text-sm font-medium text-on-surface-container hover:text-on-surface py-3 border-b border-white/8">Criteria &amp; Rewards</a>
          <a href="#faq" class="mobile-nav-link font-body text-sm font-medium text-on-surface-container hover:text-on-surface py-3 border-b border-white/8">FAQ</a>
          <a href="#contact" class="mobile-nav-link font-body text-sm font-medium text-on-surface-container hover:text-on-surface py-3">Contact</a>
        </nav>
      </div>
    </header>
  `;
}
