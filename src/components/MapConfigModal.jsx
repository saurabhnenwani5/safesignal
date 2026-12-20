import { useState } from 'react';
import { X, Map } from 'lucide-react';

export default function MapConfigModal({
  currentKey,
  onApplyGoogleKey,
  onUseOsmFallback,
  onClose,
}) {
  const [apiKeyInput, setApiKeyInput] = useState(currentKey || '');
  const [error, setError] = useState('');

  const handleApply = (e) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setError('Paste a valid Google Maps JavaScript API key, or use OpenStreetMap Fallback.');
      return;
    }
    setError('');
    onApplyGoogleKey(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101812]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-[#dce4dc] bg-white p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf1ea] text-[#2e4734]">
              <Map className="h-4 w-4" />
            </div>
            <h2 className="font-serif-display text-xl font-bold text-[#18231b]">
              Google Maps API Configuration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#d5ded5] bg-[#f8faf7] p-2 text-[#18231b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#4f6152]">
          SafeSignal supports Google Maps JS API &amp; Places Autocomplete. Paste your API key below
          (or set <code className="rounded bg-[#f3f6f2] px-1 py-0.5">GOOGLE_MAPS_API_KEY</code> in{' '}
          <code className="rounded bg-[#f3f6f2] px-1 py-0.5">.env</code>). Without a key,
          OpenStreetMap fallback works automatically.
        </p>

        <form onSubmit={handleApply} className="mt-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#18231b]">
              Google Maps JavaScript API Key
            </label>
            <input
              type="text"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-[#d5ded5] bg-white px-3.5 py-2.5 font-mono text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-[#c63636]">{error}</p>}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#2e4734] py-2.5 text-xs font-bold text-white hover:bg-[#233828]"
            >
              Apply &amp; Load Google Maps
            </button>
            <button
              type="button"
              onClick={onUseOsmFallback}
              className="flex-1 rounded-xl border border-[#cde0ce] bg-[#eaf1ea] py-2.5 text-xs font-bold text-[#18231b] hover:bg-[#dce8dc]"
            >
              Use OpenStreetMap Fallback
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
