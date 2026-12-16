import { renderSectionProps } from './PropArtifactsLayer.ts';

export function renderFormatScheduleSection(): string {
  return `
    <section id="format" class="section-editorial relative z-30 w-full">
      ${renderSectionProps('format')}
      <div id="reveal-content" class="relative z-20 max-w-6xl mx-auto px-5 md:px-8 flex flex-col gap-10 md:gap-14">
        <!-- Section Header (No Repeated Hero Buttons or 4-Column Bar) -->
        <div class="flex flex-col items-center text-center gap-3 max-w-3xl mx-auto">
          <span class="font-mono text-[11px] uppercase text-on-surface-muted tracking-[0.2em]">
            DEPARTMENT OF CSE &bull; KPRIET, COIMBATORE &bull; EVENT FORMAT
          </span>
          <h2 class="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-on-surface tracking-[0.06em] text-balance">
            LEARN THE WORKFLOW. SHIP IN 60 MINUTES.
          </h2>
          <ul class="editorial-bullets editorial-bullets-centered text-sm md:text-base text-on-surface-muted pt-1">
            <li>Friday, February 26, 2027 &bull; 10:30 AM &ndash; 1:00 PM IST at KPRIET, Coimbatore</li>
            <li>INR 100 per person (refreshments provided) &bull; Limited seats &bull; Bring your own laptop</li>
          </ul>
        </div>

        <!-- Two-Part Format Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch perspective-stage">
          <article class="editorial-panel spotlight-card tilt-3d-card p-6 md:p-8 h-full flex flex-col gap-4">
            <header class="flex flex-col gap-1.5">
              <span class="font-mono text-[11px] uppercase text-spell-core tracking-[0.16em]">
                PART 01 &bull; 45 MINS
              </span>
              <h3 class="font-title text-xl md:text-[22px] md:leading-[30px] font-semibold text-on-surface">
                Industry Session: Vibe Coding &amp; Hidden AI Agents
              </h3>
            </header>
            <ul class="editorial-bullets text-sm md:text-[15px] text-on-surface-container">
              <li>Live demonstration of building a complete website with vibe coding workflows and hidden AI agents.</li>
              <li>Practical tricks and field-tested tips shared directly from industry experience.</li>
              <li>Direct personal interaction with the resource person throughout the entire event for hands-on technical exposure.</li>
            </ul>
          </article>

          <article class="editorial-panel spotlight-card tilt-3d-card p-6 md:p-8 h-full flex flex-col gap-4">
            <header class="flex flex-col gap-1.5">
              <span class="font-mono text-[11px] uppercase text-spell-core tracking-[0.16em]">
                PART 02 &bull; 60 MINS
              </span>
              <h3 class="font-title text-xl md:text-[22px] md:leading-[30px] font-semibold text-on-surface">
                Live Theme-Based Build Sprint
              </h3>
            </header>
            <ul class="editorial-bullets text-sm md:text-[15px] text-on-surface-container">
              <li>A common theme is revealed live right after the industry session wraps up.</li>
              <li>Individual competition: apply the demonstrated workflows to build your own working website in one hour.</li>
              <li>Wi-Fi and power supply provided on campus; bring your own laptop and charger.</li>
            </ul>
          </article>
        </div>

        <!-- Chronological Schedule (Feb 26, 2027) with Scroll-Reactive Focus Scale-Up & Return -->
        <div id="schedule" class="relative w-full pt-4">
          ${renderSectionProps('schedule')}
          <div class="relative z-20 max-w-4xl mx-auto w-full">
            <div class="text-center mb-9 flex flex-col items-center gap-2">
              <span class="font-mono text-[11px] uppercase text-on-surface-muted tracking-[0.2em]">
                CHRONOLOGICAL SCHEDULE &bull; FRIDAY, FEB 26, 2027
              </span>
              <ul class="editorial-bullets editorial-bullets-centered text-xs md:text-sm text-on-surface-muted">
                <li>10:30 AM &ndash; 1:00 PM IST &bull; Four timed stages from live walkthrough to winner demos</li>
              </ul>
            </div>

            <div class="relative">
              <!-- Central Lumos Conduit Track & Beam -->
              <div class="absolute left-4 md:left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-white/10" aria-hidden="true">
                <div
                  id="lumos-thread-beam"
                  class="w-full h-full origin-top bg-gradient-to-b from-primary via-spell-core to-lumos-ice"
                  style="transform: scaleY(0); will-change: transform;"
                ></div>
              </div>

              <div class="flex flex-col gap-7 md:gap-9">
                <!-- Step 1 -->
                <div class="timeline-step relative grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 items-center pl-10 md:pl-0">
                  <div class="timeline-node-dot absolute left-4 md:left-1/2 top-6 md:top-1/2 w-2.5 h-2.5 -translate-x-1/2 md:-translate-y-1/2 rounded-full bg-surface-container border border-white/30 z-10" aria-hidden="true"></div>
                  <div class="md:text-right md:pr-8 flex flex-col md:items-end gap-1">
                    <span class="font-mono text-sm text-silver-light tabular-nums">10:30 AM &ndash; 11:15 AM</span>
                    <span class="font-mono text-[10px] uppercase text-on-surface-muted tracking-[0.14em]">45 MINS</span>
                  </div>
                  <div class="md:pl-8">
                    <article class="schedule-card editorial-panel spotlight-card p-5 md:p-6 flex flex-col gap-2">
                      <h3 class="font-title text-lg font-semibold text-on-surface">
                        Industry Session: Vibe Coding &amp; Hidden AI Agents
                      </h3>
                      <ul class="editorial-bullets text-sm text-on-surface-muted">
                        <li>Prompt-to-published website build demonstration with hidden AI agents.</li>
                        <li>Practical tricks, real-world tips, and open Q&amp;A with the resource person.</li>
                      </ul>
                    </article>
                  </div>
                </div>

                <!-- Step 2 -->
                <div class="timeline-step relative grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 items-center pl-10 md:pl-0">
                  <div class="timeline-node-dot absolute left-4 md:left-1/2 top-6 md:top-1/2 w-2.5 h-2.5 -translate-x-1/2 md:-translate-y-1/2 rounded-full bg-surface-container border border-white/30 z-10" aria-hidden="true"></div>
                  <div class="md:order-2 md:pl-8 flex flex-col items-start gap-1">
                    <span class="font-mono text-sm text-silver-light tabular-nums">11:15 AM &ndash; 11:30 AM</span>
                    <span class="font-mono text-[10px] uppercase text-on-surface-muted tracking-[0.14em]">15 MINS</span>
                  </div>
                  <div class="md:order-1 md:pr-8">
                    <article class="schedule-card editorial-panel spotlight-card p-5 md:p-6 flex flex-col gap-2">
                      <h3 class="font-title text-lg font-semibold text-on-surface">
                        Challenge Briefing &amp; Theme Reveal
                      </h3>
                      <ul class="editorial-bullets text-sm text-on-surface-muted">
                        <li>Live reveal of the common sprint theme for all participants.</li>
                        <li>Evaluation criteria walkthrough and laptop/Wi-Fi readiness check.</li>
                      </ul>
                    </article>
                  </div>
                </div>

                <!-- Step 3 -->
                <div class="timeline-step relative grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 items-center pl-10 md:pl-0">
                  <div class="timeline-node-dot absolute left-4 md:left-1/2 top-6 md:top-1/2 w-2.5 h-2.5 -translate-x-1/2 md:-translate-y-1/2 rounded-full bg-surface-container border border-white/30 z-10" aria-hidden="true"></div>
                  <div class="md:text-right md:pr-8 flex flex-col md:items-end gap-1">
                    <span class="font-mono text-sm text-silver-light tabular-nums">11:30 AM &ndash; 12:30 PM</span>
                    <span class="font-mono text-[10px] uppercase text-on-surface-muted tracking-[0.14em]">60 MINS</span>
                  </div>
                  <div class="md:pl-8">
                    <article class="schedule-card editorial-panel spotlight-card p-5 md:p-6 flex flex-col gap-2">
                      <h3 class="font-title text-lg font-semibold text-on-surface">
                        Live Build Sprint
                      </h3>
                      <ul class="editorial-bullets text-sm text-on-surface-muted">
                        <li>Individual 1-hour hands-on build around the revealed common theme.</li>
                        <li>Personal 1-on-1 guidance from the resource person throughout the sprint.</li>
                      </ul>
                    </article>
                  </div>
                </div>

                <!-- Step 4 -->
                <div class="timeline-step relative grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 items-center pl-10 md:pl-0">
                  <div class="timeline-node-dot absolute left-4 md:left-1/2 top-6 md:top-1/2 w-2.5 h-2.5 -translate-x-1/2 md:-translate-y-1/2 rounded-full bg-surface-container border border-white/30 z-10" aria-hidden="true"></div>
                  <div class="md:order-2 md:pl-8 flex flex-col items-start gap-1">
                    <span class="font-mono text-sm text-silver-light tabular-nums">12:30 PM &ndash; 1:00 PM</span>
                    <span class="font-mono text-[10px] uppercase text-on-surface-muted tracking-[0.14em]">30 MINS</span>
                  </div>
                  <div class="md:order-1 md:pr-8">
                    <article class="schedule-card editorial-panel spotlight-card p-5 md:p-6 flex flex-col gap-2">
                      <h3 class="font-title text-lg font-semibold text-on-surface">
                        Live Demos &amp; Winner Announcement
                      </h3>
                      <ul class="editorial-bullets text-sm text-on-surface-muted">
                        <li>Rapid live demos and scoring across all five judging pillars.</li>
                        <li>Top 3 winner announcement, prizes, and certificate distribution.</li>
                      </ul>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
