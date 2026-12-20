import type Lenis from 'lenis';
import type { ArcaneSceneController } from '../scene/ArcaneScene.ts';
import { CRITERIA_ITEMS } from './CriteriaRewardsSection.ts';

function copyTextFallback(text: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } catch {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

async function copyPhoneText(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return copyTextFallback(text);
    }
  }
  return copyTextFallback(text);
}

export function initUiInteractions(scene: ArcaneSceneController, lenis: Lenis | null): void {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile Navigation Drawer
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const iconOpen = document.getElementById('mobile-menu-icon-open');
  const iconClose = document.getElementById('mobile-menu-icon-close');

  const closeMobileDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.setAttribute('hidden', '');
    menuToggle.setAttribute('aria-expanded', 'false');
    iconOpen?.classList.remove('hidden');
    iconClose?.classList.add('hidden');
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isHidden = mobileDrawer.hasAttribute('hidden');
      if (isHidden) {
        mobileDrawer.removeAttribute('hidden');
        menuToggle.setAttribute('aria-expanded', 'true');
        iconOpen?.classList.add('hidden');
        iconClose?.classList.remove('hidden');
      } else {
        closeMobileDrawer();
      }
    });

    mobileDrawer.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // 2. 3D Tilt & Cursor Spotlight Glare on Cards
  if (!isTouch && !reducedMotion) {
    document.querySelectorAll<HTMLElement>('.spotlight-card').forEach((card) => {
      const isTilt = card.classList.contains('tilt-3d-card');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        if (isTilt) {
          const rotY = ((x / Math.max(1, rect.width)) - 0.5) * 9.5;
          const rotX = ((y / Math.max(1, rect.height)) - 0.5) * -9.5;
          card.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(10px)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        if (isTilt) card.style.transform = '';
      });
    });

    // 3. Magnetic CTA Cursor Pull
    document.querySelectorAll<HTMLElement>('.cta-magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.26;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Accessible Animated FAQ Accordion + 3D WebGL Micro-Sparks
  document.querySelectorAll<HTMLButtonElement>('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');

      const plusIcon = trigger.querySelector('.faq-plus-icon');
      if (plusIcon) {
        const rect = plusIcon.getBoundingClientRect();
        scene.spawnUiSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 14, 2.4);
      }
    });
  });

  // 5. One-Click Copy Action (Coordinator Phones & Event Email)
  const copyTimers = new WeakMap<HTMLElement, number>();
  const copyLiveStatus = document.getElementById('copy-live-status');
  document.querySelectorAll<HTMLButtonElement>('.copy-phone-btn, .copy-text-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy-text') || btn.getAttribute('data-copy-phone') || '';
      const copied = await copyPhoneText(value);

      const defaultIcon = btn.querySelector('.copy-icon-default');
      const doneIcon = btn.querySelector('.copy-icon-done');
      const labelEl = btn.querySelector('.copy-label');

      if (copied) {
        defaultIcon?.classList.add('hidden');
        doneIcon?.classList.remove('hidden');
        if (labelEl) labelEl.textContent = 'Copied';
        if (copyLiveStatus) copyLiveStatus.textContent = `Copied ${value} to clipboard`;

        btn.classList.remove('is-copied');
        void btn.offsetWidth; // restart ring pulse animation
        btn.classList.add('is-copied', 'border-spell-core', 'text-lumos-ice', 'bg-primary/20');

        const rect = btn.getBoundingClientRect();
        scene.spawnUiSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 12, 2.2);
      } else {
        defaultIcon?.classList.remove('hidden');
        doneIcon?.classList.add('hidden');
        if (labelEl) labelEl.textContent = 'Failed';
        if (copyLiveStatus) copyLiveStatus.textContent = `Failed to copy ${value}`;
        btn.classList.remove('is-copied', 'border-spell-core', 'text-lumos-ice', 'bg-primary/20');
      }

      const prevTimer = copyTimers.get(btn);
      if (prevTimer) window.clearTimeout(prevTimer);

      const timer = window.setTimeout(() => {
        defaultIcon?.classList.remove('hidden');
        doneIcon?.classList.add('hidden');
        if (labelEl) labelEl.textContent = 'Copy';
        btn.classList.remove('is-copied', 'border-spell-core', 'text-lumos-ice', 'bg-primary/20');
      }, 2000);
      copyTimers.set(btn, timer);
    });
  });

  // 6. Registration Details Modal
  const openRegBtn = document.getElementById('open-register-modal');
  const closeRegBtn = document.getElementById('close-register-modal');
  const regModal = document.getElementById('register-modal');
  const pageShell = document.getElementById('page-shell') as (HTMLElement & { inert: boolean }) | null;
  let previousBodyOverflow = '';

  const closeModal = () => {
    if (!regModal || regModal.hasAttribute('hidden')) return;
    regModal.setAttribute('hidden', '');
    if (pageShell) pageShell.inert = false;
    document.body.style.overflow = previousBodyOverflow;
    lenis?.start();
    openRegBtn?.focus();
  };

  if (openRegBtn && regModal) {
    openRegBtn.addEventListener('click', () => {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      lenis?.stop();
      if (pageShell) pageShell.inert = true;
      regModal.removeAttribute('hidden');
      const rect = openRegBtn.getBoundingClientRect();
      scene.spawnUiSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 22, 3.2);
      closeRegBtn?.focus();
    });

    closeRegBtn?.addEventListener('click', closeModal);
    regModal.addEventListener('click', (e) => {
      if (e.target === regModal) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (regModal.hasAttribute('hidden')) return;
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = Array.from(
          regModal.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !regModal.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !regModal.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // 7. Interactive Pentagonal Wizarding Clock (Judging Criteria)
  const clockStage = document.getElementById('pentagon-clock-stage');
  const clockHand = document.getElementById('pentagon-clock-hand');
  const hubIndex = document.getElementById('pentagon-hub-index');
  const desktopVertices = Array.from(document.querySelectorAll<HTMLButtonElement>('.pentagon-vertex-btn[data-clock-index]'));
  const autoplayToggle = document.getElementById('clock-autoplay-toggle');

  const mobileHand = document.getElementById('pentagon-mobile-hand');
  const mobileHubIndex = document.getElementById('pentagon-mobile-hub-index');
  const mobileTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.pentagon-mobile-tab[data-clock-mobile-index]'));
  const mobileCardIndex = document.getElementById('pentagon-mobile-card-index');
  const mobileCardTitle = document.getElementById('pentagon-mobile-card-title');
  const mobileCardBullets = document.getElementById('pentagon-mobile-card-bullets');

  if (desktopVertices.length > 0 || mobileTabs.length > 0) {
    let activeIdx = 0;
    let continuousAngle = 0;
    let isHoverPaused = false;
    let isFocusPaused = false;
    let isTouchPaused = false;
    let isManuallyPaused = false;

    const isAutoplayPaused = () =>
      isHoverPaused || isFocusPaused || isTouchPaused || isManuallyPaused;

    const selectCriterion = (nextIdx: number, emitSparks = false) => {
      const normalized = ((nextIdx % CRITERIA_ITEMS.length) + CRITERIA_ITEMS.length) % CRITERIA_ITEMS.length;
      const item = CRITERIA_ITEMS[normalized];
      const deltaSteps = (normalized - activeIdx + CRITERIA_ITEMS.length) % CRITERIA_ITEMS.length;
      activeIdx = normalized;
      if (deltaSteps > 0) {
        continuousAngle += deltaSteps * 72;
      }

      if (clockHand) {
        clockHand.style.transform = `rotate(${continuousAngle}deg)`;
      }
      if (mobileHand) {
        mobileHand.style.transform = `rotate(${continuousAngle}deg)`;
      }
      if (hubIndex) hubIndex.textContent = item.index;
      if (mobileHubIndex) mobileHubIndex.textContent = item.index;

      desktopVertices.forEach((btn, idx) => {
        const active = idx === normalized;
        const card = btn.closest('.pentagon-vertex');
        card?.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active && emitSparks) {
          const r = (card || btn).getBoundingClientRect();
          if (r.width > 0) {
            scene.spawnUiSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 10, 2.0);
          }
        }
      });

      mobileTabs.forEach((btn, idx) => {
        const active = idx === normalized;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (mobileCardIndex) mobileCardIndex.textContent = item.index;
      if (mobileCardTitle) mobileCardTitle.textContent = item.title;
      if (mobileCardBullets) {
        mobileCardBullets.innerHTML = item.bullets.map((b) => `<li>${b}</li>`).join('');
      }
    };

    desktopVertices.forEach((btn) => {
      const idx = Number(btn.getAttribute('data-clock-index') || '0');
      btn.addEventListener('click', () => selectCriterion(idx, true));
      const card = btn.closest('.pentagon-vertex');
      card?.addEventListener('mouseenter', () => {
        isHoverPaused = true;
        selectCriterion(idx, false);
      });
    });

    clockStage?.addEventListener('mouseleave', () => {
      isHoverPaused = false;
    });

    clockStage?.addEventListener('focusin', (e) => {
      isFocusPaused = true;
      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLButtonElement>('.pentagon-vertex-btn[data-clock-index]');
      if (btn) {
        const idx = Number(btn.getAttribute('data-clock-index') || '0');
        selectCriterion(idx, false);
      }
    });

    clockStage?.addEventListener('focusout', (e) => {
      const nextTarget = e.relatedTarget as Node | null;
      if (!nextTarget || !clockStage.contains(nextTarget)) {
        isFocusPaused = false;
      }
    });

    let mobileResumeTimer: number | null = null;
    mobileTabs.forEach((btn) => {
      const idx = Number(btn.getAttribute('data-clock-mobile-index') || '0');
      btn.addEventListener('click', () => {
        isTouchPaused = true;
        selectCriterion(idx, true);
        if (mobileResumeTimer !== null) {
          window.clearTimeout(mobileResumeTimer);
        }
        mobileResumeTimer = window.setTimeout(() => {
          isTouchPaused = false;
          mobileResumeTimer = null;
        }, 6000);
      });
    });

    if (autoplayToggle) {
      autoplayToggle.addEventListener('click', () => {
        isManuallyPaused = !isManuallyPaused;
        autoplayToggle.setAttribute('aria-pressed', isManuallyPaused ? 'true' : 'false');
        autoplayToggle.textContent = isManuallyPaused ? 'Resume Dial' : 'Pause Dial';
      });
      if (reducedMotion) {
        autoplayToggle.hidden = true;
      }
    }

    if (!reducedMotion) {
      window.setInterval(() => {
        if (!isAutoplayPaused() && !document.hidden) {
          selectCriterion((activeIdx + 1) % CRITERIA_ITEMS.length, false);
        }
      }, 6000);
    }
  }
}
