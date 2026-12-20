import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  PhoneCall,
  Calculator,
  CheckCircle2,
  ShieldCheck,
  Mic,
  MapPin,
  ChevronDown,
  Sparkles,
  Trash2,
} from 'lucide-react';
import PuneLeafletMap from './PuneLeafletMap';
import {
  INITIAL_SAFE_SPOTS,
  PUNE_LANDMARKS,
  PUNE_PRESET_ROUTES,
  TIMING_PRESETS,
  VOICE_LANGUAGES,
  VOICE_PHRASES_BY_LANG,
  evaluateCorridor,
  haversineKm,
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
  onOpenCalculator,
  onGoToSafeSpots,
  onStopAndWipeTrip,
  onAdvanceGPS,
  onSimulateStage,
  escalationState,
  batteryLevel,
  onSimulateLowBattery,
  smartSignals,
  onToggleSmartSignal,
  liveCoords,
  safeSpots,
  reports,
  mapMode,
  onOpenMapConfig,
  onUpdateVoiceLanguage,
}) {
  const [selectedPresetRoute, setSelectedPresetRoute] = useState('fc-kp');
  const [origin, setOrigin] = useState({
    name: PUNE_LANDMARKS[0].name,
    lat: PUNE_LANDMARKS[0].lat,
    lng: PUNE_LANDMARKS[0].lng,
  });
  const [destination, setDestination] = useState({
    name: PUNE_LANDMARKS[1].name,
    lat: PUNE_LANDMARKS[1].lat,
    lng: PUNE_LANDMARKS[1].lng,
  });
  const [pickMode, setPickMode] = useState(null); // 'origin' | 'destination' | null
  const [focusPoint, setFocusPoint] = useState(null);

  const [tripDurationMin, setTripDurationMin] = useState(22);
  const [exactArrivalTime, setExactArrivalTime] = useState('');
  const [selectedTimingId, setSelectedTimingId] = useState('standard');
  const [customFirstMin, setCustomFirstMin] = useState(12);
  const [customAllMin, setCustomAllMin] = useState(25);

  const [voiceLang, setVoiceLang] = useState(user.voiceLanguage || 'en');
  const [selectedPhraseText, setSelectedPhraseText] = useState(
    VOICE_PHRASES_BY_LANG[user.voiceLanguage || 'en'][0].text
  );
  const [customPhrase, setCustomPhrase] = useState('');
  const [isAutoTyping, setIsAutoTyping] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);
  const typingTimerRef = useRef(null);

  const [plateNumber, setPlateNumber] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState('');
  const [showDemoControls, setShowDemoControls] = useState(false);
  const [remainingSec, setRemainingSec] = useState(22 * 60);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!activeTrip) return undefined;
    setRemainingSec(activeTrip.durationMin * 60);
    const id = setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [activeTrip]);

  const corridor = useMemo(
    () => evaluateCorridor(origin, destination, reports),
    [origin, destination, reports]
  );

  const activeTiming = useMemo(() => {
    if (selectedTimingId === 'custom') {
      const first = Math.max(2, Math.min(59, Number(customFirstMin) || 2));
      const all = Math.max(first + 1, Math.min(60, Number(customAllMin) || first + 5));
      return { firstDelayMin: first, allDelayMin: all };
    }
    const found = TIMING_PRESETS.find((p) => p.id === selectedTimingId) || TIMING_PRESETS[1];
    return { firstDelayMin: found.firstDelayMin, allDelayMin: found.allDelayMin };
  }, [selectedTimingId, customFirstMin, customAllMin]);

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

  const sortedSafeSpots = useMemo(() => {
    const refLat = activeTrip ? liveCoords.lat : origin.lat;
    const refLng = activeTrip ? liveCoords.lng : origin.lng;
    return [...(safeSpots.length ? safeSpots : INITIAL_SAFE_SPOTS)]
      .map((sp) => ({
        ...sp,
        distKm: haversineKm(refLat, refLng, sp.lat, sp.lng),
      }))
      .sort((a, b) => a.distKm - b.distKm);
  }, [safeSpots, activeTrip, liveCoords, origin]);

  const closestSpot = sortedSafeSpots[0];

  const handlePresetRouteChange = (routeId) => {
    setSelectedPresetRoute(routeId);
    const r = PUNE_PRESET_ROUTES.find((item) => item.id === routeId);
    if (!r) return;
    setOrigin({ name: r.originName, lat: r.originLat, lng: r.originLng });
    setDestination({ name: r.destName, lat: r.destLat, lng: r.destLng });
    setTripDurationMin(r.durationMin);
    setFocusPoint(null);
  };

  const handleLandmarkTextChange = (type, value) => {
    setSelectedPresetRoute('');
    const match = PUNE_LANDMARKS.find((l) => l.name.toLowerCase() === value.toLowerCase());
    if (type === 'origin') {
      setOrigin((prev) =>
        match ? { name: match.name, lat: match.lat, lng: match.lng } : { ...prev, name: value }
      );
    } else {
      setDestination((prev) =>
        match ? { name: match.name, lat: match.lat, lng: match.lng } : { ...prev, name: value }
      );
    }
  };

  const handleMapClick = ({ lat, lng }) => {
    if (!pickMode) return;
    setSelectedPresetRoute('');
    const label = `Pinned Pune Spot (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    if (pickMode === 'origin') {
      setOrigin({ name: label, lat, lng });
    } else if (pickMode === 'destination') {
      setDestination({ name: label, lat, lng });
    }
    setPickMode(null);
  };

  const handleUseMyGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setOrigin({ name: `My GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`, lat, lng });
          setFocusPoint({ lat, lng, zoom: 15 });
        },
        () => {
          setOrigin({ name: 'My GPS (Pune Center)', lat: liveCoords.lat, lng: liveCoords.lng });
          setFocusPoint({ lat: liveCoords.lat, lng: liveCoords.lng, zoom: 15 });
        },
        { timeout: 3500 }
      );
    }
  };

  const autoTypePhrase = (phraseText, triggerSOSOnFinish = false) => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setSelectedPhraseText(phraseText);
    setCustomPhrase('');
    setIsAutoTyping(true);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(phraseText);
      u.lang = voiceLang === 'hi' ? 'hi-IN' : voiceLang === 'mr' ? 'mr-IN' : 'en-IN';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }

    const chars = Array.from(phraseText);
    let idx = 0;
    typingTimerRef.current = setInterval(() => {
      idx += 1;
      setCustomPhrase(chars.slice(0, idx).join(''));
      if (idx >= chars.length) {
        clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
        setIsAutoTyping(false);
        if (triggerSOSOnFinish) {
          onCovertSOS({
            method: `Voice SOS (${voiceLang.toUpperCase()})`,
            phrase: phraseText,
            confidence: 98.2,
          });
        }
      }
    }, 28);
  };

  const handleStartMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const phraseTarget = customPhrase.trim() || selectedPhraseText;
    if (!SpeechRecognition) {
      autoTypePhrase(phraseTarget, true);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = voiceLang === 'hi' ? 'hi-IN' : voiceLang === 'mr' ? 'mr-IN' : 'en-IN';
    rec.interimResults = false;
    setListeningMic(true);
    rec.onresult = (ev) => {
      const heard = ev.results[0][0].transcript;
      setListeningMic(false);
      setCustomPhrase(heard);
      onCovertSOS({
        method: `Live Mic Voice SOS (${voiceLang.toUpperCase()})`,
        phrase: heard,
        confidence: 96.5,
      });
    };
    rec.onerror = () => setListeningMic(false);
    rec.onend = () => setListeningMic(false);
    rec.start();
  };

  const handlePinAction = () => {
    if (pinInput === user.duressPin) {
      setPinInput('');
      setPinFeedback('Duress PIN entered — silently alerting all 3 contacts.');
      onCovertSOS({ method: 'Duress PIN', phrase: 'Silent Duress Code', confidence: 100 });
      return;
    }
    if (pinInput === user.normalPin) {
      setPinInput('');
      setRemainingSec((s) => s + 600);
      setPinFeedback('Normal PIN verified — +10 min added to countdown.');
      onExtendTrip(10);
      return;
    }
    setPinFeedback('Incorrect PIN.');
  };

  const formatMMSS = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activePhrase = customPhrase.trim() || selectedPhraseText;
  const phrasesForLang = VOICE_PHRASES_BY_LANG[voiceLang] || VOICE_PHRASES_BY_LANG.en;

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-block rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-0.5 text-[11px] font-semibold text-[#2e4734]">
          Journey Shield
        </span>
        <h1 className="mt-1 font-serif-display text-[26px] font-bold text-[#18231b]">
          Travel Plan &amp; Live Check-In Timer
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-5 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-6">
          {activeTrip ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-bold text-[#2e4734]">
                    Live Server-Backed Timer · {escalationState}
                  </span>
                  <h2 className="mt-1.5 font-serif-display text-lg font-bold text-[#18231b]">
                    {activeTrip.originName} → {activeTrip.destName}
                  </h2>
                </div>
              </div>

              {/* 3 Countdown Tiles */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3 text-center">
                  <span className="block text-[10px] font-semibold text-[#4f6152]">
                    Arrival Check-In
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[#18231b]">
                    {formatMMSS(remainingSec)}
                  </span>
                  <span className="text-[10px] text-[#4f6152]">{activeTrip.arrivalClock}</span>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3 text-center">
                  <span className="block text-[10px] font-semibold text-[#4f6152]">
                    Contact 1 Alert
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-amber-700">
                    +{activeTrip.firstDelayMin}m
                  </span>
                  <span className="text-[10px] text-[#4f6152]">{activeTrip.firstClock}</span>
                </div>
                <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3 text-center">
                  <span className="block text-[10px] font-semibold text-[#4f6152]">Alert All 3</span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[#c63636]">
                    +{activeTrip.allDelayMin}m
                  </span>
                  <span className="text-[10px] text-[#4f6152]">{activeTrip.allClock}</span>
                </div>
              </div>

              {/* Voice SOS Listener */}
              <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#18231b]">
                    Voice SOS Listener ({voiceLang.toUpperCase()})
                  </span>
                  <span className="text-[11px] font-medium text-[#4f6152]">
                    {listeningMic ? 'Listening...' : 'Mic idle'}
                  </span>
                </div>
                <p className="text-xs text-[#2e4734]">
                  Trigger ({voiceLang.toUpperCase()}): &ldquo;{activeTrip.phrase}&rdquo;
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleStartMic}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#2e4734] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    Start Mic
                  </button>
                  <button
                    type="button"
                    onClick={() => autoTypePhrase(activeTrip.phrase, false)}
                    className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b]"
                  >
                    Voice Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => autoTypePhrase(activeTrip.phrase, true)}
                    className="rounded-xl border border-[#d5ded5] bg-white px-3 py-1.5 text-xs font-semibold text-[#18231b]"
                  >
                    Simulate Phrase
                  </button>
                </div>
              </div>

              {/* Instant One-Tap SOS + ERSS 112 (NO Hold-for-SOS, NO Fake Call!) */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => onInstantSOS('Instant One-Tap SOS')}
                  className="sm:col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-[#c63636] py-3.5 text-xs font-bold text-white shadow-md hover:bg-[#ab2b2b] active:scale-95"
                >
                  <AlertTriangle className="h-4 w-4" />
                  TAP SOS NOW — Alert All 3 Contacts
                </button>
                <a
                  href="tel:112"
                  onClick={(e) => {
                    if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                      e.preventDefault();
                      onInstantSOS('ERSS 112 Direct Dispatch');
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#2e4734] py-3.5 text-xs font-bold text-white hover:bg-[#233828]"
                >
                  <PhoneCall className="h-4 w-4" />
                  ERSS 112
                </a>
              </div>

              {/* Normal / Duress PIN check-in */}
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
                  className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3.5 py-2 text-xs font-bold text-[#18231b]"
                >
                  +10 Min (PIN)
                </button>
              </div>
              {pinFeedback && <p className="text-xs font-medium text-[#2e4734]">{pinFeedback}</p>}

              {/* Primary Journey Action Buttons (NO Fake Call!) */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onEndTripSafe}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2e4734] px-4 py-2 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  I Arrived Safely
                </button>
                <button
                  type="button"
                  onClick={onOpenCalculator}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs font-semibold text-[#18231b]"
                >
                  <Calculator className="h-3.5 w-3.5 text-[#2e4734]" />
                  Calculator Disguise
                </button>
                <button
                  type="button"
                  onClick={onGoToSafeSpots}
                  className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-2 text-xs font-semibold text-[#18231b]"
                >
                  Safe Spots
                </button>
                <button
                  type="button"
                  onClick={onStopAndWipeTrip}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f2c4c4] bg-[#fdf2f2] px-3 py-2 text-xs font-semibold text-[#c63636]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Stop &amp; Wipe Data
                </button>
              </div>

              {/* Expandable Hackathon Demo Controls */}
              <div className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7]">
                <button
                  type="button"
                  onClick={() => setShowDemoControls((v) => !v)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-bold text-[#18231b]"
                >
                  <span>Hackathon Demo Controls (Simulate GPS, Battery &amp; Escalation)</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#4f6152] transition ${
                      showDemoControls ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {showDemoControls && (
                  <div className="space-y-2 border-t border-[#dce4dc] p-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onAdvanceGPS(origin, destination)}
                        className="rounded-lg border border-[#d5ded5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18231b]"
                      >
                        Advance GPS Along Route
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onToggleSmartSignal('drift');
                          onToggleSmartSignal('longStop');
                        }}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900"
                      >
                        Simulate Route Drift + Stop
                      </button>
                      <button
                        type="button"
                        onClick={onSimulateLowBattery}
                        className="rounded-lg border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-1.5 text-[11px] font-semibold text-[#2e4734]"
                      >
                        Simulate 14% Battery Alert
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRemainingSec((s) => Math.max(0, s - 600));
                          onSimulateStage('first_delay');
                        }}
                        className="rounded-lg border border-[#f2c4c4] bg-[#fdf2f2] px-2.5 py-1.5 text-[11px] font-semibold text-[#c63636]"
                      >
                        Fast-Forward +10 Min
                      </button>
                    </div>
                    {smartSignals.drift && smartSignals.longStop && (
                      <p className="text-[11px] font-semibold text-amber-800">
                        2-signal Smart Journey alert triggered: private safety check sent.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* 1. Route & Safety Check */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
                    1. Route &amp; Safety Check
                  </h2>
                  <select
                    value={selectedPresetRoute}
                    onChange={(e) => handlePresetRouteChange(e.target.value)}
                    className="rounded-xl border border-[#cde0ce] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18231b]"
                  >
                    <option value="">Quick Demo Routes…</option>
                    {PUNE_PRESET_ROUTES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <datalist id="pune-landmarks">
                  {PUNE_LANDMARKS.map((l) => (
                    <option key={l.id} value={l.name} />
                  ))}
                </datalist>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Origin
                    </label>
                    <div className="relative">
                      <input
                        list="pune-landmarks"
                        value={origin.name}
                        onChange={(e) => handleLandmarkTextChange('origin', e.target.value)}
                        placeholder="Type landmark or click map"
                        className="w-full rounded-xl border border-[#d5ded5] bg-white py-2.5 pl-3.5 pr-8 text-sm text-[#18231b]"
                      />
                      {origin.name && (
                        <button
                          type="button"
                          title="Clear origin to choose another landmark"
                          onClick={() => handleLandmarkTextChange('origin', '')}
                          className="absolute right-2.5 top-2.5 rounded px-1 text-xs font-bold text-[#6c7d6f] hover:text-[#18231b]"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Destination
                    </label>
                    <div className="relative">
                      <input
                        list="pune-landmarks"
                        value={destination.name}
                        onChange={(e) => handleLandmarkTextChange('destination', e.target.value)}
                        placeholder="Type landmark or click map"
                        className="w-full rounded-xl border border-[#d5ded5] bg-white py-2.5 pl-3.5 pr-8 text-sm text-[#18231b]"
                      />
                      {destination.name && (
                        <button
                          type="button"
                          title="Clear destination to choose another landmark"
                          onClick={() => handleLandmarkTextChange('destination', '')}
                          className="absolute right-2.5 top-2.5 rounded px-1 text-xs font-bold text-[#6c7d6f] hover:text-[#18231b]"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPickMode((m) => (m === 'origin' ? null : 'origin'))}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      pickMode === 'origin'
                        ? 'border-[#2e4734] bg-[#2e4734] text-white'
                        : 'border-[#cde0ce] bg-[#eaf1ea] text-[#18231b]'
                    }`}
                  >
                    {pickMode === 'origin' ? 'Click Map for Origin…' : 'Pick Origin on Map'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPickMode((m) => (m === 'destination' ? null : 'destination'))
                    }
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      pickMode === 'destination'
                        ? 'border-[#2e4734] bg-[#2e4734] text-white'
                        : 'border-[#cde0ce] bg-[#eaf1ea] text-[#18231b]'
                    }`}
                  >
                    {pickMode === 'destination'
                      ? 'Click Map for Destination…'
                      : 'Pick Destination on Map'}
                  </button>
                  <button
                    type="button"
                    onClick={handleUseMyGPS}
                    className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b] hover:bg-[#dce8dc]"
                  >
                    Use My GPS
                  </button>
                </div>

                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                    corridor.tone === 'amber'
                      ? 'border-amber-300 bg-amber-50'
                      : corridor.tone === 'emerald'
                        ? 'border-[#cfe0d0] bg-[#edf3ed]'
                        : 'border-[#dce4dc] bg-[#f8faf7]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#18231b]">
                      <ShieldCheck className="h-4 w-4 text-[#2e4734]" />
                      {corridor.status}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#354839]">{corridor.summary}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#c7d9c8] bg-white px-3 py-1 text-xs font-bold text-[#18231b]">
                    {corridor.distanceLabel}
                  </span>
                </div>
              </div>

              {/* 2. Arrival Time & Escalation Window */}
              <div className="space-y-3 border-t border-[#e5ece5] pt-4">
                <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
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
                      onChange={(e) => setTripDurationMin(Math.max(5, Number(e.target.value) || 20))}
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
                    {TIMING_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedTimingId(p.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          selectedTimingId === p.id
                            ? 'border-[#2e4734] bg-[#2e4734] text-white'
                            : 'border-[#d5ded5] bg-[#f7f9f6] text-[#18231b] hover:bg-[#eaf1ea]'
                        }`}
                      >
                        {p.id === 'custom'
                          ? 'Custom (2–60m)'
                          : `${p.label} (${p.firstDelayMin}m / ${p.allDelayMin}m)`}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedTimingId === 'custom' && (
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#dce4dc] bg-[#f7f9f6] p-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#18231b]">
                        First Contact Delay (2–59 min)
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
                        Alert Everyone Delay (min)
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
                <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
                  3. Voice SOS Phrase &amp; Private Trip Details
                </h2>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Voice SOS Language
                    </label>
                    <select
                      value={voiceLang}
                      onChange={(e) => {
                        const lang = e.target.value;
                        setVoiceLang(lang);
                        onUpdateVoiceLanguage?.(lang);
                        const first = VOICE_PHRASES_BY_LANG[lang]?.[0];
                        if (first) autoTypePhrase(first.text, false);
                      }}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    >
                      {VOICE_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.label} ({l.native})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Random / Innocuous SOS Phrase
                    </label>
                    <select
                      value={selectedPhraseText}
                      onChange={(e) => autoTypePhrase(e.target.value, false)}
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    >
                      {phrasesForLang.map((p) => (
                        <option key={p.id} value={p.text}>
                          {p.text} — ({p.hint})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick clickable English & Hindi innocuous phrase pills that auto-type */}
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => autoTypePhrase("Yes, I'll bring in yoghurt", false)}
                    className="rounded-xl border border-[#cde0ce] bg-[#f7f9f6] px-3 py-2 text-left text-xs text-[#18231b] hover:bg-[#eaf1ea]"
                  >
                    <span className="block text-[10px] font-semibold text-[#4f6152]">
                      English Cover Phrase (Auto-type)
                    </span>
                    &ldquo;Yes, I&apos;ll bring in yoghurt&rdquo;
                  </button>
                  <button
                    type="button"
                    onClick={() => autoTypePhrase('हाँ, मैं दही ले आऊँगा', false)}
                    className="rounded-xl border border-[#cde0ce] bg-[#f7f9f6] px-3 py-2 text-left text-xs text-[#18231b] hover:bg-[#eaf1ea]"
                  >
                    <span className="block text-[10px] font-semibold text-[#4f6152]">
                      हिन्दी Cover Phrase (Auto-type)
                    </span>
                    &ldquo;हाँ, मैं दही ले आऊँगा&rdquo;
                  </button>
                </div>

                <div className="relative">
                  <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                    Or Custom Secret Phrase (auto-filled when chosen above)
                  </label>
                  <input
                    type="text"
                    value={customPhrase}
                    onChange={(e) => setCustomPhrase(e.target.value)}
                    placeholder="e.g. Tell Mom the basil plant needs water"
                    className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                  />
                  {isAutoTyping && (
                    <span className="absolute right-3 bottom-2 flex items-center gap-1 text-[10px] font-bold text-[#2e4734]">
                      <Sparkles className="h-3 w-3 animate-spin" />
                      Auto-typing...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Private Vehicle Plate (only 3 contacts see)
                    </label>
                    <input
                      type="text"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                      placeholder="Optional — e.g. MH 12 XX 0000"
                      className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231b]">
                      Private Cab/Ticket Photo (optional)
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#3b4c3f]">
                      <span className="rounded border border-[#cfd9cf] bg-[#edf3ed] px-2 py-0.5 font-semibold text-[#18231b]">
                        Choose file
                      </span>
                      <span className="truncate">{photoName || 'No file chosen'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setPhotoName(f.name);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onStartTrip({
                      originName: origin.name,
                      destName: destination.name,
                      origin,
                      destination,
                      durationMin: tripDurationMin,
                      firstDelayMin: activeTiming.firstDelayMin,
                      allDelayMin: activeTiming.allDelayMin,
                      arrivalClock: clockPreview.arrival,
                      firstClock: clockPreview.firstAlert,
                      allClock: clockPreview.allAlert,
                      phrase: activePhrase,
                      plateNumber: plateNumber.trim(),
                      photoName,
                      shareToken: `SS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
                    })
                  }
                  className="w-full rounded-xl bg-[#2e4734] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#233828]"
                >
                  Start Protected Journey
                </button>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Pune OpenStreetMap + Nearest Help Spot & 24h Safe Places */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenMapConfig}
                className="text-left text-xs text-[#4f6152] hover:text-[#18231b]"
              >
                {mapMode === 'google'
                  ? 'Google Maps key configured (OpenStreetMap backup ready)'
                  : 'OpenStreetMap preview (click "OSM Fallback" above to add Google Maps key)'}
              </button>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#2e4734]">
                  Device Status: Online
                </span>
                {activeTrip && (
                  <span className="rounded-full bg-[#2e4734] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Battery: {batteryLevel}%
                  </span>
                )}
              </div>
            </div>

            <PuneLeafletMap
              origin={origin}
              destination={destination}
              safeSpots={sortedSafeSpots}
              reports={reports}
              pickMode={pickMode}
              onMapClick={handleMapClick}
              focusPoint={focusPoint}
              heightClass="h-72"
            />
          </div>

          {/* Nearest Help Spot & 24h Safe Places */}
          <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
                Nearest Help Spot &amp; 24h Safe Places
              </h2>
              <span className="rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#233828]">
                24h Medicals &amp; Lit Kiosks
              </span>
            </div>

            {closestSpot && (
              <div className="rounded-2xl border border-[#cfe0d0] bg-[#e9f1e9] p-4">
                <span className="inline-block rounded-full bg-[#2e4734] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  CLOSEST SAFE SPOT · {closestSpot.distKm.toFixed(1)} KM
                </span>
                <h3 className="mt-2 font-serif-display text-base font-bold text-[#18231b]">
                  {closestSpot.name}
                </h3>
                <p className="mt-1 text-xs text-[#354839]">
                  {closestSpot.type} · {closestSpot.open} — {closestSpot.note}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setFocusPoint({ lat: closestSpot.lat, lng: closestSpot.lng, zoom: 16 })
                  }
                  className="mt-3 rounded-xl bg-[#2e4734] px-4 py-2 text-xs font-semibold text-white hover:bg-[#233828]"
                >
                  Show on Map
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {sortedSafeSpots.slice(0, 3).map((sp, idx) => (
                <div
                  key={sp.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dce4dc] bg-white p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-[#18231b]">
                      {idx + 1}. {sp.name}
                    </div>
                    <div className="mt-1 text-[11px] text-[#4f6152]">
                      {sp.type} · {sp.distKm.toFixed(1)} km
                    </div>
                    <div className="text-[11px] text-[#4f6152]">{sp.open}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFocusPoint({ lat: sp.lat, lng: sp.lng, zoom: 16 })}
                    className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#18231b]"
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
