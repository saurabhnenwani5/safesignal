import { useState } from 'react';
import {
  ThumbsUp,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Lock,
  AlertOctagon,
} from 'lucide-react';

const CATEGORIES = [
  'Dark Street / Broken Lights',
  'Cab / Auto Behaviour',
  'Suspicious Loitering',
  'Infrastructure Hazard',
];

export default function CommunityTab({
  reports,
  onAddReport,
  onCorroborate,
  onMarkClear,
  onVerifyTrusted,
}) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [recentTimestamps, setRecentTimestamps] = useState([]);
  const [burstNotice, setBurstNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setBurstNotice('');

    const now = Date.now();
    const recent = recentTimestamps.filter((t) => now - t < 60000);
    if (recent.length >= 3) {
      setBurstNotice(
        'Anti-abuse burst guard active: unusual reporting rate detected. Please wait briefly.'
      );
      return;
    }

    if (!area.trim() || !description.trim()) {
      setBurstNotice('Please enter the Vashi sector/landmark and observation.');
      return;
    }

    const sanitizedDesc = description.replace(
      /\b[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}\b/gi,
      '[PLATE REDACTED FOR PRIVACY]'
    );

    onAddReport({
      id: `rep-${now}`,
      category,
      area: area.trim(),
      description: sanitizedDesc,
      severity,
      ageMinutes: 0,
      sameHereCount: 1,
      looksClearCount: 0,
      verification: 'Unverified',
      distanceMeters: 280,
      status: 'Active',
      lat: 19.0725 + (Math.random() - 0.5) * 0.006,
      lng: 72.9965 + (Math.random() - 0.5) * 0.006,
    });

    setRecentTimestamps([...recent, now]);
    setArea('');
    setDescription('');
  };

  return (
    <div className="space-y-5">
      <h1 className="font-serif-display text-2xl font-bold text-[#18231b]">
        Vashi Community Safety Reports
      </h1>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-3xl border border-[#dce4dc] bg-white/95 p-5 shadow-lg backdrop-blur-md lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-lg font-bold text-[#18231b]">
              Report a Safety Concern
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[10px] font-semibold text-[#2e4734]">
              <Lock className="h-3 w-3" />
              No Public Plates
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
            >
              <option value="Low">Low Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="High">High Severity</option>
            </select>
          </div>

          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Vashi Area / Sector (e.g. Sector 9A Lane, Vashi Plaza)"
            className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2.5 text-xs text-[#18231b]"
          />

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe safety concern (vehicle plates are redacted automatically)..."
            className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b]"
          />

          {burstNotice && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
              <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{burstNotice}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#2e4734] py-3 text-xs font-bold text-white hover:bg-[#233828]"
          >
            Submit Anonymous Report
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {reports.map((rep) => {
            const isCleared = rep.status === 'Cleared';
            return (
              <div
                key={rep.id}
                className={`rounded-3xl border p-4 shadow-sm backdrop-blur-md ${
                  isCleared
                    ? 'border-[#cfe0d0] bg-[#eef5ee]/95 opacity-85'
                    : 'border-[#dce4dc] bg-white/95'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#18231b]">{rep.area}</span>
                    <span className="rounded-full bg-[#f3f6f2] px-2.5 py-0.5 text-[10px] font-semibold text-[#3b4c3f]">
                      {rep.category}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#5c6d5f]">
                    <Clock className="h-3 w-3" />
                    {rep.ageMinutes === 0 ? 'Just now' : `${rep.ageMinutes}m ago`}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-2.5 py-0.5 text-[10px] font-semibold text-[#2e4734]">
                    <ShieldCheck className="h-3 w-3" />
                    {rep.verification}
                  </span>
                  {isCleared && (
                    <span className="rounded-full bg-[#2e4734] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      Area Declared Clear
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs text-[#354839]">{rep.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCorroborate(rep.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#d5ded5] bg-[#f7f9f6] px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#eaf1ea]"
                  >
                    <ThumbsUp className="h-3 w-3 text-[#2e4734]" />
                    Same here ({rep.sameHereCount})
                  </button>

                  <button
                    type="button"
                    onClick={() => onMarkClear(rep.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#d5ded5] bg-[#f7f9f6] px-3 py-1 text-[11px] font-semibold text-[#18231b] hover:bg-[#eaf1ea]"
                  >
                    <CheckCircle2 className="h-3 w-3 text-[#2e4734]" />
                    Looks clear now ({rep.looksClearCount})
                  </button>

                  {rep.verification === 'Unverified' && (
                    <button
                      type="button"
                      onClick={() => onVerifyTrusted(rep.id)}
                      className="ml-auto rounded-full border border-[#cde0ce] bg-[#eaf1ea] px-3 py-1 text-[10px] font-bold text-[#2e4734]"
                    >
                      NGO / Campus Verify
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
