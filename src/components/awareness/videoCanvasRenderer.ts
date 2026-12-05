import type { SupportedLanguage } from '../../types';
import type { AwarenessVideoTopic, VideoSceneStage } from '../../data/awarenessVideos';
import type { VideoVisualTheme } from './videoThemes';

export const CANVAS_W = 960;
export const CANVAS_H = 540;

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPatternLayer(
  ctx: CanvasRenderingContext2D,
  theme: VideoVisualTheme,
  globalTime: number
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.2;

  switch (theme.pattern) {
    case 'circuit': {
      const shift = (globalTime * 18) % 80;
      for (let y = 60; y < CANVAS_H; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.stroke();
        const nodeX = (y * 3 + shift * 2) % CANVAS_W;
        ctx.beginPath();
        ctx.arc(nodeX, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = theme.primary;
        ctx.globalAlpha = 0.25;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'matrix': {
      const cols = 16;
      const cellW = CANVAS_W / cols;
      for (let c = 0; c < cols; c++) {
        const dropY = ((globalTime * 55 + c * 73) % (CANVAS_H + 60)) - 30;
        ctx.fillStyle = theme.primary;
        ctx.globalAlpha = 0.14;
        ctx.fillRect(c * cellW + 16, dropY, 10, 10);
        ctx.fillRect(c * cellW + 16, dropY - 18, 10, 10);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'radar': {
      const cx = CANVAS_W / 2;
      const cy = 275;
      for (let r = 80; r <= 440; r += 90) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.stroke();
      }
      const sweep = globalTime * 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 420, sweep, sweep + 0.35);
      ctx.closePath();
      ctx.fillStyle = theme.primary;
      ctx.globalAlpha = 0.08;
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'diagonal-stripes': {
      const offset = (globalTime * 24) % 44;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 8;
      for (let x = -CANVAS_H + offset; x < CANVAS_W + CANVAS_H; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + CANVAS_H, CANVAS_H);
        ctx.stroke();
      }
      break;
    }
    case 'soundwave': {
      ctx.strokeStyle = theme.secondary;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2;
      for (let row = 0; row < 3; row++) {
        ctx.beginPath();
        const baseY = 170 + row * 105;
        for (let x = 0; x <= CANVAS_W; x += 12) {
          const y = baseY + Math.sin(x * 0.018 + globalTime * 2.2 + row) * 24;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'candlestick': {
      for (let i = 0; i < 18; i++) {
        const x = 35 + i * 52;
        const h = 40 + ((i * 37) % 110);
        const y = 370 - h;
        ctx.fillStyle = i % 3 === 0 ? '#EF4444' : '#10B981';
        ctx.globalAlpha = 0.09;
        ctx.fillRect(x, y, 20, h);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'hex-mesh': {
      const step = 68;
      for (let y = 30; y < CANVAS_H; y += step) {
        for (let x = 30; x < CANVAS_W; x += step) {
          ctx.beginPath();
          ctx.arc(x + ((y / step) % 2) * 34, y, 16, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.05)';
          ctx.stroke();
        }
      }
      break;
    }
    case 'broadcast': {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 18, CANVAS_W - 48, CANVAS_H - 36);
      // Scanlines
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let y = 0; y < CANVAS_H; y += 6) {
        ctx.fillRect(0, y, CANVAS_W, 2);
      }
      break;
    }
    case 'dots': {
      for (let y = 32; y < CANVAS_H; y += 36) {
        for (let x = 32; x < CANVAS_W; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.09)';
          ctx.fill();
        }
      }
      break;
    }
    case 'blueprint':
    default: {
      const gridOffset = (globalTime * 16) % 48;
      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 1;
      for (let gx = -48 + gridOffset; gx < CANVAS_W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }
      for (let gy = 0; gy < CANVAS_H; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

function drawPhoneDevice(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  screenBg: string,
  heroIcon: string,
  badgeEmoji: string,
  propLabel: string,
  btnColor: string,
  btnText: string
) {
  drawRoundedRect(ctx, x + 8, y + 10, w, h, 24);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fill();

  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  drawRoundedRect(ctx, x + 10, y + 16, w - 20, h - 32, 16);
  ctx.fillStyle = screenBg;
  ctx.fill();

  drawRoundedRect(ctx, x + w / 2 - 22, y + 22, 44, 5, 2.5);
  ctx.fillStyle = 'rgba(148,163,184,0.45)';
  ctx.fill();

  ctx.font = '30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(heroIcon, x + w / 2, y + 56);

  drawRoundedRect(ctx, x + 18, y + 82, w - 36, 92, 12);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = btnColor;
  ctx.stroke();

  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText(badgeEmoji, x + w / 2, y + 114);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 12px monospace';
  const shortProp = propLabel.length > 17 ? `${propLabel.slice(0, 16)}…` : propLabel;
  ctx.fillText(shortProp, x + w / 2, y + 154);

  drawRoundedRect(ctx, x + 22, y + h - 54, w - 44, 28, 14);
  ctx.fillStyle = btnColor;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(btnText, x + w / 2, y + h - 40);
}

function drawShieldGraphic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fillColor: string,
  strokeColor: string,
  globalTime: number
) {
  const ripple = (globalTime * 0.9) % 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 48 + ripple * 64, 0, Math.PI * 2);
  ctx.strokeStyle = fillColor;
  ctx.globalAlpha = (1 - ripple) * 0.55;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(58, -42);
  ctx.lineTo(58, 8);
  ctx.quadraticCurveTo(58, 56, 0, 78);
  ctx.quadraticCurveTo(-58, 56, -58, 8);
  ctx.lineTo(-58, -42);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.lineTo(-5, 22);
  ctx.lineTo(26, -16);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawRightCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  bgColor: string,
  eyebrow: string,
  mainText: string,
  subText: string,
  eyebrowColor: string
) {
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = eyebrowColor;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(eyebrow, x + w / 2, y + 36);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px monospace';
  const trimmedMain = mainText.length > 24 ? `${mainText.slice(0, 23)}…` : mainText;
  ctx.fillText(trimmedMain, x + w / 2, y + h / 2);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(subText, x + w / 2, y + h - 32);
}

export function renderTopicVideoFrame(
  ctx: CanvasRenderingContext2D,
  topic: AwarenessVideoTopic,
  theme: VideoVisualTheme,
  sceneIndex: number,
  sceneProgress: number,
  globalTime: number,
  language: SupportedLanguage,
  loadedImage?: HTMLImageElement | null
) {
  const scene = topic.scenes[sceneIndex];
  const stage: VideoSceneStage = scene.stage;

  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // 1. Topic-unique gradient backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  bgGrad.addColorStop(0, theme.bgStart);
  bgGrad.addColorStop(0.55, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Optional bespoke generated artwork subtle cinematic canvas backdrop
  if (loadedImage && loadedImage.complete && loadedImage.naturalWidth > 0) {
    ctx.save();
    const zoom = 1.03 + Math.sin(globalTime * 0.45) * 0.025;
    const drawW = CANVAS_W * zoom;
    const drawH = CANVAS_H * zoom;
    ctx.globalAlpha = stage === 'shield' ? 0.22 : 0.3;
    ctx.drawImage(
      loadedImage,
      (CANVAS_W - drawW) / 2,
      (CANVAS_H - drawH) / 2,
      drawW,
      drawH
    );
    ctx.restore();

    // Color-matched dark vignette so animated foreground vectors stay crisp
    const scrim = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    scrim.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
    scrim.addColorStop(0.5, 'rgba(2, 6, 23, 0.48)');
    scrim.addColorStop(1, 'rgba(2, 6, 23, 0.85)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // 2. Topic-specific geometric texture pattern
  drawPatternLayer(ctx, theme, globalTime);

  // Stage spotlight accent glow
  const stageAccent =
    stage === 'lure'
      ? '#F59E0B'
      : stage === 'trap'
      ? '#EF4444'
      : stage === 'spotlight'
      ? theme.secondary
      : '#10B981';

  const halo = ctx.createRadialGradient(CANVAS_W / 2, 275, 25, CANVAS_W / 2, 275, 360);
  halo.addColorStop(0, `${stageAccent}33`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // 3. Top Stage Pill & Scene Dots
  const stageLabel =
    stage === 'lure'
      ? language === 'kn'
        ? '⚠️ ಎಚ್ಚರಿಕೆ: ಆಮಿಷ'
        : language === 'hi'
        ? '⚠️ सावधान: झांसा'
        : '⚠️ THE SCAM LURE'
      : stage === 'trap'
      ? language === 'kn'
        ? '🚫 ಅಪಾಯ: ವಂಚನೆ ಬಲೆ'
        : language === 'hi'
        ? '🚫 खतरा: ठगी का जाल'
        : '🚫 THE TRAP IN ACTION'
      : stage === 'spotlight'
      ? language === 'kn'
        ? '🔍 ಸುಳಿವು ಪರಿಶೀಲಿಸಿ'
        : language === 'hi'
        ? '🔍 खतरे का सुराग जांचें'
        : '🔍 RED FLAG X-RAY'
      : language === 'kn'
      ? '🛡️ ಸುರಕ್ಷಿತ ರಕ್ಷಣೆ'
      : language === 'hi'
      ? '🛡️ सुरक्षित बचाव'
      : '🛡️ GOLDEN SAFETY RULE';

  drawRoundedRect(ctx, 40, 24, 248, 36, 18);
  ctx.fillStyle = stageAccent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stageLabel, 164, 42);

  for (let i = 0; i < 4; i++) {
    const cx = CANVAS_W - 122 + i * 24;
    const cy = 42;
    ctx.beginPath();
    ctx.arc(cx, cy, i === sceneIndex ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = i <= sceneIndex ? stageAccent : 'rgba(255,255,255,0.28)';
    ctx.fill();
  }

  // Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(scene.headline[language], CANVAS_W / 2, 92);

  // 4. Topic-unique Storytelling Engine (y = 128..425)
  const bob = Math.sin(globalTime * 2.4) * 5;
  const centerY = 278;

  switch (theme.engine) {
    case 'remote-mirror': {
      // Phone on left mirroring to hacker laptop on right, blocked by shield in stage 4
      drawPhoneDevice(
        ctx,
        120,
        142 + bob,
        160,
        255,
        stage === 'shield' ? '#34D399' : theme.primary,
        '#0B1D2B',
        topic.heroIcon,
        scene.badgeEmoji,
        scene.visualProp,
        stageAccent,
        stage === 'shield' ? 'BLOCKED ✓' : 'SCREEN LIVE'
      );

      // Laptop on right
      const lapX = 580;
      const lapY = 165 - bob * 0.5;
      drawRoundedRect(ctx, lapX, lapY, 260, 175, 14);
      ctx.fillStyle = '#0B1626';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = stage === 'shield' ? '#34D399' : '#FB7185';
      ctx.stroke();

      drawRoundedRect(ctx, lapX - 18, lapY + 178, 296, 16, 8);
      ctx.fillStyle = '#334155';
      ctx.fill();

      ctx.fillStyle = stage === 'shield' ? '#34D399' : '#FCA5A5';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(
        stage === 'shield' ? 'CONNECTION SEVERED' : 'REMOTE SPYING...',
        lapX + 130,
        lapY + 62
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(scene.visualProp, lapX + 130, lapY + 110);

      // Signal beam or Shield wall
      if (stage === 'shield') {
        drawShieldGraphic(ctx, 430, centerY, 1.05, '#10B981', '#ECFDF5', globalTime);
      } else {
        ctx.save();
        ctx.strokeStyle = stage === 'trap' ? '#EF4444' : theme.highlight;
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.lineDashOffset = -globalTime * 75;
        ctx.beginPath();
        ctx.moveTo(286, centerY);
        ctx.lineTo(574, centerY);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'qr-flow': {
      // Animated QR code matrix on left + Rupee coin direction flow on right
      const qrX = 125;
      const qrY = 148 + bob * 0.6;
      drawRoundedRect(ctx, qrX, qrY, 220, 220, 22);
      ctx.fillStyle = '#071B36';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = stage === 'shield' ? '#34D399' : theme.primary;
      ctx.stroke();

      // Draw crisp QR finder squares & modules
      ctx.strokeStyle = theme.highlight;
      ctx.lineWidth = 5;
      ctx.strokeRect(qrX + 26, qrY + 26, 46, 46);
      ctx.strokeRect(qrX + 148, qrY + 26, 46, 46);
      ctx.strokeRect(qrX + 26, qrY + 148, 46, 46);
      ctx.fillStyle = theme.primary;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(qrX + 86 + c * 14, qrY + 86 + r * 14, 10, 10);
          }
        }
      }

      // Laser scan bar
      const laserY = qrY + 24 + ((Math.sin(globalTime * 2.5) + 1) / 2) * 172;
      ctx.strokeStyle = stage === 'trap' ? '#EF4444' : '#34D399';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(qrX + 16, laserY);
      ctx.lineTo(qrX + 204, laserY);
      ctx.stroke();

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 470, centerY, 0.95, '#10B981', '#ECFDF5', globalTime);
        drawRightCard(
          ctx,
          570,
          178,
          290,
          175,
          '#34D399',
          '#062E22',
          'GOLDEN RULE',
          scene.visualProp,
          'NO PIN TO RECEIVE CASH',
          '#6EE7B7'
        );
      } else {
        // Animated coin flow OUT
        for (let k = 0; k < 3; k++) {
          const t = (globalTime * 0.7 + k * 0.33) % 1;
          const cx = 365 + t * 185;
          const cy = centerY + Math.sin(t * Math.PI * 2) * 18;
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.fillStyle = stage === 'trap' ? '#EF4444' : '#FACC15';
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.font = 'bold 16px system-ui, sans-serif';
          ctx.fillText('₹', cx, cy + 1);
        }
        drawRightCard(
          ctx,
          570,
          178,
          290,
          175,
          stageAccent,
          'rgba(7, 20, 42, 0.92)',
          stage === 'lure' ? 'FAKE PAYMENT BAIT' : stage === 'trap' ? 'MONEY SENT OUT' : 'INSPECT PROMPT',
          scene.visualProp,
          theme.variantTag === 'olx' ? 'BUYER QR = SCAM' : 'PAY BUTTON = DEBIT',
          theme.highlight
        );
      }
      break;
    }

    case 'vault-telecom': {
      // 6-digit OTP tumblers / SIM microchip + cellular signal tower
      const baseX = 105;
      const baseY = 175 + bob * 0.5;
      drawRoundedRect(ctx, baseX, baseY, 370, 170, 22);
      ctx.fillStyle = 'rgba(15, 10, 6, 0.92)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = stageAccent;
      ctx.stroke();

      ctx.fillStyle = theme.highlight;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(
        theme.variantTag === 'sim' ? 'CELLULAR SIM STATUS' : 'ONE-TIME VAULT KEY',
        baseX + 185,
        baseY + 34
      );

      // 6 digits or signal bars
      const digits = ['8', '4', '9', '2', '0', '1'];
      for (let i = 0; i < 6; i++) {
        const dx = baseX + 28 + i * 54;
        drawRoundedRect(ctx, dx, baseY + 58, 44, 62, 10);
        ctx.fillStyle = '#1E150E';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = stage === 'shield' ? '#34D399' : theme.primary;
        ctx.stroke();
        ctx.fillStyle = stage === 'trap' ? '#EF4444' : '#FFFFFF';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(stage === 'shield' ? '🔒' : digits[i], dx + 22, baseY + 89);
      }

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 680, centerY, 1.05, '#10B981', '#ECFDF5', globalTime);
      } else {
        // Telecom tower signal bars on right
        const sigX = 560;
        const sigY = 335;
        for (let b = 0; b < 5; b++) {
          const active = stage === 'spotlight' || stage === 'trap' ? b < 1 : b < 4;
          drawRoundedRect(ctx, sigX + b * 42, sigY - b * 28, 28, 36 + b * 28, 6);
          ctx.fillStyle = active ? theme.primary : 'rgba(148,163,184,0.22)';
          ctx.fill();
        }
        ctx.fillStyle = stageAccent;
        ctx.font = 'bold 16px monospace';
        ctx.fillText(scene.visualProp, 675, 165);
      }
      break;
    }

    case 'browser-xray': {
      // Wide Browser Address Bar + Magnifying Loupe X-ray
      drawRoundedRect(ctx, 110, 148, 740, 235, 22);
      ctx.fillStyle = 'rgba(10, 15, 36, 0.94)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = stage === 'shield' ? '#34D399' : theme.primary;
      ctx.stroke();

      // Browser top traffic lights + address bar
      drawRoundedRect(ctx, 140, 174, 680, 48, 14);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.strokeStyle = stageAccent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = stage === 'shield' ? '#6EE7B7' : '#F8FAFC';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(scene.visualProp, 480, 198);

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 480, 305, 0.9, '#10B981', '#ECFDF5', globalTime);
      } else {
        // Animated Magnifying Loupe sweeping across browser
        const magX = 480 + Math.cos(globalTime * 2) * 165;
        const magY = 290 + Math.sin(globalTime * 2) * 18;
        ctx.beginPath();
        ctx.arc(magX, magY, 44, 0, Math.PI * 2);
        ctx.fillStyle = `${theme.secondary}33`;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = theme.highlight;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(magX + 31, magY + 31);
        ctx.lineTo(magX + 58, magY + 58);
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.font = '32px system-ui, sans-serif';
        ctx.fillText(scene.badgeEmoji, magX, magY + 2);
      }
      break;
    }

    case 'task-pyramid': {
      // Ascending task payout bars leading to locked VIP deposit gate
      const stepLabels = ['Task 1', 'Task 2', 'VIP Trap'];
      for (let i = 0; i < 3; i++) {
        const bx = 135 + i * 145;
        const bh = 70 + i * 44;
        const by = 375 - bh;
        drawRoundedRect(ctx, bx, by, 115, bh, 14);
        ctx.fillStyle = i === 2 ? '#7F1D1D' : '#1E3A8A';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = i === 2 ? '#EF4444' : theme.secondary;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.fillText(stepLabels[i], bx + 57, by + 28);
        ctx.fillStyle = i === 2 ? '#FCA5A5' : '#34D399';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(i === 0 ? '+₹200' : i === 1 ? '+₹500' : '-₹10,000', bx + 57, by + 56);
      }

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 710, centerY, 1.05, '#10B981', '#ECFDF5', globalTime);
      } else {
        drawRightCard(
          ctx,
          590,
          170,
          275,
          195,
          stageAccent,
          'rgba(8, 22, 52, 0.92)',
          'TASK LEDGER',
          scene.visualProp,
          'NEVER PAY TO GET PAID',
          theme.highlight
        );
      }
      break;
    }

    case 'social-mirror': {
      // Twin profile cards or 6-digit hijack / giveaway wheel
      const card1X = 125;
      const card2X = 565;
      drawRightCard(
        ctx,
        card1X,
        165 + bob * 0.6,
        270,
        200,
        '#34D399',
        'rgba(6, 46, 36, 0.92)',
        'REAL CONTACT',
        `${topic.heroIcon} SAVED ID`,
        'CALL ON REAL PHONE ✓',
        '#6EE7B7'
      );

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 480, centerY, 0.95, '#10B981', '#ECFDF5', globalTime);
      } else {
        ctx.save();
        ctx.strokeStyle = stageAccent;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -globalTime * 60;
        ctx.beginPath();
        ctx.moveTo(405, centerY);
        ctx.lineTo(555, centerY);
        ctx.stroke();
        ctx.restore();
      }

      drawRightCard(
        ctx,
        card2X,
        165 - bob * 0.6,
        270,
        200,
        stage === 'shield' ? '#34D399' : '#EC4899',
        stage === 'shield' ? 'rgba(6, 46, 36, 0.92)' : 'rgba(66, 12, 42, 0.92)',
        stage === 'shield' ? 'ACCOUNT LOCKED' : 'CLONE / HIJACK',
        scene.visualProp,
        stage === 'shield' ? '2-STEP PIN ACTIVE' : 'REFUSES VOICE CALL',
        theme.highlight
      );
      break;
    }

    case 'flash-parcel': {
      // Countdown clock / Discount Tag on left + X-Ray Parcel / Property Blueprint on right
      const dialX = 240;
      const dialY = 270 + bob * 0.5;
      ctx.beginPath();
      ctx.arc(dialX, dialY, 84, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 16, 12, 0.9)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = theme.primary;
      ctx.stroke();

      // Rotating countdown arc
      ctx.beginPath();
      ctx.arc(dialX, dialY, 68, -Math.PI / 2, -Math.PI / 2 + ((globalTime * 1.2) % (Math.PI * 2)));
      ctx.lineWidth = 8;
      ctx.strokeStyle = stageAccent;
      ctx.stroke();

      ctx.font = '38px system-ui, sans-serif';
      ctx.fillText(scene.badgeEmoji, dialX, dialY - 10);
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(theme.variantTag === 'rental' ? 'TOKEN FEE' : '90% OFF', dialX, dialY + 34);

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 455, centerY, 0.95, '#10B981', '#ECFDF5', globalTime);
      }

      drawRightCard(
        ctx,
        545,
        168,
        305,
        200,
        stage === 'shield' ? '#34D399' : stageAccent,
        'rgba(18, 22, 34, 0.92)',
        theme.variantTag === 'rental' ? 'RENTAL CHECK' : 'PARCEL X-RAY',
        scene.visualProp,
        stage === 'shield' ? 'VERIFIED ONLY ✓' : 'NO COD / NO ADDRESS',
        theme.highlight
      );
      break;
    }

    case 'voice-waveform': {
      // Live dual acoustic waveform comparing Human vs AI Synthetic Voice
      drawRoundedRect(ctx, 110, 150, 740, 235, 22);
      ctx.fillStyle = 'rgba(13, 10, 36, 0.92)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = stage === 'shield' ? '#34D399' : theme.primary;
      ctx.stroke();

      // Animated oscilloscope bars
      for (let i = 0; i < 32; i++) {
        const bx = 148 + i * 21;
        const amp = Math.abs(Math.sin(globalTime * 4.2 + i * 0.45)) * 74 + 12;
        drawRoundedRect(ctx, bx, 268 - amp / 2, 11, amp, 5);
        ctx.fillStyle =
          stage === 'shield'
            ? '#34D399'
            : i % 2 === 0
            ? theme.primary
            : theme.secondary;
        ctx.fill();
      }

      drawRoundedRect(ctx, 290, 326, 380, 42, 21);
      ctx.fillStyle = stage === 'shield' ? '#064E3B' : '#3B0764';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(scene.visualProp, 480, 347);
      break;
    }

    case 'video-courtroom': {
      // Broadcast Video Call Frame with LIVE/REC corner badge vs Legal Scales / 1930 Shield
      drawRoundedRect(ctx, 115, 145, 430, 248, 20);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = stage === 'shield' ? '#34D399' : '#EF4444';
      ctx.stroke();

      // Top REC indicator
      drawRoundedRect(ctx, 138, 164, 92, 26, 6);
      ctx.fillStyle = stage === 'shield' ? '#10B981' : '#DC2626';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(stage === 'shield' ? 'CALL CUT' : '● LIVE REC', 184, 177);

      ctx.font = '56px system-ui, sans-serif';
      ctx.fillText(scene.badgeEmoji, 330, 250);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(scene.visualProp, 330, 328);

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 705, centerY, 1.1, '#10B981', '#ECFDF5', globalTime);
      } else {
        drawRightCard(
          ctx,
          575,
          168,
          275,
          200,
          '#FBBF24',
          'rgba(30, 12, 18, 0.92)',
          'LEGAL REALITY',
          theme.variantTag === 'arrest' ? 'NO DIGITAL ARREST' : 'NO FREE 2X CRYPTO',
          'HANG UP & DIAL 1930',
          '#FDE047'
        );
      }
      break;
    }

    case 'arcade-hud': {
      // Gem / APK / Wi-Fi center hub with radiating permission warnings or Play Protect shield
      const hubX = 250;
      const hubY = 268 + bob * 0.5;
      ctx.beginPath();
      ctx.arc(hubX, hubY, 82, 0, Math.PI * 2);
      ctx.fillStyle = `${theme.primary}25`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = stageAccent;
      ctx.stroke();

      ctx.font = '56px system-ui, sans-serif';
      ctx.fillText(topic.heroIcon, hubX, hubY + 2);

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 465, centerY, 0.95, '#10B981', '#ECFDF5', globalTime);
      } else {
        ctx.save();
        ctx.strokeStyle = stageAccent;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -globalTime * 70;
        ctx.beginPath();
        ctx.moveTo(342, centerY);
        ctx.lineTo(525, centerY);
        ctx.stroke();
        ctx.restore();
      }

      drawRightCard(
        ctx,
        545,
        168,
        305,
        200,
        stage === 'shield' ? '#34D399' : stageAccent,
        'rgba(10, 18, 34, 0.92)',
        'SECURITY INSPECTOR',
        scene.visualProp,
        stage === 'shield' ? 'SAFE MODE ACTIVE ✓' : 'HIDDEN DATA TRAP',
        theme.highlight
      );
      break;
    }

    case 'crypto-chart': {
      // Animated Pump-and-Rugpull Candles / Predatory Interest Gauge
      drawRoundedRect(ctx, 115, 152, 415, 232, 20);
      ctx.fillStyle = 'rgba(15, 14, 10, 0.92)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = stageAccent;
      ctx.stroke();

      const heights = [45, 78, 120, 150, 95, 32];
      for (let i = 0; i < heights.length; i++) {
        const bx = 152 + i * 58;
        const bh = heights[i];
        const by = 345 - bh;
        ctx.fillStyle = i < 4 ? '#10B981' : '#EF4444';
        ctx.fillRect(bx, by, 34, bh);
      }

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 700, centerY, 1.05, '#10B981', '#ECFDF5', globalTime);
      } else {
        drawRightCard(
          ctx,
          560,
          168,
          290,
          200,
          stageAccent,
          'rgba(32, 12, 16, 0.92)',
          theme.variantTag === 'loan' ? 'LOAN RISK METER' : 'MARKET ALERT',
          scene.visualProp,
          'VERIFY SEBI / RBI FIRST',
          theme.highlight
        );
      }
      break;
    }

    case 'domino-vault':
    default: {
      // 3 Linked Credential Dominoes / Encrypted Folders
      const labels =
        theme.variantTag === 'ransomware'
          ? ['.EXE', 'FILES', 'BACKUP']
          : ['GAME', 'EMAIL', 'BANK'];
      for (let i = 0; i < 3; i++) {
        const dx = 145 + i * 135;
        const dy = 175 + (stage === 'trap' ? i * 10 : 0);
        ctx.save();
        ctx.translate(dx + 45, dy + 80);
        if (stage === 'trap' && i < 2) {
          ctx.rotate(0.16);
        }
        drawRoundedRect(ctx, -45, -80, 90, 160, 14);
        ctx.fillStyle = stage === 'shield' ? '#064E3B' : '#11223D';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = stage === 'shield' ? '#34D399' : i === 2 ? '#EF4444' : theme.primary;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(labels[i], 0, -28);
        ctx.font = '30px system-ui, sans-serif';
        ctx.fillText(stage === 'shield' ? '🛡️' : scene.badgeEmoji, 0, 24);
        ctx.restore();
      }

      if (stage === 'shield') {
        drawShieldGraphic(ctx, 705, centerY, 1.05, '#10B981', '#ECFDF5', globalTime);
      } else {
        drawRightCard(
          ctx,
          575,
          168,
          275,
          200,
          stageAccent,
          'rgba(14, 18, 32, 0.92)',
          'CHAIN REACTION',
          scene.visualProp,
          'USE UNIQUE PASSWORDS + 2FA',
          theme.highlight
        );
      }
      break;
    }
  }
}
