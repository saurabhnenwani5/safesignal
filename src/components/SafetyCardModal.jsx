import { X, PhoneCall, MessageSquare, ShieldCheck } from 'lucide-react';
import { INITIAL_SAFE_SPOTS } from '../data/mockData';

export default function SafetyCardModal({ user, liveCoords, batteryLevel, onClose, onLogAction }) {
  const primaryPhone = user.contacts?.[0]?.phone || '9822011201';
  const smsBody = encodeURIComponent(
    `SAFESIGNAL EMERGENCY SOS from ${user.fullName}. Last GPS: https://maps.google.com/?q=${liveCoords.lat.toFixed(
      5
    )},${liveCoords.lng.toFixed(5)} | Battery: ${batteryLevel}% | Time: ${new Date().toLocaleTimeString()}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101812]/55 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#dce4dc] bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
              Saved Emergency Safety Card
            </h2>
            <p className="mt-1 text-xs text-[#4f6152]">
              Saved locally in your browser so your trusted contacts, 112/181 helplines, and nearest
              24h safe spots stay visible even without internet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#d5ded5] bg-[#f8faf7] p-2 text-[#18231b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Traveler */}
          <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5 text-xs">
            <span className="font-bold uppercase tracking-wider text-[#4f6152]">Traveler</span>
            <div className="mt-1 text-sm font-bold text-[#18231b]">{user.fullName}</div>
            <div className="text-[#4f6152]">
              Last GPS: {liveCoords.lat.toFixed(4)}, {liveCoords.lng.toFixed(4)} · Battery{' '}
              {batteryLevel}%
            </div>
          </div>

          {/* Offline SMS + 112 / 181 Buttons */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <a
              href={`sms:${primaryPhone}?body=${smsBody}`}
              onClick={(e) => {
                if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                  e.preventDefault();
                  onLogAction('Offline SMS SOS payload composed for Contact 1.');
                }
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#c63636] py-2.5 text-xs font-bold text-white"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Offline SMS SOS
            </a>
            <a
              href="tel:112"
              onClick={(e) => {
                if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                  e.preventDefault();
                  onLogAction('ERSS 112 Helpline dialed from Safety Card.');
                }
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2e4734] py-2.5 text-xs font-bold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              ERSS 112
            </a>
            <a
              href="tel:181"
              onClick={(e) => {
                if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                  e.preventDefault();
                  onLogAction('Women Helpline 181 dialed from Safety Card.');
                }
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] py-2.5 text-xs font-bold text-[#18231b]"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#2e4734]" />
              Women 181
            </a>
          </div>

          {/* Your 3 Trusted Contacts */}
          <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4f6152]">
              Your 3 Trusted Contacts
            </span>
            <div className="mt-2 space-y-2">
              {user.contacts?.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-[#18231b]">{c.name}</span>{' '}
                    <span className="text-[#4f6152]">({c.relation || `Contact ${idx + 1}`})</span>
                  </div>
                  <a href={`tel:${c.phone}`} className="font-mono font-bold text-[#2e4734]">
                    +91 {c.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Nearest 24h Safe Spots */}
          <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4f6152]">
              Nearest 24h Safe Spots (Pune)
            </span>
            <div className="mt-2 space-y-2">
              {INITIAL_SAFE_SPOTS.map((sp) => (
                <div key={sp.id} className="flex items-start justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1 font-bold text-[#18231b]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#2e4734]" />
                      {sp.name}
                    </div>
                    <div className="text-[11px] text-[#4f6152]">
                      {sp.type} · {sp.open}
                    </div>
                  </div>
                  <a
                    href={`tel:${sp.phone}`}
                    className="shrink-0 rounded-lg border border-[#cde0ce] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#2e4734]"
                  >
                    {sp.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
