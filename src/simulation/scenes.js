// Adegan (scene) penggambaran tiap skenario simulasi di Canvas 2D.
import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmt4, fmtFlow, fmtInt, fmtSigned1 } from '../lib/format.js';
import { drawArrow, drawCSBox, drawDottedText, drawMathPill, drawMathSubText } from './draw.js';
import { computeElbowMomentum, computeHydraulicBalance, computePlanetary, computePumpGaugesPower, computePumpMotorPower, computePumpPower, computeScrewPower } from './derive.js';
import { drawHoverHighlight, markLabel, markPart, markTextLabel, mathTagWithInspect, resetInspect, tagWithInspect } from './inspect.js';

export function drawTankScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const tw = Math.min(340, viewW * 0.44), th = Math.min(220, viewH * 0.58);
  const tx = (viewW - tw) / 2, ty = (viewH - th) / 2 + 8;
  const pipeW = Math.max(66, (viewW - tw) / 2 - 44), inY = ty + 48, outY = ty + th - 48, pipeH = 26;
  const fluidH = Math.max(0, Math.min(1, s.mStored / s.mMax)) * (th - 6), fluidY = ty + th - fluidH;

  const inVis = { x: tx - pipeW, y: inY - pipeH / 2, w: pipeW, h: pipeH };
  const outVis = { x: tx + tw, y: outY - pipeH / 2, w: pipeW, h: pipeH };
  markPart(s, 'inletPipe', s.mIn > 0.05 ? { x: inVis.x, y: inVis.y - 22, w: inVis.w, h: inVis.h + 24 } : inVis, inVis);
  markPart(s, 'outletPipe', (!s.empty && s.mOut > 0.05) ? { x: outVis.x, y: outVis.y - 2, w: outVis.w, h: outVis.h + 24 } : outVis, outVis);

  ctx.fillStyle = '#18181b'; ctx.strokeStyle = 'rgba(237,237,237,0.25)'; ctx.lineWidth = 1.5;
  ctx.fillRect(tx - pipeW, inY - pipeH / 2, pipeW, pipeH);
  ctx.beginPath(); ctx.moveTo(tx - pipeW, inY - pipeH / 2); ctx.lineTo(tx, inY - pipeH / 2); ctx.moveTo(tx - pipeW, inY + pipeH / 2); ctx.lineTo(tx, inY + pipeH / 2); ctx.stroke();
  ctx.fillRect(tx + tw, outY - pipeH / 2, pipeW, pipeH);
  ctx.beginPath(); ctx.moveTo(tx + tw, outY - pipeH / 2); ctx.lineTo(tx + tw + pipeW, outY - pipeH / 2); ctx.moveTo(tx + tw, outY + pipeH / 2); ctx.lineTo(tx + tw + pipeW, outY + pipeH / 2); ctx.stroke();

  if (s.mIn > 0.05) { ctx.fillStyle = 'rgba(76,195,138,0.22)'; ctx.fillRect(tx - pipeW, inY - pipeH / 2 + 2, pipeW, pipeH - 4); }
  if (!s.empty && s.mOut > 0.05) { ctx.fillStyle = 'rgba(229,72,77,0.22)'; ctx.fillRect(tx + tw, outY - pipeH / 2 + 2, pipeW, pipeH - 4); }

  ctx.fillStyle = '#151518'; ctx.fillRect(tx, ty, tw, th);
  const cvA = s.focus === 'cs' ? 0.04 : (s.focus === 'cv' || s.hoverTarget === 'cv') ? 0.2 : 0.08;
  ctx.fillStyle = `rgba(56,189,248,${cvA})`; ctx.fillRect(tx, ty, tw, th);

  if (fluidH > 1) {
    ctx.fillStyle = fl.tint; ctx.fillRect(tx + 2, fluidY, tw - 4, fluidH);
    ctx.strokeStyle = fl.top; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx + 2, fluidY); ctx.lineTo(tx + tw - 2, fluidY); ctx.stroke();
  }
  if (s.overflowing) {
    ctx.fillStyle = 'rgba(229,72,77,0.35)'; ctx.fillRect(tx + tw + 1, ty, 6, th);
    tagWithInspect(ctx, s, 'overflowTag', tx + tw + 14, ty + 14, 'Meluap', '#e5484d', 'left');
  }

  ctx.strokeStyle = 'rgba(237,237,237,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx, ty); ctx.lineTo(tx, inY - pipeH / 2); ctx.moveTo(tx, inY + pipeH / 2); ctx.lineTo(tx, ty + th);
  ctx.lineTo(tx + tw, ty + th); ctx.lineTo(tx + tw, outY + pipeH / 2); ctx.moveTo(tx + tw, outY - pipeH / 2); ctx.lineTo(tx + tw, ty);
  ctx.stroke();

  if (s.showParticles) {
    for (const p of parts) {
      if (p.zone === 'in' && s.mIn > 0.05) { ctx.fillStyle = '#4cc38a'; ctx.beginPath(); ctx.arc(tx - pipeW + p.t * (pipeW + 10), inY + p.lane * (pipeH - 10), p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'out' && !s.empty && s.mOut > 0.05) { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(tx + tw - 8 + p.t * (pipeW + 8), outY + p.lane * (pipeH - 10), p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'cv' && fluidH > 12) { ctx.fillStyle = fl.top; ctx.beginPath(); ctx.arc(tx + 10 + p.x * (tw - 20), fluidY + 8 + p.y * (fluidH - 14), p.size * 0.9, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  if (s.mIn > 0.05) {
    drawArrow(ctx, tx - pipeW + 8, inY - pipeH / 2 - 14, Math.min(tx - 12, tx - pipeW + 32 + (s.mIn / 15) * 32), inY - pipeH / 2 - 14, '#4cc38a', 2);
    mathTagWithInspect(
      ctx, s, 'mInTag',
      narrow ? 8 : tx - pipeW / 2,
      inY - pipeH / 2 - 36,
      'm', 'in', true,
      narrow ? ` = ${fmt1(s.mIn)}` : ` = ${fmt1(s.mIn)} kg/s`,
      '#4cc38a',
      narrow ? 'left' : 'center',
    );
  }
  if (!s.empty && s.mOut > 0.05) {
    drawArrow(ctx, tx + tw + 12, outY + pipeH / 2 + 14, Math.min(viewW - 10, tx + tw + 36 + (s.mOut / 15) * 32), outY + pipeH / 2 + 14, '#e5484d', 2);
    mathTagWithInspect(
      ctx, s, 'mOutTag',
      narrow ? viewW - 8 : tx + tw + pipeW / 2,
      outY + pipeH / 2 + 36,
      'm', 'out', true,
      narrow ? ` = ${fmt1(s.mOut)}` : ` = ${fmt1(s.mOut)} kg/s`,
      '#e5484d',
      narrow ? 'right' : 'center',
    );
  }
  if (s.showCS) {
    ctx.strokeStyle = '#4cc38a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx - 6, inY - pipeH / 2 + 2); ctx.lineTo(tx - 6, inY + pipeH / 2 - 2); ctx.stroke();
    ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + tw + 6, outY - pipeH / 2 + 2); ctx.lineTo(tx + tw + 6, outY + pipeH / 2 - 2); ctx.stroke();
  }
  const csLabels = drawCSBox(ctx, s, tx - 6, ty - 6, tw + 12, th + 12, 'CS · Control Surface (tetap)');
  markLabel(s, 'csLabel', csLabels.csLabel);
  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = s.focus === 'cs' ? 'rgba(237,237,237,0.35)' : '#ededed'; ctx.textAlign = 'center';
    const cvText = 'CV · Control Volume';
    ctx.fillText(cvText, tx + tw / 2, ty + 28);
    markTextLabel(s, 'cvLabel', ctx, cvText, tx + tw / 2, ty + 28, 12);
    ctx.font = '400 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#a1a1a6';
    const massText = `m = ${fmt1(s.mStored)} / ${fmt1(s.mMax)} kg`;
    ctx.fillText(massText, tx + tw / 2, ty + 46);
    markTextLabel(s, 'massTag', ctx, massText, tx + tw / 2, ty + 46, 11);
    ctx.textAlign = 'left';
    tagWithInspect(ctx, s, 'csInLabel', tx - 10, inY + pipeH / 2 + 18, 'CS berpori', '#4cc38a', 'right');
    tagWithInspect(ctx, s, 'csOutLabel', tx + tw + 10, outY - pipeH / 2 - 18, 'CS berpori', '#e5484d', 'left');
    tagWithInspect(ctx, s, 'solidWallLabel', tx + tw / 2, ty + th + 28, 'Dinding padat (tanpa aliran massa)', '#a1a1a6', 'center');
  }
}

export function drawHydraulicScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const veryShort = viewH < 285;
  const hyd = computeHydraulicBalance({
    mIn: s.mIn,
    hydFrontBias: s.hydFrontBias,
    hydLeak: s.hydLeak,
    hydAirBubble: s.hydAirBubble,
    hydBubbleMass: s.hydBubbleMass,
    hydBubbleRate: s.hydBubbleRate,
  });

  const midY = veryShort ? viewH * 0.49 : viewH * 0.5;
  const stepY = veryShort ? 38 : narrow ? 44 : 62;
  const branchYs = [
    midY - stepY * 1.5,
    midY - stepY * 0.5,
    midY + stepY * 0.5,
    midY + stepY * 1.5,
  ];
  const branchH = veryShort ? 15 : narrow ? 18 : 24;
  const mainPipeH = veryShort ? 24 : narrow ? 28 : 38;

  const masterW = narrow ? 26 : 44;
  const masterH = narrow ? 70 : 96;
  const xMaster = narrow ? 10 : Math.max(58, viewW * 0.08);
  const xPipeStart = xMaster + masterW;
  const xManifold = narrow ? Math.round(viewW * 0.35) : Math.round(viewW * 0.33);
  const manifoldW = narrow ? 14 : 24;
  const xBranchStart = xManifold + manifoldW;
  const calW = narrow ? 22 : 34;
  const calH = branchH + (narrow ? 10 : 14);
  const xCal = narrow ? viewW - 88 : viewW - Math.max(156, viewW * 0.19);
  const branchLen = Math.max(36, xCal - xBranchStart);
  const manTop = branchYs[0] - branchH / 2 - (narrow ? 6 : 10);
  const manBot = branchYs[3] + branchH / 2 + (narrow ? 6 : 10);
  const manH = manBot - manTop;
  const osc = Math.sin(s.time * 2.2) * (s.mIn / 15) * (narrow ? 3 : 5);

  const wheels = [
    { key: 'FL', label: 'FL', rate: hyd.mFL, y: branchYs[0], isFront: true },
    { key: 'FR', label: 'FR', rate: hyd.mFR, y: branchYs[1], isFront: true },
    { key: 'BL', label: 'BL', rate: hyd.mBL, y: branchYs[2], isFront: false },
    { key: 'BR', label: 'BR', rate: hyd.mBR, y: branchYs[3], isFront: false },
  ];

  // Daftarkan hitbox komponen
  markPart(s, 'master', { x: xMaster, y: midY - masterH / 2, w: masterW, h: masterH });
  markPart(s, 'mainPipe', { x: xPipeStart, y: midY - mainPipeH / 2, w: Math.max(10, xManifold - xPipeStart), h: mainPipeH });
  markPart(s, 'manifold', { x: xManifold, y: manTop, w: manifoldW, h: manH });
  for (const w of wheels) {
    markPart(s, `branch${w.key}`, { x: xBranchStart, y: w.y - branchH / 2, w: branchLen, h: branchH });
    markPart(s, `caliper${w.key}`, { x: xCal, y: w.y - calH / 2, w: calW, h: calH });
  }

  // Sorotan CV halus saat fokus atau hover CV
  const csX = s.hydBoundary === 'pipe'
    ? xPipeStart + (narrow ? 12 : 24)
    : xMaster + masterW - (narrow ? 10 : 16) + osc;
  const csRight = s.hydBoundary === 'pipe'
    ? xCal - (narrow ? 12 : 24)
    : xCal + (narrow ? 10 : 16) + osc;
  const csW = Math.max(40, csRight - csX);
  const csY = manTop - (narrow ? 5 : 8);
  const csH = manH + (narrow ? 10 : 16);
  const csBot = csY + csH;
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Master silinder + piston
  ctx.fillStyle = '#1d1d20';
  ctx.strokeStyle = 'rgba(237,237,237,0.38)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(xMaster, midY - masterH / 2, masterW, masterH);
  ctx.strokeRect(xMaster, midY - masterH / 2, masterW, masterH);
  ctx.fillStyle = '#32323a';
  ctx.fillRect(xMaster + masterW - (narrow ? 10 : 14) + osc, midY - masterH / 2 + 5, narrow ? 7 : 10, masterH - 10);

  // Saluran utama
  ctx.fillStyle = '#151518';
  ctx.fillRect(xPipeStart, midY - mainPipeH / 2, xManifold - xPipeStart, mainPipeH);
  ctx.fillStyle = fl.tint;
  ctx.fillRect(xPipeStart, midY - mainPipeH / 2 + 2, xManifold - xPipeStart, mainPipeH - 4);
  ctx.strokeStyle = 'rgba(237,237,237,0.48)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(xPipeStart, midY - mainPipeH / 2); ctx.lineTo(xManifold, midY - mainPipeH / 2);
  ctx.moveTo(xPipeStart, midY + mainPipeH / 2); ctx.lineTo(xManifold, midY + mainPipeH / 2);
  ctx.stroke();

  // Blok manifold pembagi 4 roda
  ctx.fillStyle = '#1a1a1f';
  ctx.fillRect(xManifold, manTop, manifoldW, manH);
  ctx.fillStyle = fl.tint;
  ctx.fillRect(xManifold + 2, manTop + 2, manifoldW - 4, manH - 4);
  ctx.strokeStyle = 'rgba(237,237,237,0.5)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(xManifold, manTop, manifoldW, manH);

  // 4 cabang roda + kaliper
  for (const w of wheels) {
    const by0 = w.y - branchH / 2;
    ctx.fillStyle = '#151518';
    ctx.fillRect(xBranchStart, by0, branchLen, branchH);
    const tintAlpha = s.mIn > 0.05 ? (w.isFront ? 0.95 : 0.72) : 0.25;
    ctx.save();
    ctx.globalAlpha = tintAlpha;
    ctx.fillStyle = fl.tint;
    ctx.fillRect(xBranchStart, by0 + 2, branchLen, branchH - 4);
    ctx.restore();
    ctx.strokeStyle = w.isFront ? 'rgba(237,237,237,0.52)' : 'rgba(237,237,237,0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(xBranchStart, by0); ctx.lineTo(xCal, by0);
    ctx.moveTo(xBranchStart, by0 + branchH); ctx.lineTo(xCal, by0 + branchH);
    ctx.stroke();

    // Kaliper roda
    ctx.fillStyle = '#1d1d20';
    ctx.strokeStyle = 'rgba(237,237,237,0.4)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(xCal, w.y - calH / 2, calW, calH);
    ctx.strokeRect(xCal, w.y - calH / 2, calW, calH);
    // Piston kaliper bergerak kecil
    ctx.fillStyle = '#32323a';
    const wShift = osc * (w.rate / Math.max(0.5, s.mIn || 1)) * 1.4;
    ctx.fillRect(xCal + 3 + wShift, w.y - calH / 2 + 4, narrow ? 6 : 9, calH - 8);
  }

  // Visual gelembung udara (kompresibel) di jalur utama — menyusut saat tekanan/massa tersimpan naik
  if (s.hydAirBubble) {
    const bx = xPipeStart + (xManifold - xPipeStart) * 0.52;
    const by = midY - 1;
    const maxR = narrow ? 10 : 16;
    const compFrac = Math.min(1, hyd.bubbleMass / 10.0);
    const rx = maxR * (1 - compFrac * 0.42);
    const ry = (mainPipeH * 0.34) * (1 - compFrac * 0.38);
    ctx.save();
    // Ring luar putus-putus: ukuran awal sebelum terkompresi
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.45)';
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(bx, by, maxR, mainPipeH * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Isi gelembung udara
    ctx.fillStyle = 'rgba(217, 155, 38, 0.34)';
    ctx.strokeStyle = '#d99b26';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(bx, by, Math.max(4, rx), Math.max(3, ry), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    markPart(s, 'airBubble', { x: bx - maxR - 3, y: by - mainPipeH * 0.4, w: (maxR + 3) * 2, h: mainPipeH * 0.8 });
    tagWithInspect(
      ctx, s, 'airBubbleTag',
      bx, midY - mainPipeH / 2 - (narrow ? 12 : 16),
      narrow ? 'Udara' : 'Gelembung udara', '#d99b26', 'center',
    );
  }

  // Partikel aliran: 0..15 saluran utama, 16..59 cabang 4 roda, 60..67 tetesan bocor
  if (s.showParticles) {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (i < 16) {
        const px = xPipeStart + 4 + p.t * Math.max(8, xManifold - xPipeStart - 8);
        const py = midY + p.lane * (mainPipeH - 10);
        ctx.fillStyle = s.mIn > 0.05 ? '#4cc38a' : '#85858b';
        ctx.beginPath(); ctx.arc(px, py, p.size * 0.95, 0, Math.PI * 2); ctx.fill();
      } else if (i < 60) {
        const w = wheels[i % 4];
        const px = xBranchStart + 4 + p.t * Math.max(8, branchLen - 8);
        const py = w.y + p.lane * (branchH - 8);
        ctx.fillStyle = w.rate > 0.05 ? (w.isFront ? fl.top : '#a1a1a6') : '#52525b';
        ctx.beginPath(); ctx.arc(px, py, p.size * (w.isFront ? 0.92 : 0.78), 0, Math.PI * 2); ctx.fill();
      } else if (s.hydLeak && hyd.leakRate > 0.05) {
        const leakX = xManifold + manifoldW * 0.5;
        const dripLen = veryShort ? 36 : narrow ? 46 : 60;
        const px = leakX + p.lane * 7;
        const py = manBot + 4 + p.t * dripLen;
        ctx.fillStyle = '#e5484d';
        ctx.beginPath(); ctx.arc(px, py, p.size * 0.95, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Visual kebocoran di bawah blok manifold
  if (s.hydLeak) {
    const leakX = xManifold + manifoldW * 0.5;
    ctx.save();
    ctx.strokeStyle = '#e5484d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leakX - 6, manBot - 2);
    ctx.lineTo(leakX + 6, manBot + 2);
    ctx.stroke();
    ctx.restore();
    markPart(s, 'leakCrack', { x: leakX - 12, y: manBot - 8, w: 24, h: 20 });
    if (hyd.leakRate > 0.05) {
      drawArrow(ctx, leakX, manBot + 6, leakX, Math.min(viewH - 10, manBot + (veryShort ? 32 : 44)), '#e5484d', 2);
    }
    tagWithInspect(
      ctx, s, 'leakTag',
      leakX - (narrow ? 10 : 16),
      Math.min(viewH - 14, csBot + (veryShort ? 20 : 24)),
      narrow ? `Bocor ${fmt1(hyd.leakRate)}` : `Bocor = ${fmt1(hyd.leakRate)} kg/s`,
      '#e5484d', 'right',
    );
  }

  // Kotak CS (pipa/manifold kaku vs menempel piston)
  const csLabelText = s.hydBoundary === 'pipe'
    ? (narrow ? 'CS · Manifold kaku' : 'CS · Pipa & manifold kaku (disarankan)')
    : (narrow ? 'CS · Ujung piston' : 'CS · Menempel piston (bergerak)');
  const csLabels = drawCSBox(ctx, s, csX, csY, csW, csH, csLabelText, s.hydBoundary === 'piston', {
    movingLabel: narrow ? 'batas bergerak' : 'batas bergerak (padat)',
    csAlign: s.hydBoundary === 'piston' ? 'left' : (narrow ? 'center' : 'left'),
    labelPill: true,
    labelLift: narrow ? 4 : 4,
  });
  markLabel(s, 'csLabel', csLabels.csLabel);
  markLabel(s, 'movingBoundary', csLabels.movingLabel);

  // Panah aliran masuk di kiri master
  if (s.mIn > 0.05 && !narrow) {
    const aLen = 20 + (s.mIn / 15) * 24;
    drawArrow(ctx, Math.max(8, xMaster - 10 - aLen * 0.6), midY, xMaster - 4, midY, '#4cc38a', 2);
  }
  tagWithInspect(
    ctx, s, 'masterLabel',
    narrow ? 8 : xMaster + masterW / 2,
    midY - masterH / 2 - (narrow ? 12 : 12),
    'Master', '#ededed', narrow ? 'left' : 'center',
  );
  mathTagWithInspect(
    ctx, s, 'mInTag',
    narrow ? 8 : Math.max(10, xMaster - 6),
    midY + masterH / 2 + (narrow ? 20 : 20),
    'm', 'in', true, narrow ? ` = ${fmt1(s.mIn)}` : ` = ${fmt1(s.mIn)} kg/s`,
    '#4cc38a', 'left',
  );

  // Tag debit massa untuk tiap roda (FL, FR, BL, BR)
  for (const w of wheels) {
    const tagText = narrow ? `${w.label} ${fmtFlow(w.rate)}` : `${w.label} · ${fmtFlow(w.rate)} kg/s`;
    tagWithInspect(
      ctx, s, `wheelTag${w.key}`,
      xCal + calW + (narrow ? 5 : 10),
      w.y,
      tagText,
      w.isFront ? '#ededed' : '#a1a1a6',
      'left',
    );
  }

  // Ringkasan neraca di bagian bawah
  const netColor = Math.abs(hyd.imbalance) > 0.05 ? (s.hydLeak ? '#e5484d' : '#d99b26') : '#38bdf8';
  const netX = s.hydLeak
    ? (narrow ? viewW - 8 : Math.max(xManifold + 160, viewW * 0.6))
    : (narrow ? viewW - 8 : viewW * 0.5);
  const netAlign = s.hydLeak ? (narrow ? 'right' : 'center') : (narrow ? 'right' : 'center');
  const netRest = narrow
    ? ` = ${fmtSigned1(hyd.imbalance)}`
    : ` = ${fmtSigned1(hyd.imbalance)} kg/s  ·  Σṁ_roda = ${fmt1(hyd.wheelsTotal)}`;
  mathTagWithInspect(
    ctx, s, 'flowTag',
    netX,
    Math.min(viewH - 14, csBot + (veryShort ? 20 : 24)),
    s.hydAirBubble ? 'd(ρV)/dt' : 'Δṁ', '', false,
    s.hydAirBubble && !narrow
      ? ` = ${fmtSigned1(hyd.bubbleRate)} kg/s  ·  Σṁ_roda = ${fmt1(hyd.wheelsTotal)}`
      : netRest,
    netColor, netAlign,
  );
}

export function drawMovingScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const cw = Math.min(280, viewW * 0.38), chMax = Math.min(230, viewH * 0.62);
  const cx = (viewW - cw) / 2, baseY = viewH / 2 + chMax / 2 + 6;
  const cvH = 52 + s.pistonPos * (chMax - 52), pistonY = baseY - cvH;
  const pipeW = Math.max(66, (viewW - cw) / 2 - 48), portY = baseY - 26, portH = 22;
  const rodTop = Math.max(18, pistonY - 82);
  const wallH = Math.max(0, pistonY - 6 - (baseY - chMax));
  markPart(s, 'inPort', { x: cx - pipeW, y: portY - portH / 2, w: pipeW, h: portH });
  markPart(s, 'outPort', { x: cx + cw, y: portY - portH / 2, w: pipeW, h: portH });
  markPart(s, 'rod', { x: cx + cw / 2 - 14, y: rodTop, w: 28, h: Math.max(0, pistonY - 6 - rodTop) }, { x: cx + cw / 2 - 12, y: rodTop, w: 24, h: Math.max(0, pistonY - 6 - rodTop) });
  markPart(s, 'pistonHead', { x: cx + 3, y: pistonY - 6, w: cw - 6, h: 18 });
  if (wallH > 4) {
    markPart(s, 'cylinder', { x: cx - 6, y: baseY - chMax, w: 12, h: wallH }, { x: cx - 2, y: baseY - chMax, w: 4, h: wallH });
    markPart(s, 'cylinder', { x: cx + cw - 6, y: baseY - chMax, w: 12, h: wallH }, { x: cx + cw - 2, y: baseY - chMax, w: 4, h: wallH });
  }

  ctx.fillStyle = '#18181b'; ctx.strokeStyle = 'rgba(237,237,237,0.25)'; ctx.lineWidth = 1.5;
  ctx.fillRect(cx - pipeW, portY - portH / 2, pipeW, portH); ctx.strokeRect(cx - pipeW, portY - portH / 2, pipeW, portH);
  ctx.fillRect(cx + cw, portY - portH / 2, pipeW, portH); ctx.strokeRect(cx + cw, portY - portH / 2, pipeW, portH);
  ctx.fillStyle = fl.tint; ctx.fillRect(cx + 2, pistonY + 12, cw - 4, cvH - 12);
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.fillRect(cx + 2, pistonY + 12, cw - 4, cvH - 12);
  }
  ctx.strokeStyle = 'rgba(237,237,237,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, baseY - chMax); ctx.lineTo(cx, baseY); ctx.lineTo(cx + cw, baseY); ctx.lineTo(cx + cw, baseY - chMax); ctx.stroke();
  ctx.fillStyle = '#2e2e34'; ctx.strokeStyle = 'rgba(237,237,237,0.45)'; ctx.lineWidth = 1.5;
  ctx.fillRect(cx + 3, pistonY - 6, cw - 6, 18); ctx.strokeRect(cx + 3, pistonY - 6, cw - 6, 18);
  ctx.fillStyle = '#252529';
  ctx.fillRect(cx + cw / 2 - 12, rodTop, 24, Math.max(0, pistonY - 6 - rodTop));
  ctx.strokeRect(cx + cw / 2 - 12, rodTop, 24, Math.max(0, pistonY - 6 - rodTop));

  if (Math.abs(s.pistonVel) > 0.05) {
    const aLen = 18 + Math.abs(s.pistonVel) * 20;
    const ax = cx + cw / 2 + 28;
    if (s.pistonVel > 0) {
      const yStart = pistonY - 22;
      const yEnd = Math.max(12, yStart - aLen);
      drawArrow(ctx, ax, yStart, ax, yEnd, '#38bdf8', 2);
      mathTagWithInspect(ctx, s, 'vPistonTag', ax + 10, Math.max(20, (yStart + yEnd) / 2), 'v', 'p', false, ` = ${fmtSigned1(s.pistonVel)} m/s`, '#38bdf8', 'left');
    } else {
      const yEnd = pistonY - 14;
      const yStart = Math.max(12, yEnd - aLen);
      drawArrow(ctx, ax, yStart, ax, yEnd, '#38bdf8', 2);
      mathTagWithInspect(ctx, s, 'vPistonTag', ax + 10, Math.max(20, (yStart + yEnd) / 2), 'v', 'p', false, ` = ${fmtSigned1(s.pistonVel)} m/s`, '#38bdf8', 'left');
    }
  }
  if (s.showParticles) {
    for (const p of parts) {
      if (p.zone === 'in' && s.mIn > 0.05) { ctx.fillStyle = '#4cc38a'; ctx.beginPath(); ctx.arc(cx - pipeW + p.t * (pipeW + 6), portY + p.lane * 10, p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'out' && s.mOut > 0.05) { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(cx + cw - 4 + p.t * (pipeW + 4), portY + p.lane * 10, p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'cv') { ctx.fillStyle = fl.top; ctx.beginPath(); ctx.arc(cx + 10 + p.x * (cw - 20), pistonY + 18 + p.y * Math.max(16, cvH - 28), p.size * 0.9, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  const csLabels = drawCSBox(ctx, s, cx - 5, pistonY + 12, cw + 10, cvH - 6, 'CS · Moving Control Surface', true, {
    csBelow: true,
    csBelowY: baseY + 26,
    csAlign: 'center',
    movingLabel: narrow ? 'batas padat' : 'batas bergerak',
    movingY: pistonY - 12,
    movingX: cx + cw / 2 - 18,
    movingAlign: 'right',
    labelPill: true,
  });
  markLabel(s, 'csLabel', csLabels.csLabel);
  markLabel(s, 'movingBoundary', csLabels.movingLabel);
  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#ededed'; ctx.textAlign = 'center';
    const cvText = 'CV · V(t) berubah';
    const cvY = pistonY + cvH / 2 + 8;
    ctx.fillText(cvText, cx + cw / 2, cvY);
    markTextLabel(s, 'cvLabel', ctx, cvText, cx + cw / 2, cvY, 12);
    ctx.textAlign = 'left';
    mathTagWithInspect(
      ctx, s, 'mInTag',
      narrow ? Math.max(8, cx - 12) : cx - pipeW / 2,
      portY - 28,
      'm', 'in', true, ` = ${fmt1(s.mIn)}`, '#4cc38a',
      narrow ? 'right' : 'center',
    );
    mathTagWithInspect(
      ctx, s, 'mOutTag',
      narrow ? Math.min(viewW - 8, cx + cw + 12) : cx + cw + pipeW / 2,
      portY - 28,
      'm', 'out', true, ` = ${fmt1(s.mOut)}`, '#e5484d',
      narrow ? 'left' : 'center',
    );
  }
}

export function drawJetScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const veryShort = viewH < 290;
  const midY = veryShort ? viewH / 2 - 2 : viewH / 2 + 2;
  const theta = (s.jetAngle * Math.PI) / 180;
  const cosT = Math.abs(Math.cos(theta)) < 1e-9 ? 0 : Math.cos(theta);
  const sinT = Math.abs(Math.sin(theta)) < 1e-9 ? 0 : Math.sin(theta);

  const nozzleX = narrow ? 38 : Math.max(76, viewW * 0.14);
  const xImpact = narrow ? viewW * 0.52 : viewW * 0.5;
  const wallX = narrow ? viewW - 22 : Math.min(viewW - 104, xImpact + 190);
  const jetH = narrow ? 18 : 24;
  const splitH = jetH * 0.56;
  const plateHalf = narrow ? 34 : 46;
  const streamLen = narrow ? (veryShort ? 56 : 70) : Math.min(112, viewH * 0.29);
  const gapFor = (branch) => branch * (jetH * 0.32 + Math.max(0, -cosT) * (narrow ? 14 : 18) + (s.jetAngle < 20 ? 5 : 0));

  const csW = narrow ? 84 : 148;
  const csH = narrow ? (veryShort ? 104 : 116) : 158;
  const csX = xImpact - csW * 0.5;
  const csY = midY - csH * 0.5;

  // Hitbox komponen (urutan belakang -> depan, dipakai resolveInspect dan drawHoverHighlight).
  const nozVis = { x: Math.max(0, nozzleX - 38), y: midY - jetH * 0.9, w: 38, h: jetH * 1.8 };
  markPart(s, 'nozzleMouth', nozVis);
  if (s.mIn > 0.05) {
    markPart(s, 'incomingJet', { x: nozzleX, y: midY - jetH / 2, w: Math.max(10, xImpact - nozzleX), h: jetH });
  }
  const strutLeft = xImpact + (s.jetAngle > 95 ? 16 : 6);
  markPart(s, 'strut', { x: strutLeft, y: midY - 7, w: Math.max(12, wallX - strutLeft), h: 14 }, { x: strutLeft, y: midY - 6, w: Math.max(12, wallX - strutLeft), h: 12 });
  markPart(s, 'wall', { x: wallX, y: midY - 56, w: 18, h: 112 });

  // Dinding penahan (hatched rigid wall) & batang penyangga.
  ctx.save();
  ctx.fillStyle = '#1b1b20';
  ctx.strokeStyle = 'rgba(237,237,237,0.32)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(strutLeft, midY - 6, Math.max(0, wallX - strutLeft), 12);
  ctx.strokeRect(strutLeft, midY - 6, Math.max(0, wallX - strutLeft), 12);

  ctx.fillStyle = '#1d1d22';
  ctx.fillRect(wallX, midY - 56, 14, 112);
  ctx.beginPath();
  ctx.moveTo(wallX, midY - 56);
  ctx.lineTo(wallX, midY + 56);
  ctx.strokeStyle = 'rgba(237,237,237,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(237,237,237,0.18)';
  ctx.lineWidth = 1;
  for (let hy = midY - 50; hy <= midY + 50; hy += 12) {
    ctx.beginPath();
    ctx.moveTo(wallX, hy);
    ctx.lineTo(wallX + 12, hy + 8);
    ctx.stroke();
  }
  ctx.restore();

  // Sorotan CV halus saat fokus/hover CV.
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56,189,248,0.1)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Semburan fluida masuk (datar dari nosel ke pelat) & dua cabang keluar (±θ).
  const drawBranch = (branch, partId) => {
    const gy = gapFor(branch);
    const sx = s.jetAngle > 95 ? xImpact - 2 : xImpact + 2;
    const sy = midY + gy;
    const ex = Math.max(12, Math.min(viewW - 12, sx + cosT * streamLen));
    const ey = Math.max(14, Math.min(viewH - 14, sy + branch * sinT * streamLen));
    const nx = -branch * sinT;
    const ny = cosT;
    const half = splitH * 0.5;

    ctx.save();
    ctx.beginPath();
    if (s.jetAngle > 95) {
      // Mangkuk melengkung: aliran memutar keluar dari tengah menuju sudut ±θ.
      ctx.moveTo(xImpact + 4, midY + branch * 1);
      ctx.quadraticCurveTo(xImpact + 8, midY + gy, sx, sy);
    } else {
      ctx.moveTo(xImpact - 4, midY + branch * 2);
      ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = fl.tint;
    ctx.lineWidth = splitH;
    ctx.lineCap = 'round';
    ctx.stroke();

    const grad = ctx.createLinearGradient(sx, sy, ex, ey);
    grad.addColorStop(0, 'rgba(217, 155, 38, 0.34)');
    grad.addColorStop(1, 'rgba(217, 155, 38, 0.05)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sx + nx * half, sy + ny * half);
    ctx.lineTo(ex + nx * half * 1.15, ey + ny * half * 1.15);
    ctx.lineTo(ex - nx * half * 1.15, ey - ny * half * 1.15);
    ctx.lineTo(sx - nx * half, sy - ny * half);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(237,237,237,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + nx * half, sy + ny * half);
    ctx.lineTo(ex + nx * half * 1.15, ey + ny * half * 1.15);
    ctx.moveTo(sx - nx * half, sy - ny * half);
    ctx.lineTo(ex - nx * half * 1.15, ey - ny * half * 1.15);
    ctx.stroke();
    ctx.restore();

    const bx = Math.min(sx, ex) - 8;
    const by = Math.min(sy, ey) - 8;
    const bw = Math.abs(ex - sx) + 16;
    const bh = Math.abs(ey - sy) + 16;
    markPart(s, partId, { x: bx, y: by, w: bw, h: bh });
    return { sx, sy, ex, ey };
  };

  let upperEnd = null;
  let lowerEnd = null;
  if (s.mIn > 0.05) {
    // Jet masuk
    ctx.fillStyle = fl.tint;
    ctx.fillRect(nozzleX, midY - jetH / 2, Math.max(0, xImpact - nozzleX), jetH);
    ctx.strokeStyle = 'rgba(237,237,237,0.45)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(nozzleX, midY - jetH / 2); ctx.lineTo(xImpact, midY - jetH / 2);
    ctx.moveTo(nozzleX, midY + jetH / 2); ctx.lineTo(xImpact, midY + jetH / 2);
    ctx.stroke();

    upperEnd = drawBranch(-1, 'upperStream');
    lowerEnd = drawBranch(1, 'lowerStream');
  }

  // Partikel aliran masuk -> belok halus mengikuti sudut ±θ.
  if (s.showParticles && s.mIn > 0.05) {
    for (const p of parts) {
      if (p.t < 0.5) {
        const u = p.t * 2;
        const px = nozzleX + u * Math.max(10, xImpact - nozzleX);
        const py = midY + p.lane * (jetH - 6);
        ctx.fillStyle = fl.top;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const u = (p.t - 0.5) * 2;
        const b = p.branch;
        const gy = gapFor(b);
        const sx = s.jetAngle > 95 ? xImpact - 2 : xImpact + 2;
        const sy = midY + gy;
        const ex = Math.max(12, Math.min(viewW - 12, sx + cosT * streamLen));
        const ey = Math.max(14, Math.min(viewH - 14, sy + b * sinT * streamLen));
        const nx = -b * sinT;
        const ny = cosT;
        const laneOff = p.lane * (splitH * 0.65);
        let px; let py;
        if (u < 0.25) {
          const k = u / 0.25;
          const x0 = xImpact;
          const y0 = midY + b * 2;
          const cx = s.jetAngle > 95 ? xImpact + 10 : xImpact + 2;
          const cy = midY + gy * 0.85;
          const x1 = sx + nx * laneOff;
          const y1 = sy + ny * laneOff;
          px = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1;
          py = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y1;
        } else {
          const k = (u - 0.25) / 0.75;
          px = sx + (ex - sx) * k + nx * laneOff;
          py = sy + (ey - sy) * k + ny * laneOff;
        }
        ctx.fillStyle = '#d99b26';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Gambar pelat / sudu deflektor / mangkuk Pelton yang berubah mengikuti θ.
  ctx.save();
  ctx.strokeStyle = '#ededed';
  ctx.fillStyle = '#32323a';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  let plateBox = { x: xImpact - 8, y: midY - plateHalf, w: 20, h: plateHalf * 2 };

  if (s.jetAngle < 15) {
    // Bilah tipis sejajar aliran (θ ≈ 0°)
    ctx.beginPath();
    ctx.moveTo(xImpact - 14, midY);
    ctx.lineTo(xImpact + 20, midY - 6);
    ctx.lineTo(xImpact + 20, midY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    plateBox = { x: xImpact - 16, y: midY - 10, w: 38, h: 20 };
  } else if (s.jetAngle <= 95) {
    // Pelat V simetris -> menjadi pelat datar vertikal saat θ = 90°.
    const dx = cosT * plateHalf * 0.78;
    const dy = sinT * plateHalf;
    ctx.beginPath();
    ctx.moveTo(xImpact + dx, midY - dy);
    ctx.lineTo(xImpact, midY);
    ctx.lineTo(xImpact + dx, midY + dy);
    ctx.lineTo(xImpact + dx + 9, midY + dy);
    ctx.lineTo(xImpact + 10, midY);
    ctx.lineTo(xImpact + dx + 9, midY - dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    plateBox = { x: xImpact - 4, y: midY - dy - 4, w: dx + 18, h: dy * 2 + 8 };
  } else {
    // Mangkuk lengkung turbin Pelton (95° < θ <= 180°)
    const cupR = Math.abs(gapFor(1)) + 8;
    const back = 18;
    const lipX = xImpact + cosT * (narrow ? 18 : 24);
    ctx.beginPath();
    ctx.moveTo(lipX, midY - cupR);
    ctx.quadraticCurveTo(xImpact + back + 10, midY - cupR + 2, xImpact + 4, midY);
    ctx.quadraticCurveTo(xImpact + back + 10, midY + cupR - 2, lipX, midY + cupR);
    ctx.lineTo(lipX + 2, midY + cupR + 8);
    ctx.quadraticCurveTo(xImpact + back + 19, midY + cupR + 4, xImpact + 19, midY);
    ctx.quadraticCurveTo(xImpact + back + 19, midY - cupR - 4, lipX + 2, midY - cupR - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    plateBox = { x: Math.min(lipX, xImpact) - 4, y: midY - cupR - 10, w: (xImpact + back + 16) - Math.min(lipX, xImpact), h: (cupR + 10) * 2 };
  }
  ctx.restore();
  markPart(s, 'plate', plateBox, plateBox, 'fg');

  // Nosel penyemprot di sisi kiri.
  ctx.save();
  ctx.fillStyle = '#25252c';
  ctx.strokeStyle = 'rgba(237,237,237,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(nozVis.x, midY - jetH * 0.85);
  ctx.lineTo(nozzleX, midY - jetH * 0.56);
  ctx.lineTo(nozzleX, midY + jetH * 0.56);
  ctx.lineTo(nozVis.x, midY + jetH * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Busur sudut θ di sisi kanan/atas aliran.
  if (s.showLabels && s.mIn > 0.05 && s.jetAngle > 0) {
    const arcR = narrow ? 16 : 24;
    ctx.save();
    ctx.strokeStyle = 'rgba(237,237,237,0.34)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xImpact + 4, midY);
    ctx.lineTo(xImpact + arcR + 12, midY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#d99b26';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(xImpact + 4, midY, arcR, -theta, 0, false);
    ctx.stroke();
    ctx.restore();
  }

  // Kotak CS tetap (inersia)
  const csLabels = drawCSBox(
    ctx, s, csX, csY, csW, csH,
    narrow ? 'CS · Pelat (inersia)' : 'CS · Control Surface tetap (inersia)',
    false,
    { labelLift: narrow ? (veryShort ? 12 : 16) : 10, csAlign: 'center' },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  // Vektor dan tag besaran
  const pIn = s.mIn * s.vJet;
  const pOut = s.mIn * s.vJet * cosT;
  const fPlate = s.mIn * s.vJet * (1 - cosT);
  const eqMass = fPlate / 9.81;

  if (s.mIn > 0.05) {
    // Panah kecepatan/momentum masuk
    const inArrowLen = Math.min(Math.max(22, xImpact - nozzleX - 24), 30 + (s.vJet / 20) * 38);
    drawArrow(ctx, nozzleX + 10, midY, nozzleX + 10 + inArrowLen, midY, '#4cc38a', 2.2);

    // Panah komponen momentum keluar arah-x (muncul bila |cos θ| signifikan)
    if (Math.abs(cosT) > 0.08 && upperEnd) {
      const pOutDir = cosT > 0 ? 1 : -1;
      const pOutLen = 18 + Math.min(44, Math.abs(cosT) * (s.vJet / 20) * 44);
      const ax = narrow ? viewW - 76 : xImpact + csW * 0.5 + 18;
      const ay = csY + 18;
      if (!narrow) drawArrow(ctx, ax, ay, ax + pOutDir * pOutLen, ay, '#e5484d', 2);
    }

    // Panah gaya dorong F_pelat mendorong pelat ke kanan (menekan penyangga)
    if (fPlate > 0.5) {
      const fLen = Math.min(Math.max(24, wallX - strutLeft - 10), 28 + Math.min(72, fPlate * 0.45));
      const fStart = strutLeft + 4;
      const fy = midY + 24;
      drawArrow(ctx, fStart, fy, Math.min(wallX - 4, fStart + fLen), fy, '#d99b26', 2.6);
      const fLabel = narrow ? ` = ${fmt1(fPlate)} N` : ` = ${fmt1(fPlate)} N (≈ ${fmt1(eqMass)} kg)`;
      mathTagWithInspect(
        ctx, s, 'fPlateTag',
        narrow ? Math.min(viewW - 10, wallX - 2) : (fStart + wallX) * 0.5 + 10,
        narrow ? midY + 50 : midY + 48,
        'F', 'pelat', false, fLabel, '#d99b26',
        narrow ? 'right' : 'center',
      );
    }

    const leftTagX = narrow ? 8 : (nozzleX + csX) * 0.5;
    const leftAlign = narrow ? 'left' : 'center';
    mathTagWithInspect(ctx, s, 'pInTag', leftTagX, midY - jetH / 2 - 26, 'P', 'in,x', true, ` = ${fmt1(pIn)} N`, '#4cc38a', leftAlign);
    mathTagWithInspect(ctx, s, 'vJetTag', leftTagX, midY + jetH / 2 + 24, 'v', '', false, ` = ${fmt1(s.vJet)} m/s`, '#a1a1a6', leftAlign);

    const pOutSign = Math.abs(pOut) < 0.05 ? '' : (pOut > 0 ? '+' : '−');
    mathTagWithInspect(
      ctx, s, 'pOutTag',
      narrow ? viewW - 8 : Math.min(viewW - 76, csX + csW + 86),
      narrow ? midY - 36 : (s.jetAngle < 30 ? midY - 64 : midY - 46),
      'P', 'out,x', true, ` = ${pOutSign}${fmt1(Math.abs(pOut))} N`, '#e5484d',
      narrow ? 'right' : 'center',
    );

    tagWithInspect(
      ctx, s, 'thetaTag',
      narrow ? xImpact : xImpact + (s.jetAngle > 100 ? -46 : 44),
      narrow ? csY + csH + 18 : midY - (s.jetAngle > 100 ? 18 : 22),
      `θ = ${s.jetAngle}°`, '#d99b26',
      narrow ? 'center' : (s.jetAngle > 100 ? 'right' : 'left'),
    );

    if (s.showLabels && !narrow && upperEnd && lowerEnd) {
      const mHalf = fmt1(s.mIn / 2);
      const isSide = s.jetAngle >= 25 && s.jetAngle <= 155;
      const uX = isSide ? (upperEnd.ex + (cosT >= 0 ? 40 : -40)) : Math.max(40, Math.min(viewW - 44, upperEnd.ex + (cosT < -0.2 ? -22 : 24)));
      const uY = isSide ? Math.max(20, upperEnd.ey + 4) : (s.jetAngle < 25 ? upperEnd.ey - 14 : Math.max(20, upperEnd.ey - 10));
      const lX = isSide ? (lowerEnd.ex + (cosT >= 0 ? 40 : -40)) : Math.max(40, Math.min(viewW - 44, lowerEnd.ex + (cosT < -0.2 ? -22 : 24)));
      const lY = isSide ? Math.min(viewH - 12, lowerEnd.ey + 4) : Math.min(viewH - 12, lowerEnd.ey + 18);
      const uRect = drawDottedText(ctx, 'm', `/2 = ${mHalf}`, Math.max(44, Math.min(viewW - 44, uX)), uY, '#a1a1a6');
      markLabel(s, 'splitTag', uRect, 4, 4);
      const lRect = drawDottedText(ctx, 'm', `/2 = ${mHalf}`, Math.max(44, Math.min(viewW - 44, lX)), lY, '#a1a1a6');
      markLabel(s, 'splitTag', lRect, 4, 4);
    }
  }

  if (s.showLabels) {
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#ededed';
    const cvText = narrow ? 'CV' : 'CV · Tumbuk';
    const cvX = narrow ? csX + 18 : (s.jetAngle >= 70 && s.jetAngle <= 115 ? csX + 42 : csX + csW * 0.5);
    const cvY = narrow ? csY + 18 : csY + 22;
    ctx.textAlign = 'center';
    ctx.fillText(cvText, cvX, cvY);
    markTextLabel(s, 'cvLabel', ctx, cvText, cvX, cvY, 11);
    ctx.textAlign = 'left';
  }
}

export function drawRocketScene(ctx, s, parts, viewW, viewH) {
  const narrow = viewW < 520;
  const veryNarrow = viewW < 360;
  const veryShort = viewH < 285;
  const cx = viewW * 0.5;
  const isGround = s.rocketFrame === 'ground';

  const rocketMass = Number.isFinite(s.rocketMass) ? s.rocketMass : s.rocketM0;
  const propRemain = Math.max(0, rocketMass - s.rocketMDry);
  const propMax = Math.max(1e-6, s.rocketM0 - s.rocketMDry);
  const propFrac = Math.max(0, Math.min(1, propRemain / propMax));
  const mDotEff = (!s.rocketBurnout && s.rocketMdot > 0.05) ? s.rocketMdot : 0;
  const fThrust = mDotEff * s.rocketVe;
  const accel = rocketMass > 0 ? fThrust / rocketMass : 0;
  const vGasGround = s.rocketVel - s.rocketVe;

  const bodyW = narrow ? 38 : 50;
  const noseH = narrow ? (veryShort ? 24 : 28) : 38;
  const bodyH = narrow ? (veryShort ? 74 : 88) : 128;
  const nozzleH = narrow ? 15 : 22;
  const maxShift = veryShort ? 8 : narrow ? 12 : 20;
  const velShift = isGround ? Math.min(maxShift, (s.rocketVel / 70) * maxShift) : 0;
  const baseNoseY = (veryShort ? 42 : narrow ? 50 : 66) - velShift * 0.55;
  const noseY = Math.max(veryShort ? 34 : 40, baseNoseY);
  const bodyTop = noseY + noseH;
  const bodyBot = bodyTop + bodyH;
  const nozzleBot = bodyBot + nozzleH;
  const plumeLen = Math.max(36, Math.min(viewH - nozzleBot - 16, veryShort ? 60 : narrow ? 72 : 98));

  const csPadX = narrow ? 20 : 28;
  const csX = cx - bodyW / 2 - csPadX;
  const csW = bodyW + csPadX * 2;
  const csY = noseY - (veryShort ? 6 : 8);
  const csH = nozzleBot - csY + 4;
  const csBot = csY + csH;

  // Garis acuan ketinggian (bergerak turun seiring naiknya roket) untuk memvisualkan gerak terhadap tanah.
  if (isGround) {
    const spacing = narrow ? 44 : 52;
    const offset = ((s.rocketScroll % spacing) + spacing) % spacing;
    const rulerX = narrow ? 6 : 16;
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.08)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1;
    for (let y = offset; y < viewH; y += spacing) {
      if (y < 28) continue;
      ctx.beginPath();
      ctx.moveTo(rulerX, y);
      ctx.lineTo(viewW - (narrow ? 6 : 16), y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Garis landasan saat masih dekat tanah (altitude rendah).
    const padY = nozzleBot + 10 + s.rocketAlt * 1.4;
    if (padY < viewH - 4) {
      ctx.strokeStyle = 'rgba(237, 237, 237, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.max(12, cx - 90), padY);
      ctx.lineTo(Math.min(viewW - 12, cx + 90), padY);
      ctx.stroke();
      if (s.showLabels) {
        ctx.font = '400 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#85858b';
        ctx.textAlign = 'left';
        const padLabelX = narrow ? Math.max(8, cx - 108) : Math.max(24, cx - 165);
        ctx.fillText('tanah (h = 0)', padLabelX, Math.min(viewH - 4, padY - 5));
      }
    }
    ctx.restore();
    // Skala vertikal tipis di tepi kiri.
    if (!narrow) {
      ctx.save();
      ctx.strokeStyle = 'rgba(237, 237, 237, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, 38);
      ctx.lineTo(14, viewH - 18);
      ctx.stroke();
      ctx.font = '400 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#85858b';
      ctx.textAlign = 'left';
      const baseAlt = Math.max(0, Math.round(s.rocketAlt));
      ctx.fillText(`h ≈ ${baseAlt} m`, 20, viewH - 18);
      ctx.restore();
      markPart(s, 'groundRuler', { x: 8, y: 38, w: 72, h: viewH - 56 }, { x: 10, y: 38, w: 12, h: viewH - 56 });
    }
  }

  // Sorotan CV halus saat fokus atau hover CV.
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Semburan gas & partikel buang (berhenti saat propelan habis atau ṁ = 0).
  const nozzleTopW = bodyW * 0.44;
  const nozzleBotW = bodyW * 0.72;
  if (mDotEff > 0.05 && !s.rocketBurnout) {
    const plumeSpread = nozzleBotW * 0.72;
    const plumeGrad = ctx.createLinearGradient(cx, nozzleBot, cx, nozzleBot + plumeLen);
    plumeGrad.addColorStop(0, 'rgba(217, 155, 38, 0.38)');
    plumeGrad.addColorStop(0.55, 'rgba(229, 72, 77, 0.18)');
    plumeGrad.addColorStop(1, 'rgba(229, 72, 77, 0.02)');
    ctx.save();
    ctx.fillStyle = plumeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - nozzleBotW * 0.45, nozzleBot);
    ctx.lineTo(cx + nozzleBotW * 0.45, nozzleBot);
    ctx.lineTo(cx + plumeSpread, nozzleBot + plumeLen);
    ctx.lineTo(cx - plumeSpread, nozzleBot + plumeLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    markPart(
      s, 'plume',
      { x: cx - plumeSpread, y: nozzleBot, w: plumeSpread * 2, h: plumeLen },
      { x: cx - plumeSpread * 0.9, y: nozzleBot, w: plumeSpread * 1.8, h: plumeLen },
    );

    if (s.showParticles) {
      const groundRising = isGround && vGasGround > 0.5;
      const groundStill = isGround && Math.abs(vGasGround) <= 0.5;
      const pColor = groundRising ? '#d99b26' : groundStill ? '#a1a1a6' : '#e5484d';
      const streakLen = isGround
        ? Math.min(12, Math.abs(vGasGround) * 0.22)
        : Math.min(10, 3 + (s.rocketVe / 80) * 7);

      ctx.save();
      for (const p of parts) {
        const u = p.t;
        const py = nozzleBot + 4 + u * (plumeLen - 8);
        const halfW = (nozzleBotW * 0.36) + u * (plumeSpread * 0.6);
        const px = cx + p.lane * halfW * 1.3;
        const alpha = Math.max(0.18, 1 - u * 0.8);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pColor;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.95, 0, Math.PI * 2);
        ctx.fill();
        if (isGround) {
          ctx.strokeStyle = pColor;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          if (groundStill) {
            ctx.moveTo(px - 4, py);
            ctx.lineTo(px + 4, py);
          } else {
            const dir = groundRising ? -1 : 1;
            ctx.moveTo(px, py);
            ctx.lineTo(px, py + dir * Math.max(3, streakLen));
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // Badan roket, sirip, kerucut hidung, tangki propelan, dan nosel.
  const finW = narrow ? 10 : 14;
  const finH = narrow ? 20 : 28;
  ctx.save();
  // Sirip kiri & kanan
  ctx.fillStyle = '#25252c';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - bodyW / 2, bodyBot - finH);
  ctx.lineTo(cx - bodyW / 2 - finW, bodyBot + 2);
  ctx.lineTo(cx - bodyW / 2, bodyBot - 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + bodyW / 2, bodyBot - finH);
  ctx.lineTo(cx + bodyW / 2 + finW, bodyBot + 2);
  ctx.lineTo(cx + bodyW / 2, bodyBot - 2);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Kerucut hidung
  ctx.fillStyle = '#2e2e36';
  ctx.strokeStyle = '#ededed';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, noseY);
  ctx.quadraticCurveTo(cx + bodyW * 0.42, noseY + noseH * 0.48, cx + bodyW / 2, bodyTop);
  ctx.lineTo(cx - bodyW / 2, bodyTop);
  ctx.quadraticCurveTo(cx - bodyW * 0.42, noseY + noseH * 0.48, cx, noseY);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Silinder badan roket
  ctx.fillStyle = '#1b1b20';
  ctx.fillRect(cx - bodyW / 2, bodyTop, bodyW, bodyH);
  ctx.strokeStyle = '#ededed';
  ctx.strokeRect(cx - bodyW / 2, bodyTop, bodyW, bodyH);

  // Jendela tangki propelan & blok massa kering (m_dry)
  const tankPadX = narrow ? 6 : 8;
  const tankPadTop = narrow ? 7 : 10;
  const tankPadBot = narrow ? 6 : 8;
  const tankX = cx - bodyW / 2 + tankPadX;
  const tankW = bodyW - tankPadX * 2;
  const tankY = bodyTop + tankPadTop;
  const tankTotalH = bodyH - tankPadTop - tankPadBot;
  const dryRatio = Math.max(0.2, Math.min(0.42, s.rocketMDry / Math.max(s.rocketM0, 1)));
  const dryH = Math.round(tankTotalH * dryRatio);
  const propAreaH = Math.max(10, tankTotalH - dryH);
  const propFillH = propAreaH * propFrac;
  const propBottomY = tankY + propAreaH;

  // Ruang propelan kosong
  ctx.fillStyle = '#131316';
  ctx.fillRect(tankX, tankY, tankW, propAreaH);
  // Isi propelan aktif (hijau)
  if (propFillH > 0.5) {
    ctx.fillStyle = 'rgba(76, 195, 138, 0.30)';
    ctx.fillRect(tankX, propBottomY - propFillH, tankW, propFillH);
    ctx.strokeStyle = '#4cc38a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tankX, propBottomY - propFillH);
    ctx.lineTo(tankX + tankW, propBottomY - propFillH);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(tankX, tankY, tankW, propAreaH);

  // Blok massa kering (m_dry) dengan arsiran tipis
  const dryY = propBottomY;
  ctx.fillStyle = '#292930';
  ctx.fillRect(tankX, dryY, tankW, dryH);
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.35)';
  ctx.strokeRect(tankX, dryY, tankW, dryH);
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.14)';
  ctx.beginPath();
  for (let hx = tankX + 4; hx < tankX + tankW + dryH; hx += 8) {
    ctx.moveTo(Math.max(tankX, hx - dryH), Math.min(dryY + dryH, dryY + (hx - tankX)));
    ctx.lineTo(Math.min(tankX + tankW, hx), Math.max(dryY, dryY + (hx - tankX - tankW)));
  }
  ctx.stroke();

  if (s.showLabels && !veryShort) {
    ctx.font = '400 9px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const dw = ctx.measureText('m_dry').width + 4;
    ctx.fillStyle = 'rgba(41, 41, 48, 0.92)';
    ctx.fillRect(cx - dw / 2, dryY + dryH / 2 - 6, dw, 12);
    ctx.fillStyle = '#a1a1a6';
    ctx.fillText('m_dry', cx, dryY + dryH / 2);
  }

  // Nosel lonceng
  ctx.fillStyle = '#2b2b33';
  ctx.strokeStyle = '#ededed';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - nozzleTopW / 2, bodyBot);
  ctx.lineTo(cx + nozzleTopW / 2, bodyBot);
  ctx.lineTo(cx + nozzleBotW / 2, nozzleBot);
  ctx.lineTo(cx - nozzleBotW / 2, nozzleBot);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();

  markPart(s, 'noseCone', { x: cx - bodyW / 2, y: noseY, w: bodyW, h: noseH }, { x: cx - bodyW / 2, y: noseY, w: bodyW, h: noseH }, 'fg');
  markPart(s, 'propellantTank', { x: tankX, y: tankY, w: tankW, h: propAreaH }, { x: tankX, y: tankY, w: tankW, h: propAreaH }, 'fg');
  markPart(s, 'dryBase', { x: tankX, y: dryY, w: tankW, h: dryH }, { x: tankX, y: dryY, w: tankW, h: dryH }, 'fg');
  markPart(s, 'nozzleBell', { x: cx - nozzleBotW / 2, y: bodyBot, w: nozzleBotW, h: nozzleH }, { x: cx - nozzleBotW / 2, y: bodyBot, w: nozzleBotW, h: nozzleH }, 'fg');

  // Garis CS berpori di bidang keluar nosel (tempat gas melintas).
  if (s.showCS) {
    ctx.save();
    ctx.strokeStyle = mDotEff > 0.05 ? '#e5484d' : '#85858b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - nozzleBotW * 0.62, csBot);
    ctx.lineTo(cx + nozzleBotW * 0.62, csBot);
    ctx.stroke();
    ctx.restore();
  }

  // Kotak CS bergerak mengelilingi roket.
  const csLabelText = isGround
    ? (narrow ? 'CS · Roket' : 'CS · Moving CS (diamati dari tanah)')
    : (narrow ? 'CS bergerak' : 'CS · Moving CS (non-inersia)');
  const csLabels = drawCSBox(ctx, s, csX, csY, csW, csH, csLabelText, false, {
    labelLift: narrow ? 4 : 6,
    csAlign: 'center',
    labelPill: true,
  });
  markLabel(s, 'csLabel', csLabels.csLabel);

  // Label CV di sudut dalam atas kanan CS.
  if (s.showLabels) {
    ctx.save();
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = s.focus === 'cs' ? 'rgba(237,237,237,0.35)' : '#ededed';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    const cvText = 'CV';
    const cvX = csX + csW - 6;
    const cvY = csY + 16;
    ctx.fillText(cvText, cvX, cvY);
    markTextLabel(s, 'cvLabel', ctx, cvText, cvX, cvY, 10.5, 'right');
    ctx.restore();
  }

  // Tag kerangka acuan di pojok kiri atas (di luar jalur label CS).
  const frameText = isGround
    ? (veryNarrow ? 'Tanah' : 'Acuan tanah')
    : (veryNarrow ? 'Roket' : 'Acuan roket');
  tagWithInspect(ctx, s, 'frameTag', 8, 16, frameText, isGround ? '#4cc38a' : '#d99b26', 'left');

  // Panah dan tag gaya dorong F_thrust (sisi kanan roket).
  const rightArrowX = csX + csW + (narrow ? 12 : 24);
  if (mDotEff > 0.05 && !s.rocketBurnout) {
    const fLen = Math.min(bodyH * 0.72, 24 + Math.min(68, fThrust * 0.36));
    const fyStart = bodyBot - 10;
    const fyEnd = Math.max(bodyTop - 16, fyStart - fLen);
    drawArrow(ctx, rightArrowX, fyStart, rightArrowX, fyEnd, '#d99b26', 2.4);
    mathTagWithInspect(
      ctx, s, 'fThrustTag',
      rightArrowX + (narrow ? 6 : 12),
      (fyStart + fyEnd) * 0.5,
      'F', veryNarrow ? '' : 'thrust', false,
      veryNarrow ? ` = ${fmt1(fThrust)}` : ` = ${fmt1(fThrust)} N`,
      '#d99b26', 'left',
    );
  } else {
    mathTagWithInspect(
      ctx, s, 'fThrustTag',
      rightArrowX + (narrow ? 4 : 12),
      bodyTop + bodyH * 0.38,
      'F', veryNarrow ? '' : 'thrust', false,
      veryNarrow ? ' = 0' : ' = 0,0 N',
      '#85858b', 'left',
    );
  }

  // Tag percepatan sesaat a = F / m(t) di sisi kanan bawah.
  tagWithInspect(
    ctx, s, 'accelTag',
    rightArrowX + (narrow ? 4 : 12),
    bodyBot - (narrow ? 6 : 14),
    veryNarrow ? `a = ${fmt1(accel)}` : `a = ${fmt1(accel)} m/s²`,
    accel > 0.05 ? '#ededed' : '#85858b',
    'left',
  );

  // Panah dan tag kecepatan roket v_roket (sisi kiri atas).
  const leftArrowX = csX - (narrow ? 10 : 20);
  if (s.rocketVel > 0.05) {
    const vLen = Math.min(54, 16 + (s.rocketVel / 70) * 38);
    const vyStart = bodyTop + 26;
    const vyEnd = Math.max(csY + 12, vyStart - vLen);
    drawArrow(ctx, leftArrowX, vyStart, leftArrowX, vyEnd, '#38bdf8', 2);
  }
  mathTagWithInspect(
    ctx, s, 'vRocketTag',
    leftArrowX - (narrow ? 6 : 10),
    bodyTop + (narrow ? 12 : 16),
    'v', veryNarrow ? '' : 'roket', false,
    veryNarrow ? ` = ${fmt1(s.rocketVel)}` : ` = ${fmt1(s.rocketVel)} m/s`,
    '#38bdf8', 'right',
  );

  // Tag massa sesaat m(t) (sisi kiri tengah).
  mathTagWithInspect(
    ctx, s, 'mTag',
    csX - (narrow ? 6 : 14),
    bodyTop + bodyH * (narrow ? 0.56 : 0.54),
    'm', '(t)', false,
    narrow ? ` = ${fmt1(rocketMass)}` : ` = ${fmt1(rocketMass)} kg`,
    '#4cc38a', 'right',
  );

  // Tag batas massa kering (sisi kiri bawah).
  if (!veryNarrow) {
    tagWithInspect(
      ctx, s, 'mDryTag',
      csX - (narrow ? 6 : 14),
      bodyBot - (narrow ? 4 : 12),
      narrow ? `dry ${fmt1(s.rocketMDry)} kg` : `m_dry = ${fmt1(s.rocketMDry)} kg`,
      '#a1a1a6', 'right',
    );
  }

  // Tag CS berpori di bidang keluar nosel (sisi kiri bawah).
  tagWithInspect(
    ctx, s, 'csExitLabel',
    cx - (narrow ? 22 : 34),
    csBot + (veryShort ? 14 : 18),
    narrow ? 'CS berpori' : 'CS berpori (nosel)',
    mDotEff > 0.05 ? '#e5484d' : '#85858b',
    'right',
  );

  // Panah & tag kecepatan gas buang di bawah nosel (kanan plume).
  if (mDotEff > 0.05 && !s.rocketBurnout) {
    const gasX = cx + (narrow ? 22 : 36);
    const gasMidY = nozzleBot + plumeLen * 0.52;
    if (!isGround) {
      const eLen = Math.min(plumeLen * 0.72, 16 + (s.rocketVe / 80) * 32);
      drawArrow(ctx, gasX, gasMidY - eLen * 0.5, gasX, gasMidY + eLen * 0.5, '#e5484d', 2);
      mathTagWithInspect(
        ctx, s, 'vGasTag',
        gasX + (narrow ? 8 : 12), gasMidY,
        'v', 'e', false,
        narrow ? ` = ${fmt1(s.rocketVe)}` : ` = ${fmt1(s.rocketVe)} m/s (turun)`,
        '#e5484d', 'left',
      );
    } else {
      const isUp = vGasGround > 0.5;
      const isZero = Math.abs(vGasGround) <= 0.5;
      const gColor = isUp ? '#d99b26' : isZero ? '#a1a1a6' : '#e5484d';
      const gLen = Math.min(plumeLen * 0.72, 10 + Math.abs(vGasGround) * 0.55);
      if (isZero) {
        ctx.save();
        ctx.fillStyle = gColor;
        ctx.beginPath();
        ctx.arc(gasX, gasMidY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isUp) {
        drawArrow(ctx, gasX, gasMidY + gLen * 0.5, gasX, gasMidY - gLen * 0.5, gColor, 2.2);
      } else {
        drawArrow(ctx, gasX, gasMidY - gLen * 0.5, gasX, gasMidY + gLen * 0.5, gColor, 2.2);
      }
      const note = narrow ? (isUp ? ' ↑' : isZero ? '' : ' ↓') : (isUp ? ' m/s (naik)' : isZero ? ' m/s (diam)' : ' m/s (turun)');
      mathTagWithInspect(
        ctx, s, 'vGasTag',
        gasX + (narrow ? 8 : 12), gasMidY,
        'v', veryNarrow ? 'gas' : 'gas,tanah', false,
        ` = ${fmtSigned1(vGasGround)}${note}`,
        gColor, 'left',
      );
    }
  } else {
    tagWithInspect(
      ctx, s, 'burnoutTag',
      cx, Math.min(viewH - 14, csBot + (veryShort ? 36 : 42)),
      s.rocketBurnout ? 'Propelan habis — meluncur' : 'ṁ = 0 · mesin mati',
      s.rocketBurnout ? '#38bdf8' : '#85858b',
      'center',
    );
  }
}

export function drawElbowScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const veryNarrow = viewW < 360;
  const veryShort = viewH < 285;
  const el = computeElbowMomentum({
    mIn: s.mIn,
    elbowVIn: s.elbowVIn,
    elbowVOut: s.elbowVOut,
    elbowAngle: s.elbowAngle,
  });
  const dx = el.cosT;
  const dy = -el.sinT; // layar +y ke bawah, fisika +y ke atas

  const baseH = veryShort ? 18 : narrow ? 22 : 28;
  const ratio = Math.max(0.68, Math.min(1.32, Math.sqrt(Math.max(0.2, s.elbowVIn) / Math.max(0.2, s.elbowVOut))));
  const inH = Math.max(14, Math.min(36, baseH));
  const outH = Math.max(13, Math.min(34, baseH * ratio));

  const xBend = s.elbowAngle === 45
    ? viewW * (narrow ? 0.38 : 0.43)
    : s.elbowAngle === 135
      ? viewW * (narrow ? 0.62 : 0.56)
      : viewW * 0.50;
  const yBend = viewH * (veryShort ? 0.66 : narrow ? 0.65 : 0.64);
  const inLen = Math.max(narrow ? 64 : 110, Math.min(narrow ? 115 : 195, xBend - (narrow ? 28 : 88)));
  const outLen = Math.max(narrow ? 64 : 96, Math.min(veryShort ? 72 : narrow ? 88 : 136, (yBend - 44) / Math.max(0.5, el.sinT)));
  const bendR = Math.min(narrow ? 26 : 38, inLen * 0.36, outLen * 0.36);

  const xInStart = xBend - inLen;
  const pBendIn = { x: xBend - bendR, y: yBend };
  const pBendOut = { x: xBend + dx * bendR, y: yBend + dy * bendR };
  const pOutEnd = { x: xBend + dx * outLen, y: yBend + dy * outLen };

  // Bangun sampel garis tengah & setengah-lebar untuk pipa elbow halus (dukungan diameter berubah).
  const N = 22;
  const samples = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    let px; let py; let tx; let ty; let hw;
    if (u < 0.36) {
      const k = u / 0.36;
      px = xInStart + (pBendIn.x - xInStart) * k;
      py = yBend;
      tx = 1; ty = 0;
      hw = inH * 0.5;
    } else if (u < 0.64) {
      const k = (u - 0.36) / 0.28;
      const omt = 1 - k;
      px = omt * omt * pBendIn.x + 2 * omt * k * xBend + k * k * pBendOut.x;
      py = omt * omt * pBendIn.y + 2 * omt * k * yBend + k * k * pBendOut.y;
      const dtx = 2 * omt * (xBend - pBendIn.x) + 2 * k * (pBendOut.x - xBend);
      const dty = 2 * omt * (yBend - pBendIn.y) + 2 * k * (pBendOut.y - yBend);
      const dL = Math.hypot(dtx, dty) || 1;
      tx = dtx / dL; ty = dty / dL;
      hw = (inH + (outH - inH) * k) * 0.5;
    } else {
      const k = (u - 0.64) / 0.36;
      px = pBendOut.x + (pOutEnd.x - pBendOut.x) * k;
      py = pBendOut.y + (pOutEnd.y - pBendOut.y) * k;
      tx = dx; ty = dy;
      hw = outH * 0.5;
    }
    const nx = -ty;
    const ny = tx;
    samples.push({ px, py, tx, ty, nx, ny, hw });
  }

  const sampleAt = (t) => {
    const clamped = Math.max(0, Math.min(1, t));
    const idxF = clamped * N;
    const i0 = Math.min(N - 1, Math.floor(idxF));
    const f = idxF - i0;
    const a = samples[i0];
    const b = samples[i0 + 1];
    return {
      px: a.px + (b.px - a.px) * f,
      py: a.py + (b.py - a.py) * f,
      nx: a.nx + (b.nx - a.nx) * f,
      ny: a.ny + (b.ny - a.ny) * f,
      hw: a.hw + (b.hw - a.hw) * f,
    };
  };

  // Hitung kotak CS yang membungkus area belokan.
  const cutInX = xInStart + (narrow ? 14 : 26);
  const cutOutFrac = narrow ? 0.78 : 0.76;
  const pCutOut = { x: xBend + dx * (outLen * cutOutFrac), y: yBend + dy * (outLen * cutOutFrac) };
  const csPad = narrow ? 16 : 22;
  const csX = Math.max(8, Math.min(cutInX, pCutOut.x, xBend) - csPad);
  const csRight = Math.min(viewW - 8, Math.max(cutInX, pCutOut.x, xBend) + csPad);
  const csY = Math.max(24, Math.min(pCutOut.y, yBend) - csPad);
  const csBot = Math.min(viewH - 22, Math.max(pCutOut.y, yBend) + inH * 0.5 + (narrow ? 14 : 18));
  const csW = Math.max(60, csRight - csX);
  const csH = Math.max(60, csBot - csY);

  // Sorotan CV halus
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Tumpuan/angkur di sisi bawah-belakang belokan
  const supW = narrow ? 38 : 54;
  const supH = 12;
  const supX = xBend - supW * 0.5;
  const supY = yBend + inH * 0.5 + 4;
  ctx.save();
  ctx.fillStyle = '#1c1c21';
  ctx.strokeStyle = 'rgba(237,237,237,0.36)';
  ctx.lineWidth = 1.4;
  ctx.fillRect(supX, supY, supW, supH);
  ctx.strokeRect(supX, supY, supW, supH);
  ctx.strokeStyle = 'rgba(237,237,237,0.18)';
  ctx.lineWidth = 1;
  for (let hx = supX + 4; hx < supX + supW; hx += 8) {
    ctx.beginPath();
    ctx.moveTo(hx, supY + supH);
    ctx.lineTo(hx - 6, supY + supH + 6);
    ctx.stroke();
  }
  ctx.restore();
  markPart(s, 'supportBracket', { x: supX - 2, y: supY - 2, w: supW + 4, h: supH + 8 });

  // Gambar poligon pipa elbow (dinding + isi fluida)
  const buildPath = (expand = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = samples[i];
      const rx = p.px + p.nx * (p.hw + expand);
      const ry = p.py + p.ny * (p.hw + expand);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    for (let i = N; i >= 0; i--) {
      const p = samples[i];
      const rx = p.px - p.nx * (p.hw + expand);
      const ry = p.py - p.ny * (p.hw + expand);
      ctx.lineTo(rx, ry);
    }
    ctx.closePath();
  };

  ctx.save();
  buildPath(2);
  ctx.fillStyle = '#16161a';
  ctx.fill();
  buildPath(-1);
  ctx.fillStyle = s.mIn > 0.05 ? fl.tint : 'rgba(161,161,166,0.1)';
  ctx.fill();
  // Dinding luar pipa
  ctx.strokeStyle = 'rgba(237,237,237,0.52)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const p = samples[i];
    if (i === 0) ctx.moveTo(p.px + p.nx * p.hw, p.py + p.ny * p.hw);
    else ctx.lineTo(p.px + p.nx * p.hw, p.py + p.ny * p.hw);
  }
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const p = samples[i];
    if (i === 0) ctx.moveTo(p.px - p.nx * p.hw, p.py - p.ny * p.hw);
    else ctx.lineTo(p.px - p.nx * p.hw, p.py - p.ny * p.hw);
  }
  ctx.stroke();
  ctx.restore();

  markPart(s, 'elbowWall', { x: xBend - bendR - 14, y: yBend - bendR - 14, w: (bendR + 14) * 2, h: (bendR + 14) * 2 });

  // Partikel aliran mengikuti kelengkungan elbow
  if (s.showParticles && s.mIn > 0.05) {
    for (const p of parts) {
      const sp = sampleAt(p.t);
      const px = sp.px + sp.nx * (p.lane * sp.hw * 0.85);
      const py = sp.py + sp.ny * (p.lane * sp.hw * 0.85);
      ctx.fillStyle = p.t < 0.5 ? '#4cc38a' : fl.top;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 0.92, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Garis flensa / potongan CS berpori
  const outNx = -dy;
  const outNy = dx;
  if (s.showCS) {
    ctx.save();
    ctx.strokeStyle = '#4cc38a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cutInX, yBend - inH * 0.5 - 2);
    ctx.lineTo(cutInX, yBend + inH * 0.5 + 2);
    ctx.stroke();
    ctx.strokeStyle = '#e5484d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pCutOut.x - outNx * (outH * 0.5 + 2), pCutOut.y - outNy * (outH * 0.5 + 2));
    ctx.lineTo(pCutOut.x + outNx * (outH * 0.5 + 2), pCutOut.y + outNy * (outH * 0.5 + 2));
    ctx.stroke();
    ctx.restore();
  }
  markPart(s, 'inletFlange', { x: cutInX - 8, y: yBend - inH * 0.65, w: 16, h: inH * 1.3 });
  markPart(s, 'outletFlange', { x: pCutOut.x - 14, y: pCutOut.y - 14, w: 28, h: 28 });

  // Kotak CS membungkus belokan pipa (label dijauhkan dari panah & tag P_out)
  const csLabels = drawCSBox(
    ctx, s, csX, csY, csW, csH,
    narrow ? 'CS · Elbow' : 'CS · Belokan pipa (inersia)',
    false,
    {
      labelLift: narrow ? 8 : 10,
      csAlign: s.elbowAngle === 135 ? 'right' : 'left',
      labelPill: true,
    },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  // Label CV
  if (s.showLabels) {
    ctx.save();
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#ededed';
    ctx.textAlign = s.elbowAngle === 135 ? 'right' : 'left';
    const cvX = s.elbowAngle === 135 ? csX + csW - 8 : csX + 8;
    const cvY = csY + 16;
    ctx.fillText('CV', cvX, cvY);
    markTextLabel(s, 'cvLabel', ctx, 'CV', cvX, cvY, 10.5, s.elbowAngle === 135 ? 'right' : 'left');
    ctx.restore();
  }

  // Busur sudut belok θ dari sumbu horizontal +x
  if (s.showLabels) {
    const arcR = narrow ? 20 : 28;
    ctx.save();
    ctx.strokeStyle = 'rgba(237,237,237,0.34)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xBend, yBend);
    ctx.lineTo(xBend + arcR + 18, yBend);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#d99b26';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(xBend, yBend, arcR, -(s.elbowAngle * Math.PI) / 180, 0, false);
    ctx.stroke();
    ctx.restore();
    tagWithInspect(
      ctx, s, 'thetaTag',
      xBend + (s.elbowAngle === 135 ? 24 : 30),
      yBend - (s.elbowAngle === 45 ? 10 : 18),
      `θ = ${s.elbowAngle}°`, '#d99b26', 'left',
    );
  }

  // Panah & tag momentum masuk (P_in) — diletakkan di bawah pipa masuk agar bebas dari panah F
  if (s.mIn > 0.05) {
    const pInLen = Math.min(inLen * 0.52, 24 + (s.elbowVIn / 20) * 34);
    drawArrow(ctx, xInStart + 6, yBend - inH * 0.5 - 12, xInStart + 6 + pInLen, yBend - inH * 0.5 - 12, '#4cc38a', 2.2);
    mathTagWithInspect(
      ctx, s, 'pInTag',
      narrow ? 8 : Math.max(10, xInStart),
      Math.min(viewH - 14, Math.max(csBot + 16, yBend + inH * 0.5 + 22)),
      'P', 'in', true,
      narrow ? ` = ${fmt1(el.pInX)}` : ` = ${fmt1(el.pInX)} N`,
      '#4cc38a', 'left',
    );

    // Panah & tag momentum keluar (P_out) — digeser keluar dari ujung pipa agar bebas dari label CS
    const pOutLen = Math.min(60, 22 + (s.elbowVOut / 20) * 34);
    const pox0 = pOutEnd.x - dx * 6;
    const poy0 = pOutEnd.y - dy * 6;
    const pox1 = Math.max(10, Math.min(viewW - 10, pox0 + dx * pOutLen * 0.55));
    const poy1 = Math.max(14, Math.min(viewH - 14, poy0 + dy * pOutLen * 0.55));
    drawArrow(ctx, pox0, poy0, pox1, poy1, '#e5484d', 2.2);
    const pOutMag = Math.hypot(el.pOutX, el.pOutY);
    const pOutTagX = s.elbowAngle === 135
      ? Math.max(8, pOutEnd.x - (narrow ? 12 : 22))
      : Math.min(viewW - 8, pOutEnd.x + (narrow ? 12 : 22));
    const pOutAlign = s.elbowAngle === 135 ? 'right' : 'left';
    mathTagWithInspect(
      ctx, s, 'pOutTag',
      pOutTagX,
      Math.max(30, pOutEnd.y + (narrow ? 14 : 18)),
      'P', 'out', true,
      narrow ? ` = ${fmt1(pOutMag)}` : ` = ${fmt1(pOutMag)} N`,
      '#e5484d', pOutAlign,
    );

    // Vektor gaya reaksi tumpuan F = ṁ(v_out − v_in) (amber solid) dan gaya pada dinding −F (putus-putus merah-amber)
    if (el.fMag > 0.5) {
      const fLen = Math.min(narrow ? 44 : 72, 24 + el.fMag * 0.42);
      const ufx = el.fx / el.fMag;
      const ufy = -el.fy / el.fMag; // layar +y ke bawah
      const fx1 = Math.max(12, Math.min(viewW - 12, xBend + ufx * fLen));
      const fy1 = Math.max(24, Math.min(viewH - 22, yBend + ufy * fLen));
      drawArrow(ctx, xBend, yBend, fx1, fy1, '#d99b26', 2.6);

      // Aksi-reaksi gaya fluida pada dinding belokan (−F)
      const wLen = fLen * 0.62;
      const wx1 = Math.max(12, Math.min(viewW - 12, xBend - ufx * wLen));
      const wy1 = Math.max(24, Math.min(viewH - 20, yBend - ufy * wLen));
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = 'rgba(229, 72, 77, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xBend, yBend);
      ctx.lineTo(wx1, wy1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawArrow(ctx, xBend - ufx * (wLen - 8), yBend - ufy * (wLen - 8), wx1, wy1, 'rgba(229, 72, 77, 0.9)', 1.8);

      // Tag F = ṁ(v_out − v_in) di dekat ujung panah amber (aman di sisi luar kiri/atas)
      const fTagX = veryNarrow
        ? Math.max(8, Math.min(viewW - 8, fx1))
        : Math.max(10, Math.min(viewW - 10, fx1 + (ufx < 0 ? -10 : 10)));
      const fTagAlign = ufx < 0 ? 'right' : 'left';
      const fTagY = s.elbowAngle === 135 ? Math.max(58, yBend - 14) : Math.max(28, fy1 - 6);
      mathTagWithInspect(
        ctx, s, 'fForceTag',
        fTagX, fTagY,
        'F', '', false,
        narrow ? ` = ${fmt1(el.fMag)}` : ` = ${fmt1(el.fMag)} N (${fmtSigned1(el.fAngleDeg)}°)`,
        '#d99b26', fTagAlign,
      );

      // Tag F_dinding di bawah panah putus-putus
      if (!veryNarrow) {
        tagWithInspect(
          ctx, s, 'fWallTag',
          Math.max(10, Math.min(viewW - 10, wx1 + (ufx < 0 ? 12 : -12))),
          Math.min(viewH - 14, Math.max(csBot + 16, wy1 + 12)),
          narrow ? 'F_dinding' : `F_dinding = −F (${fmtSigned1(el.wallAngleDeg)}°)`,
          '#e5484d', ufx < 0 ? 'left' : 'right',
        );
      }
    }
  }
}

export function drawPumpScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const veryNarrow = viewW < 340;
  const veryShort = viewH < 285;
  const pm = computePumpPower({
    pumpTorque: s.pumpTorque,
    pumpOmegaRpm: s.pumpOmegaRpm,
    pumpP3: s.pumpP3,
    pumpP4: s.pumpP4,
    pumpArea: s.pumpArea,
    pumpLossPct: s.pumpLossPct,
  });

  // Kotak batas sistem (Control Surface) — menyisakan ruang di atas untuk Power in & kanan untuk Power out.
  const csX = narrow ? 10 : Math.max(24, Math.round(viewW * 0.04));
  const rightMargin = veryNarrow ? 66 : narrow ? 78 : 158;
  const csW = Math.max(196, viewW - csX - rightMargin);
  const csY = veryShort ? 72 : narrow ? 84 : 104;
  const bottomPad = narrow ? 18 : 26;
  const csH = Math.max(146, viewH - csY - bottomPad);
  const csRight = csX + csW;
  const csBot = csY + csH;

  // Geometri komponen di dalam batas sistem (proporsional terhadap csW & csH).
  const resX = csX + csW * 0.035;
  const resW = csW * 0.23;
  const resH = narrow ? (veryShort ? 42 : 50) : 68;
  const resY = csBot - resH - (narrow ? 10 : 16);
  const resFluidY = resY + resH * 0.42;

  const pipeY = csY + csH * (narrow ? 0.37 : 0.38);
  const pipeThick = narrow ? 3.5 : 5;
  const pumpR = narrow ? (veryShort ? 14 : 17) : 25;
  const pumpCX = resX + resW * 0.62;
  const suctionX = resX + resW * 0.16;

  const valveX = csX + csW * 0.385;
  const valveHW = narrow ? 11 : 19;
  const valveHH = narrow ? 9 : 14;
  const returnInX = resX + resW * 0.78;
  const returnElbowY = (pipeY + valveHH + resY) * 0.5;

  const gaugeX = csX + csW * (narrow ? 0.5 : 0.55);
  const gaugeR = narrow ? 11 : 16;
  const gaugeCY = pipeY - (narrow ? 28 : 42);

  const cylX = csX + csW * 0.65;
  const jointMargin = narrow ? 10 : 18;
  const cylRight = csRight - (narrow ? 22 : 42);
  const cylW = Math.max(54, cylRight - cylX);
  const cylH = narrow ? (veryShort ? 34 : 42) : 62;
  const cylY = pipeY - cylH / 2;
  const pHeadW = narrow ? 10 : 18;
  const pistonX = cylX + 3 + s.pumpPistonPos * Math.max(10, cylW - pHeadW - 9);
  const jointX = csRight - jointMargin;
  const clevisR = narrow ? 4.5 : 6.5;
  const rodH = narrow ? 5 : 8;
  const shaftTopY = csY - (narrow ? 15 : 22);

  // Hitbox komponen belakang (untuk inspeksi hover / tap).
  markPart(s, 'reservoir', { x: resX, y: resY, w: resW, h: resH });
  markPart(s, 'shaft', { x: pumpCX - 8, y: shaftTopY, w: 16, h: Math.max(10, (pipeY - pumpR) - shaftTopY) });
  markPart(s, 'pump', { x: pumpCX - pumpR - 2, y: pipeY - pumpR - 2, w: pumpR * 2 + 4, h: pumpR * 2 + 4 });
  markPart(s, 'valve', { x: valveX - valveHW - 2, y: pipeY - valveHH - (narrow ? 10 : 16), w: valveHW * 2 + 4, h: valveHH * 2 + (narrow ? 14 : 20) });
  markPart(s, 'returnLine', { x: returnInX - 6, y: returnElbowY - 8, w: Math.max(12, valveX - returnInX + 12), h: Math.max(16, resFluidY - returnElbowY + 12) });
  markPart(s, 'gauge', { x: gaugeX - gaugeR - 4, y: gaugeCY - gaugeR - 4, w: (gaugeR + 4) * 2, h: (pipeY - gaugeCY) + gaugeR + 8 });
  markPart(s, 'cylinder', { x: cylX, y: cylY, w: cylW, h: cylH });
  markPart(s, 'p3Chamber', { x: cylX + 2, y: cylY + 2, w: Math.max(6, pistonX - cylX - 2), h: cylH - 4 }, { x: cylX + 2, y: cylY + 2, w: Math.max(6, pistonX - cylX - 2), h: cylH - 4 }, 'fg');
  markPart(s, 'p4Chamber', { x: pistonX + pHeadW, y: cylY + 2, w: Math.max(6, cylRight - (pistonX + pHeadW) - 2), h: cylH - 4 }, { x: pistonX + pHeadW, y: cylY + 2, w: Math.max(6, cylRight - (pistonX + pHeadW) - 2), h: cylH - 4 }, 'fg');
  markPart(s, 'pistonHead', { x: pistonX, y: cylY + 2, w: pHeadW, h: cylH - 4 }, { x: pistonX, y: cylY + 2, w: pHeadW, h: cylH - 4 }, 'fg');
  markPart(s, 'rod', { x: pistonX + pHeadW, y: pipeY - clevisR - 2, w: Math.max(12, (jointX + clevisR) - (pistonX + pHeadW)), h: clevisR * 2 + 4 }, { x: pistonX + pHeadW, y: pipeY - rodH / 2, w: Math.max(12, jointX - (pistonX + pHeadW)), h: rodH }, 'fg');

  // Sorotan CV halus saat fokus/hover CV.
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Warna fluida utama (mengikuti pilihan Fluida kerja di sidebar).
  const fluidStroke = pm.pIn > 0.05 ? fl.top : 'rgba(161, 161, 166, 0.5)';

  // Saluran hisap: reservoir -> naik -> kanan -> pompa.
  ctx.save();
  ctx.strokeStyle = fluidStroke;
  ctx.lineWidth = pipeThick;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(suctionX, resFluidY + 12);
  ctx.lineTo(suctionX, pipeY);
  ctx.lineTo(pumpCX - pumpR, pipeY);
  ctx.stroke();

  // Saluran bertekanan: pompa -> katup -> tee gauge -> port kiri silinder.
  ctx.beginPath();
  ctx.moveTo(pumpCX + pumpR, pipeY);
  ctx.lineTo(valveX - valveHW, pipeY);
  ctx.moveTo(valveX + valveHW, pipeY);
  ctx.lineTo(cylX, pipeY);
  ctx.stroke();

  // Saluran balik / bypass (putus-putus persis diagram MIT; menyala merah-amber saat ada rugi daya).
  ctx.strokeStyle = pm.lossFrac > 0.005 ? 'rgba(229, 72, 77, 0.85)' : 'rgba(237, 237, 237, 0.34)';
  ctx.lineWidth = narrow ? 2 : 2.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(valveX, pipeY + valveHH);
  ctx.lineTo(valveX, returnElbowY);
  ctx.lineTo(returnInX, returnElbowY);
  ctx.lineTo(returnInX, resFluidY + 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Reservoir (tangki terbuka dengan permukaan bergelombang).
  ctx.save();
  ctx.fillStyle = '#151518';
  ctx.fillRect(resX, resY, resW, resH);
  ctx.fillStyle = fl.tint;
  ctx.beginPath();
  ctx.moveTo(resX + 2, resY + resH - 2);
  ctx.lineTo(resX + 2, resFluidY);
  const waves = narrow ? 4 : 6;
  for (let i = 0; i <= waves; i++) {
    const wx = resX + 2 + ((resW - 4) * i) / waves;
    const wy = resFluidY + (i % 2 === 0 ? -2.2 : 2.2);
    ctx.lineTo(wx, wy);
  }
  ctx.lineTo(resX + resW - 2, resY + resH - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = fl.top;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(resX + 2, resFluidY);
  for (let i = 0; i <= waves; i++) {
    const wx = resX + 2 + ((resW - 4) * i) / waves;
    const wy = resFluidY + (i % 2 === 0 ? -2.2 : 2.2);
    ctx.lineTo(wx, wy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.5)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(resX, resY);
  ctx.lineTo(resX, resY + resH);
  ctx.lineTo(resX + resW, resY + resH);
  ctx.lineTo(resX + resW, resY);
  ctx.stroke();
  if (s.showLabels) {
    ctx.font = `400 ${narrow ? 9.5 : 11}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#ededed';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(narrow ? 'Res.' : 'Reservoir', resX + resW / 2, resFluidY + (resY + resH - resFluidY) * 0.55);
  }
  ctx.restore();

  // Silinder hidrolik: ruang cap-end (p3), ruang rod-end (p4), piston & batang berarsir.
  ctx.save();
  ctx.fillStyle = '#151518';
  ctx.fillRect(cylX, cylY, cylW, cylH);
  // Ruang p3 (bertekanan tinggi bila p3 > p4)
  const p3Alpha = pm.p3 > pm.p4 ? Math.min(0.62, 0.24 + (pm.dp / 2000) * 0.35) : 0.14;
  ctx.save();
  ctx.globalAlpha = p3Alpha;
  ctx.fillStyle = pm.p3 > pm.p4 ? fl.top : '#52525b';
  ctx.fillRect(cylX + 2, cylY + 2, Math.max(0, pistonX - cylX - 2), cylH - 4);
  ctx.restore();
  // Ruang p4 (tekanan balik)
  ctx.fillStyle = 'rgba(237, 237, 237, 0.04)';
  ctx.fillRect(pistonX + pHeadW, cylY + 2, Math.max(0, cylRight - (pistonX + pHeadW) - 2), cylH - 4);

  // Dinding silinder (celah kecil di kiri untuk saluran masuk & di kanan untuk batang piston).
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cylX, cylY); ctx.lineTo(cylRight, cylY);
  ctx.moveTo(cylX, cylY + cylH); ctx.lineTo(cylRight, cylY + cylH);
  ctx.moveTo(cylX, cylY); ctx.lineTo(cylX, pipeY - pipeThick * 0.7);
  ctx.moveTo(cylX, pipeY + pipeThick * 0.7); ctx.lineTo(cylX, cylY + cylH);
  ctx.moveTo(cylRight, cylY); ctx.lineTo(cylRight, pipeY - rodH / 2 - 2);
  ctx.moveTo(cylRight, pipeY + rodH / 2 + 2); ctx.lineTo(cylRight, cylY + cylH);
  ctx.stroke();

  // Batang piston berarsir + kepala piston berarsir.
  const drawHatchedRect = (rx, ry, rw, rh, step = 6) => {
    ctx.save();
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.34)';
    ctx.lineWidth = 1;
    for (let dx = -rh; dx < rw + rh; dx += step) {
      ctx.beginPath();
      ctx.moveTo(rx + dx, ry + rh);
      ctx.lineTo(rx + dx + rh, ry);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(rx, ry, rw, rh);
  };
  drawHatchedRect(pistonX + pHeadW, pipeY - rodH / 2, Math.max(0, jointX - (pistonX + pHeadW)), rodH, 5);
  drawHatchedRect(pistonX, cylY + 3, pHeadW, cylH - 6, 5);

  // Engsel ujung batang (clevis joint) di dalam batas kanan CS.
  ctx.fillStyle = '#18181b';
  ctx.strokeStyle = '#ededed';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(jointX, pipeY, clevisR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ededed';
  ctx.beginPath();
  ctx.arc(jointX, pipeY, clevisR * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Partikel aliran pada saluran utama (0..47) dan saluran balik rugi daya (48..67).
  if (s.showParticles && pm.pIn > 0.05) {
    const segLen1 = resFluidY + 12 - pipeY;
    const segLen2 = (pumpCX - pumpR) - suctionX;
    const segLen3 = cylX - (pumpCX + pumpR);
    const totalLen = Math.max(1, segLen1 + segLen2 + segLen3);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (i < 48) {
        if (pm.omegaRpm <= 0.5) continue;
        const d = p.t * totalLen;
        let px; let py;
        if (d < segLen1) {
          px = suctionX + p.lane * 2.5;
          py = (resFluidY + 12) - d;
        } else if (d < segLen1 + segLen2) {
          px = suctionX + (d - segLen1);
          py = pipeY + p.lane * 2.5;
        } else {
          px = (pumpCX + pumpR) + (d - segLen1 - segLen2);
          py = pipeY + p.lane * 2.5;
        }
        ctx.fillStyle = '#4cc38a';
        ctx.beginPath();
        ctx.arc(px, py, narrow ? 1.4 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (pm.lossFrac > 0.005) {
        const l1 = returnElbowY - (pipeY + valveHH);
        const l2 = Math.max(0, valveX - returnInX);
        const l3 = Math.max(0, resFluidY - returnElbowY);
        const lTot = Math.max(1, l1 + l2 + l3);
        const d = p.t * lTot;
        let px; let py;
        if (d < l1) { px = valveX; py = (pipeY + valveHH) + d; }
        else if (d < l1 + l2) { px = valveX - (d - l1); py = returnElbowY; }
        else { px = returnInX; py = returnElbowY + (d - l1 - l2); }
        ctx.fillStyle = '#e5484d';
        ctx.beginPath();
        ctx.arc(px, py, narrow ? 1.5 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Pompa hidrolik + poros vertikal menembus batas atas CS.
  ctx.save();
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
  ctx.lineWidth = narrow ? 3 : 4;
  ctx.beginPath();
  ctx.moveTo(pumpCX, pipeY - pumpR);
  ctx.lineTo(pumpCX, shaftTopY);
  ctx.stroke();

  // Panah putar melengkung pada poros di atas pompa.
  const arcY = (csY + shaftTopY) * 0.5 + 2;
  ctx.strokeStyle = '#4cc38a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(pumpCX, arcY, narrow ? 10 : 14, narrow ? 3.5 : 4.5, 0, Math.PI * 0.15, Math.PI * 1.15);
  ctx.stroke();
  // Panah kecil masuk daya di puncak poros.
  drawArrow(ctx, pumpCX, shaftTopY - (narrow ? 6 : 8), pumpCX, csY - 3, '#4cc38a', 2);

  // Badan pompa melingkar + rotor berputar.
  ctx.fillStyle = '#1f1f24';
  ctx.strokeStyle = '#d99b26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pumpCX, pipeY, pumpR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Sudu impeller berputar sesuai s.pumpShaftAngle.
  ctx.strokeStyle = 'rgba(217, 155, 38, 0.72)';
  ctx.lineWidth = 1.6;
  for (let k = 0; k < 4; k++) {
    const ang = s.pumpShaftAngle + (k * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(pumpCX, pipeY);
    ctx.lineTo(pumpCX + Math.cos(ang) * (pumpR - 5), pipeY + Math.sin(ang) * (pumpR - 5));
    ctx.stroke();
  }
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(pumpCX, pipeY, narrow ? 3 : 4, 0, Math.PI * 2);
  ctx.fill();
  if (s.showLabels && !narrow) {
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#ededed';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('Pompa', pumpCX, pipeY + pumpR + 5);
  }
  ctx.restore();

  // Simbol katup kupu-kupu (bowtie) + pegangan T.
  ctx.save();
  ctx.fillStyle = '#25252b';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(valveX - valveHW, pipeY - valveHH);
  ctx.lineTo(valveX + valveHW, pipeY + valveHH);
  ctx.lineTo(valveX + valveHW, pipeY - valveHH);
  ctx.lineTo(valveX - valveHW, pipeY + valveHH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Tangkai & handwheel katup.
  const stemY = pipeY - valveHH - (narrow ? 9 : 14);
  ctx.beginPath();
  ctx.moveTo(valveX, pipeY - 2);
  ctx.lineTo(valveX, stemY);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(valveX, stemY, narrow ? 9 : 14, narrow ? 2.6 : 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (s.showLabels && !narrow) {
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#a1a1a6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Katup', valveX, stemY - 5);
  }
  ctx.restore();

  // Pengukur tekanan p3 (dial analog).
  ctx.save();
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
  ctx.lineWidth = narrow ? 2 : 3;
  ctx.beginPath();
  ctx.moveTo(gaugeX, pipeY);
  ctx.lineTo(gaugeX, gaugeCY + gaugeR);
  ctx.stroke();
  ctx.fillStyle = '#141417';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(gaugeX, gaugeCY, gaugeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Jarum gauge mengikuti p3 (0..3000 psi).
  const pFrac = Math.max(0, Math.min(1, pm.p3 / 3000));
  const needleAng = Math.PI * 0.78 + pFrac * Math.PI * 1.44;
  ctx.strokeStyle = '#d99b26';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gaugeX, gaugeCY);
  ctx.lineTo(gaugeX + Math.cos(needleAng) * (gaugeR - 3.5), gaugeCY + Math.sin(needleAng) * (gaugeR - 3.5));
  ctx.stroke();
  ctx.fillStyle = '#ededed';
  ctx.beginPath();
  ctx.arc(gaugeX, gaugeCY, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Kotak batas sistem (Control Surface).
  const csLabels = drawCSBox(
    ctx, s, csX, csY, csW, csH,
    narrow ? 'CS · Batas sistem' : 'CS · Batas sistem (Control Surface)',
    false,
    { csBelow: true, csBelowY: csBot + (narrow ? 14 : 18), csAlign: 'left', labelPill: true },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  // Penanda oval biru-hijau / biru-amber tepat di tempat daya melintasi batas CS (persis diagram MIT).
  const drawCrossingRing = (mx, my, color, id) => {
    const rx = narrow ? 7 : 10;
    const ry = narrow ? 4.5 : 6;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    markLabel(s, id, { x: mx - rx - 3, y: my - ry - 3, w: (rx + 3) * 2, h: (ry + 3) * 2 }, 3, 3);
  };
  drawCrossingRing(pumpCX, csY, '#4cc38a', 'powerInMarker');
  drawCrossingRing(csRight, pipeY, '#d99b26', 'powerOutMarker');

  // Panah gaya piston F_cyl melintasi batas kanan CS.
  if (pm.hasForce) {
    const dir = pm.dp >= 0 ? 1 : -1;
    const arrowLen = veryNarrow ? 42 : narrow ? 52 : Math.min(82, 42 + (Math.abs(pm.fCyl) / 15000) * 40);
    const startX = dir > 0 ? jointX + clevisR + 1 : csRight + arrowLen - 6;
    const endX = dir > 0 ? Math.min(viewW - 10, startX + arrowLen) : jointX + clevisR + 2;
    drawArrow(ctx, startX, pipeY, endX, pipeY, dir > 0 ? '#d99b26' : '#e5484d', narrow ? 2.4 : 3.2);
  }

  // Koordinat perpindahan x di atas engsel batang piston.
  if (s.showLabels) {
    const xBaseY = pipeY - (narrow ? 20 : 28);
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(jointX, pipeY - clevisR - 3);
    ctx.lineTo(jointX, xBaseY);
    ctx.stroke();
    drawArrow(ctx, jointX, xBaseY, jointX + (narrow ? 14 : 20), xBaseY, '#ededed', 1.3);
    ctx.font = `500 ${narrow ? 10 : 11}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#ededed';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x', jointX + (narrow ? 7 : 10), xBaseY - 2);
    markTextLabel(s, 'xAxisLabel', ctx, 'x', jointX + (narrow ? 7 : 10), xBaseY - 2, 11);
    ctx.restore();
  }

  // Tag & pointer untuk seluruh besaran penting.
  if (s.showLabels) {
    // T_p & ω_p di atas poros pompa (di luar batas atas CS).
    const omegaText = pm.isExactMitOmega ? ' = 1000/(2π) rpm' : ` = ${fmt1(pm.omegaRpm)} rpm`;
    if (narrow) {
      mathTagWithInspect(ctx, s, 'torqueTag', 8, veryShort ? 16 : 19, 'T', 'p', false, ` = ${fmt1(pm.torque)} in·lbf`, '#4cc38a', 'left');
      mathTagWithInspect(ctx, s, 'omegaTag', 8, veryShort ? 39 : 44, 'ω', 'p', false, pm.isExactMitOmega ? ' = 159 rpm' : ` = ${fmt1(pm.omegaRpm)} rpm`, '#4cc38a', 'left');
    } else {
      mathTagWithInspect(ctx, s, 'torqueTag', pumpCX, 22, 'T', 'p', false, ` = ${fmt1(pm.torque)} in·lbf`, '#4cc38a', 'center');
      mathTagWithInspect(ctx, s, 'omegaTag', pumpCX, 48, 'ω', 'p', false, omegaText, '#4cc38a', 'center');
    }

    // Power in label + pointer garis tipis menuju titik tembus poros.
    const pinTagX = narrow ? Math.min(viewW - 44, Math.max(pumpCX + 88, viewW * 0.62)) : pumpCX + 128;
    const pinTagY = veryShort ? 42 : narrow ? 48 : 62;
    ctx.save();
    ctx.strokeStyle = 'rgba(76, 195, 138, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pinTagX - (narrow ? 30 : 42), pinTagY + 4);
    ctx.lineTo(pumpCX + (narrow ? 8 : 11), csY - 3);
    ctx.stroke();
    ctx.restore();
    tagWithInspect(ctx, s, 'powerInTag', pinTagX, pinTagY, narrow ? 'Power in' : 'Power in (poros)', '#4cc38a', 'center');

    // Power out label + pointer menuju titik tembus batang piston (geser kanan agar bebas dari panah x).
    const poutTagX = narrow ? Math.min(viewW - 24, csRight + 34) : csRight + 86;
    const poutTagY = pipeY - (narrow ? 44 : 52);
    ctx.save();
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(poutTagX - (narrow ? 10 : 18), poutTagY + 9);
    ctx.lineTo(csRight + 4, pipeY - (narrow ? 6 : 8));
    ctx.stroke();
    ctx.restore();
    tagWithInspect(ctx, s, 'powerOutTag', poutTagX, poutTagY, narrow ? 'P_out' : 'Power out', '#d99b26', 'center');

    // Label F_cyl di bawah panah kanan (rapikan agar terpisah dari p3 dan A_cyl di mobile).
    const fLabel = !pm.hasForce
      ? ' = 0'
      : narrow
        ? `=${fmtInt(pm.fCyl)}`
        : ` = ${fmtInt(pm.fCyl)} lbf`;
    mathTagWithInspect(
      ctx, s, 'fCylTag',
      narrow ? viewW - 6 : csRight + 14,
      pipeY + (narrow ? 26 : 34),
      'F', 'cyl', false, fLabel,
      pm.dp < 0 ? '#e5484d' : '#d99b26',
      narrow ? 'right' : 'left',
    );

    // Label p3 di bawah tee gauge.
    mathTagWithInspect(
      ctx, s, 'gauge',
      narrow ? Math.max(46, gaugeX - 8) : gaugeX,
      pipeY + (narrow ? 26 : 28),
      'p', '3', false,
      narrow ? `=${fmtInt(pm.p3)}` : ` = ${fmtInt(pm.p3)} psi`,
      '#ededed', 'center',
    );

    // Label p4 dengan pointer masuk ke ruang rod-end.
    const p4AnchorX = Math.min(cylRight - 8, Math.max(pistonX + pHeadW + 6, cylX + cylW * 0.68));
    const p4TagY = cylY - (narrow ? 22 : 26);
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p4AnchorX, p4TagY + 9);
    ctx.lineTo(p4AnchorX, cylY + cylH * 0.3);
    ctx.stroke();
    ctx.restore();
    mathTagWithInspect(
      ctx, s, 'p4Chamber',
      narrow ? Math.min(csRight - 14, p4AnchorX - 6) : p4AnchorX,
      p4TagY,
      'p', '4', false,
      narrow ? `=${fmtInt(pm.p4)}` : ` = ${fmtInt(pm.p4)} psi`,
      '#a1a1a6', 'center',
    );

    // Label luas penampang A_cyl di bawah silinder (lebih ringkas pada mobile agar tidak menumpuk F_cyl).
    mathTagWithInspect(
      ctx, s, 'cylinder',
      cylX + cylW * 0.5,
      cylY + cylH + (narrow ? 28 : 24),
      'A', narrow ? '' : 'cyl', false,
      narrow ? `=${fmt1(pm.area)}in²` : ` = ${fmt1(pm.area)} in²`,
      '#38bdf8', 'center',
    );

    // Ringkasan v_cyl kecil di kanan bawah (desktop) agar pelajar langsung melihat keluaran utama.
    if (!narrow) {
      const vStr = pm.vCyl !== null ? ` = ${fmt4(pm.vCyl)} in/s` : ' = — (Δp=0)';
      mathTagWithInspect(ctx, s, 'rod', csRight + 14, pipeY + 62, 'v', 'cyl', false, vStr, '#38bdf8', 'left');
    }
  }
}

// Adegan untuk Contoh II (Pompa, motor, & silinder) dan Contoh III (dengan gauge p1–p5 & CS lokal pompa).
function drawPumpMotorScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const isEx3 = s.pumpSubMode === 'ex3';
  const narrow = viewW < 520;
  const veryNarrow = viewW < 340;
  const veryShort = viewH < 285;
  const pm = isEx3
    ? computePumpGaugesPower({
      pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpOmegaRpm: s.pumpOmegaRpm,
      pumpP1: s.pumpP1, pumpP2: s.pumpP2, pumpP3: s.pumpP3,
      pumpP4: s.pumpP4, pumpP5: s.pumpP5, pumpArea: s.pumpArea,
    })
    : computePumpMotorPower({
      pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpTorque: s.pumpTorque,
      pumpOmegaRpm: s.pumpOmegaRpm, pumpP3: s.pumpP3, pumpP4: s.pumpP4,
      pumpArea: s.pumpArea, pumpLossPct: s.pumpLossPct,
    });

  const csX = narrow ? 10 : Math.max(20, Math.round(viewW * 0.03));
  const rightMargin = veryNarrow ? 62 : narrow ? 72 : 150;
  const csW = Math.max(200, viewW - csX - rightMargin);
  const csY = veryShort ? 78 : narrow ? 90 : 114;
  const bottomPad = narrow ? 18 : 26;
  const csH = Math.max(140, viewH - csY - bottomPad);
  const csRight = csX + csW;
  const csBot = csY + csH;

  const pipeY = csY + csH * (narrow ? 0.39 : 0.41);
  const pipeThick = narrow ? 3 : 4.5;
  const resX = csX + csW * 0.025;
  const resW = csW * (isEx3 ? 0.19 : 0.21);
  const resH = narrow ? (veryShort ? 40 : 48) : 64;
  const resY = csBot - resH - (narrow ? 10 : 16);
  const resFluidY = resY + resH * 0.42;
  const suctionX = resX + resW * 0.18;

  const pumpR = narrow ? (isEx3 ? 12 : 14) : (isEx3 ? 21 : 23);
  const motorR = pumpR;
  const gaugeR = narrow ? (isEx3 ? 8.5 : 10) : (isEx3 ? 13.5 : 15);
  const valveHW = narrow ? (isEx3 ? 8.5 : 10.5) : (isEx3 ? 14 : 17);
  const valveHH = narrow ? (isEx3 ? 7 : 8.5) : (isEx3 ? 11 : 13);

  const pumpCX = csX + csW * (isEx3 ? 0.205 : 0.17);
  const motorCX = csX + csW * (isEx3 ? 0.405 : 0.35);
  const valveX = csX + csW * (isEx3 ? 0.585 : 0.51);
  const gauge1X = csX + csW * 0.105;
  const gauge2X = csX + csW * 0.305;
  const gauge3X = csX + csW * (isEx3 ? 0.50 : 0.625);
  const gauge4X = csX + csW * 0.665;
  const gaugeCY = pipeY - (narrow ? 24 : 38);

  const cylX = csX + csW * (isEx3 ? 0.72 : 0.695);
  const cylRight = csRight - (narrow ? 18 : 38);
  const cylW = Math.max(48, cylRight - cylX);
  const cylH = narrow ? (veryShort ? 32 : 38) : 58;
  const cylY = pipeY - cylH / 2;
  const pHeadW = narrow ? 9 : 16;
  const pistonX = cylX + 3 + s.pumpPistonPos * Math.max(8, cylW - pHeadW - 8);
  const jointX = csRight - (narrow ? 8 : 16);
  const clevisR = narrow ? 4 : 6;
  const rodH = narrow ? 4.5 : 7;
  const shaftTopY = csY - (narrow ? 14 : 21);

  const returnInX = resX + resW * 0.78;
  const returnElbowY = isEx3
    ? Math.max(resY - 12, pipeY + pumpR + (narrow ? 28 : 44))
    : (pipeY + valveHH + resY) * 0.52;
  const hasReturnFlow = isEx3 ? pm.dpValve > 0.05 : pm.lossFrac > 0.005;

  // Hitbox komponen.
  markPart(s, 'reservoir', { x: resX, y: resY, w: resW, h: resH });
  markPart(s, 'shaft', { x: pumpCX - 7, y: shaftTopY, w: 14, h: Math.max(8, (pipeY - pumpR) - shaftTopY) });
  markPart(s, 'pump', { x: pumpCX - pumpR - 2, y: pipeY - pumpR - 2, w: pumpR * 2 + 4, h: pumpR * 2 + 4 });
  markPart(s, 'motorShaft', { x: motorCX - 7, y: shaftTopY, w: 14, h: Math.max(8, (pipeY - motorR) - shaftTopY) });
  markPart(s, 'motor', { x: motorCX - motorR - 2, y: pipeY - motorR - 2, w: motorR * 2 + 4, h: motorR * 2 + 4 });
  markPart(s, isEx3 ? 'valveThrottle' : 'valve', { x: valveX - valveHW - 2, y: pipeY - valveHH - 12, w: valveHW * 2 + 4, h: valveHH * 2 + 16 });
  markPart(s, 'returnLine', { x: returnInX - 6, y: returnElbowY - 8, w: Math.max(12, valveX - returnInX + 12), h: Math.max(14, resFluidY - returnElbowY + 10) });
  markPart(s, 'cylinder', { x: cylX, y: cylY, w: cylW, h: cylH });
  markPart(s, 'pistonHead', { x: pistonX, y: cylY + 2, w: pHeadW, h: cylH - 4 }, { x: pistonX, y: cylY + 2, w: pHeadW, h: cylH - 4 }, 'fg');
  markPart(s, 'rod', { x: pistonX + pHeadW, y: pipeY - clevisR - 2, w: Math.max(10, (jointX + clevisR) - (pistonX + pHeadW)), h: clevisR * 2 + 4 }, { x: pistonX + pHeadW, y: pipeY - rodH / 2, w: Math.max(10, jointX - (pistonX + pHeadW)), h: rodH }, 'fg');
  markPart(s, isEx3 ? 'p5Chamber' : 'p4Chamber', { x: pistonX + pHeadW, y: cylY + 2, w: Math.max(6, cylRight - (pistonX + pHeadW) - 2), h: cylH - 4 }, { x: pistonX + pHeadW, y: cylY + 2, w: Math.max(6, cylRight - (pistonX + pHeadW) - 2), h: cylH - 4 }, 'fg');

  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  // Pipa utama & saluran balik.
  const fluidStroke = pm.omegaRpm > 0.5 ? fl.top : 'rgba(161, 161, 166, 0.5)';
  ctx.save();
  ctx.strokeStyle = fluidStroke;
  ctx.lineWidth = pipeThick;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(suctionX, resFluidY + 12);
  ctx.lineTo(suctionX, pipeY);
  ctx.lineTo(pumpCX - pumpR, pipeY);
  ctx.moveTo(pumpCX + pumpR, pipeY);
  ctx.lineTo(motorCX - motorR, pipeY);
  ctx.moveTo(motorCX + motorR, pipeY);
  ctx.lineTo(valveX - valveHW, pipeY);
  ctx.moveTo(valveX + valveHW, pipeY);
  ctx.lineTo(cylX, pipeY);
  ctx.stroke();

  ctx.strokeStyle = hasReturnFlow ? 'rgba(229, 72, 77, 0.85)' : 'rgba(237, 237, 237, 0.34)';
  ctx.lineWidth = narrow ? 1.8 : 2.3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(valveX, pipeY + valveHH);
  ctx.lineTo(valveX, returnElbowY);
  ctx.lineTo(returnInX, returnElbowY);
  ctx.lineTo(returnInX, resFluidY + 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Reservoir.
  ctx.save();
  ctx.fillStyle = '#151518';
  ctx.fillRect(resX, resY, resW, resH);
  ctx.fillStyle = fl.tint;
  ctx.beginPath();
  ctx.moveTo(resX + 2, resY + resH - 2);
  ctx.lineTo(resX + 2, resFluidY);
  const waves = narrow ? 4 : 6;
  for (let i = 0; i <= waves; i++) {
    ctx.lineTo(resX + 2 + ((resW - 4) * i) / waves, resFluidY + (i % 2 === 0 ? -2 : 2));
  }
  ctx.lineTo(resX + resW - 2, resY + resH - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = fl.top;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(resX + 2, resFluidY);
  for (let i = 0; i <= waves; i++) {
    ctx.lineTo(resX + 2 + ((resW - 4) * i) / waves, resFluidY + (i % 2 === 0 ? -2 : 2));
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.5)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(resX, resY);
  ctx.lineTo(resX, resY + resH);
  ctx.lineTo(resX + resW, resY + resH);
  ctx.lineTo(resX + resW, resY);
  ctx.stroke();
  if (s.showLabels) {
    ctx.font = `400 ${narrow ? 8.5 : 10.5}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#ededed';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(narrow ? 'Res.' : 'Reservoir', resX + resW / 2, resFluidY + (resY + resH - resFluidY) * 0.55);
  }
  ctx.restore();

  // Partikel aliran pada jalur utama dan jalur balik.
  if (s.showParticles && pm.omegaRpm > 0.5) {
    const seg1 = resFluidY + 12 - pipeY;
    const seg2 = Math.max(0, cylX - suctionX);
    const total = Math.max(1, seg1 + seg2);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (i < 48) {
        const d = p.t * total;
        let px; let py;
        if (d < seg1) { px = suctionX; py = (resFluidY + 12) - d; }
        else { px = suctionX + (d - seg1); py = pipeY; }
        if ((Math.abs(px - pumpCX) < pumpR - 2) || (Math.abs(px - motorCX) < motorR - 2) || (Math.abs(px - valveX) < valveHW - 2)) continue;
        ctx.fillStyle = '#4cc38a';
        ctx.beginPath();
        ctx.arc(px, py + p.lane * 2, narrow ? 1.25 : 1.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (hasReturnFlow) {
        const l1 = returnElbowY - (pipeY + valveHH);
        const l2 = Math.max(0, valveX - returnInX);
        const l3 = Math.max(0, resFluidY - returnElbowY);
        const lTot = Math.max(1, l1 + l2 + l3);
        const d = p.t * lTot;
        let px; let py;
        if (d < l1) { px = valveX; py = (pipeY + valveHH) + d; }
        else if (d < l1 + l2) { px = valveX - (d - l1); py = returnElbowY; }
        else { px = returnInX; py = returnElbowY + (d - l1 - l2); }
        ctx.fillStyle = '#e5484d';
        ctx.beginPath();
        ctx.arc(px, py, narrow ? 1.4 : 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Helper menggambar mesin rotasi (pompa atau motor) beserta poros & panah daya.
  const drawRotorUnit = (ux, r, angle, strokeColor, isInward, label) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
    ctx.lineWidth = narrow ? 2.5 : 3.5;
    ctx.beginPath();
    ctx.moveTo(ux, pipeY - r);
    ctx.lineTo(ux, shaftTopY);
    ctx.stroke();

    const arcY = (csY + shaftTopY) * 0.5 + 2;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(ux, arcY, narrow ? 8 : 12, narrow ? 3 : 4, 0, Math.PI * 0.15, Math.PI * 1.15);
    ctx.stroke();
    if (isInward) drawArrow(ctx, ux, shaftTopY - (narrow ? 6 : 8), ux, csY - 3, strokeColor, 1.9);
    else drawArrow(ctx, ux, csY - 3, ux, shaftTopY - (narrow ? 7 : 9), strokeColor, 1.9);

    ctx.fillStyle = '#1f1f24';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ux, pipeY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = strokeColor;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) {
      const ang = angle + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(ux, pipeY);
      ctx.lineTo(ux + Math.cos(ang) * (r - 4), pipeY + Math.sin(ang) * (r - 4));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(ux, pipeY, narrow ? 2.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (s.showLabels && !narrow) {
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#ededed';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, ux, pipeY + r + (isEx3 && label === 'Pompa' ? 23 : 5));
    }
    ctx.restore();
  };

  drawRotorUnit(pumpCX, pumpR, s.pumpShaftAngle, '#4cc38a', true, 'Pompa');
  drawRotorUnit(motorCX, motorR, s.pumpMotorAngle, '#d99b26', false, 'Motor');

  // Kotak CS lokal mengelilingi pompa pada Contoh III.
  if (isEx3) {
    const pad = narrow ? 5 : 9;
    const bx = pumpCX - pumpR - pad;
    const by = pipeY - pumpR - pad;
    const bw = (pumpR + pad) * 2;
    const bh = (pumpR + pad) * 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.setLineDash([]);
    if (s.showLabels && !narrow) {
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#d99b26';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('CS pompa', pumpCX, by + bh + 2);
    }
    ctx.restore();
    markPart(s, 'pumpCsBox', { x: bx, y: by, w: bw, h: bh });
  }

  // Katup bowtie.
  ctx.save();
  ctx.fillStyle = '#25252b';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(valveX - valveHW, pipeY - valveHH);
  ctx.lineTo(valveX + valveHW, pipeY + valveHH);
  ctx.lineTo(valveX + valveHW, pipeY - valveHH);
  ctx.lineTo(valveX - valveHW, pipeY + valveHH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const stemY = pipeY - valveHH - (narrow ? 7 : 12);
  ctx.beginPath();
  ctx.moveTo(valveX, pipeY - 2);
  ctx.lineTo(valveX, stemY);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(valveX, stemY, narrow ? 7 : 12, narrow ? 2.2 : 3.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (s.showLabels && !narrow) {
    ctx.font = '400 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#a1a1a6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Katup', valveX, stemY - 4);
  }
  ctx.restore();

  // Helper menggambar dial gauge tekanan.
  const drawGauge = (gx, val, maxVal, sub, inspectId, labelOffsetY = 0) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
    ctx.lineWidth = narrow ? 1.8 : 2.5;
    ctx.beginPath();
    ctx.moveTo(gx, pipeY);
    ctx.lineTo(gx, gaugeCY + gaugeR);
    ctx.stroke();
    ctx.fillStyle = '#141417';
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(gx, gaugeCY, gaugeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const frac = Math.max(0, Math.min(1, val / maxVal));
    const nAng = Math.PI * 0.78 + frac * Math.PI * 1.44;
    ctx.strokeStyle = '#d99b26';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, gaugeCY);
    ctx.lineTo(gx + Math.cos(nAng) * (gaugeR - 2.8), gaugeCY + Math.sin(nAng) * (gaugeR - 2.8));
    ctx.stroke();
    ctx.fillStyle = '#ededed';
    ctx.beginPath();
    ctx.arc(gx, gaugeCY, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    markPart(s, inspectId, { x: gx - gaugeR - 3, y: gaugeCY - gaugeR - 3, w: (gaugeR + 3) * 2, h: (pipeY - gaugeCY) + gaugeR + 6 });
    if (s.showLabels) {
      if (isEx3 && narrow) {
        const yLab = pipeY + pumpR + 14 + labelOffsetY;
        ctx.save();
        ctx.font = '500 8.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#ededed';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`p${sub}=${Math.round(val)}`, gx, yLab);
        ctx.restore();
      } else {
        mathTagWithInspect(
          ctx, s, inspectId,
          gx, pipeY + (isEx3 ? 25 + labelOffsetY : 24),
          'p', sub, false,
          narrow ? `=${Math.round(val)}` : ` = ${Math.round(val)}`,
          '#ededed', 'center',
        );
      }
    }
  };

  if (isEx3) {
    drawGauge(gauge1X, pm.p1, 100, '1', 'gaugeP1', 0);
    drawGauge(gauge2X, pm.p2, 200, '2', 'gaugeP2', narrow ? 14 : 24);
    drawGauge(gauge3X, pm.p3, 150, '3', 'gaugeP3', 0);
    drawGauge(gauge4X, pm.p4, 150, '4', 'gaugeP4', narrow ? 14 : 24);
  } else {
    drawGauge(gauge3X, pm.p3, 150, '3', 'gaugeP3', 0);
  }

  // Silinder hidrolik + piston berarsir + clevis.
  ctx.save();
  ctx.fillStyle = '#151518';
  ctx.fillRect(cylX, cylY, cylW, cylH);
  ctx.fillStyle = pm.p3 > pm.p4 || (isEx3 && pm.p4 > pm.p5) ? fl.tint : 'rgba(82, 82, 91, 0.25)';
  ctx.fillRect(cylX + 2, cylY + 2, Math.max(0, pistonX - cylX - 2), cylH - 4);
  ctx.fillStyle = 'rgba(237, 237, 237, 0.04)';
  ctx.fillRect(pistonX + pHeadW, cylY + 2, Math.max(0, cylRight - (pistonX + pHeadW) - 2), cylH - 4);

  ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(cylX, cylY); ctx.lineTo(cylRight, cylY);
  ctx.moveTo(cylX, cylY + cylH); ctx.lineTo(cylRight, cylY + cylH);
  ctx.moveTo(cylX, cylY); ctx.lineTo(cylX, pipeY - pipeThick * 0.7);
  ctx.moveTo(cylX, pipeY + pipeThick * 0.7); ctx.lineTo(cylX, cylY + cylH);
  ctx.moveTo(cylRight, cylY); ctx.lineTo(cylRight, pipeY - rodH / 2 - 2);
  ctx.moveTo(cylRight, pipeY + rodH / 2 + 2); ctx.lineTo(cylRight, cylY + cylH);
  ctx.stroke();

  const drawHatch = (rx, ry, rw, rh) => {
    ctx.save();
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.34)';
    ctx.lineWidth = 1;
    for (let dx = -rh; dx < rw + rh; dx += 5) {
      ctx.beginPath(); ctx.moveTo(rx + dx, ry + rh); ctx.lineTo(rx + dx + rh, ry); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(rx, ry, rw, rh);
  };
  drawHatch(pistonX + pHeadW, pipeY - rodH / 2, Math.max(0, jointX - (pistonX + pHeadW)), rodH);
  drawHatch(pistonX, cylY + 3, pHeadW, cylH - 6);

  ctx.fillStyle = '#18181b';
  ctx.strokeStyle = '#ededed';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(jointX, pipeY, clevisR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ededed';
  ctx.beginPath(); ctx.arc(jointX, pipeY, clevisR * 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Kotak CS luar sistem.
  const csLabels = drawCSBox(
    ctx, s, csX, csY, csW, csH,
    narrow ? 'CS · Batas sistem' : 'CS · Batas sistem (Control Surface)',
    false,
    { csBelow: true, csBelowY: csBot + (narrow ? 14 : 18), csAlign: 'left', labelPill: true },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  // Oval penanda 3 titik daya melintasi batas sistem.
  const drawCross = (mx, my, color, id) => {
    const rx = narrow ? 6 : 9.5;
    const ry = narrow ? 4 : 5.5;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    markLabel(s, id, { x: mx - rx - 3, y: my - ry - 3, w: (rx + 3) * 2, h: (ry + 3) * 2 }, 3, 3);
  };
  drawCross(pumpCX, csY, '#4cc38a', 'powerInMarker');
  drawCross(motorCX, csY, '#d99b26', 'motorOutMarker');
  drawCross(csRight, pipeY, '#38bdf8', 'powerOutMarker');

  // Panah gaya piston F_cyl melintasi batas kanan.
  if (Math.abs(pm.fCyl) > 1e-3) {
    const dir = pm.fCyl >= 0 ? 1 : -1;
    const arrowLen = veryNarrow ? 38 : narrow ? 48 : 74;
    const sx = dir > 0 ? jointX + clevisR + 1 : csRight + arrowLen - 6;
    const ex = dir > 0 ? Math.min(viewW - 8, sx + arrowLen) : jointX + clevisR + 2;
    drawArrow(ctx, sx, pipeY, ex, pipeY, dir > 0 ? '#38bdf8' : '#e5484d', narrow ? 2.2 : 3.0);
  }

  // Label & tag besaran.
  if (s.showLabels) {
    // Atas poros pompa & motor.
    if (narrow) {
      mathTagWithInspect(ctx, s, 'torqueTag', 8, veryShort ? 16 : 19, 'D', 'p', false, `=${pm.dpDisp.toFixed(1).replace('.', ',')}`, '#4cc38a', 'left');
      mathTagWithInspect(ctx, s, 'torqueTag', 8, veryShort ? 39 : 43, 'T', 'p', false, `=${(isEx3 ? pm.tPump : pm.torque).toFixed(2).replace('.', ',')}`, '#4cc38a', 'left');
      mathTagWithInspect(ctx, s, 'motorTag', viewW - 8, veryShort ? 16 : 19, 'D', 'm', false, `=${pm.dmDisp.toFixed(1).replace('.', ',')}`, '#d99b26', 'right');
      const tmVal = pm.tMotor;
      mathTagWithInspect(ctx, s, 'motorTag', viewW - 8, veryShort ? 39 : 43, 'T', 'm', false, tmVal !== null ? `=${tmVal.toFixed(2).replace('.', ',')}` : '=—', '#d99b26', 'right');
    } else {
      mathTagWithInspect(ctx, s, 'torqueTag', pumpCX, 18, 'D', 'p', false, ` = ${pm.dpDisp.toFixed(2).replace('.', ',')} in³/rev`, '#4cc38a', 'center');
      mathTagWithInspect(ctx, s, 'torqueTag', pumpCX, 42, 'T', 'p', false, ` = ${(isEx3 ? pm.tPump : pm.torque).toFixed(2).replace('.', ',')} in·lbf`, '#4cc38a', 'center');
      mathTagWithInspect(ctx, s, 'omegaTag', pumpCX, 66, 'ω', 'p', false, pm.isExactMitOmegaP ? ' = 1000/(2π) rpm' : ` = ${fmt1(pm.omegaRpm)} rpm`, '#4cc38a', 'center');

      mathTagWithInspect(ctx, s, 'motorTag', motorCX, 18, 'D', 'm', false, ` = ${pm.dmDisp.toFixed(2).replace('.', ',')} in³/rev`, '#d99b26', 'center');
      mathTagWithInspect(ctx, s, 'motorTag', motorCX, 42, 'T', 'm', false, pm.tMotor !== null ? ` = ${pm.tMotor.toFixed(2).replace('.', ',')} in·lbf` : ' = —', '#d99b26', 'center');
      mathTagWithInspect(ctx, s, 'motorTag', motorCX, 66, 'ω', 'm', false, pm.isExactMitOmegaM ? ' = 500/(2π) rpm' : ` = ${fmt1(pm.omegaMRpm)} rpm`, '#d99b26', 'center');
    }

    // Label tekanan ruang kanan silinder (p4 di ex2, p5 di ex3).
    const rightPVal = isEx3 ? pm.p5 : pm.p4;
    const rightPSub = isEx3 ? '5' : '4';
    const pAnchorX = Math.min(cylRight - 6, Math.max(pistonX + pHeadW + 6, cylX + cylW * 0.68));
    const pTagY = cylY - (narrow ? 20 : 24);
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pAnchorX, pTagY + 9);
    ctx.lineTo(pAnchorX, cylY + cylH * 0.3);
    ctx.stroke();
    ctx.restore();
    mathTagWithInspect(
      ctx, s, isEx3 ? 'p5Chamber' : 'p4Chamber',
      narrow ? Math.min(csRight - 14, pAnchorX - 4) : pAnchorX, pTagY,
      'p', rightPSub, false,
      narrow ? `=${fmt1(rightPVal)}` : ` = ${fmt1(rightPVal)} psi`,
      '#a1a1a6', 'center',
    );

    // Luas silinder A_cyl.
    mathTagWithInspect(
      ctx, s, 'cylinder',
      cylX + cylW * 0.5,
      cylY + cylH + (narrow ? 26 : 24),
      'A', narrow ? '' : 'cyl', false,
      narrow ? `=${fmt1(pm.area)}` : ` = ${fmt1(pm.area)} in²`,
      '#38bdf8', 'center',
    );

    // Power out kanan + F_cyl + v_cyl.
    tagWithInspect(ctx, s, 'powerOutTag', narrow ? Math.min(viewW - 22, csRight + 32) : csRight + 78, pipeY - (narrow ? 38 : 44), narrow ? 'P_out' : 'Power out', '#38bdf8', 'center');
    mathTagWithInspect(
      ctx, s, 'fCylTag',
      narrow ? viewW - 6 : csRight + 14,
      pipeY + (narrow ? 26 : 30),
      'F', 'cyl', false,
      narrow ? `=${fmt1(pm.fCyl)}` : ` = ${fmt1(pm.fCyl)} lbf`,
      pm.fCyl < 0 ? '#e5484d' : '#38bdf8',
      narrow ? 'right' : 'left',
    );
    if (!narrow) {
      mathTagWithInspect(ctx, s, 'rod', csRight + 14, pipeY + 58, 'v', 'cyl', false, ` = ${fmt4(pm.vCyl)} in/s`, '#a1a1a6', 'left');
    }
  }
}

// Helper menggambar profil gigi roda gigi luar (sun / planet).
function drawExternalGear(ctx, cx, cy, teeth, pitchR, mod, rot, fill, stroke) {
  const add = mod * 0.68;
  const ded = mod * 0.85;
  const rOut = pitchR + add;
  const rRoot = Math.max(4, pitchR - ded);
  const step = (Math.PI * 2) / teeth;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.14;
    const a2 = a0 + step * 0.27;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.65;
    if (i === 0) ctx.moveTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    else ctx.lineTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    ctx.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
    ctx.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

// Helper menggambar ring gear bergigi di sisi dalam.
function drawInternalRingGear(ctx, cx, cy, teeth, pitchR, mod, rot, fill, stroke) {
  const add = mod * 0.64;
  const ded = mod * 0.85;
  const rToothTip = pitchR - add;
  const rRoot = pitchR + ded;
  const rOuter = rRoot + Math.max(8, mod * 2.2);
  const step = (Math.PI * 2) / teeth;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.arc(0, 0, rOuter, 0, Math.PI * 2, false);
  for (let i = teeth - 1; i >= 0; i--) {
    const a0 = i * step;
    const a1 = a0 + step * 0.14;
    const a2 = a0 + step * 0.27;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.65;
    if (i === teeth - 1) ctx.moveTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
    ctx.lineTo(Math.cos(a3) * rToothTip, Math.sin(a3) * rToothTip);
    ctx.lineTo(Math.cos(a2) * rToothTip, Math.sin(a2) * rToothTip);
    ctx.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    ctx.lineTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill('evenodd');
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

export function drawPlanetaryScene(ctx, s, _parts, viewW, viewH) {
  const narrow = viewW < 560;
  const veryShort = viewH < 285;
  const pg = computePlanetary({
    planetNs: s.planetNs, planetNr: s.planetNr,
    planetOmegaIn: s.planetOmegaIn, planetTorqueIn: s.planetTorqueIn,
    planetLock: s.planetLock,
  });
  const isArmFrame = s.planetFrame === 'arm';
  const wSDisp = isArmFrame ? pg.omegaSRel : pg.omegaS;
  const wRDisp = isArmFrame ? pg.omegaRRel : pg.omegaR;
  const wADisp = isArmFrame ? 0 : pg.omegaA;
  const wPDisp = isArmFrame ? pg.omegaPRel : pg.omegaP;

  const cx = narrow ? viewW * 0.5 : Math.max(185, viewW * 0.34);
  const cy = narrow ? (veryShort ? viewH * 0.48 : viewH * 0.47) : viewH * 0.51;
  const maxOuterR = narrow
    ? Math.min(viewW * 0.34, viewH * 0.33)
    : Math.min(viewW * 0.25, viewH * 0.42);
  const rR = maxOuterR * 0.84;
  const mod = (2 * rR) / pg.nr;
  const rS = (mod * pg.ns) / 2;
  const rP = (mod * pg.np) / 2;
  const rOrbit = rS + rP;
  const rOuter = rR + mod * 0.85 + Math.max(8, mod * 2.2);

  markPart(s, 'ring', { x: cx - rOuter, y: cy - rOuter, w: rOuter * 2, h: rOuter * 2 });
  markPart(s, 'sun', { x: cx - rS - 4, y: cy - rS - 4, w: (rS + 4) * 2, h: (rS + 4) * 2 }, { x: cx - rS - 4, y: cy - rS - 4, w: (rS + 4) * 2, h: (rS + 4) * 2 }, 'fg');

  drawInternalRingGear(
    ctx, cx, cy, pg.nr, rR, mod, s.planetAngleRing,
    'rgba(56, 189, 248, 0.14)', 'rgba(56, 189, 248, 0.82)',
  );

  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(cx, cy, rOrbit, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const sunRel = s.planetAngleSun - s.planetAngleArm;
  const planetSpinRel = -(pg.ns / pg.np) * sunRel;
  const planetCenters = [];
  for (let k = 0; k < 3; k++) {
    const theta = s.planetAngleArm + (k * Math.PI * 2) / 3;
    const px = cx + Math.cos(theta) * rOrbit;
    const py = cy + Math.sin(theta) * rOrbit;
    planetCenters.push({ x: px, y: py, theta });
    const phase = theta + planetSpinRel + (pg.ns / pg.np) * ((k * Math.PI * 2) / 3) + Math.PI / pg.np;
    drawExternalGear(
      ctx, px, py, pg.np, rP, mod, phase,
      'rgba(217, 155, 38, 0.22)', '#d99b26',
    );
    markPart(s, 'planet', { x: px - rP - 2, y: py - rP - 2, w: (rP + 2) * 2, h: (rP + 2) * 2 }, { x: px - rP - 2, y: py - rP - 2, w: (rP + 2) * 2, h: (rP + 2) * 2 }, 'fg');
  }

  drawExternalGear(
    ctx, cx, cy, pg.ns, rS, mod, s.planetAngleSun,
    'rgba(76, 195, 138, 0.24)', '#4cc38a',
  );

  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
  ctx.lineWidth = narrow ? 2 : 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(planetCenters[0].x, planetCenters[0].y);
  ctx.lineTo(planetCenters[1].x, planetCenters[1].y);
  ctx.lineTo(planetCenters[2].x, planetCenters[2].y);
  ctx.closePath();
  ctx.stroke();
  for (const pc of planetCenters) {
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#ededed';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(pc.x, pc.y, narrow ? 3.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#141417';
  ctx.strokeStyle = pg.lock === 'sun' ? '#e5484d' : '#ededed';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, narrow ? 5.5 : 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  markPart(s, 'arm', { x: cx - 18, y: cy - 18, w: 36, h: 36 });

  const drawLockTab = (lx, ly) => {
    ctx.save();
    ctx.fillStyle = '#e5484d';
    ctx.strokeStyle = '#141417';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(lx, ly, narrow ? 4 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(229, 72, 77, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx - 7, ly + 8);
    ctx.lineTo(lx + 7, ly + 8);
    ctx.stroke();
    ctx.restore();
    markLabel(s, 'groundLock', { x: lx - 8, y: ly - 7, w: 16, h: 18 }, 4, 4);
  };
  if (pg.lock === 'ring') drawLockTab(cx, cy - rOuter + 2);
  else if (pg.lock === 'arm') drawLockTab(planetCenters[0].x, planetCenters[0].y - 1);
  else drawLockTab(cx, cy);

  const framePillRect = drawMathPill(
    ctx, s.showLabels, 12, 18,
    isArmFrame ? 'Acuan: Duduk di arm (ω′_a = 0)' : 'Acuan: Tanah (absolut)',
    isArmFrame ? '#d99b26' : '#38bdf8', 'left',
  );
  markLabel(s, 'framePill', framePillRect);

  const dirLabel = (w) => (Math.abs(w) < 0.05 ? 'diam' : w > 0 ? 'CCW' : 'CW');
  const rows = [
    { id: 'ring', title: `Ring gear (N_r = ${pg.nr})`, sub: `${fmtSigned1(wRDisp)} rpm · ${dirLabel(wRDisp)}`, color: '#38bdf8', locked: pg.lock === 'ring' },
    { id: 'planet', title: `Planet gears (N_p = ${pg.np})`, sub: `${fmtSigned1(wPDisp)} rpm · ${dirLabel(wPDisp)}`, color: '#d99b26', locked: false },
    { id: 'arm', title: 'Arm / carrier', sub: `${fmtSigned1(wADisp)} rpm · ${dirLabel(wADisp)}`, color: '#60a5fa', locked: pg.lock === 'arm' },
    { id: 'sun', title: `Sun gear (N_s = ${pg.ns})`, sub: `${fmtSigned1(wSDisp)} rpm · ${dirLabel(wSDisp)}`, color: '#4cc38a', locked: pg.lock === 'sun' },
  ];

  if (s.showLabels && !narrow) {
    const rx = Math.max(cx + rOuter + 38, viewW * 0.56);
    const rw = Math.min(310, viewW - rx - 22);
    const startY = cy - 92;
    const rowH = 54;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const ry = startY + i * rowH;
      ctx.save();
      ctx.fillStyle = 'rgba(25, 25, 27, 0.92)';
      ctx.strokeStyle = r.locked ? 'rgba(229, 72, 77, 0.5)' : 'rgba(237, 237, 237, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(rx, ry, rw, 44, 7);
      else ctx.rect(rx, ry, rw, 44);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = r.color;
      ctx.fillRect(rx, ry + 8, 3, 28);
      drawMathSubText(ctx, r.title + (r.locked ? ' · LOCK' : ''), rx + 12, ry + 19, {
        font: '500 12px "IBM Plex Sans", sans-serif',
        size: 12,
        weight: '500',
        color: r.color,
        align: 'left',
      });
      ctx.font = '400 11.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#ededed';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.sub, rx + 12, ry + 32);
      ctx.restore();
      markLabel(s, r.id, { x: rx, y: ry, w: rw, h: 44 }, 0, 0);
    }
    drawMathSubText(
      ctx,
      `−N_s/N_r = ${(-pg.ns / pg.nr).toFixed(3).replace('.', ',').replace('-', '−')}  ·  τ_out = ${fmt1(pg.torqueOut)} N·m (${fmt1(pg.torqueMult)}×)`,
      rx, startY + rows.length * rowH + 10,
      {
        font: '400 11px "IBM Plex Mono", monospace',
        size: 11,
        weight: '400',
        color: '#85858b',
        align: 'left',
      },
    );
  } else if (s.showLabels) {
    const yBot = Math.min(viewH - 14, cy + rOuter + 20);
    tagWithInspect(ctx, s, 'sun', 10, yBot, `S ${fmtSigned1(wSDisp)}`, '#4cc38a', 'left');
    tagWithInspect(ctx, s, 'arm', viewW * 0.5, yBot, `A ${fmtSigned1(wADisp)}`, '#38bdf8', 'center');
    tagWithInspect(ctx, s, 'ring', viewW - 10, yBot, `R ${fmtSigned1(wRDisp)}`, '#d99b26', 'right');
  }
}

export function drawScrewScene(ctx, s, _parts, viewW, viewH) {
  const narrow = viewW < 520;
  const veryShort = viewH < 285;
  const sc = computeScrewPower({
    screwLeadMm: s.screwLeadMm, screwTorque: s.screwTorque,
    screwOmega: s.screwOmega, screwLossPct: s.screwLossPct,
    screwStretchPct: s.screwStretchPct,
  });

  const midY = veryShort ? viewH * 0.43 : narrow ? viewH * 0.42 : viewH * 0.43;
  const shaftW = narrow ? Math.max(150, viewW * 0.56) : Math.min(430, viewW * 0.5);
  const shiftPx = (s.screwStroke - 0.5) * (narrow ? 24 : 46);
  const shaftX = (viewW - shaftW) / 2 + shiftPx;
  const shaftH = narrow ? 28 : 38;
  const ridgeH = narrow ? 8 : 11;
  const pitchPx = Math.max(10, Math.min(28, 10 + sc.leadMm * 1.1));

  const nutW = narrow ? 56 : 82;
  const nutH = shaftH + (narrow ? 38 : 54);
  const nutX = viewW * 0.42 - nutW * 0.5;
  const nutY = midY - nutH / 2;

  const csX = Math.max(narrow ? 68 : 124, Math.min(nutX - 44, (viewW - shaftW) / 2 - 10));
  const csRight = Math.min(viewW - (narrow ? 68 : 136), Math.max(nutX + nutW + 90, (viewW + shaftW) / 2 - 22));
  const csW = Math.max(120, csRight - csX);
  const csY = nutY - (narrow ? 14 : 20);
  const csH = nutH + (narrow ? 28 : 40);

  markPart(s, 'shaft', { x: shaftX, y: midY - shaftH / 2 - ridgeH, w: shaftW, h: shaftH + ridgeH * 2 });
  markPart(s, 'nut', { x: nutX, y: nutY, w: nutW, h: nutH }, { x: nutX, y: nutY, w: nutW, h: nutH }, 'fg');

  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.fillRect(csX, csY, csW, csH);
  }

  ctx.save();
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.22)';
  ctx.setLineDash([10, 4, 2, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.max(12, shaftX - 38), midY);
  ctx.lineTo(Math.min(viewW - 12, shaftX + shaftW + 38), midY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#1f1f24';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(shaftX, midY - shaftH / 2, shaftW, shaftH);
  ctx.strokeRect(shaftX, midY - shaftH / 2, shaftW, shaftH);

  const threadEnd = shaftX + shaftW * 0.84;
  ctx.beginPath();
  ctx.rect(shaftX, midY - shaftH / 2 - ridgeH - 2, threadEnd - shaftX, shaftH + (ridgeH + 2) * 2);
  ctx.clip();
  const offset = -s.screwPhase * pitchPx;
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.72)';
  ctx.fillStyle = '#2b2b33';
  ctx.lineWidth = 1.25;
  for (let x = shaftX + offset - pitchPx; x < threadEnd + pitchPx; x += pitchPx) {
    ctx.beginPath();
    ctx.moveTo(x, midY - shaftH / 2);
    ctx.lineTo(x + pitchPx * 0.35, midY - shaftH / 2 - ridgeH);
    ctx.lineTo(x + pitchPx * 0.65, midY - shaftH / 2 - ridgeH);
    ctx.lineTo(x + pitchPx, midY - shaftH / 2);
    ctx.fill();
    ctx.stroke();
    const xb = x + pitchPx * 0.5;
    ctx.beginPath();
    ctx.moveTo(xb, midY + shaftH / 2);
    ctx.lineTo(xb + pitchPx * 0.35, midY + shaftH / 2 + ridgeH);
    ctx.lineTo(xb + pitchPx * 0.65, midY + shaftH / 2 + ridgeH);
    ctx.lineTo(xb + pitchPx, midY + shaftH / 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  const drawNutBlock = (by, bh) => {
    ctx.save();
    ctx.fillStyle = '#26262e';
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(nutX, by, nutW, bh);
    ctx.strokeRect(nutX, by, nutW, bh);
    ctx.beginPath(); ctx.rect(nutX, by, nutW, bh); ctx.clip();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.16)';
    ctx.lineWidth = 1;
    for (let dx = -bh; dx < nutW + bh; dx += 8) {
      ctx.beginPath(); ctx.moveTo(nutX + dx, by + bh); ctx.lineTo(nutX + dx + bh, by); ctx.stroke();
    }
    ctx.restore();
  };
  const blkH = (nutH - shaftH - ridgeH * 1.4) / 2;
  drawNutBlock(nutY, blkH);
  drawNutBlock(nutY + nutH - blkH, blkH);

  const csLabels = drawCSBox(
    ctx, s, csX, csY, csW, csH,
    narrow ? 'CS · Screw + Nut' : 'CV / CS · Control Volume (screw + nut)',
    false,
    { csAlign: 'right', labelLift: 4, labelPill: true },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  if (s.showLabels) {
    const dimBase = Math.max(nutX + nutW + 14, shaftX + pitchPx * 2);
    const lx1 = Math.min(threadEnd - pitchPx * 1.4, dimBase);
    const lx2 = lx1 + pitchPx;
    const ly = midY - shaftH / 2 - ridgeH - (narrow ? 12 : 16);
    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx1, midY - shaftH / 2 - ridgeH - 1); ctx.lineTo(lx1, ly - 4);
    ctx.moveTo(lx2, midY - shaftH / 2 - ridgeH - 1); ctx.lineTo(lx2, ly - 4);
    ctx.stroke();
    drawArrow(ctx, lx1 - 10, ly, lx1, ly, '#ededed', 1.1);
    drawArrow(ctx, lx2 + 10, ly, lx2, ly, '#ededed', 1.1);
    ctx.restore();
    mathTagWithInspect(ctx, s, 'leadDim', narrow ? (lx1 + lx2) * 0.5 : lx2 + 14, narrow ? ly - 15 : ly, 'l', '', false, narrow ? `=${fmt1(sc.leadMm)}` : ` = ${fmt1(sc.leadMm)} mm`, '#ededed', narrow ? 'center' : 'left');
  }

  const fStart = Math.min(csX - 4, shaftX - 4);
  const fEnd = Math.max(10, fStart - (narrow ? 34 : 58));
  drawArrow(ctx, fStart, midY, fEnd, midY, '#d99b26', narrow ? 2.4 : 3.0);
  drawArrow(ctx, Math.min(csX - 4, shaftX), csY + 4, Math.max(14, Math.min(csX - 4, shaftX) - (narrow ? 28 : 42)), csY + 4, '#ededed', 1.4);

  const tX = Math.min(viewW - (narrow ? 28 : 56), Math.max(csRight + 16, shaftX + shaftW + 10));
  ctx.save();
  ctx.strokeStyle = '#4cc38a';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(tX, midY, narrow ? 10 : 14, shaftH * 0.62, 0, -Math.PI * 0.72, Math.PI * 0.62);
  ctx.stroke();
  drawArrow(ctx, tX - 3, midY + shaftH * 0.56, tX - 8, midY + shaftH * 0.58, '#4cc38a', 1.9);
  ctx.restore();
  markPart(s, 'torqueIn', { x: tX - 18, y: midY - shaftH * 0.75, w: 38, h: shaftH * 1.5 });

  if (s.showLabels) {
    mathTagWithInspect(ctx, s, 'forceOut', narrow ? 8 : Math.max(12, csX - 8), midY + 30, 'F', narrow ? '' : 'exert', false, narrow ? `=${fmtInt(sc.fExert)}N` : ` = ${fmtInt(sc.fExert)} N`, '#d99b26', narrow ? 'left' : 'right');
    mathTagWithInspect(ctx, s, 'vArrow', Math.max(8, fEnd), csY - 12, 'v', '', false, narrow ? `=${fmt1(sc.vMmS)}` : ` = ${fmt1(sc.vMmS)} mm/s`, '#ededed', 'left');
    mathTagWithInspect(ctx, s, 'torqueIn', viewW - 10, midY - shaftH * (narrow ? 1.15 : 0.9), 'T', '', false, narrow ? `=${fmt1(sc.torque)}` : ` = ${fmt1(sc.torque)} N·m`, '#4cc38a', 'right');
    mathTagWithInspect(ctx, s, 'torqueIn', viewW - 10, midY + shaftH * (narrow ? 1.05 : 0.95), 'ω', '', false, narrow ? (sc.isExactTwoPi ? '=2π' : `=${fmt1(sc.omega)}`) : (sc.isExactTwoPi ? ' = 2π rad/s' : ` = ${fmt1(sc.omega)} rad/s`), '#4cc38a', 'right');
    tagWithInspect(ctx, s, 'nut', nutX + nutW / 2, nutY + nutH + 14, narrow ? 'Nut (diam)' : 'Nut berulir (grounded)', '#a1a1a6', 'center');
  }

  const barW = Math.min(viewW - (narrow ? 24 : 48), 720);
  const barX = (viewW - barW) / 2;
  const barH = narrow ? 16 : 20;
  const barY = viewH - (narrow ? 42 : 48);
  const tot = Math.max(1e-6, sc.pApplied);
  const wEx = sc.pApplied > 0.05 ? (sc.pExert / tot) * barW : 0;
  const wLo = sc.pApplied > 0.05 ? (sc.pLoss / tot) * barW : 0;
  const wSt = sc.pApplied > 0.05 ? Math.max(0, barW - wEx - wLo) : 0;

  ctx.save();
  ctx.fillStyle = '#1b1b20';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.14)';
  ctx.lineWidth = 1;
  ctx.fillRect(barX, barY, barW, barH);
  if (sc.pApplied > 0.05) {
    ctx.fillStyle = '#d99b26';
    ctx.fillRect(barX, barY, wEx, barH);
    ctx.fillStyle = '#e5484d';
    ctx.fillRect(barX + wEx, barY, wLo, barH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(barX + wEx + wLo, barY, wSt, barH);
  }
  ctx.strokeRect(barX, barY, barW, barH);
  ctx.font = `400 ${narrow ? 9.5 : 11}px "IBM Plex Mono", monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d99b26';
  ctx.fillText(narrow ? `Exert ${Math.round(sc.effPct)}%` : `Exert ${fmt1(sc.pExert)} W (${Math.round(sc.effPct)}%)`, barX, barY + barH + 6);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5484d';
  ctx.fillText(narrow ? `Loss ${sc.lossPct}%` : `Loss ${fmt1(sc.pLoss)} W (${sc.lossPct}%)`, barX + barW * 0.5, barY + barH + 6);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(narrow ? `Str ${sc.stretchPct}%` : `Stretch ${fmt1(sc.pStretch)} W (${sc.stretchPct}%)`, barX + barW, barY + barH + 6);
  ctx.restore();
  markPart(s, 'powerBar', { x: barX, y: barY - 4, w: barW, h: barH + 24 });
}

// Dipakai oleh loop simulasi: pilih adegan sesuai mode aktif.
export function drawScene(ctx, s, parts, viewW, viewH) {
  resetInspect(s);
  if (s.mode === 'tank') drawTankScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'hydraulic') drawHydraulicScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'moving') drawMovingScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'jet') {
    if (s.jetSubMode === 'elbow') drawElbowScene(ctx, s, parts, viewW, viewH);
    else drawJetScene(ctx, s, parts, viewW, viewH);
  }
  else if (s.mode === 'pump') {
    if (s.pumpSubMode === 'ex2' || s.pumpSubMode === 'ex3') drawPumpMotorScene(ctx, s, parts, viewW, viewH);
    else drawPumpScene(ctx, s, parts, viewW, viewH);
  }
  else if (s.mode === 'planetary') drawPlanetaryScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'screw') drawScrewScene(ctx, s, parts, viewW, viewH);
  else drawRocketScene(ctx, s, parts, viewW, viewH);
  drawHoverHighlight(ctx, s);
}
