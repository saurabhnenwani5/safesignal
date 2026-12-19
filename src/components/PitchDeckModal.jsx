import { useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Wrench,
  Rocket,
  PhoneIncoming,
} from 'lucide-react';
import { FUTURE_SCOPE_ITEMS, REFINED_CHALLENGES } from '../data/mockData';

const SLIDES = [
  { id: 'overview', label: '1. Overview', icon: ShieldCheck },
  { id: 'ai', label: '2. AI & Safety Tech', icon: Cpu },
  { id: 'challenges', label: '3. Challenges & Mitigations', icon: Wrench },
  { id: 'future', label: '4. Future Scope', icon: Rocket },
];

export default function PitchDeckModal({ onClose }) {
  const [slideIdx, setSlideIdx] = useState(0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101812]/60 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#dce4dc] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ece5] bg-[#f8faf7] px-5 py-3.5">
          <div>
            <h2 className="font-serif-display text-base font-bold text-[#18231b]">
              SafeSignal • Hackathon Judges Presentation
            </h2>
            <p className="text-[11px] text-[#4f6152]">
              Architecture, Engineering Mitigations &amp; Future Scope
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#d5ded5] bg-white p-2 text-[#18231b] hover:bg-[#eaf1ea]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Slide Selector */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#e5ece5] bg-[#f4f7f3] px-5 py-2.5">
          {SLIDES.map((s, idx) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  slideIdx === idx
                    ? 'bg-[#2e4734] text-white'
                    : 'bg-white text-[#354839] hover:bg-[#eaf1ea]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {slideIdx === 0 && (
            <div className="space-y-4">
              <div>
                <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-1 text-[11px] font-semibold text-[#2e4734]">
                  Problem &amp; Solution
                </span>
                <h3 className="mt-2 font-serif-display text-xl font-bold text-[#18231b]">
                  SafeSignal: Check In, or Someone You Trust Knows
                </h3>
                <p className="mt-1 text-sm text-[#354839]">
                  Unifies proactive check-in timers, Vashi OpenStreetMap safe corridors, covert
                  multilingual voice triggers, and offline SMS fallback into one privacy-first web
                  &amp; mobile platform.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">1. Verified Onboarding</h4>
                  <p className="mt-1 text-xs text-[#4f6152]">
                    CAPTCHA-protected Login/Sign-Up with mandatory 3 Emergency Contacts, Normal &amp;
                    Duress PINs.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">2. Vashi Safe Map</h4>
                  <p className="mt-1 text-xs text-[#4f6152]">
                    Real Leaflet OpenStreetMap routes from Fr. Agnel Polytechnic to Home in Vashi
                    with 24h safe spots.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">3. 2-Tier Escalation</h4>
                  <p className="mt-1 text-xs text-[#4f6152]">
                    1st delay asks Contact 1 to call; 2nd delay alerts everyone—while instant SOS
                    &amp; Duress PIN fire immediately.
                  </p>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 1 && (
            <div className="space-y-4">
              <h3 className="font-serif-display text-xl font-bold text-[#18231b]">
                AI &amp; Privacy-Preserving Capabilities
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">
                    Innocuous Multilingual Voice SOS
                  </h4>
                  <p className="mt-1 text-xs text-[#354839]">
                    Detects benign English &amp; Hindi phrases (e.g. &ldquo;Yes, I&apos;ll bring in
                    yoghurt&rdquo; / &ldquo;हाँ, मैं दही ले आऊँगा&rdquo;) to trigger silent SOS.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">
                    Intelligent Alert Prioritization
                  </h4>
                  <p className="mt-1 text-xs text-[#354839]">
                    Ranks Vashi alerts by distance, severity, temporal decay, and Campus/NGO
                    verification.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">
                    Smart Journey 2-Signal Rule
                  </h4>
                  <p className="mt-1 text-xs text-[#354839]">
                    Route drift + unscheduled stop prompt a calm private check-in without panic
                    false alarms.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
                  <h4 className="text-xs font-bold text-[#2e4734]">
                    Offline Safety Card &amp; 15% SMS
                  </h4>
                  <p className="mt-1 text-xs text-[#354839]">
                    Works offline with cached 112/181 helplines and pre-composed SMS GPS
                    breadcrumbs.
                  </p>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 2 && (
            <div className="space-y-3">
              <h3 className="font-serif-display text-xl font-bold text-[#18231b]">
                Engineering Challenges &amp; Mitigations
              </h3>
              <div className="space-y-2.5">
                {REFINED_CHALLENGES.map((item) => (
                  <div
                    key={item.challenge}
                    className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-[#18231b]">{item.challenge}</h4>
                      <span className="text-[10px] text-[#5c6d5f]">
                        Constraint: {item.legacyConcern}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#233828]">
                      <strong className="text-[#c63636]">Mitigation: </strong>
                      {item.mitigation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slideIdx === 3 && (
            <div className="space-y-4">
              <h3 className="font-serif-display text-xl font-bold text-[#18231b]">
                Future Scope &amp; Roadmap
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FUTURE_SCOPE_ITEMS.map((item, idx) => (
                  <div
                    key={item.title}
                    className={`rounded-2xl border p-4 ${
                      idx === 0
                        ? 'border-[#cfe0d0] bg-[#edf3ed]'
                        : 'border-[#dce4dc] bg-[#f8faf7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#18231b]">
                        {idx === 0 && <PhoneIncoming className="h-4 w-4 text-[#2e4734]" />}
                        {item.title}
                      </h4>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#2e4734]">
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#354839]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#e5ece5] bg-[#f8faf7] px-5 py-3">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-3 py-1.5 text-xs font-semibold text-[#18231b] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <span className="text-xs text-[#4f6152]">
            Slide {slideIdx + 1} of {SLIDES.length}
          </span>
          <button
            type="button"
            disabled={slideIdx === SLIDES.length - 1}
            onClick={() => setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
            className="inline-flex items-center gap-1 rounded-xl bg-[#2e4734] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
