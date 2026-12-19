import { useEffect, useRef, useState } from 'react';
import { Mic, CheckCircle2, Sparkles } from 'lucide-react';
import { COVERT_PHRASE_PAIRS, VOICE_LANGUAGES } from '../data/mockData';

export default function MultilingualPhraseSOS({
  onCovertSOSTriggered,
  activeLanguage,
  onLanguageChange,
}) {
  const [selectedLang, setSelectedLang] = useState(activeLanguage || 'en');
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [listeningMic, setListeningMic] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const analyzeAndTrigger = (phraseText, pairMeta, langLabel) => {
    setAnalysis({
      detectedLang: langLabel,
      intent: pairMeta.intent,
      confidence: pairMeta.confidence,
      matchedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    onCovertSOSTriggered({
      method: `AI Covert Phrase (${langLabel})`,
      phrase: phraseText,
      confidence: pairMeta.confidence,
    });
  };

  const handleAutoTypePhrase = (pair, langOpt) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedId(`${pair.id}-${langOpt.lang}`);
    setTypedText('');
    setAnalysis(null);
    setIsTyping(true);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(langOpt.text);
      utter.lang = langOpt.lang === 'hi' ? 'hi-IN' : 'en-IN';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }

    const chars = Array.from(langOpt.text);
    let idx = 0;
    timerRef.current = setInterval(() => {
      idx += 1;
      setTypedText(chars.slice(0, idx).join(''));
      if (idx >= chars.length) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setIsTyping(false);
        analyzeAndTrigger(langOpt.text, pair, langOpt.langLabel);
      }
    }, 32);
  };

  const handleDropdownSelect = (val) => {
    if (!val) return;
    const [pairId, langCode] = val.split('|');
    const pair = COVERT_PHRASE_PAIRS.find((p) => p.id === pairId);
    const opt = pair?.options.find((o) => o.lang === langCode);
    if (pair && opt) handleAutoTypePhrase(pair, opt);
  };

  const handleMicListen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const pair = COVERT_PHRASE_PAIRS[0];
      const opt = pair.options.find((o) => o.lang === (selectedLang === 'hi' ? 'hi' : 'en')) || pair.options[0];
      handleAutoTypePhrase(pair, opt);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLang === 'hi' ? 'hi-IN' : selectedLang === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = false;
    setListeningMic(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setTypedText(transcript);
      setListeningMic(false);
      const lower = transcript.toLowerCase();
      const matched =
        lower.includes('yoghurt') ||
        lower.includes('yogurt') ||
        lower.includes('दही') ||
        lower.includes('bread') ||
        lower.includes('ब्रेड');
      if (matched) {
        analyzeAndTrigger(
          transcript,
          { intent: 'COVERT_SOS_IMMEDIATE', confidence: 97.1 },
          selectedLang === 'hi' ? 'हिन्दी (Hindi)' : 'English'
        );
      } else {
        setAnalysis({
          detectedLang: selectedLang.toUpperCase(),
          intent: 'NORMAL_CONVERSATION (No Trigger)',
          confidence: 91.5,
          matchedAt: new Date().toLocaleTimeString(),
        });
      }
    };
    recognition.onerror = () => setListeningMic(false);
    recognition.onend = () => setListeningMic(false);
    recognition.start();
  };

  return (
    <div className="space-y-3">
      {/* Row matching screenshot: Voice SOS Language | Random / Innocuous SOS Phrase */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#18231b]">
            Voice SOS Language
          </label>
          <select
            value={selectedLang}
            onChange={(e) => {
              setSelectedLang(e.target.value);
              onLanguageChange?.(e.target.value);
            }}
            className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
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
            value=""
            onChange={(e) => handleDropdownSelect(e.target.value)}
            className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2 text-xs text-[#18231b] focus:border-[#2e4734] focus:outline-none"
          >
            <option value="">Choose phrase (EN / हिन्दी)...</option>
            {COVERT_PHRASE_PAIRS.map((pair, idx) =>
              pair.options.map((opt) => (
                <option key={`${pair.id}-${opt.lang}`} value={`${pair.id}|${opt.lang}`}>
                  {idx + 1}. [{opt.lang.toUpperCase()}] {opt.text}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Quick 1-Tap Random Phrase Pills (EN & Hindi) */}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {COVERT_PHRASE_PAIRS.map((pair) =>
          pair.options.map((opt) => {
            const active = selectedId === `${pair.id}-${opt.lang}`;
            return (
              <button
                key={`${pair.id}-${opt.lang}`}
                type="button"
                onClick={() => handleAutoTypePhrase(pair, opt)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#2e4734] bg-[#2e4734] text-white'
                    : 'border-[#d5ded5] bg-[#f7f9f6] text-[#18231b] hover:bg-[#eaf1ea]'
                }`}
              >
                <span
                  className={`block text-[10px] font-semibold ${
                    active ? 'text-[#cde0ce]' : 'text-[#4f6152]'
                  }`}
                >
                  {opt.langLabel}
                </span>
                <span className="font-medium">&ldquo;{opt.text}&rdquo;</span>
              </button>
            );
          })
        )}
      </div>

      {/* Auto-Typed Secret Phrase Input + Mic Button */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-xs font-semibold text-[#18231b]">
            Active Covert Phrase (Auto-Typed / Custom)
          </label>
          <button
            type="button"
            onClick={handleMicListen}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              listeningMic
                ? 'border-[#c63636] bg-[#c63636] text-white'
                : 'border-[#cde0ce] bg-[#eaf1ea] text-[#233828] hover:bg-[#dce8dc]'
            }`}
          >
            <Mic className="h-3 w-3" />
            {listeningMic ? 'Listening...' : 'Voice Mic'}
          </button>
        </div>

        <div className="relative">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder="Tap a phrase above to auto-type, or type a secret phrase..."
            className="w-full rounded-xl border border-[#d5ded5] bg-white px-3 py-2.5 text-xs text-[#18231b] placeholder-[#7c8a7e] focus:border-[#2e4734] focus:outline-none"
          />
          {isTyping && (
            <span className="absolute right-3 top-2.5 flex items-center gap-1 text-[10px] font-semibold text-[#2e4734]">
              <Sparkles className="h-3 w-3 animate-spin" />
              Typing...
            </span>
          )}
        </div>

        {analysis && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9dec9] bg-[#eaf1ea] px-3 py-2 text-[11px] text-[#1f3524]">
            <span className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2e4734]" />
              {analysis.intent} ({analysis.confidence}%)
            </span>
            <span>
              {analysis.detectedLang} • {analysis.matchedAt}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
