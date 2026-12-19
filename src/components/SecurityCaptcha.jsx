import { useEffect, useRef } from 'react';
import { RefreshCw, Volume2 } from 'lucide-react';

export default function SecurityCaptcha({
  code,
  userInput,
  onInputChange,
  onRefresh,
  error,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Soft sage-tinted off-white background matching screenshot
    ctx.fillStyle = '#f4f7f3';
    ctx.fillRect(0, 0, width, height);

    // Subtle sage interference lines
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = `rgba(92, 128, 98, ${0.22 + Math.random() * 0.2})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.bezierCurveTo(
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height,
        Math.random() * width,
        Math.random() * height
      );
      ctx.stroke();
    }

    // Subtle dots
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = `rgba(60, 92, 68, ${0.18 + Math.random() * 0.25})`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dark forest characters matching screenshot
    const spacing = (width - 28) / code.length;
    code.split('').forEach((ch, idx) => {
      ctx.save();
      const x = 18 + idx * spacing + spacing * 0.25;
      const y = height / 2 + 8 + (Math.random() * 6 - 3);
      const angle = (Math.random() - 0.5) * 0.35;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = `bold ${22 + Math.floor(Math.random() * 3)}px monospace`;
      ctx.fillStyle = '#1b2b1e';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }, [code]);

  const speakCaptcha = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `Security code: ${code.split('').join(' ')}`
      );
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="rounded-2xl border border-[#dce4dc] bg-[#f7f9f6] p-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:items-center">
        <div className="relative flex items-center justify-center rounded-xl border border-[#d6dfd6] bg-[#f4f7f3] p-1">
          <canvas ref={canvasRef} width={190} height={54} className="h-[54px] w-full rounded-lg" />
          <button
            type="button"
            onClick={speakCaptcha}
            title="Audio CAPTCHA"
            className="absolute right-2 top-2 rounded-lg border border-[#d2ddd2] bg-white/90 p-1 text-[#2e4734] hover:bg-[#eaf1ea]"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onRefresh}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#d2ddd2] bg-white py-2 text-xs font-semibold text-[#233828] transition hover:bg-[#edf3ed]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh CAPTCHA
          </button>
          <input
            type="text"
            value={userInput}
            onChange={(e) => onInputChange(e.target.value.toUpperCase())}
            placeholder="Type code shown"
            maxLength={8}
            autoComplete="off"
            className="w-full rounded-xl border border-[#d2ddd2] bg-white px-3 py-2 font-mono text-xs tracking-widest text-[#18231b] placeholder-[#768579] focus:border-[#2e4734] focus:outline-none"
          />
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-[#c63636]">{error}</p>}
    </div>
  );
}
