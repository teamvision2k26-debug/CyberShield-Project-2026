import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, EyeOff, RotateCw, SlidersHorizontal, Undo2, X } from 'lucide-react';
import type { AssistantAttachment } from '../../services/assistantApi';

interface ImageAdjustModalProps {
  attachment: AssistantAttachment;
  isLight: boolean;
  onApply: (updated: AssistantAttachment) => void;
  onClose: () => void;
}

export const ImageAdjustModal: React.FC<ImageAdjustModalProps> = ({
  attachment,
  isLight,
  onApply,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(false);
  const [redactBottom, setRedactBottom] = useState(false);

  useEffect(() => {
    const src = attachment.previewUrl;
    const canvas = canvasRef.current;
    if (!src || !canvas) return;

    const img = new Image();
    img.onload = () => {
      const swapped = rotation % 180 !== 0;
      const targetW = swapped ? img.height : img.width;
      const targetH = swapped ? img.width : img.height;
      const scale = Math.min(1, 1000 / Math.max(targetW, targetH));
      const w = Math.max(1, Math.round(targetW * scale));
      const h = Math.max(1, Math.round(targetH * scale));

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? ' grayscale(100%)' : ''}`;
      ctx.translate(w / 2, h / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      const drawW = swapped ? h : w;
      const drawH = swapped ? w : h;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      if (redactBottom) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.96)';
        ctx.fillRect(0, Math.round(h * 0.78), w, Math.round(h * 0.22));
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SENSITIVE REGION MASKED', w / 2, Math.round(h * 0.9));
      }
    };
    img.src = src;
  }, [attachment.previewUrl, rotation, brightness, contrast, grayscale, redactBottom]);

  const handleReset = () => {
    setRotation(0);
    setBrightness(100);
    setContrast(100);
    setGrayscale(false);
    setRedactBottom(false);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `edited-${attachment.name.replace(/\.[^.]+$/, '')}.png`;
    a.click();
  };

  const handleSaveToChat = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const base64 = dataUrl.split(',')[1] || '';
    onApply({
      ...attachment,
      mimeType: 'image/png',
      base64,
      previewUrl: dataUrl,
      summaryLabel: `Edited Image (${Math.round((base64.length * 0.75) / 1024)} KB)`,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/75 flex items-center justify-center p-4"
      role="dialog"
      aria-label="Modify Image"
    >
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#07112B] border-cyan-400/35 text-slate-100'
        }`}
      >
        <div
          className={`px-4 py-3 border-b flex items-center justify-between ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-white/10 bg-[#0A173B]'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Modify Image & Privacy Redact</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image editor"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div
            className={`rounded-xl border p-2 flex items-center justify-center max-h-60 overflow-hidden ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#030714] border-white/10'
            }`}
          >
            <canvas ref={canvasRef} className="max-h-56 w-auto object-contain rounded-lg" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-medium">
                <span>Brightness</span>
                <span className="font-mono tabular-nums">{brightness}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={160}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between font-medium">
                <span>Contrast</span>
                <span className="font-mono tabular-nums">{contrast}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={180}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-300 hover:bg-slate-200'
                  : 'bg-[#0B173D] border-cyan-400/30 hover:bg-cyan-500/20'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Rotate 90°</span>
            </button>

            <button
              type="button"
              onClick={() => setGrayscale((g) => !g)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                grayscale
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : isLight
                    ? 'bg-slate-100 border-slate-300'
                    : 'bg-[#0B173D] border-white/15'
              }`}
            >
              <span>Grayscale</span>
            </button>

            <button
              type="button"
              onClick={() => setRedactBottom((b) => !b)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                redactBottom
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : isLight
                    ? 'bg-slate-100 border-slate-300'
                    : 'bg-[#0B173D] border-white/15'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Mask Bottom PII</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-cyan-400 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div
          className={`px-4 py-3 border-t flex items-center justify-between gap-2 ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-white/10 bg-[#060E24]'
          }`}
        >
          <button
            type="button"
            onClick={handleDownload}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                : 'bg-[#0D193F] border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToChat}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-bold cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Use Modified Image</span>
          </button>
        </div>
      </div>
    </div>
  );
};
