import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Layers,
  Sparkles,
  Home,
  Navigation,
} from 'lucide-react';
import VashiLeafletMap from './VashiLeafletMap';
import { VASHI_HOME_PRESETS, buildVashiRoutes } from '../data/mockData';

export default function MapTab({ reports, homeLocation, onChangeHomeLocation }) {
  const [selectedRouteId, setSelectedRouteId] = useState('route-safe');
  const [showHeatmap, setShowHeatmap] = useState(true);

  const routes = useMemo(() => buildVashiRoutes(homeLocation), [homeLocation]);

  const prioritizedAlerts = useMemo(() => {
    const verificationWeight = {
      'Campus Security Verified': 4,
      'NGO Verified': 3,
      'Local Authority': 3,
      'Community Corroborated': 2,
      Unverified: 1,
    };
    const severityWeight = { High: 3, Medium: 2, Low: 1 };

    return [...reports]
      .filter((r) => r.status !== 'Cleared')
      .map((r) => {
        const v = verificationWeight[r.verification] || 1;
        const s = severityWeight[r.severity] || 1;
        const prox = Math.max(0.2, 2 - r.distanceMeters / 1000);
        const priorityScore = Math.round((v * 18 + s * 15 + prox * 12) * 10) / 10;
        return { ...r, priorityScore };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [reports]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#18231b]">
            Vashi Safe Routes &amp; Risk Heatmap
          </h1>
          <p className="text-xs text-[#4f6152]">
            OpenStreetMap bounded to Vashi • Fr. Agnel Polytechnic (Sec 9A) → Home
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHeatmap((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            showHeatmap
              ? 'border-[#2e4734] bg-[#2e4734] text-white'
              : 'border-[#d5ded5] bg-white text-[#18231b]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          {showHeatmap ? 'Heatmap On' : 'Heatmap Off'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md lg:col-span-7">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#d5ded5] bg-[#f8faf7] px-3 py-2 text-xs font-medium text-[#18231b]">
              <Navigation className="h-3.5 w-3.5 shrink-0 text-[#2e4734]" />
              <span className="truncate">From: Fr. Agnel Polytechnic, Sec 9A</span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#d5ded5] bg-white px-2.5 py-1.5">
              <Home className="h-3.5 w-3.5 shrink-0 text-[#2e4734]" />
              <select
                value={homeLocation.id}
                onChange={(e) => {
                  const chosen = VASHI_HOME_PRESETS.find((p) => p.id === e.target.value);
                  if (chosen) onChangeHomeLocation?.(chosen);
                }}
                className="w-full bg-transparent text-xs font-medium text-[#18231b] focus:outline-none"
              >
                {VASHI_HOME_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                {homeLocation.id === 'custom-vashi' && (
                  <option value="custom-vashi">{homeLocation.label}</option>
                )}
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#d5ded5]">
            <VashiLeafletMap
              homeLocation={homeLocation}
              onChangeHomeLocation={onChangeHomeLocation}
              selectedRouteId={selectedRouteId}
              onSelectRouteId={setSelectedRouteId}
              showHeatmap={showHeatmap}
              reports={reports}
              heightClass="h-80"
            />
          </div>

          <p className="text-[11px] text-[#4f6152]">
            Tap anywhere inside Vashi on the map to reposition your Home pin.
          </p>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {/* Route Corridor Cards */}
          <div className="space-y-2.5 rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
              Vashi Route Corridors
            </h2>
            {routes.map((route) => {
              const isSelected = route.id === selectedRouteId;
              const badgeStyle =
                route.tone === 'emerald'
                  ? 'bg-[#eaf1ea] text-[#2e4734] border-[#cde0ce]'
                  : route.tone === 'amber'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200';
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-[#2e4734] bg-[#f4f8f4] shadow-sm'
                      : 'border-[#dce4dc] bg-white hover:bg-[#f8faf7]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#18231b]">{route.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}
                    >
                      {route.tone === 'emerald' && <ShieldCheck className="h-3 w-3" />}
                      {route.tone === 'amber' && <AlertTriangle className="h-3 w-3" />}
                      {route.tone === 'slate' && <HelpCircle className="h-3 w-3" />}
                      {route.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#4f6152]">{route.summary}</p>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-[10px] font-medium text-[#354839]">
                    <span>
                      {route.distance} • ~{route.etaMin} min
                    </span>
                    {route.safetyScore !== null && (
                      <span className="font-bold text-[#2e4734]">AI Score: {route.safetyScore}/100</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Intelligent Alert Prioritization */}
          <div className="rounded-3xl border border-[#dce4dc] bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <h2 className="mb-2.5 flex items-center gap-1.5 font-serif-display text-base font-bold text-[#18231b]">
              <Sparkles className="h-4 w-4 text-[#2e4734]" />
              Vashi Alert Prioritization
            </h2>
            <div className="space-y-2">
              {prioritizedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between gap-2 rounded-2xl border border-[#dce4dc] bg-[#f8faf7] p-2.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-[#18231b]">{alert.area}</span>
                      <span className="rounded-full bg-[#fdf2f2] px-2 py-0.5 text-[10px] font-semibold text-[#c63636]">
                        {alert.severity}
                      </span>
                      <span className="rounded-full bg-[#eaf1ea] px-2 py-0.5 text-[10px] font-semibold text-[#2e4734]">
                        {alert.verification}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#4f6152]">{alert.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block font-mono text-xs font-bold text-[#2e4734]">
                      {alert.priorityScore}
                    </span>
                    <span className="text-[10px] text-[#5c6d5f]">{alert.distanceMeters}m</span>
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
