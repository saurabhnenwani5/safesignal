import { useMemo, useState } from 'react';
import {
  ThumbsUp,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  AlertOctagon,
} from 'lucide-react';
import PuneLeafletMap from './PuneLeafletMap';
import { PUNE_CENTER, haversineKm } from '../data/mockData';

const CATEGORIES = [
  'Dark Street',
  'Cab / Auto Concern',
  'Unsafe Area',
  'Infrastructure',
  'Verified Safe Corridor',
];

const SAFE_SPOT_TYPES = [
  '24h Medical / Pharmacy',
  '24h Lit Fuel / Cafe',
  '24h Hospital',
  'Staffed Security Booth',
];

export default function CommunityTab({
  reports,
  safeSpots,
  onAddReport,
  onAddSafeSpot,
  onCorroborate,
  onMarkClear,
  onToggleVerify,
}) {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [moderatorMode, setModeratorMode] = useState(false);
  const [formMode, setFormMode] = useState('report'); // 'report' | 'safespot'
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [nearestRef, setNearestRef] = useState({ lat: PUNE_CENTER[0], lng: PUNE_CENTER[1] });
  const [pickMode, setPickMode] = useState('nearest'); // 'nearest' | 'report'
  const [pinnedCoords, setPinnedCoords] = useState(null);
  const [focusPoint, setFocusPoint] = useState(null);

  // Report form
  const [repCategory, setRepCategory] = useState(CATEGORIES[0]);
  const [repSeverity, setRepSeverity] = useState('Medium');
  const [repTitle, setRepTitle] = useState('');
  const [repDetails, setRepDetails] = useState('');
  const [burstNotice, setBurstNotice] = useState('');
  const [recentTimestamps, setRecentTimestamps] = useState([]);

  // Safe Spot form
  const [spotType, setSpotType] = useState(SAFE_SPOT_TYPES[0]);
  const [spotHours, setSpotHours] = useState('Open 24 Hours');
  const [spotName, setSpotName] = useState('');
  const [spotNote, setSpotNote] = useState('');

  const closestSpot = useMemo(() => {
    const list = [...safeSpots].map((s) => ({
      ...s,
      distKm: haversineKm(nearestRef.lat, nearestRef.lng, s.lat, s.lng),
    }));
    list.sort((a, b) => a.distKm - b.distKm);
    return list[0];
  }, [safeSpots, nearestRef]);

  const filteredReports = useMemo(() => {
    if (categoryFilter === 'All') return reports;
    return reports.filter((r) => r.category === categoryFilter);
  }, [reports, categoryFilter]);

  const handleMapClick = ({ lat, lng }) => {
    if (pickMode === 'report') {
      setPinnedCoords({ lat, lng });
      setPickMode('nearest');
    } else {
      setNearestRef({ lat, lng });
      setFocusPoint({ lat, lng, zoom: 14 });
    }
  };

  const handleUseMyGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setNearestRef(coords);
          setFocusPoint({ ...coords, zoom: 15 });
        },
        () => {
          setNearestRef({ lat: PUNE_CENTER[0], lng: PUNE_CENTER[1] });
          setFocusPoint({ lat: PUNE_CENTER[0], lng: PUNE_CENTER[1], zoom: 14 });
        }
      );
    }
  };

  const handlePostReport = (e) => {
    e.preventDefault();
    setBurstNotice('');
    const now = Date.now();
    const recent = recentTimestamps.filter((t) => now - t < 60000);
    if (recent.length >= 3) {
      setBurstNotice('Spam burst guard active: wait briefly before posting another report.');
      return;
    }
    if (!repTitle.trim() || !repDetails.trim()) {
      setBurstNotice('Please enter a short title and safety details.');
      return;
    }
    const cleanDetails = repDetails.replace(
      /\b[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}\b/gi,
      '[PLATE REDACTED]'
    );
    const pt = pinnedCoords || {
      lat: PUNE_CENTER[0] + (Math.random() - 0.5) * 0.012,
      lng: PUNE_CENTER[1] + (Math.random() - 0.5) * 0.012,
    };

    onAddReport({
      id: `rep-${now}`,
      title: repTitle.trim(),
      category: repCategory,
      severity: repSeverity,
      description: cleanDetails,
      ageLabel: 'Just now',
      sameHereCount: 1,
      looksClearCount: 0,
      verification: 'unverified',
      status: 'Active',
      lat: pt.lat,
      lng: pt.lng,
    });
    setRecentTimestamps([...recent, now]);
    setRepTitle('');
    setRepDetails('');
    setPinnedCoords(null);
  };

  const handlePostSafeSpot = (e) => {
    e.preventDefault();
    if (!spotName.trim()) return;
    const pt = pinnedCoords || {
      lat: PUNE_CENTER[0] + (Math.random() - 0.5) * 0.01,
      lng: PUNE_CENTER[1] + (Math.random() - 0.5) * 0.01,
    };
    onAddSafeSpot({
      id: `sp-${Date.now()}`,
      name: spotName.trim(),
      type: spotType,
      open: spotHours.trim() || 'Open 24 Hours',
      note: spotNote.trim() || 'Community-added 24h safe spot.',
      lat: pt.lat,
      lng: pt.lng,
      phone: '112',
    });
    setSpotName('');
    setSpotNote('');
    setPinnedCoords(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-0.5 text-[11px] font-semibold text-[#2e4734]">
            Community Intelligence &amp; 24h Shelters
          </span>
          <h1 className="mt-1 font-serif-display text-2xl font-bold text-[#18231b]">
            Safety Reports &amp; Nearest Help Spots
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#dce4dc] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#18231b]">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={(e) => setShowHeatmap(e.target.checked)}
              className="rounded border-[#b9c7ba] text-[#2e4734]"
            />
            Aggregated Heatmap
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={moderatorMode}
              onChange={(e) => setModeratorMode(e.target.checked)}
              className="rounded border-[#b9c7ba] text-[#2e4734]"
            />
            Moderator Verification Mode
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Nearest Help Spot + Report / Safe Spot Form */}
        <div className="space-y-4 lg:col-span-5">
          {/* Nearest Help Spot Finder */}
          <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-base font-bold text-[#18231b]">
                Nearest Help Spot
              </h2>
              <button
                type="button"
                onClick={handleUseMyGPS}
                className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[11px] font-semibold text-[#18231b]"
              >
                Use My GPS
              </button>
            </div>
            <p className="text-xs text-[#4f6152]">
              Click anywhere on the Pune map to find the closest 24-hour medical, lit station, or
              safe booth near a dark road.
            </p>
            {closestSpot && (
              <div className="rounded-2xl border border-[#cfe0d0] bg-[#edf3ed] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#18231b]">{closestSpot.name}</span>
                  <span className="rounded-full bg-[#2e4734] px-2 py-0.5 text-[10px] font-bold text-white">
                    {closestSpot.distKm.toFixed(1)} km
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#354839]">
                  {closestSpot.type} · {closestSpot.open} — {closestSpot.note}
                </p>
              </div>
            )}
          </div>

          {/* Dual-Mode Form */}
          <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="grid grid-cols-2 rounded-2xl bg-[#f3f6f2] p-1">
              <button
                type="button"
                onClick={() => setFormMode('report')}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  formMode === 'report' ? 'bg-white text-[#18231b] shadow-xs' : 'text-[#4f6152]'
                }`}
              >
                Report Unsafe Spot
              </button>
              <button
                type="button"
                onClick={() => setFormMode('safespot')}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  formMode === 'safespot' ? 'bg-white text-[#18231b] shadow-xs' : 'text-[#4f6152]'
                }`}
              >
                Add 24h Safe Spot
              </button>
            </div>

            {formMode === 'report' ? (
              <form onSubmit={handlePostReport} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={repCategory}
                    onChange={(e) => setRepCategory(e.target.value)}
                    className="rounded-xl border border-[#d5ded5] bg-white px-2.5 py-2 text-xs text-[#18231b]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={repSeverity}
                    onChange={(e) => setRepSeverity(e.target.value)}
                    className="rounded-xl border border-[#d5ded5] bg-white px-2.5 py-2 text-xs text-[#18231b]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={repTitle}
                  onChange={(e) => setRepTitle(e.target.value)}
                  placeholder="Short Title"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                />
                <textarea
                  rows={2}
                  value={repDetails}
                  onChange={(e) => setRepDetails(e.target.value)}
                  placeholder="Details (vehicle license plates are blocked)"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                />

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPickMode('report')}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      pickMode === 'report'
                        ? 'border-[#2e4734] bg-[#2e4734] text-white'
                        : 'border-[#cde0ce] bg-[#eaf1ea] text-[#18231b]'
                    }`}
                  >
                    {pickMode === 'report' ? 'Click Map Now…' : 'Click Map to Pin'}
                  </button>
                  <span className="text-[11px] text-[#4f6152]">
                    {pinnedCoords
                      ? `${pinnedCoords.lat.toFixed(4)}, ${pinnedCoords.lng.toFixed(4)}`
                      : 'Using Pune center'}
                  </span>
                </div>

                {burstNotice && (
                  <div className="flex items-start gap-1.5 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
                    <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{burstNotice}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#2e4734] py-2.5 text-xs font-bold text-white hover:bg-[#233828]"
                >
                  Post Anonymous Report
                </button>
              </form>
            ) : (
              <form onSubmit={handlePostSafeSpot} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={spotType}
                    onChange={(e) => setSpotType(e.target.value)}
                    className="rounded-xl border border-[#d5ded5] bg-white px-2.5 py-2 text-xs text-[#18231b]"
                  >
                    {SAFE_SPOT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={spotHours}
                    onChange={(e) => setSpotHours(e.target.value)}
                    placeholder="Open 24 Hours"
                    className="rounded-xl border border-[#d5ded5] bg-white px-2.5 py-2 text-xs text-[#18231b]"
                  />
                </div>
                <input
                  type="text"
                  value={spotName}
                  onChange={(e) => setSpotName(e.target.value)}
                  placeholder="Place Name"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                />
                <input
                  type="text"
                  value={spotNote}
                  onChange={(e) => setSpotNote(e.target.value)}
                  placeholder="Safety Note (lighting, staff, CCTV)"
                  className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
                />
                <button
                  type="button"
                  onClick={() => setPickMode('report')}
                  className="rounded-xl border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1.5 text-xs font-semibold text-[#18231b]"
                >
                  Click Map to Pin Spot
                </button>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#2e4734] py-2.5 text-xs font-bold text-white hover:bg-[#233828]"
                >
                  Add Safe Spot to Map
                </button>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT: Interactive Pune Map + Recent Local Reports */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <PuneLeafletMap
              safeSpots={safeSpots}
              reports={filteredReports}
              showHeatmap={showHeatmap}
              pickMode={pickMode}
              onMapClick={handleMapClick}
              focusPoint={focusPoint}
              heightClass="h-72"
            />
            <p className="mt-2 text-[11px] text-[#4f6152]">
              Green stars = 24h Safe Spots · Pins = Reports (click map to update Nearest Help Spot)
              · {filteredReports.length} reports
            </p>
          </div>

          <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
                Recent Local Reports
              </h2>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18231b]"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              {filteredReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#18231b]">{rep.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#4f6152]">
                        {rep.category} · {rep.ageLabel} ·{' '}
                        <span
                          className={`font-semibold ${
                            rep.verification === 'verified'
                              ? 'text-[#2e4734]'
                              : rep.verification === 'cleared'
                                ? 'text-slate-500'
                                : 'text-amber-700'
                          }`}
                        >
                          {rep.verification}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFocusPoint({ lat: rep.lat, lng: rep.lng, zoom: 16 })}
                      className="inline-flex items-center gap-1 rounded-full border border-[#cde0ce] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#18231b]"
                    >
                      <MapPin className="h-3 w-3 text-[#2e4734]" />
                      Map
                    </button>
                  </div>

                  <p className="mt-1.5 text-xs text-[#354839]">{rep.description}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onCorroborate(rep.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d5ded5] bg-white px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#eaf1ea]"
                    >
                      <ThumbsUp className="h-3 w-3 text-[#2e4734]" />
                      Same here ({rep.sameHereCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkClear(rep.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#d5ded5] bg-white px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#eaf1ea]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#2e4734]" />
                      Looks clear now ({rep.looksClearCount})
                    </button>

                    {moderatorMode && (
                      <button
                        type="button"
                        onClick={() => onToggleVerify(rep.id)}
                        className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#2e4734] px-3 py-1 text-[11px] font-semibold text-white"
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {rep.verification === 'verified' ? 'Unverify' : 'Verify Report'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
