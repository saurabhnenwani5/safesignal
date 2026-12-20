import { ShieldCheck, PhoneCall, MapPin, Navigation, Lock } from 'lucide-react';

export default function HomeTab({
  user,
  activeTrip,
  escalationStage,
  onGoToTravel,
  onGoToCommunity,
  onGoToPrivacy,
  onOpenSafetyCard,
  onDial112,
}) {
  const contactsCount = user.contacts?.length || 0;

  return (
    <div className="space-y-6">
      {/* Hero + Status Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Hero */}
        <div className="flex flex-col justify-between space-y-5 rounded-3xl border border-[#dce4dc] bg-white/95 p-6 shadow-lg backdrop-blur-md lg:col-span-7">
          <div className="space-y-3">
            <span className="inline-block rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#2e4734]">
              Personal Safety &amp; Quiet Check-In Network
            </span>

            <h1 className="font-serif-display text-2xl font-bold leading-snug text-[#18231b] sm:text-3xl">
              Plan with local reports. Spot 24h safe places. If you don&apos;t check in, someone you
              trust knows.
            </h1>

            <p className="text-sm leading-relaxed text-[#3d4f41]">
              Built for real journeys: server-kept countdown timers, 24-hour safe spots like
              late-night medicals along dark roads, a real calculator disguise with normal &amp;
              duress PINs, multilingual Voice SOS, and one-tap ERSS 112 support.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onGoToTravel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2e4734] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#233828]"
              >
                <Navigation className="h-3.5 w-3.5" />
                Start a Travel Plan
              </button>
              <button
                type="button"
                onClick={onGoToCommunity}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-4 py-2.5 text-xs font-bold text-[#18231b] hover:bg-[#dce8dc]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#2e4734]" />
                Safe Spots &amp; Reports
              </button>
              <a
                href="tel:112"
                onClick={(e) => {
                  if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                    e.preventDefault();
                    onDial112();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#f2c4c4] bg-[#fdf2f2] px-4 py-2.5 text-xs font-bold text-[#b82d2d] hover:bg-[#fbe6e6]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                ERSS 112 Helpline
              </a>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                '24h Safe Spots & Medicals',
                'No Public Vehicle Plates',
                'English · हिन्दी · मराठी Voice SOS',
                'Server-Backed Escalation',
              ].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-[#dce4dc] bg-[#f8faf7] px-2.5 py-1 text-[11px] font-medium text-[#3b4c3f]"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Status Card (Complementary) */}
        <aside className="flex flex-col justify-between space-y-4 rounded-3xl border border-[#dce4dc] bg-white/95 p-6 shadow-lg backdrop-blur-md lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-[#cde0ce] bg-[#eaf1ea] px-3.5 py-2.5">
              <span className="text-xs font-bold text-[#18231b]">
                Signed in as {user.fullName}
              </span>
              <span className="rounded-full bg-[#2e4734] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                Verified
              </span>
            </div>

            <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#18231b]">Current Journey</span>
                {activeTrip && (
                  <span className="rounded-full bg-[#eaf1ea] px-2 py-0.5 text-[10px] font-semibold text-[#2e4734]">
                    Stage {escalationStage} escalation
                  </span>
                )}
              </div>
              {activeTrip ? (
                <div className="mt-1.5 space-y-1">
                  <p className="text-xs font-semibold text-[#2e4734]">
                    {activeTrip.originName} → {activeTrip.destName}
                  </p>
                  <p className="text-[11px] text-[#4f6152]">
                    Arrival {activeTrip.arrivalClock} · Contact 1 at {activeTrip.firstClock}
                  </p>
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-[#4f6152]">
                  No active journey. Set your ETA, escalation window, and secret voice phrase before
                  heading out.
                </p>
              )}
              <button
                type="button"
                onClick={onGoToTravel}
                className="mt-3 w-full rounded-xl bg-[#2e4734] py-2 text-xs font-bold text-white hover:bg-[#233828]"
              >
                {activeTrip ? 'View Active Journey' : 'Plan & Start Trip'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3">
                <span className="block text-[11px] text-[#4f6152]">Trusted Circle</span>
                <span className="mt-0.5 block font-serif-display text-xl font-bold text-[#18231b]">
                  {contactsCount} / 3
                </span>
                <span className="text-[11px] text-[#4f6152]">Contacts saved</span>
              </div>
              <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3">
                <span className="block text-[11px] text-[#4f6152]">Dual PINs</span>
                <span className="mt-0.5 block font-serif-display text-xl font-bold text-[#2e4734]">
                  {user.normalPin && user.duressPin ? 'Configured' : 'Not set'}
                </span>
                <span className="text-[11px] text-[#4f6152]">Normal &amp; Duress</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[#e5ece5] pt-3">
            <button
              type="button"
              onClick={onOpenSafetyCard}
              className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] py-2 text-xs font-semibold text-[#18231b] hover:bg-[#dce8dc]"
            >
              Saved Safety Card
            </button>
            <button
              type="button"
              onClick={onGoToCommunity}
              className="rounded-xl border border-[#d5ded5] bg-white py-2 text-xs font-semibold text-[#18231b] hover:bg-[#f3f6f2]"
            >
              Nearest Safe Spots
            </button>
          </div>
        </aside>
      </div>

      {/* 4 Numbered Feature Cards (01-04) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            num: '01',
            title: '24h Safe Spots on Dark Roads',
            desc: 'Spot open 24-hour medicals, lit petrol stations, hospitals, and staffed transit kiosks under a dedicated Nearest Help Spot view.',
          },
          {
            num: '02',
            title: 'Two-Stage Calm Escalation',
            desc: 'First delay asks Contact 1 to check on you (Confirm OK, Wait 10m, or Alert All). Second delay notifies all 3 contacts with your search circle.',
          },
          {
            num: '03',
            title: 'Calculator Disguise & Duress PIN',
            desc: 'A working calculator hides SafeSignal. Enter your Normal PIN to unlock, or your Duress PIN to silently alert all 3 contacts and clear the screen.',
          },
          {
            num: '04',
            title: 'Random-Phrase Voice SOS & Tap SOS',
            desc: 'Pick a casual phrase in English, Hindi, or Marathi (e.g. "Yes, I\'ll bring in yoghurt") or tap SOS for instant alerts without holding.',
          },
        ].map((card) => (
          <div
            key={card.num}
            className="rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-sm backdrop-blur-md"
          >
            <span className="inline-block rounded-full bg-[#2e4734] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
              {card.num}
            </span>
            <h3 className="mt-3 font-serif-display text-base font-bold text-[#18231b]">
              {card.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4f6152]">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Privacy-First & Honest Web Limits Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-sm backdrop-blur-md">
        <div className="max-w-3xl space-y-1">
          <h3 className="flex items-center gap-1.5 font-serif-display text-base font-bold text-[#18231b]">
            <Lock className="h-4 w-4 text-[#2e4734]" />
            Privacy-First &amp; Honest Web Limits
          </h3>
          <p className="text-xs leading-relaxed text-[#4f6152]">
            SafeSignal never exposes vehicle license plates in public reports, lets you share a
            ~150m privacy search circle instead of exact GPS, notifies your 3 trusted contacts
            directly, and keeps one-tap ERSS 112 &amp; NCW 181 helplines ready without false
            automated police dialing.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToPrivacy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-4 py-2.5 text-xs font-bold text-[#18231b] hover:bg-[#dce8dc]"
        >
          <ShieldCheck className="h-4 w-4 text-[#2e4734]" />
          Review Privacy Controls
        </button>
      </div>
    </div>
  );
}
