import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  FileWarning,
  Flashlight,
  Globe,
  IndianRupee,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  QrCode,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Upload,
  UserSquare2,
  Wifi,
} from 'lucide-react';
import { decodeQrFromImageSource, decodeQrFromVideoFrame } from '../../utils/qrDecoder';
import { parseQrPayload, type ParsedQrPayload, type QrFormatType } from '../../utils/qrPayloadParser';
import { analyzeQrPayload, type QrAnalysisResponse } from '../../services/api';
import { HighlightedThreatText } from './HighlightedThreatText';
import { ScoreBreakdownPanel } from './ScoreBreakdownPanel';
import type { ScamScanResult } from '../../types';

interface QrCodeScannerPanelProps {
  selectedInputLang: string;
  fallbackLanguage: string;
  scamCategoryFocus: string;
  onOpenSafetyGuide: (guideId: string) => void;
  onRecordScan: (scanResult: ScamScanResult) => Promise<void> | void;
}

function getFormatIcon(format: QrFormatType) {
  switch (format) {
    case 'UPI_PAYMENT':
      return IndianRupee;
    case 'URL':
      return Globe;
    case 'WIFI':
      return Wifi;
    case 'EMAIL':
      return Mail;
    case 'PHONE':
      return Phone;
    case 'SMS':
      return MessageSquare;
    case 'VCARD':
      return UserSquare2;
    case 'APP_LINK':
      return Smartphone;
    case 'GEO':
      return MapPin;
    default:
      return QrCode;
  }
}

const QrRiskGauge: React.FC<{ score: number; verdict: 'Safe' | 'Suspicious' | 'High Risk' }> = ({
  score,
  verdict,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const angle = -90 + (clamped / 100) * 180;

  const badgeStyle =
    verdict === 'High Risk'
      ? 'bg-rose-500/20 text-rose-200 border-rose-400/50'
      : verdict === 'Suspicious'
        ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
        : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50';

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#040B20]/90 border border-cyan-400/20">
      <div className="relative w-44 h-24 flex items-end justify-center">
        <svg viewBox="0 0 200 112" className="w-full h-full overflow-visible" aria-hidden="true">
          <path
            d="M 20 98 A 80 80 0 0 1 180 98"
            fill="none"
            stroke="rgba(148,163,184,0.14)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 20 98 A 80 80 0 0 1 60 29"
            fill="none"
            stroke="#10B981"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M 64 26.5 A 80 80 0 0 1 136 26.5"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M 140 29 A 80 80 0 0 1 180 98"
            fill="none"
            stroke="#F43F5E"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <g
            transform={`translate(100, 98) rotate(${angle})`}
            style={{ transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-64"
              stroke="#E2E8F0"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="3" fill="#22D3EE" />
          </g>
        </svg>
      </div>

      <div className="mt-1 text-center space-y-2">
        <div className="text-2xl font-extrabold text-white tabular-nums">
          {clamped}
          <span className="text-xs font-semibold text-slate-400"> / 100</span>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl text-xs font-extrabold border ${badgeStyle}`}
        >
          {verdict === 'High Risk' ? (
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          ) : verdict === 'Suspicious' ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{verdict}</span>
        </div>
      </div>
    </div>
  );
};

export const QrCodeScannerPanel: React.FC<QrCodeScannerPanelProps> = ({
  selectedInputLang,
  fallbackLanguage,
  scamCategoryFocus,
  onOpenSafetyGuide,
  onRecordScan,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [decodedText, setDecodedText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<ParsedQrPayload | null>(null);
  const [decodeStatus, setDecodeStatus] = useState<'idle' | 'decoding' | 'decoded' | 'error'>('idle');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<QrAnalysisResponse | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const qrTimerRef = useRef<number | null>(null);
  const resultCardRef = useRef<HTMLDivElement | null>(null);
  const latestAnalysisRequestId = useRef(0);

  const stopCamera = useCallback(() => {
    if (qrTimerRef.current !== null) {
      window.clearInterval(qrTimerRef.current);
      qrTimerRef.current = null;
    }
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((tr) => tr.stop());
      cameraStreamRef.current = null;
    }
    setCameraActive(false);
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const runQrSecurityAnalysis = useCallback(
    async (rawPayload: string) => {
      const cleaned = rawPayload.trim();
      if (!cleaned) {
        setError('Decoded QR code payload is empty.');
        return;
      }

      const parsed = parseQrPayload(cleaned);
      setParsedPreview(parsed);
      setDecodedText(cleaned);
      setDecodeStatus('decoded');
      setError(null);
      setIsAnalyzing(true);

      const requestId = ++latestAnalysisRequestId.current;
      try {
        const res = await analyzeQrPayload({
          rawPayload: cleaned,
          language: selectedInputLang,
          fallbackLanguage,
          scamCategoryHint: scamCategoryFocus,
        });
        if (latestAnalysisRequestId.current !== requestId) return;

        setAnalysis(res);

        const mappedToHistory: ScamScanResult = {
          id: `qr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: Date.now(),
          content: cleaned,
          contentType: parsed.format === 'URL' ? 'URL' : 'General',
          riskLevel: res.riskLevel,
          riskScore: res.riskScore,
          confidence: res.confidence,
          messageCategory: res.category,
          isVerifiedSafe: res.verdict === 'Safe',
          warningSigns: res.warningSigns,
          safeIndicators: res.safeIndicators,
          suspiciousKeywords: res.flaggedTokens,
          explanation: res.summary,
          safetyActions: res.safetySuggestions,
          recommendationDetails: res.relatedGuideId
            ? {
                classificationReason: res.summary,
                suspiciousElements: res.warningSigns,
                immediateAction: res.safetySuggestions[0] || '',
                precautions: res.safetySuggestions,
                relatedGuideId: res.relatedGuideId,
              }
            : undefined,
          disclaimer: res.disclaimer,
          detectedLanguage: res.detectedLanguage,
          scoreBreakdown: res.scoreBreakdown,
          urlSummary:
            res.urlDetails.length > 0
              ? {
                  urlsFound: res.urlDetails.map((u) => u.rawUrl),
                  hasMaliciousUrl: res.verdict === 'High Risk',
                  hasShortenedUrl: res.urlDetails.some((u) => u.isShortener),
                  resolvedDestinations: res.urlDetails
                    .map((u) => u.resolvedDestinationUrl)
                    .filter((u): u is string => Boolean(u)),
                  liveCheckAvailable: true,
                  liveThreatDetected: res.urlDetails.some((u) => u.liveReputation === 'malicious'),
                  verificationStatusNote: res.summary,
                }
              : undefined,
        };
        await onRecordScan(mappedToHistory);

        window.setTimeout(() => {
          resultCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      } catch (err: any) {
        if (latestAnalysisRequestId.current !== requestId) return;
        setError(err?.message || 'Unable to analyze decoded QR code. Please try again.');
      } finally {
        if (latestAnalysisRequestId.current === requestId) {
          setIsAnalyzing(false);
        }
      }
    },
    [selectedInputLang, fallbackLanguage, scamCategoryFocus, onRecordScan]
  );

  const decodeImageDataUrl = useCallback(
    (dataUrl: string) => {
      setDecodeStatus('decoding');
      setAnalysis(null);
      setError(null);
      const img = new Image();
      img.onload = async () => {
        try {
          const srcW = img.naturalWidth || img.width || 600;
          const srcH = img.naturalHeight || img.height || 600;
          const decoded = await decodeQrFromImageSource(img, srcW, srcH);
          if (decoded && decoded.trim()) {
            await runQrSecurityAnalysis(decoded.trim());
          } else {
            setDecodedText('');
            setParsedPreview(null);
            setDecodeStatus('error');
            setError(
              'No readable QR code was found in that image. Try a sharper, uncropped photo or scan using the live camera.'
            );
          }
        } catch {
          setDecodedText('');
          setParsedPreview(null);
          setDecodeStatus('error');
          setError('Unable to decode QR matrix from this image. Please upload a clearer PNG, JPG, or WebP file.');
        }
      };
      img.onerror = () => {
        setDecodedText('');
        setParsedPreview(null);
        setDecodeStatus('error');
        setError('The selected file could not be loaded as an image. Please upload PNG, JPG, WebP, or SVG.');
      };
      img.src = dataUrl;
    },
    [runQrSecurityAnalysis]
  );

  const processUploadedFile = useCallback(
    (file: File | null | undefined) => {
      if (!file) return;
      stopCamera();
      setError(null);
      setAnalysis(null);
      setDecodedText('');
      setParsedPreview(null);

      const isImageFile =
        file.type.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(file.name);

      if (!isImageFile) {
        setPreviewUrl(null);
        setDecodeStatus('error');
        setError('Unsupported file type. Please upload an image containing a QR code (PNG, JPG, WebP, or SVG).');
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setPreviewUrl(null);
        setDecodeStatus('error');
        setError('Image size exceeds the 15 MB limit. Please upload a smaller QR image.');
        return;
      }

      setDecodeStatus('decoding');
      const reader = new FileReader();
      reader.onerror = () => {
        setPreviewUrl(null);
        setDecodeStatus('error');
        setError('Failed to read the selected image file.');
      };
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        setPreviewUrl(dataUrl);
        decodeImageDataUrl(dataUrl);
      };
      reader.readAsDataURL(file);
    },
    [decodeImageDataUrl, stopCamera]
  );

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            processUploadedFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [processUploadedFile]);

  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user' = facingMode) => {
      stopCamera();
      setError(null);

      if (!window.isSecureContext) {
        setError('Camera scanning requires HTTPS or localhost. Please upload a QR code image instead.');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Live camera access is unavailable in this browser. Upload or paste a QR code image instead.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: requestedFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        cameraStreamRef.current = stream;
        setCameraActive(true);
        setFacingMode(requestedFacing);

        const videoTrack = stream.getVideoTracks()[0];
        const caps = (videoTrack?.getCapabilities?.() || {}) as { torch?: boolean };
        setTorchSupported(Boolean(caps.torch));

        window.setTimeout(() => {
          if (!cameraStreamRef.current) return;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }

          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;

          let frameBusy = false;
          let frameCount = 0;

          qrTimerRef.current = window.setInterval(async () => {
            const vid = videoRef.current;
            if (!vid || vid.readyState < 2 || frameBusy || !cameraStreamRef.current) return;
            frameBusy = true;
            frameCount++;
            try {
              const decoded = await decodeQrFromVideoFrame(vid, canvas, ctx, frameCount);
              if (decoded && decoded.trim() && cameraStreamRef.current) {
                // Capture clean snapshot preview of the scanned QR frame
                try {
                  const snapCanvas = document.createElement('canvas');
                  snapCanvas.width = vid.videoWidth || 480;
                  snapCanvas.height = vid.videoHeight || 360;
                  const sCtx = snapCanvas.getContext('2d');
                  if (sCtx) {
                    sCtx.drawImage(vid, 0, 0, snapCanvas.width, snapCanvas.height);
                    setPreviewUrl(snapCanvas.toDataURL('image/jpeg', 0.82));
                  }
                } catch {
                  // Snapshot preview optional
                }
                stopCamera();
                await runQrSecurityAnalysis(decoded.trim());
              }
            } finally {
              frameBusy = false;
            }
          }, 260);
        }, 90);
      } catch (err: any) {
        const errName = String(err?.name || '');
        if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setError('No camera device detected on this device. Upload or paste a QR image instead.');
        } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
          setError('Camera is currently in use by another app. Close it or upload a QR image.');
        } else {
          setError('Camera permission was denied. Allow Camera in browser site settings or upload a QR image.');
        }
      }
    },
    [facingMode, runQrSecurityAnalysis, stopCamera]
  );

  const toggleTorch = async () => {
    const track = cameraStreamRef.current?.getVideoTracks()?.[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      // Ignore unsupported torch runtime constraint
    }
  };

  const handleResetScan = (restartCamera = false) => {
    latestAnalysisRequestId.current++;
    stopCamera();
    setPreviewUrl(null);
    setDecodedText('');
    setParsedPreview(null);
    setDecodeStatus('idle');
    setIsAnalyzing(false);
    setAnalysis(null);
    setError(null);
    if (restartCamera) {
      void startCamera(facingMode);
    }
  };

  const handleCopyPayload = () => {
    if (!decodedText) return;
    navigator.clipboard.writeText(decodedText);
    setCopiedRaw(true);
    window.setTimeout(() => setCopiedRaw(false), 1600);
  };

  const activeFormat = analysis?.format || parsedPreview?.format || 'TEXT';
  const FormatIcon = getFormatIcon(activeFormat);
  const displayedFields = analysis?.extractedFields || parsedPreview?.extractedFields || [];

  return (
    <div className="relative z-10 space-y-4 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="text-xs sm:text-sm font-extrabold text-cyan-100 tracking-wide">
            QR Code Threat &amp; Payment Scanner
          </h2>
          <p className="text-[11px] text-slate-400">
            Supports Website Links, UPI Payment QRs, Wi-Fi, vCards, Email, SMS &amp; USSD Codes
          </p>
        </div>

        {(previewUrl || decodedText || analysis || cameraActive) && (
          <button
            type="button"
            onClick={() => handleResetScan(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-cyan-400/30 hover:bg-cyan-500/15 hover:border-cyan-300 text-xs font-bold text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Scan Another QR Code</span>
          </button>
        )}
      </div>

      {/* Upload & Camera Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            processUploadedFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed transition-colors cursor-pointer text-center gap-1.5 min-h-[144px] ${
            isDragging
              ? 'border-cyan-300 bg-cyan-500/15'
              : 'border-cyan-400/35 bg-[#03091E]/90 hover:border-cyan-300/75 hover:bg-[#061133]/90'
          }`}
        >
          <Upload className="w-5 h-5 text-cyan-300" />
          <span className="text-xs font-bold text-white">Upload or Drop QR Image</span>
          <span className="text-[11px] text-slate-400">
            PNG, JPG, WebP, SVG or paste screenshot (Ctrl+V)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              processUploadedFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        <div className="flex flex-col items-center justify-center p-4 rounded-2xl border border-cyan-400/25 bg-[#03091E]/90 text-center gap-2 min-h-[144px]">
          {!cameraActive ? (
            <>
              <Camera className="w-5 h-5 text-cyan-300" />
              <button
                type="button"
                onClick={() => void startCamera(facingMode)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                Scan with Camera
              </button>
              <span className="text-[11px] text-slate-400">
                Point camera at printed standee, screen, or payment QR
              </span>
            </>
          ) : (
            <div className="w-full space-y-2.5">
              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-cyan-400/40">
                <video
                  ref={videoRef}
                  className="w-full h-40 object-cover"
                  muted
                  playsInline
                />
                {/* Viewfinder targeting corners */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative w-28 h-28">
                    <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-300 rounded-tl" />
                    <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-300 rounded-tr" />
                    <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-300 rounded-bl" />
                    <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-300 rounded-br" />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void startCamera(facingMode === 'environment' ? 'user' : 'environment')
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Flip Camera</span>
                </button>
                {torchSupported && (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                      torchOn
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/15 text-slate-100'
                    }`}
                  >
                    <Flashlight className="w-3 h-3" />
                    <span>{torchOn ? 'Flash On' : 'Flash'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Stop Camera
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Preview + Decoded Format Summary */}
      {(previewUrl || decodeStatus === 'decoding') && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl bg-[#03091E]/90 border border-cyan-400/25">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Scanned QR code preview"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-lg object-contain bg-white p-1 border border-white/20 shrink-0"
            />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-cyan-300">
              <FormatIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                {decodeStatus === 'decoding'
                  ? 'Decoding QR image...'
                  : analysis?.formatLabel || parsedPreview?.formatLabel || 'Decoded QR Payload'}
              </span>
              {isAnalyzing && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300">Inspecting links, redirects &amp; risk...</span>
                </>
              )}
            </div>
            <p
              className={`text-xs font-mono break-all ${
                decodeStatus === 'error' ? 'text-rose-300' : 'text-slate-200'
              }`}
            >
              {decodedText ||
                (decodeStatus === 'error'
                  ? 'Could not detect a valid QR code matrix'
                  : 'Scanning matrix...')}
            </p>
          </div>
          {decodedText && (
            <button
              type="button"
              onClick={handleCopyPayload}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-semibold text-cyan-200 cursor-pointer shrink-0"
            >
              {copiedRaw ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRaw ? 'Copied' : 'Copy Data'}</span>
            </button>
          )}
        </div>
      )}

      {/* Manual Decoded Payload Input + Quick Re-Analyze */}
      <div className="space-y-1.5">
        <label
          htmlFor="qr-manual-payload-input"
          className="block text-[11px] font-bold text-cyan-100"
        >
          Decoded QR Payload (auto-filled on scan, or paste URL / UPI URI manually)
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="qr-manual-payload-input"
            type="text"
            value={decodedText}
            onChange={(e) => {
              const next = e.target.value;
              setDecodedText(next);
              if (next.trim()) {
                setDecodeStatus('decoded');
                setParsedPreview(parseQrPayload(next.trim()));
              } else {
                setDecodeStatus('idle');
                setParsedPreview(null);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && decodedText.trim() && !isAnalyzing) {
                e.preventDefault();
                void runQrSecurityAnalysis(decodedText);
              }
            }}
            placeholder="https://... or upi://pay?pa=... or WIFI:T:WPA;S:...;;"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#03091E]/95 border border-cyan-400/30 focus:border-cyan-300 text-xs font-mono text-white placeholder:text-slate-400/80 focus:outline-none"
          />
          <button
            type="button"
            disabled={isAnalyzing || !decodedText.trim()}
            onClick={() => void runQrSecurityAnalysis(decodedText)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            {isAnalyzing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing QR...</span>
              </>
            ) : (
              <>
                <ScanSearch className="w-3.5 h-3.5" />
                <span>Analyze QR</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Extracted Structured Preview before or during Analysis */}
      {!analysis && displayedFields.length > 0 && (
        <div className="p-3 rounded-xl bg-[#040C24]/90 border border-cyan-400/20 space-y-2">
          <div className="text-[11px] font-bold text-cyan-200 uppercase tracking-wider">
            Extracted QR Fields
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {displayedFields.map((field, idx) => (
              <div key={idx} className="text-xs text-slate-300 break-all">
                <span className="text-slate-400 font-semibold">{field.label}: </span>
                <span className="text-white font-mono">{field.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-200 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => handleResetScan(false)}
            className="px-2.5 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/35 text-xs font-bold text-white cursor-pointer shrink-0 whitespace-nowrap"
          >
            Try Another
          </button>
        </div>
      )}

      {/* Detailed QR Risk & Extraction Result */}
      {analysis && (
        <div
          ref={resultCardRef}
          className="rounded-2xl p-4 sm:p-5 bg-[#05102E]/95 border border-cyan-400/35 space-y-4 animate-fadeIn"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pb-4 border-b border-white/10">
            <div className="md:col-span-4">
              <QrRiskGauge score={analysis.riskScore} verdict={analysis.verdict} />
            </div>

            <div className="md:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 font-bold">
                    <FormatIcon className="w-4 h-4 shrink-0" />
                    <span>{analysis.formatLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-300 font-semibold">{analysis.category}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleResetScan(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-bold text-cyan-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Scan Another QR Code</span>
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Security Assessment
                </div>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{analysis.summary}</p>
              </div>

              {/* Extracted URL / Payment / Config Details */}
              {analysis.extractedFields.length > 0 && (
                <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {analysis.extractedFields.map((field, idx) => (
                    <div key={idx} className="text-xs break-all">
                      <span className="text-slate-400 font-semibold">{field.label}: </span>
                      <span className="text-slate-100 font-mono tabular-nums">{field.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Score Transparency Breakdown */}
          {analysis.scoreBreakdown && (
            <ScoreBreakdownPanel breakdown={analysis.scoreBreakdown} compact />
          )}

          {/* Redirect & Link Inspection Breakdown */}
          {analysis.urlDetails.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#030A1F]/90 border border-blue-400/25 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-200">
                <Link2 className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>Link &amp; Redirect Inspection</span>
              </div>
              <div className="space-y-2">
                {analysis.urlDetails.map((u, idx) => (
                  <div key={idx} className="text-xs text-slate-200 space-y-1 break-all">
                    <div>
                      <span className="text-slate-400">Host: </span>
                      <span className="font-mono font-semibold text-white">
                        {u.hostname || u.rawUrl}
                      </span>
                      <span className="text-slate-500"> · </span>
                      <span
                        className={
                          u.protocol === 'http:' ? 'text-amber-300 font-semibold' : 'text-emerald-300'
                        }
                      >
                        {u.protocol === 'http:' ? 'Unencrypted HTTP' : 'HTTPS'}
                      </span>
                      {u.isShortener && (
                        <>
                          <span className="text-slate-500"> · </span>
                          <span className="text-amber-300 font-semibold">Shortened Link</span>
                        </>
                      )}
                      {u.impersonatedBrand && (
                        <>
                          <span className="text-slate-500"> · </span>
                          <span className="text-rose-300 font-semibold">
                            Possible {u.impersonatedBrand} Impersonation
                          </span>
                        </>
                      )}
                    </div>
                    {u.redirectChain && u.redirectChain.length > 1 && (
                      <div className="text-[11px] font-mono text-amber-200">
                        Redirect Path: {u.redirectChain.join(' -> ')}
                      </div>
                    )}
                    {!u.redirectChain && u.resolvedDestinationUrl && (
                      <div className="text-[11px] font-mono text-amber-200">
                        Resolved Destination: {u.resolvedDestinationUrl}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Highlighted Raw QR Payload */}
          <HighlightedThreatText
            text={analysis.rawPayload}
            flaggedTokens={analysis.flaggedTokens}
            verdict={
              analysis.verdict === 'High Risk'
                ? 'High Risk'
                : analysis.verdict === 'Suspicious'
                  ? 'Suspicious'
                  : 'Safe Indicators'
            }
          />

          {/* Indicators + Safety Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-400/25 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200 flex items-center gap-1.5">
                <FileWarning className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>
                  {analysis.warningSigns.length > 0
                    ? 'Phishing & Risk Indicators'
                    : 'Verification Checks Passed'}
                </span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {(analysis.warningSigns.length > 0
                  ? analysis.warningSigns
                  : analysis.safeIndicators
                ).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    {analysis.warningSigns.length > 0 ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Safety Recommendations</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-emerald-100">
                {analysis.safetySuggestions.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-[11px] text-slate-400">
            <span>{analysis.disclaimer}</span>
            <div className="flex flex-wrap items-center gap-3">
              {analysis.relatedGuideId && (
                <button
                  type="button"
                  onClick={() => onOpenSafetyGuide(analysis.relatedGuideId!)}
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200 hover:underline cursor-pointer"
                >
                  Open Safety Guide
                </button>
              )}
              <button
                type="button"
                onClick={() => handleResetScan(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-3.5 h-3.5 text-cyan-300" />
                <span>Scan Next with Camera</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
