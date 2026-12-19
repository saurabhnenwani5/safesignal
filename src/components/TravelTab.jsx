import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Battery,
  PlusCircle,
  Radio,
  ShieldCheck,
  Navigation,
  MapPin,
} from 'lucide-react';
import MultilingualPhraseSOS from './MultilingualPhraseSOS';
import VashiLeafletMap from './VashiLeafletMap';
import {
  AGNEL_ORIGIN,
  NEAREST_HELP_POINTS,
  TIMING_PRESETS,
  VASHI_HOME_PRESETS,
  buildVashiRoutes,
} from '../data/mockData';
import { formatClockTime } from '../utils/storage';

export default function TravelTab({
  user,
  activeTrip,
  onStartTrip,
  onEndTripSafe,
  onExtendTrip,
  onInstantSOS,
  onCovertSOS,
  onSimulateStage,
  escalationState,
  onPrimaryContactDecision,
  batteryLevel,
  onSimulateLowBattery,
  smartSignals,
  onToggleSmartSignal,
  liveCoords,
  homeLocation,
  onChangeHomeLocation,
  reports,
  onUpdateVoiceLanguage,
}) {
  const [selectedPresetId, setSelectedPresetId] = useState('standard');
  const [customFirstMin, setCustomFirstMin] = useState(12);
  const [customAllMin, setCustomAllMin] = useState(25);
  const [tripDurationMin, setTripDurationMin] = useState(15);
  const [exactArrivalTime, setExactArrivalTime] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState('route-safe');
  const [focusPoint, setFocusPoint] = useState(null);

  const routes = useMemo(() => buildVashiRoutes(homeLocation), [homeLocation]);
  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  useEffect(() => {
    setFocusPoint({ lat: homeLocation.lat, lng: homeLocation.lng });
  }, [homeLocation]);

  const activeTiming = useMemo(() => {
    if (selectedPresetId === 'custom') {
      const safeFirst = Math.max(2, Math.min(59, Number(customFirstMin) || 2));
      const safeAll = Math.max(safeFirst + 1, Math.min(60, Number(customAllMin) || safeFirst + 5));
      return { firstDelayMin: safeFirst, allDelayMin: safeAll };
    }
    const found = TIMING_PRESETS.find((p) => p.id === selectedPresetId) || TIMING_PRESETS[1];
    return { firstDelayMin: found.firstDelayMin, allDelayMin: found.allDelayMin };
  }, [selectedPresetId, customFirstMin, customAllMin]);

  const clockPreview = useMemo(() => {
    const now = new Date();
    let arrival = new Date(now.getTime() + tripDurationMin * 60000);
    if (exactArrivalTime && /^\d{2}:\d{2}$/.test(exactArrivalTime)) {
      const [hh, mm] = exactArrivalTime.split(':').map(Number);
      const customDate = new Date(now);
      customDate.setHours(hh, mm, 0, 0);
      if (customDate <= now) customDate.setDate(customDate.getDate() + 1);
      arrival = customDate;
    }
    const firstAlert = new Date(arrival.getTime() + activeTiming.firstDelayMin * 60000);
    const allAlert = new Date(arrival.getTime() + activeTiming.allDelayMin * 60000);
    return {
      arrival: formatClockTime(arrival),
      firstAlert: formatClockTime(firstAlert),
      allAlert: formatClockTime(allAlert),
    };
  }, [tripDurationMin, exactArrivalTime, activeTiming]);

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) setPhotoName(file.name);
  };

  const handlePinAction = () => {
    if (pinInput === user.duressPin) {
      setPinInput('');
      setPinFeedback('Silent Duress PIN accepted — covertly alerting all 3 contacts.');
      onCovertSOS({ method: 'Duress PIN', phrase: 'Silent Duress Code Entered', confidence: 100 });
      return;
    }
    if (pinInput === user.normalPin) {
      setPinInput('');
      setPinFeedback('Normal PIN verified — +10 min added to check-in timer.');
      onExtendTrip(10);
      return;
    }
    setPinFeedback('Invalid PIN.');
  };

  const primaryContact = user.contacts?.[0];
  const closestSpot = NEAREST_HELP_POINTS[0];

  return (
    <div className="space-y-4">
      <h1 className="font-serif-display text-2xl font-bold text-[#18231b]">
        Travel Plan &amp; Live Check-In Timer
      </h1>

      {/* 2-Column Responsive Layout Matching Screenshot */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN: 1. Route & Safety Check + 2. Arrival Time + 3. Voice SOS Phrase */}
        <div className="space-y-5 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          {activeTrip ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c9dec9] bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#2e4734]">
                    <Radio className="h-3 w-3 animate-pulse" />
                    Protected Journey Active
                  </span>
                  <h2 className="mt-1.5 font-serif-display text-xl font-bold text-[#18231b]">
                    {activeTrip.destination}
                  </h2>
                  <p className="text-xs text-[#4f6152]">
                    Arrival <strong>{activeTrip.arrivalClock}</strong> • Contact 1 at{' '}
                    {activeTrip.firstClock} • All at {activeTrip.allClock}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onEndTripSafe}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2e4734] px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-[#233828]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  I&apos;m Safe
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce4dc] bg-[#f6f8f5] px-3 py-2 text-xs text-[#243628]">
                <span>
                  GPS: {liveCoords.lat.toFixed(4)}, {liveCoords.lng.toFixed(4)}
                </span>
                <span className="flex items-center gap-1 font-semibold text-[#2e4734]">
                  <Battery className="h-3.5 w-3.5" />
                  {batteryLevel}%
                </span>
              </div>

              {/* PIN Verification */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter Normal or Duress PIN"
                  className="flex-1 rounded-xl border border-[#d5ded5] bg-white px-3 py-2 font-mono text-xs text-[#18231b]"
                />
                <button
                  type="button"
                  onClick={handlePinAction}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3.5 py-2 text-xs font-semibold text-[#18231b]"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-[#2e4734]" />
                  Verify PIN (+10m)
                </button>
              </div>
              {pinFeedback && <p className="text-xs font-medium text-[#2e4734]">{pinFeedback}</p>}

              {/* Escalation & Smart Journey Simulator */}
              <div className="space-y-2.5 rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5">
                <span className="block text-xs font-bold text-[#18231b]">
                  Escalation &amp; Smart Journey Controls (Stage: {escalationState})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSimulateStage('reminder')}
                    className="rounded-lg border border-[#d5ded5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18231b]"
                  >
                    5m Reminder
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateStage('first_delay')}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800"
                  >
                    1st Delay (Primary Call)
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateStage('second_delay')}
                    className="rounded-lg border border-[#f2c4c4] bg-[#fdf2f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#b82d2d]"
                  >
                    2nd Delay (Alert All)
                  </button>
                  <button
                    type="button"
                    onClick={onSimulateLowBattery}
                    className="rounded-lg border border-[#d5ded5] bg-[#eaf1ea] px-2.5 py-1.5 text-[11px] font-semibold text-[#2e4734]"
                  >
                    Test 15% Battery SMS
                  </button>
                </div>

                {escalationState === 'first_delay' && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3">
                    <p className="text-xs font-semibold text-amber-900">
                      {primaryContact?.name} prompted to call you:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPrimaryContactDecision('ok')}
                        className="rounded-lg bg-[#2e4734] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Confirm OK
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrimaryContactDecision('wait10')}
                        className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Wait 10m
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrimaryContactDecision('alert_all')}
                        className="rounded-lg bg-[#c63636] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Alert Everyone
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-[#4f6152]">2-Signal Smart Check:</span>
                  <button
                    type="button"
                    onClick={() => onToggleSmartSignal('drift')}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      smartSignals.drift
                        ? 'border-amber-400 bg-amber-100 text-amber-900'
                        : 'border-[#d5ded5] bg-white text-[#4f6152]'
                    }`}
                  >
                    Route Drift
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSmartSignal('longStop')}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      smartSignals.longStop
                        ? 'border-amber-400 bg-amber-100 text-amber-900'
                        : 'border-[#d5ded5] bg-white text-[#4f6152]'
                    }`}
                  >
                    Unscheduled Stop
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* 1. Route & Safety Check */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
                    1. Route &amp; Safety Check
                  </h2>
                  <select
                    value={homeLocation.id}
                    onChange={(e) => {
                      const found = VASHI_HOME_PRESETS.find((p) => p.id === e.target.value);
                      if (found) onChangeHomeLocation(found);
                    }}
                    className="rounded-xl border border-[#cde0ce] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18231b]"
                  >
                    {VASHI_HOME_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        Agnel → {p.label.replace('Home — ', '')}
                      </option>
                    ))}
                    {homeLocation.id === 'custom-vashi' && (
                      <option value="custom-vashi">Agnel → Custom Vashi Pin</option>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">Origin</label>
                    <input
                      type="text"
                      readOnly
                      value={AGNEL_ORIGIN.name}
                      className="w-full rounded-xl border border-[#d5ded5] bg-[#f8faf7] px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Destination (Vashi)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={homeLocation.label}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusPoint({ lat: AGNEL_ORIGIN.lat, lng: AGNEL_ORIGIN.lng })}
                    className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    Focus Agnel on Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setFocusPoint({ lat: homeLocation.lat, lng: homeLocation.lng })}
                    className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    Focus Home on Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setFocusPoint({ lat: liveCoords.lat, lng: liveCoords.lng })}
                    className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    Use My GPS
                  </button>
                </div>

                {/* Fewer Reports / Corridor Status Box */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#cfe0d0] bg-[#edf3ed] p-3.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231b]">
                      <ShieldCheck className="h-4 w-4 text-[#2e4734]" />
                      {activeRoute.status}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#354839]">{activeRoute.summary}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#c7d9c8] bg-white px-3 py-1 text-xs font-bold text-[#18231b]">
                    {activeRoute.distance}
                  </span>
                </div>
              </div>

              {/* 2. Arrival Time & Escalation Window */}
              <div className="space-y-3 border-t border-[#e5ece5] pt-4">
                <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
                  2. Arrival Time &amp; Escalation Window
                </h2>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Estimated Travel Duration (min)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={tripDurationMin}
                      onChange={(e) => setTripDurationMin(Math.max(5, Number(e.target.value) || 15))}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Or Exact Arrival Clock Time
                    </label>
                    <input
                      type="time"
                      value={exactArrivalTime}
                      onChange={(e) => setExactArrivalTime(e.target.value)}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs text-[#3b4c3f]">
                    Alert contacts if you don&apos;t check in on time:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TIMING_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedPresetId(preset.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          selectedPresetId === preset.id
                            ? 'border-[#2e4734] bg-[#2e4734] text-white'
                            : 'border-[#d5ded5] bg-[#f7f9f6] text-[#18231b] hover:bg-[#eaf1ea]'
                        }`}
                      >
                        {preset.id === 'custom'
                          ? 'Custom (2–60m)'
                          : `${preset.label} (${preset.firstDelayMin}m / ${preset.allDelayMin}m)`}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedPresetId === 'custom' && (
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#dce4dc] bg-[#f7f9f6] p-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#18231b]">
                        First Contact (2–59m)
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={59}
                        value={customFirstMin}
                        onChange={(e) => setCustomFirstMin(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs text-[#18231b]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#18231b]">
                        Everyone (up to 60m)
                      </label>
                      <input
                        type="number"
                        min={Math.max(3, (Number(customFirstMin) || 2) + 1)}
                        max={60}
                        value={customAllMin}
                        onChange={(e) => setCustomAllMin(Number(e.target.value))}
                        className="w-full rounded-lg border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs text-[#18231b]"
                      />
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#d5e3d6] bg-[#edf3ed] px-3 py-2 font-mono text-xs text-[#1e3122]">
                  Arrival {clockPreview.arrival} → Contact 1 at {clockPreview.firstAlert} → Alert
                  everyone at {clockPreview.allAlert}
                </div>
              </div>

              {/* 3. Voice SOS Phrase & Private Trip Details */}
              <div className="space-y-3 border-t border-[#e5ece5] pt-4">
                <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
                  3. Voice SOS Phrase &amp; Private Trip Details
                </h2>

                <MultilingualPhraseSOS
                  activeLanguage={user.voiceLanguage}
                  onLanguageChange={onUpdateVoiceLanguage}
                  onCovertSOSTriggered={onCovertSOS}
                />

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Private Vehicle Plate (only 3 contacts see)
                    </label>
                    <input
                      type="text"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                      placeholder="Optional — e.g. MH 43 XX 0000"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Private Cab/Ticket Photo (optional)
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#3b4c3f] hover:bg-[#f7f9f6]">
                      <span className="rounded border border-[#cfd9cf] bg-[#edf3ed] px-2 py-0.5 font-semibold text-[#18231b]">
                        Choose file
                      </span>
                      <span className="truncate">{photoName || 'No file chosen'}</span>
                      <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartTrip({
                      destination: homeLocation.label,
                      durationMin: tripDurationMin,
                      firstDelayMin: activeTiming.firstDelayMin,
                      allDelayMin: activeTiming.allDelayMin,
                      arrivalClock: clockPreview.arrival,
                      firstClock: clockPreview.firstAlert,
                      allClock: clockPreview.allAlert,
                      plateNumber: plateNumber.trim(),
                      photoName,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2e4734] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#233828]"
                >
                  <Navigation className="h-4 w-4" />
                  Start Protected Journey
                </button>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Real Vashi OpenStreetMap + Nearest Help Spot & 24h Safe Places */}
        <div className="space-y-5 lg:col-span-6">
          {/* OpenStreetMap Card */}
          <div className="overflow-hidden rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#4f6152]">
                OpenStreetMap — Vashi Only (tap map to move Home pin)
              </span>
              <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#2e4734]">
                Device Status: Online
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#d5ded5]">
              <VashiLeafletMap
                homeLocation={homeLocation}
                onChangeHomeLocation={onChangeHomeLocation}
                selectedRouteId={selectedRouteId}
                onSelectRouteId={setSelectedRouteId}
                reports={reports}
                focusPoint={focusPoint}
                heightClass="h-72"
              />
            </div>

            {/* Route Selector Pills below map */}
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {routes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left text-[11px] transition ${
                    r.id === selectedRouteId
                      ? 'border-[#2e4734] bg-[#edf3ed] font-semibold text-[#18231b]'
                      : 'border-[#dce4dc] bg-white text-[#4f6152] hover:bg-[#f7f9f6]'
                  }`}
                >
                  <span className="block font-bold text-[#18231b]">{r.status}</span>
                  <span>
                    {r.distance} • ~{r.etaMin}m
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Nearest Help Spot & 24h Safe Places (Exact Layout Matching Screenshot 4!) */}
          <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
                Nearest Help Spot &amp; 24h Safe Places
              </h2>
              <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#233828]">
                24h Police, Medical &amp; RPF
              </span>
            </div>

            {/* Featured Closest Safe Spot Card */}
            <div className="rounded-2xl border border-[#cfe0d0] bg-[#e9f1e9] p-4">
              <span className="inline-block rounded-full bg-[#2e4734] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                CLOSEST SAFE SPOT • {closestSpot.distance}
              </span>
              <h3 className="mt-2 font-serif-display text-base font-bold text-[#18231b]">
                {closestSpot.name}
              </h3>
              <p className="mt-1 text-xs text-[#354839]">
                {closestSpot.type} • {closestSpot.open} — {closestSpot.eta} from Agnel Polytechnic,
                Vashi.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFocusPoint({ lat: closestSpot.lat, lng: closestSpot.lng })}
                  className="rounded-xl bg-[#2e4734] px-4 py-2 text-xs font-semibold text-white hover:bg-[#233828]"
                >
                  Show on Map
                </button>
                <a
                  href={`tel:${closestSpot.phone}`}
                  onClick={(e) => {
                    if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                      e.preventDefault();
                      onInstantSOS(`Dialed ${closestSpot.name} (${closestSpot.phone})`);
                    }
                  }}
                  className="rounded-xl border border-[#c7d9c8] bg-white px-3.5 py-2 text-xs font-semibold text-[#18231b]"
                >
                  Call {closestSpot.phone}
                </a>
              </div>
            </div>

            {/* 3 Safe Place Mini-Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {NEAREST_HELP_POINTS.map((hp, idx) => (
                <div
                  key={hp.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce4dc] bg-white p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[#18231b]">
                      {idx + 1}. {hp.name}
                    </div>
                    <div className="mt-1 text-[11px] text-[#4f6152]">
                      {hp.type} • {hp.distance}
                    </div>
                    <div className="text-[11px] text-[#4f6152]">{hp.open}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFocusPoint({ lat: hp.lat, lng: hp.lng })}
                    className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    <MapPin className="h-3 w-3 text-[#2e4734]" />
                    Locate
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
