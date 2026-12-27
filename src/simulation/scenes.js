// Adegan (scene) penggambaran tiap skenario simulasi di Canvas 2D.
import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmtSigned1 } from '../lib/format.js';
import { drawArrow, drawCSBox, drawMathTag, drawTag } from './draw.js';

export function drawTankScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const tw = Math.min(340, viewW * 0.44), th = Math.min(220, viewH * 0.58);
  const tx = (viewW - tw) / 2, ty = (viewH - th) / 2 + 8;
  const pipeW = Math.max(66, (viewW - tw) / 2 - 44), inY = ty + 48, outY = ty + th - 48, pipeH = 26;
  const fluidH = Math.max(0, Math.min(1, s.mStored / s.mMax)) * (th - 6), fluidY = ty + th - fluidH;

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
    drawTag(ctx, s.showLabels, tx + tw + 14, ty + 14, 'Meluap', '#e5484d', 'left');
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
    drawArrow(ctx, tx - pipeW + 8, inY - pipeH / 2 - 14, tx - pipeW + 32 + (s.mIn / 15) * 32, inY - pipeH / 2 - 14, '#4cc38a', 2);
    drawMathTag(ctx, s.showLabels, tx - pipeW / 2, inY - pipeH / 2 - 36, 'm', 'in', true, ` = ${fmt1(s.mIn)} kg/s`, '#4cc38a', 'center');
  }
  if (!s.empty && s.mOut > 0.05) {
    drawArrow(ctx, tx + tw + 12, outY + pipeH / 2 + 14, tx + tw + 36 + (s.mOut / 15) * 32, outY + pipeH / 2 + 14, '#e5484d', 2);
    drawMathTag(ctx, s.showLabels, tx + tw + pipeW / 2, outY + pipeH / 2 + 36, 'm', 'out', true, ` = ${fmt1(s.mOut)} kg/s`, '#e5484d', 'center');
  }
  if (s.showCS) {
    ctx.strokeStyle = '#4cc38a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx - 6, inY - pipeH / 2 + 2); ctx.lineTo(tx - 6, inY + pipeH / 2 - 2); ctx.stroke();
    ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx + tw + 6, outY - pipeH / 2 + 2); ctx.lineTo(tx + tw + 6, outY + pipeH / 2 - 2); ctx.stroke();
  }
  drawCSBox(ctx, s, tx - 6, ty - 6, tw + 12, th + 12, 'CS · Control Surface (tetap)');
  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = s.focus === 'cs' ? 'rgba(237,237,237,0.35)' : '#ededed'; ctx.textAlign = 'center';
    ctx.fillText('CV · Control Volume', tx + tw / 2, ty + 28);
    ctx.font = '400 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#a1a1a6';
    ctx.fillText(`m = ${fmt1(s.mStored)} / ${fmt1(s.mMax)} kg`, tx + tw / 2, ty + 46);
    ctx.textAlign = 'left';
    drawTag(ctx, true, tx - 10, inY + pipeH / 2 + 18, 'CS berpori', '#4cc38a', 'right');
    drawTag(ctx, true, tx + tw + 10, outY - pipeH / 2 - 18, 'CS berpori', '#e5484d', 'left');
    drawTag(ctx, true, tx + tw / 2, ty + th + 28, 'Dinding padat (tanpa aliran massa)', '#a1a1a6', 'center');
  }
}

export function drawHydraulicScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const midY = viewH / 2, pipeLen = Math.min(540, viewW - 140), pipeH = 54;
  const x0 = (viewW - pipeLen) / 2, y0 = midY - pipeH / 2, cylW = 48;
  ctx.fillStyle = '#1d1d20'; ctx.strokeStyle = 'rgba(237,237,237,0.35)'; ctx.lineWidth = 1.5;
  ctx.fillRect(x0 - cylW, midY - 46, cylW, 92); ctx.strokeRect(x0 - cylW, midY - 46, cylW, 92);
  ctx.fillRect(x0 + pipeLen, midY - 46, cylW, 92); ctx.strokeRect(x0 + pipeLen, midY - 46, cylW, 92);
  const osc = Math.sin(s.time * 2.2) * (s.mIn / 15) * 6;
  ctx.fillStyle = '#323238'; ctx.fillRect(x0 - 16 + osc, midY - 40, 12, 80); ctx.fillRect(x0 + pipeLen + 4 + osc, midY - 40, 12, 80);
  ctx.fillStyle = fl.tint; ctx.fillRect(x0, y0, pipeLen, pipeH);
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
  drawCSBox(ctx, s, csX, y0 - 10, csW, pipeH + 20, s.hydBoundary === 'pipe' ? 'CS · Pipa kaku (disarankan)' : 'CS · Menempel piston (bergerak)', s.hydBoundary === 'piston');
  if (s.mIn > 0.05) {
    const aLen = 28 + (s.mIn / 15) * 32;
    drawArrow(ctx, x0 - cylW - 14 - aLen * 0.5, midY, x0 - cylW - 4, midY, '#4cc38a', 2);
    drawArrow(ctx, x0 + pipeLen + cylW + 4, midY, x0 + pipeLen + cylW + 14 + aLen * 0.5, midY, '#e5484d', 2);
  }
  drawTag(ctx, s.showLabels, x0 - cylW / 2, midY - 64, 'Master', '#ededed', 'center');
  drawTag(ctx, s.showLabels, x0 + pipeLen + cylW / 2, midY - 64, 'Kaliper', '#ededed', 'center');
  drawMathTag(ctx, s.showLabels, viewW / 2, midY + pipeH / 2 + 34, 'm', 'in', true, ` = ${fmt1(s.mIn)} kg/s  ·  dm/dt = 0,0`, '#a1a1a6', 'center');
}

export function drawMovingScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  const cw = Math.min(280, viewW * 0.38), chMax = Math.min(230, viewH * 0.62);
  const cx = (viewW - cw) / 2, baseY = viewH / 2 + chMax / 2 + 12;
  const cvH = 52 + s.pistonPos * (chMax - 52), pistonY = baseY - cvH;
  const pipeW = Math.max(66, (viewW - cw) / 2 - 48), portY = baseY - 26, portH = 22;

  ctx.fillStyle = '#18181b'; ctx.strokeStyle = 'rgba(237,237,237,0.25)'; ctx.lineWidth = 1.5;
  ctx.fillRect(cx - pipeW, portY - portH / 2, pipeW, portH); ctx.strokeRect(cx - pipeW, portY - portH / 2, pipeW, portH);
  ctx.fillRect(cx + cw, portY - portH / 2, pipeW, portH); ctx.strokeRect(cx + cw, portY - portH / 2, pipeW, portH);
  ctx.fillStyle = fl.tint; ctx.fillRect(cx + 2, pistonY + 12, cw - 4, cvH - 12);
  ctx.strokeStyle = 'rgba(237,237,237,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, baseY - chMax); ctx.lineTo(cx, baseY); ctx.lineTo(cx + cw, baseY); ctx.lineTo(cx + cw, baseY - chMax); ctx.stroke();
  ctx.fillStyle = '#2e2e34'; ctx.strokeStyle = 'rgba(237,237,237,0.45)'; ctx.lineWidth = 1.5;
  ctx.fillRect(cx + 3, pistonY - 6, cw - 6, 18); ctx.strokeRect(cx + 3, pistonY - 6, cw - 6, 18);
  ctx.fillStyle = '#252529';
  ctx.fillRect(cx + cw / 2 - 12, Math.max(18, pistonY - 82), 24, pistonY - 6 - Math.max(18, pistonY - 82));
  ctx.strokeRect(cx + cw / 2 - 12, Math.max(18, pistonY - 82), 24, pistonY - 6 - Math.max(18, pistonY - 82));

  if (Math.abs(s.pistonVel) > 0.05) {
    const dir = s.pistonVel > 0 ? -1 : 1;
    drawArrow(ctx, cx + cw / 2 + 28, pistonY - 26, cx + cw / 2 + 28, pistonY - 26 + dir * (18 + Math.abs(s.pistonVel) * 20), '#38bdf8', 2);
    drawMathTag(ctx, s.showLabels, cx + cw / 2 + 38, pistonY - 26, 'v', 'p', false, ` = ${fmtSigned1(s.pistonVel)} m/s`, '#38bdf8', 'left');
  }
  if (s.showParticles) {
    for (const p of parts) {
      if (p.zone === 'in' && s.mIn > 0.05) { ctx.fillStyle = '#4cc38a'; ctx.beginPath(); ctx.arc(cx - pipeW + p.t * (pipeW + 6), portY + p.lane * 10, p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'out' && s.mOut > 0.05) { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(cx + cw - 4 + p.t * (pipeW + 4), portY + p.lane * 10, p.size, 0, Math.PI * 2); ctx.fill(); }
      else if (p.zone === 'cv') { ctx.fillStyle = fl.top; ctx.beginPath(); ctx.arc(cx + 10 + p.x * (cw - 20), pistonY + 18 + p.y * Math.max(16, cvH - 28), p.size * 0.9, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  drawCSBox(ctx, s, cx - 5, pistonY + 12, cw + 10, cvH - 6, 'CS · Moving Control Surface', true);
  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#ededed'; ctx.textAlign = 'center';
    ctx.fillText('CV · V(t) berubah', cx + cw / 2, pistonY + cvH / 2 + 8); ctx.textAlign = 'left';
    drawMathTag(ctx, true, cx - pipeW / 2, portY - 28, 'm', 'in', true, ` = ${fmt1(s.mIn)}`, '#4cc38a', 'center');
    drawMathTag(ctx, true, cx + cw + pipeW / 2, portY - 28, 'm', 'out', true, ` = ${fmt1(s.mOut)}`, '#e5484d', 'center');
  }
}

export function drawNozzleScene(ctx, s, parts, viewW, viewH) {
  const fl = FLUIDS[s.fluid];
  // Nozzle (Momentum Flow)
  const midY = viewH / 2 + 4, nozW = Math.min(280, viewW * 0.36);
  const xLeft = (viewW - nozW) / 2 - 12, xRight = xLeft + nozW;
  const rIn = 58, ratio = Math.max(0.28, Math.min(0.88, s.vIn / Math.max(s.vOut, 0.5)));
  const rOut = Math.max(16, rIn * Math.sqrt(ratio)), pipeExt = Math.max(64, xLeft - 44);
  const mountX = xLeft + nozW * 0.38;

  ctx.fillStyle = '#1f1f24'; ctx.strokeStyle = 'rgba(237,237,237,0.25)'; ctx.lineWidth = 1.5;
  ctx.fillRect(mountX - 18, midY + rIn - 8, 36, 46); ctx.strokeRect(mountX - 18, midY + rIn - 8, 36, 46);
  ctx.strokeStyle = 'rgba(237,237,237,0.35)';
  ctx.beginPath(); ctx.moveTo(mountX - 42, midY + rIn + 38); ctx.lineTo(mountX + 42, midY + rIn + 38); ctx.stroke();

  ctx.fillStyle = fl.tint; ctx.fillRect(xLeft - pipeExt, midY - rIn, pipeExt, rIn * 2);
  ctx.beginPath(); ctx.moveTo(xLeft, midY - rIn); ctx.lineTo(xRight, midY - rOut); ctx.lineTo(xRight, midY + rOut); ctx.lineTo(xLeft, midY + rIn); ctx.closePath();
  ctx.fillStyle = fl.tint; ctx.fill();

  if (s.mIn > 0.05) {
    const jetLen = Math.min(viewW - xRight - 24, 150);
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
    const totalSpan = pipeExt + nozW + 130;
    for (const p of parts) {
      const px = (xLeft - pipeExt) + p.t * totalSpan;
      let halfH = rIn;
      if (px > xLeft && px <= xRight) halfH = rIn + (rOut - rIn) * ((px - xLeft) / nozW);
      else if (px > xRight) halfH = rOut;
      ctx.fillStyle = px > xRight ? '#d99b26' : fl.top;
      ctx.beginPath(); ctx.arc(px, midY + p.lane * (halfH * 1.65), p.size, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawCSBox(ctx, s, xLeft - 8, midY - rIn - 14, nozW + 16, (rIn + 14) * 2, 'CS · Control Surface nosel (inersia)');

  if (s.mIn > 0.05) {
    drawArrow(ctx, xLeft - pipeExt + 12, midY, xLeft - pipeExt + 40 + Math.min(48, s.vIn * 4.5), midY, '#4cc38a', 2.2);
    drawArrow(ctx, xRight + 14, midY, xRight + 48 + Math.min(82, s.vOut * 4.0), midY, '#e5484d', 2.4);
    drawMathTag(ctx, s.showLabels, xLeft - pipeExt / 2, midY - rIn - 24, 'P', 'in', true, ` = ${fmt1(s.mIn * s.vIn)} N`, '#4cc38a', 'center');
    drawMathTag(ctx, s.showLabels, xLeft - pipeExt / 2, midY + rIn + 24, 'v', 'in', false, ` = ${fmt1(s.vIn)} m/s`, '#a1a1a6', 'center');
    drawMathTag(ctx, s.showLabels, xRight + 74, midY - rOut - 28, 'P', 'out', true, ` = ${fmt1(s.mIn * s.vOut)} N`, '#e5484d', 'center');
    drawMathTag(ctx, s.showLabels, xRight + 74, midY + rOut + 28, 'v', 'out', false, ` = ${fmt1(s.vOut)} m/s`, '#a1a1a6', 'center');

    const fReak = s.mIn * (s.vOut - s.vIn);
    if (Math.abs(fReak) > 0.5) {
      const dir = fReak > 0 ? -1 : 1;
      const fLen = 30 + Math.min(72, Math.abs(fReak) * 0.45);
      const fy = midY + rIn + 22;
      drawArrow(ctx, mountX, fy, mountX + dir * fLen, fy, '#d99b26', 2.5);
      drawMathTag(ctx, s.showLabels, mountX + dir * (fLen + 8), fy, 'F', 'reaksi', false, ` = ${fmt1(Math.abs(fReak))} N`, '#d99b26', dir < 0 ? 'right' : 'left');
    }
  }

  if (s.showLabels) {
    ctx.font = '500 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#ededed'; ctx.textAlign = 'center';
    ctx.fillText('CV · Nosel', xLeft + nozW * 0.44, midY - 6);
    ctx.font = '400 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#a1a1a6';
    ctx.fillText(`m = ${fmt1(s.mIn)} kg/s`, xLeft + nozW * 0.44, midY + 12);
    ctx.textAlign = 'left';
  }
}

// Dipakai oleh loop simulasi: pilih adegan sesuai mode aktif.
export function drawScene(ctx, s, parts, viewW, viewH) {
  if (s.mode === 'tank') drawTankScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'hydraulic') drawHydraulicScene(ctx, s, parts, viewW, viewH);
  else if (s.mode === 'moving') drawMovingScene(ctx, s, parts, viewW, viewH);
  else drawNozzleScene(ctx, s, parts, viewW, viewH);
}
