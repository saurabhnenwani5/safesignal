import { useState } from 'react';
import { LogOut, CheckCircle2 } from 'lucide-react';

export default function SettingsTab({
  user,
  onUpdateUser,
  onSendTestAlert,
  onDeleteAllData,
  onLogout,
}) {
  const [normalPinInput, setNormalPinInput] = useState(user.normalPin || '');
  const [duressPinInput, setDuressPinInput] = useState(user.duressPin || '');
  const [pinMsg, setPinMsg] = useState('');

  const [locationPrecision, setLocationPrecision] = useState('Search Circle Only (~150m privacy radius)');
  const [autoDeleteDays, setAutoDeleteDays] = useState('7 Days');
  const [alwaysAnonymous, setAlwaysAnonymous] = useState(true);
  const [privacyMsg, setPrivacyMsg] = useState('');

  const updateContact = (index, field, value) => {
    const nextContacts = user.contacts.map((c, idx) =>
      idx === index ? { ...c, [field]: value } : c
    );
    onUpdateUser({ ...user, contacts: nextContacts });
  };

  const handleSavePins = () => {
    if (!/^\d{4,6}$/.test(normalPinInput) || !/^\d{4,6}$/.test(duressPinInput)) {
      setPinMsg('Both PINs must be 4–6 digits.');
      return;
    }
    if (normalPinInput === duressPinInput) {
      setPinMsg('Duress PIN must be different from Normal PIN.');
      return;
    }
    onUpdateUser({ ...user, normalPin: normalPinInput, duressPin: duressPinInput });
    setPinMsg('Dual PINs updated for Calculator Disguise.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-serif-display text-[26px] font-bold text-[#18231b]">
          Emergency Contacts, Dual PINs &amp; Data Controls
        </h1>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfd9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#18231b] hover:bg-[#edf3ed]"
        >
          <LogOut className="h-3.5 w-3.5 text-[#2e4734]" />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Emergency Contact 1, 2, 3 (Matching Screenshot 3!) */}
        <div className="space-y-3.5 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          {user.contacts?.map((c, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#dce4dc] bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#18231b]">
                  {idx === 0
                    ? 'Emergency Contact 1 (Alerted First)'
                    : `Emergency Contact ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => onSendTestAlert(c)}
                  className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                >
                  Send Test Message
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#233828]">
                    Name
                  </label>
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateContact(idx, 'name', e.target.value)}
                    className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#233828]">
                    Relationship
                  </label>
                  <input
                    type="text"
                    value={c.relation}
                    onChange={(e) => updateContact(idx, 'relation', e.target.value)}
                    className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#233828]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={c.email}
                    onChange={(e) => updateContact(idx, 'email', e.target.value)}
                    className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#233828]">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={c.phone}
                    onChange={(e) =>
                      updateContact(idx, 'phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT: Normal PIN & Duress PIN + Privacy & Data Sovereignty (Matching Screenshot 2!) */}
        <div className="space-y-5 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          {/* Normal PIN & Duress PIN */}
          <div className="space-y-3">
            <div>
              <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
                Normal PIN &amp; Duress PIN
              </h2>
              <p className="mt-1 text-xs text-[#4f6152]">
                Both PINs work inside the Calculator Disguise. Your Duress PIN silently alerts all 3
                contacts and wipes active trip info from the screen.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                  Normal PIN (4–6 digits)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={normalPinInput}
                  onChange={(e) => setNormalPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="e.g. 2580"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                  Duress PIN (distinct 4–6 digits)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={duressPinInput}
                  onChange={(e) => setDuressPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="e.g. 9999"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSavePins}
              className="w-full rounded-xl border border-[#cde0ce] bg-[#eaf1ea] py-2.5 text-xs font-bold text-[#18231b] transition hover:bg-[#dce8dc]"
            >
              Update Dual PINs
            </button>
            {pinMsg && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#2e4734]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {pinMsg}
              </p>
            )}
          </div>

          {/* Privacy & Data Sovereignty */}
          <div className="space-y-3 border-t border-[#e5ece5] pt-4">
            <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
              Privacy &amp; Data Sovereignty
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                Location Precision Shared with Contacts
              </label>
              <select
                value={locationPrecision}
                onChange={(e) => setLocationPrecision(e.target.value)}
                className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2.5 text-xs text-[#18231b]"
              >
                <option>Search Circle Only (~150m privacy radius)</option>
                <option>Exact GPS During Active SOS Only</option>
                <option>Live Street-Level Pin During Trip</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                Auto-Delete Trip History After
              </label>
              <select
                value={autoDeleteDays}
                onChange={(e) => setAutoDeleteDays(e.target.value)}
                className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2.5 text-xs text-[#18231b]"
              >
                <option>24 Hours</option>
                <option>7 Days</option>
                <option>30 Days</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#233828]">
              <input
                type="checkbox"
                checked={alwaysAnonymous}
                onChange={(e) => setAlwaysAnonymous(e.target.checked)}
                className="mt-0.5 rounded border-[#b9c7ba] text-[#2e4734]"
              />
              <span>
                Always post community reports anonymously (never attach profile or plate)
              </span>
            </label>

            <button
              type="button"
              onClick={() => setPrivacyMsg('Privacy & data sovereignty preferences saved.')}
              className="w-full rounded-xl bg-[#2e4734] py-3 text-xs font-bold text-white transition hover:bg-[#233828]"
            >
              Save Privacy Preferences
            </button>
            {privacyMsg && <p className="text-xs font-medium text-[#2e4734]">{privacyMsg}</p>}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={onDeleteAllData}
                className="rounded-xl border border-[#f2c4c4] bg-[#fdf2f2] px-4 py-2.5 text-xs font-bold text-[#c63636] hover:bg-[#fbe6e6]"
              >
                Wipe All My Trips &amp; Alerts
              </button>
              <button
                type="button"
                onClick={onDeleteAllData}
                className="rounded-xl bg-[#c63636] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ab2b2b]"
              >
                Delete Account Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
