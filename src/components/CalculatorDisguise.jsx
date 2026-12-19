import { useState } from 'react';

export default function CalculatorDisguise({
  normalPin,
  duressPin,
  onUnlockNormal,
  onTriggerDuress,
}) {
  const [display, setDisplay] = useState('0');
  const [showHint, setShowHint] = useState(false);
  const [decoyWiped, setDecoyWiped] = useState(false);

  const handlePress = (val) => {
    if (decoyWiped) setDecoyWiped(false);
    if (val === 'AC') {
      setDisplay('0');
      return;
    }
    if (val === '+/-') {
      setDisplay((prev) =>
        prev === '0' ? '0' : prev.startsWith('-') ? prev.slice(1) : `-${prev}`
      );
      return;
    }
    if (val === '=') {
      if (display === normalPin) {
        onUnlockNormal();
        return;
      }
      if (display === duressPin) {
        setDisplay('0');
        setDecoyWiped(true);
        onTriggerDuress();
        return;
      }
      try {
        const sanitized = display.replace(/×/g, '*').replace(/÷/g, '/');
        if (/^[0-9+\-*/.%() ]+$/.test(sanitized)) {
          // eslint-disable-next-line no-new-func
          const result = Function(`"use strict"; return (${sanitized})`)();
          setDisplay(String(Number.isFinite(result) ? Number(result.toFixed(6)) : 'Error'));
        } else {
          setDisplay('Error');
        }
      } catch {
        setDisplay('Error');
      }
      return;
    }

    setDisplay((prev) => (prev === '0' || prev === 'Error' ? val : `${prev}${val}`));
  };

  const rows = [
    ['AC', '+/-', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
  ];

  return (
    <div className="mx-auto flex min-h-[580px] max-w-sm flex-col justify-between rounded-3xl border border-[#2f3b31] bg-[#1a221b] p-5 text-white shadow-2xl">
      {/* Top Bar matching dark forest calculator screenshot */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#9fb1a1]">Standard</span>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          title="Calculator PIN help"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2b362c] text-xs font-semibold text-[#c5d4c6] hover:bg-[#364438]"
        >
          ?
        </button>
      </div>

      {showHint && (
        <div className="mt-2 rounded-2xl bg-[#253027] px-3 py-2 text-[11px] text-[#c5d4c6]">
          Normal PIN <span className="font-mono font-bold text-emerald-300">{normalPin}</span> +{' '}
          <code>=</code> unlocks SafeSignal. Duress PIN{' '}
          <span className="font-mono font-bold text-rose-300">{duressPin}</span> + <code>=</code>{' '}
          triggers silent decoy wipe &amp; alerts all 3 contacts.
        </div>
      )}

      {/* Big Display */}
      <div className="my-auto py-8 text-right">
        {decoyWiped && <p className="mb-1 text-[11px] text-[#6d7f70]">Cleared</p>}
        <div className="overflow-x-auto font-mono text-5xl font-bold tracking-tight text-white">
          {display}
        </div>
      </div>

      {/* Keypad Grid matching screenshot */}
      <div className="space-y-2.5">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-4 gap-2.5">
            {row.map((btn) => {
              const isOp = ['÷', '×', '-', '+'].includes(btn);
              const isTop = ['AC', '+/-', '%'].includes(btn);
              return (
                <button
                  key={btn}
                  type="button"
                  onClick={() => handlePress(btn)}
                  className={`flex h-14 items-center justify-center rounded-2xl text-lg font-semibold transition active:scale-95 ${
                    isOp
                      ? 'bg-[#4f6d54] text-white hover:bg-[#5c7e62]'
                      : isTop
                        ? 'bg-[#364238] text-white hover:bg-[#414f43]'
                        : 'bg-[#2a342b] text-white hover:bg-[#344035]'
                  }`}
                >
                  {btn}
                </button>
              );
            })}
          </div>
        ))}

        {/* Bottom row: wide 0 (2 cols), ., = */}
        <div className="grid grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => handlePress('0')}
            className="col-span-2 flex h-14 items-center justify-center rounded-2xl bg-[#2a342b] text-lg font-semibold text-white transition hover:bg-[#344035] active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handlePress('.')}
            className="flex h-14 items-center justify-center rounded-2xl bg-[#2a342b] text-lg font-semibold text-white transition hover:bg-[#344035] active:scale-95"
          >
            .
          </button>
          <button
            type="button"
            onClick={() => handlePress('=')}
            className="flex h-14 items-center justify-center rounded-2xl bg-[#5f7d64] text-lg font-semibold text-white transition hover:bg-[#6d8e72] active:scale-95"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
}
