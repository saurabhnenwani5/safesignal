import { useState } from 'react';
import {
  WifiOff,
  MessageSquare,
  PhoneCall,
  BookOpen,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { OFFICIAL_REFERENCES } from '../data/mockData';

export default function OfflineTab({ user, liveCoords, batteryLevel, onLogAction }) {
  const [offlineSim, setOfflineSim] = useState(false);
  const [queuedCheckins, setQueuedCheckins] = useState([
    { id: 'q1', time: '20:14', note: 'Check-in retry queued (waiting for data)' },
  ]);
  const [smsSentBanner, setSmsSentBanner] = useState('');

  const primaryPhone = user.contacts?.[0]?.phone || '9822011201';
  const smsBody = encodeURIComponent(
    `SAFESIGNAL EMERGENCY SOS from ${user.fullName}. Last GPS: https://maps.google.com/?q=${liveCoords.lat.toFixed(
      5
    )},${liveCoords.lng.toFixed(5)} | Battery: ${batteryLevel}% | Time: ${new Date().toLocaleTimeString()}`
  );
  const smsUri = `sms:${primaryPhone}?body=${smsBody}`;

  const handleQueueRetry = () => {
    setQueuedCheckins([]);
    onLogAction('Offline Retry Queue flushed — unsent check-ins synced with watchdog.');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-serif-display text-2xl font-bold text-[#18231b]">
        Offline Safety Card &amp; Official Helplines
      </h1>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 text-[#2e4734]" />
              <div>
                <h2 className="font-serif-display text-base font-bold text-[#18231b]">
                  Offline Emergency Support
                </h2>
                <p className="text-[11px] text-[#4f6152]">
                  Cached locally — works with zero mobile internet
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOfflineSim((v) => !v)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                offlineSim
                  ? 'border-[#2e4734] bg-[#2e4734] text-white'
                  : 'border-[#cde0ce] bg-[#eaf1ea] text-[#18231b]'
              }`}
            >
              {offlineSim ? 'Offline Mode Active' : 'Simulate Offline'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={smsUri}
              onClick={(e) => {
                if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                  e.preventDefault();
                  setSmsSentBanner(
                    `Pre-composed Offline SMS SOS ready for ${user.contacts?.[0]?.name} (+91 ${primaryPhone}).`
                  );
                  onLogAction('Offline SMS SOS payload composed with cached GPS breadcrumb.');
                }
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#c63636] px-3 py-3 text-xs font-bold text-white hover:bg-[#ab2b2b]"
            >
              <MessageSquare className="h-4 w-4" />
              Offline SMS SOS
            </a>

            <a
              href="tel:112"
              onClick={(e) => {
                if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                  e.preventDefault();
                  onLogAction('Offline ERSS 112 cellular dial invoked.');
                }
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#2e4734] px-3 py-3 text-xs font-bold text-white hover:bg-[#233828]"
            >
              <PhoneCall className="h-4 w-4" />
              Call ERSS 112 / NCW 181
            </a>
          </div>

          {smsSentBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] p-3 text-xs text-[#1f3524]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2e4734]" />
              <span>{smsSentBanner}</span>
            </div>
          )}

          <div className="space-y-1.5 rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#4f6152]">
              Offline-Cached Emergency Contacts
            </span>
            {user.contacts?.map((c, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18231b]">
                  {c.name}{' '}
                  <span className="font-normal text-[#4f6152]">
                    ({c.isPrimary ? 'Primary' : `Backup ${idx}`})
                  </span>
                </span>
                <a href={`tel:${c.phone}`} className="font-mono font-semibold text-[#2e4734]">
                  +91 {c.phone}
                </a>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#18231b]">Check-In Retry Queue</span>
              <button
                type="button"
                onClick={handleQueueRetry}
                disabled={queuedCheckins.length === 0}
                className="inline-flex items-center gap-1 rounded-full border border-[#cde0ce] bg-white px-3 py-1 text-[11px] font-semibold text-[#18231b] disabled:opacity-40"
              >
                <RefreshCw className="h-3 w-3" />
                Sync Now ({queuedCheckins.length})
              </button>
            </div>
            {queuedCheckins.length === 0 ? (
              <p className="mt-2 text-xs text-[#2e4734]">All check-ins synchronized.</p>
            ) : (
              <div className="mt-2 space-y-1">
                {queuedCheckins.map((q) => (
                  <div key={q.id} className="text-xs text-[#354839]">
                    <span className="font-mono font-semibold">[{q.time}]</span> {q.note}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          <div>
            <h2 className="mb-2 flex items-center gap-1.5 font-serif-display text-base font-bold text-[#18231b]">
              <BookOpen className="h-4 w-4 text-[#2e4734]" />
              Saved Offline Safety Guidelines
            </h2>
            <ul className="space-y-1.5 text-xs text-[#354839]">
              <li>
                • Move toward lit 24×7 spots in Vashi (Vashi Police Station Sec 3, MGM Hospital,
                Vashi Station RPF Desk).
              </li>
              <li>
                • Use Calculator Disguise + Duress PIN ({user.duressPin}) if coerced to unlock.
              </li>
              <li>
                • National Helplines: ERSS <strong>112</strong> • Women Helpline{' '}
                <strong>181 / 1091</strong> • NCW <strong>7827170170</strong>.
              </li>
            </ul>
          </div>

          <div className="border-t border-[#e5ece5] pt-4">
            <h2 className="mb-2.5 font-serif-display text-base font-bold text-[#18231b]">
              Official Databases &amp; References
            </h2>
            <div className="space-y-2">
              {OFFICIAL_REFERENCES.map((ref) => (
                <a
                  key={ref.url}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-[#dce4dc] bg-[#f8faf7] px-3.5 py-2.5 text-xs transition hover:bg-[#eaf1ea]"
                >
                  <div>
                    <div className="font-bold text-[#18231b]">{ref.title}</div>
                    <div className="text-[11px] text-[#4f6152]">{ref.desc}</div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#2e4734]" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
