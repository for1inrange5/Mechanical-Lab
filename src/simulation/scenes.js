// Adegan (scene) penggambaran tiap skenario simulasi di Canvas 2D.
import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmtSigned1 } from '../lib/format.js';
import { drawArrow, drawCSBox, drawDottedText } from './draw.js';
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
  const midY = viewH / 2, pipeLen = Math.min(540, viewW - 140), pipeH = 54;
  const x0 = (viewW - pipeLen) / 2, y0 = midY - pipeH / 2, cylW = 48;
  markPart(s, 'master', { x: x0 - cylW, y: midY - 46, w: cylW, h: 92 });
  markPart(s, 'kaliper', { x: x0 + pipeLen, y: midY - 46, w: cylW, h: 92 });
  markPart(s, 'pipe', { x: x0, y: y0, w: pipeLen, h: pipeH });
  ctx.fillStyle = '#1d1d20'; ctx.strokeStyle = 'rgba(237,237,237,0.35)'; ctx.lineWidth = 1.5;
  ctx.fillRect(x0 - cylW, midY - 46, cylW, 92); ctx.strokeRect(x0 - cylW, midY - 46, cylW, 92);
  ctx.fillRect(x0 + pipeLen, midY - 46, cylW, 92); ctx.strokeRect(x0 + pipeLen, midY - 46, cylW, 92);
  const osc = Math.sin(s.time * 2.2) * (s.mIn / 15) * 6;
  ctx.fillStyle = '#323238'; ctx.fillRect(x0 - 16 + osc, midY - 40, 12, 80); ctx.fillRect(x0 + pipeLen + 4 + osc, midY - 40, 12, 80);
  ctx.fillStyle = fl.tint; ctx.fillRect(x0, y0, pipeLen, pipeH);
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.fillRect(x0, y0, pipeLen, pipeH);
  }
  ctx.strokeStyle = 'rgba(237,237,237,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + pipeLen, y0); ctx.moveTo(x0, y0 + pipeH); ctx.lineTo(x0 + pipeLen, y0 + pipeH); ctx.stroke();
  if (s.showParticles) {
    for (const p of parts) {
      ctx.fillStyle = s.mIn > 0.05 ? fl.top : '#85858b';
      ctx.beginPath(); ctx.arc(x0 + 6 + p.t * (pipeLen - 12), midY + p.lane * (pipeH - 14), p.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  const csX = s.hydBoundary === 'pipe' ? x0 + 36 : x0 - 16 + osc;
  const csW = s.hydBoundary === 'pipe' ? pipeLen - 72 : pipeLen + 36;
  const csLabelText = s.hydBoundary === 'pipe'
    ? (narrow ? 'CS · Pipa kaku' : 'CS · Pipa kaku (disarankan)')
    : (narrow ? 'CS · Ujung piston' : 'CS · Menempel piston (bergerak)');
  const csLabels = drawCSBox(ctx, s, csX, y0 - 10, csW, pipeH + 20, csLabelText, s.hydBoundary === 'piston', {
    movingLabel: narrow ? 'batas bergerak' : 'batas bergerak (padat)',
  });
  markLabel(s, 'csLabel', csLabels.csLabel);
  markLabel(s, 'movingBoundary', csLabels.movingLabel);
  if (s.mIn > 0.05) {
    const aLen = 28 + (s.mIn / 15) * 32;
    drawArrow(ctx, Math.max(8, x0 - cylW - 14 - aLen * 0.5), midY, x0 - cylW - 4, midY, '#4cc38a', 2);
    drawArrow(ctx, x0 + pipeLen + cylW + 4, midY, Math.min(viewW - 8, x0 + pipeLen + cylW + 14 + aLen * 0.5), midY, '#e5484d', 2);
  }
  const nameY = narrow ? (viewW < 360 ? midY - 94 : midY - 86) : (s.hydBoundary === 'piston' ? midY - 76 : midY - 64);
  tagWithInspect(ctx, s, 'masterLabel', x0 - cylW / 2, nameY, 'Master', '#ededed', 'center');
  tagWithInspect(ctx, s, 'kaliperLabel', x0 + pipeLen + cylW / 2, nameY, 'Kaliper', '#ededed', 'center');
  mathTagWithInspect(ctx, s, 'flowTag', viewW / 2, midY + pipeH / 2 + 34, 'm', 'in', true, ` = ${fmt1(s.mIn)} kg/s  ·  dm/dt = 0,0`, '#a1a1a6', 'center');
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

export function drawNozzleScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const narrow = viewW < 520;
  const compactForce = viewW < 860;
  const veryShort = viewH < 290;
  // Nozzle (Momentum Flow)
  const midY = veryShort ? viewH / 2 - 4 : viewH / 2 + 4;
  const nozW = Math.min(280, viewW * 0.36);
  const xLeft = (viewW - nozW) / 2 - 12, xRight = xLeft + nozW;
  const rIn = narrow ? (veryShort ? 40 : 44) : 58;
  const ratio = Math.max(0.28, Math.min(0.88, s.vIn / Math.max(s.vOut, 0.5)));
  const rOut = Math.max(14, rIn * Math.sqrt(ratio)), pipeExt = Math.max(64, xLeft - 44);
  const mountX = xLeft + nozW * 0.38;
  const mountH = veryShort ? 36 : 46;
  const jetLen = Math.max(0, Math.min(viewW - xRight - 16, 150));
  markPart(s, 'inlet', { x: Math.max(0, xLeft - pipeExt), y: midY - rIn, w: pipeExt, h: rIn * 2 });
  markPart(s, 'flange', { x: xLeft - 7, y: midY - rIn - 8, w: 14, h: (rIn + 8) * 2 }, { x: xLeft - 4, y: midY - rIn - 8, w: 8, h: (rIn + 8) * 2 });
  markPart(s, 'mount', { x: mountX - 18, y: midY + rIn - 8, w: 36, h: mountH });
  if (s.mIn > 0.05 && jetLen > 0) markPart(s, 'jet', { x: xRight, y: midY - rOut * 1.2, w: jetLen, h: rOut * 2.4 });

  ctx.fillStyle = '#1f1f24'; ctx.strokeStyle = 'rgba(237,237,237,0.25)'; ctx.lineWidth = 1.5;
  ctx.fillRect(mountX - 18, midY + rIn - 8, 36, mountH); ctx.strokeRect(mountX - 18, midY + rIn - 8, 36, mountH);
  ctx.strokeStyle = 'rgba(237,237,237,0.35)';
  ctx.beginPath(); ctx.moveTo(mountX - 42, midY + rIn + mountH - 8); ctx.lineTo(mountX + 42, midY + rIn + mountH - 8); ctx.stroke();

  ctx.fillStyle = fl.tint; ctx.fillRect(xLeft - pipeExt, midY - rIn, pipeExt, rIn * 2);
  ctx.beginPath(); ctx.moveTo(xLeft, midY - rIn); ctx.lineTo(xRight, midY - rOut); ctx.lineTo(xRight, midY + rOut); ctx.lineTo(xLeft, midY + rIn); ctx.closePath();
  ctx.fillStyle = fl.tint; ctx.fill();
  if (s.focus === 'cv' || s.hoverTarget === 'cv') {
    ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.fill();
  }

  if (s.mIn > 0.05) {
    const grad = ctx.createLinearGradient(xRight, midY, xRight + jetLen, midY);
    grad.addColorStop(0, 'rgba(217, 155, 38, 0.28)'); grad.addColorStop(1, 'rgba(217, 155, 38, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(xRight, midY - rOut); ctx.lineTo(xRight + jetLen, midY - rOut * 1.15); ctx.lineTo(xRight + jetLen, midY + rOut * 1.15); ctx.lineTo(xRight, midY + rOut); ctx.closePath(); ctx.fill();
  }

  ctx.strokeStyle = 'rgba(237,237,237,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(xLeft - pipeExt, midY - rIn); ctx.lineTo(xLeft, midY - rIn); ctx.lineTo(xRight, midY - rOut);
  ctx.moveTo(xLeft - pipeExt, midY + rIn); ctx.lineTo(xLeft, midY + rIn); ctx.lineTo(xRight, midY + rOut);
  ctx.stroke();

  ctx.fillStyle = '#2c2c32'; ctx.fillRect(xLeft - 4, midY - rIn - 8, 8, (rIn + 8) * 2);
  ctx.strokeStyle = 'rgba(237,237,237,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(xLeft - 4, midY - rIn - 8, 8, (rIn + 8) * 2);

  if (s.showParticles && s.mIn > 0.05) {
    const totalSpan = pipeExt + nozW + Math.min(130, jetLen);
    for (const p of parts) {
      const px = (xLeft - pipeExt) + p.t * totalSpan;
      let halfH = rIn;
      if (px > xLeft && px <= xRight) halfH = rIn + (rOut - rIn) * ((px - xLeft) / nozW);
      else if (px > xRight) halfH = rOut;
      ctx.fillStyle = px > xRight ? '#d99b26' : fl.top;
      ctx.beginPath(); ctx.arc(px, midY + p.lane * (halfH * 1.65), p.size, 0, Math.PI * 2); ctx.fill();
    }
  }

  const csLabels = drawCSBox(
    ctx, s, xLeft - 8, midY - rIn - 14, nozW + 16, (rIn + 14) * 2,
    narrow ? 'CS · Nosel (inersia)' : 'CS · Control Surface nosel (inersia)',
    false,
    { labelLift: narrow ? (veryShort ? 22 : 28) : 0, csAlign: narrow ? 'center' : 'left' },
  );
  markLabel(s, 'csLabel', csLabels.csLabel);

  if (s.mIn > 0.05) {
    const inArrowStart = Math.max(8, xLeft - pipeExt + 12);
    drawArrow(ctx, inArrowStart, midY, Math.min(xLeft - 10, inArrowStart + 28 + Math.min(48, s.vIn * 4.5)), midY, '#4cc38a', 2.2);
    drawArrow(ctx, xRight + 14, midY, Math.min(viewW - 10, xRight + 48 + Math.min(82, s.vOut * 4.0)), midY, '#e5484d', 2.4);
    mathTagWithInspect(ctx, s, 'pInTag', narrow ? 10 : xLeft - pipeExt / 2, midY - rIn - 26, 'P', 'in', true, ` = ${fmt1(s.mIn * s.vIn)} N`, '#4cc38a', narrow ? 'left' : 'center');
    mathTagWithInspect(ctx, s, 'vInTag', narrow ? 10 : xLeft - pipeExt / 2, midY + rIn + 22, 'v', 'in', false, ` = ${fmt1(s.vIn)} m/s`, '#a1a1a6', narrow ? 'left' : 'center');
    mathTagWithInspect(ctx, s, 'pOutTag', narrow ? viewW - 10 : Math.min(viewW - 60, xRight + 74), midY - rOut - 28, 'P', 'out', true, ` = ${fmt1(s.mIn * s.vOut)} N`, '#e5484d', narrow ? 'right' : 'center');
    mathTagWithInspect(ctx, s, 'vOutTag', narrow ? viewW - 10 : Math.min(viewW - 60, xRight + 74), midY + rOut + 28, 'v', 'out', false, ` = ${fmt1(s.vOut)} m/s`, '#a1a1a6', narrow ? 'right' : 'center');

    const fReak = s.mIn * (s.vOut - s.vIn);
    if (Math.abs(fReak) > 0.5) {
      const dir = fReak > 0 ? -1 : 1;
      const fLen = 30 + Math.min(compactForce ? 58 : 72, Math.abs(fReak) * 0.45);
      const fy = compactForce ? (midY + rIn + mountH + 2) : (midY + rIn + 22);
      const fEnd = Math.max(12, Math.min(viewW - 12, mountX + dir * fLen));
      drawArrow(ctx, mountX, fy, fEnd, fy, '#d99b26', 2.5);
      mathTagWithInspect(
        ctx, s, 'fReaksiTag',
        compactForce ? mountX : mountX + dir * (fLen + 8),
        compactForce ? Math.min(viewH - 18, fy + 24) : fy,
        'F', 'reaksi', false, ` = ${fmt1(Math.abs(fReak))} N`, '#d99b26',
        compactForce ? 'center' : (dir < 0 ? 'right' : 'left'),
      );
    }
  }

  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#ededed'; ctx.textAlign = 'center';
    const cvText = 'CV · Nosel';
    ctx.fillText(cvText, xLeft + nozW * 0.44, midY - 6);
    markTextLabel(s, 'cvLabel', ctx, cvText, xLeft + nozW * 0.44, midY - 6, 12);
    const massRect = drawDottedText(ctx, 'm', ` = ${fmt1(s.mIn)} kg/s`, xLeft + nozW * 0.44, midY + 12, '#a1a1a6');
    markLabel(s, 'massTag', massRect, 5, 5);
    ctx.textAlign = 'left';
  }
}

// Dipakai oleh loop simulasi: pilih adegan sesuai mode aktif.
export function drawScene(ctx, s, parts, viewW, viewH) {
  resetInspect(s);
  if (s.mode === 'tank') drawTankScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'hydraulic') drawHydraulicScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'moving') drawMovingScene(ctx, s, parts, viewW, viewH);
  else drawNozzleScene(ctx, s, parts, viewW, viewH);
  drawHoverHighlight(ctx, s);
}
