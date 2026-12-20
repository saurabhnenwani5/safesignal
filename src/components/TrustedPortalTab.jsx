import { useState } from 'react';
import { RefreshCw, Radio, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function TrustedPortalTab({
  user,
  activeTrip,
  liveCoords,
  batteryLevel,
  escalationState,
  onPrimaryContactDecision,
  logs,
}) {
  const [tokenInput, setTokenInput] = useState('');
  const [loadedShare, setLoadedShare] = useState(null);

  const primaryContact = user.contacts?.[0];

  const handleLoadToken = (e) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setLoadedShare({
      token: tokenInput.trim(),
      traveler: user.fullName,
      route: activeTrip
        ? `${activeTrip.originName} → ${activeTrip.destName}`
        : 'Fergusson College Road, Pune → Koregaon Park Lane 5, Pune',
      eta: activeTrip?.arrivalClock || '21:30',
      plate: activeTrip?.plateNumber || 'Not provided',
    });
  };

  const displayTrip = activeTrip
    ? {
        traveler: user.fullName,
        route: `${activeTrip.originName} → ${activeTrip.destName}`,
        eta: activeTrip.arrivalClock,
        plate: activeTrip.plateNumber || 'Not provided',
        token: activeTrip.shareToken,
      }
    : loadedShare;

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-0.5 text-[11px] font-semibold text-[#2e4734]">
          Emergency Contact View
        </span>
        <h1 className="mt-1.5 font-serif-display text-2xl font-bold text-[#18231b]">
          Trusted Contact Live Portal &amp; Alert Log
        </h1>
      </div>

      {/* Share Token Lookup */}
      <form
        onSubmit={handleLoadToken}
        className="flex flex-wrap items-center gap-2 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-sm backdrop-blur-md"
      >
        <input
          type="text"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Paste share token… (or start a trip to auto-load)"
          className="flex-1 rounded-xl border border-[#d5ded5] bg-white px-3.5 py-2.5 text-xs text-[#18231b]"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#2e4734] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#233828]"
        >
          Load Shared Trip
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Trip Snapshot (Contact View) */}
        <div className="space-y-4 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
              Live Trip Snapshot (Contact View)
            </h2>
            {displayTrip && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-bold text-[#2e4734]">
                <Radio className="h-3 w-3 animate-pulse" />
                active
              </span>
            )}
          </div>

          {!displayTrip ? (
            <p className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4 text-xs leading-relaxed text-[#4f6152]">
              Start a journey (or load a share link) to see what your 3 trusted contacts see in real
              time: last location + age, ~150m privacy search circle, battery level, and Contact 1
              escalation controls.
            </p>
          ) : (
            <div className="space-y-3.5">
              <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
                <div className="text-sm font-bold text-[#18231b]">{displayTrip.traveler}</div>
                <div className="mt-0.5 text-xs text-[#2e4734]">{displayTrip.route}</div>
                {displayTrip.token && (
                  <div className="mt-1 font-mono text-[10px] text-[#4f6152]">
                    Share Token: {displayTrip.token}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#dce4dc] bg-white p-3">
                  <span className="block text-[10px] font-bold uppercase text-[#4f6152]">
                    Last Location (circle)
                  </span>
                  <span className="mt-1 block font-mono text-xs font-bold text-[#18231b]">
                    {liveCoords.lat.toFixed(4)}, {liveCoords.lng.toFixed(4)}
                  </span>
                  <span className="text-[11px] text-[#4f6152]">
                    Age: 2s · Search circle 150m
                  </span>
                </div>

                <div className="rounded-2xl border border-[#dce4dc] bg-white p-3">
                  <span className="block text-[10px] font-bold uppercase text-[#4f6152]">
                    Device &amp; ETA
                  </span>
                  <span className="mt-1 block text-xs font-bold text-[#18231b]">
                    Battery {batteryLevel}%
                  </span>
                  <span className="text-[11px] text-[#4f6152]">
                    ETA {displayTrip.eta} · Plate: {displayTrip.plate}
                  </span>
                </div>
              </div>

              {/* Contact 1 Escalation Actions */}
              <div className="rounded-2xl border border-[#cde0ce] bg-[#edf3ed] p-3.5">
                <span className="block text-xs font-bold text-[#18231b]">
                  Contact 1 Escalation Actions ({primaryContact?.name || 'Primary Contact'}) —{' '}
                  <span className="uppercase text-[#2e4734]">{escalationState}</span>
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onPrimaryContactDecision('ok')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#2e4734] px-3 py-2 text-xs font-bold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirm User is OK
                  </button>
                  <button
                    type="button"
                    onClick={() => onPrimaryContactDecision('wait10')}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Wait 10 Minutes
                  </button>
                  <button
                    type="button"
                    onClick={() => onPrimaryContactDecision('alert_all')}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#c63636] px-3 py-2 text-xs font-bold text-white"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Alert Everyone Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dispatched Alerts Inbox */}
        <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
              Dispatched Alerts Inbox
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#d5ded5] bg-[#f8faf7] px-2.5 py-1 text-[11px] font-semibold text-[#2e4734]">
              <RefreshCw className="h-3 w-3" />
              Live ({logs.length})
            </span>
          </div>

          {logs.length === 0 ? (
            <p className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-4 text-xs text-[#4f6152]">
              No alerts dispatched yet. Trigger Tap SOS, Voice SOS, Duress PIN, or an Escalation
              stage to view dispatched contact alerts here.
            </p>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className={`rounded-2xl border px-3.5 py-2.5 text-xs ${
                    log.tone === 'danger'
                      ? 'border-[#f2c4c4] bg-[#fdf2f2] text-[#9f2323]'
                      : log.tone === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-[#dce4dc] bg-[#f8faf7] text-[#18231b]'
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[10px] text-[#4f6152]">
                    [{log.time}]
                  </span>
                  {log.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
