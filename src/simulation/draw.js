// Primitif menggambar di Canvas 2D (grid, panah, tag matematika, kotak CS).

export function drawGrid(ctx, w, h) {
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, w, h);
  const step = 28;
  ctx.fillStyle = 'rgba(237, 237, 237, 0.07)';
  for (let x = step / 2; x < w; x += step) {
    for (let y = step / 2; y < h; y += step) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

export function drawArrow(ctx, x1, y1, x2, y2, color, width = 2) {
  const headLen = 7;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawMathTag(ctx, showLabels, x, y, sym, sub, dot, rest, color, align = 'center') {
  if (!showLabels) return;
  ctx.save();
  const mainFont = '500 11.5px "IBM Plex Mono", monospace';
  const subFont = '400 8.5px "IBM Plex Mono", monospace';
  const restFont = '400 11px "IBM Plex Mono", monospace';
  ctx.font = mainFont; const symW = ctx.measureText(sym).width;
  ctx.font = subFont; const subW = sub ? ctx.measureText(sub).width : 0;
  ctx.font = restFont; const restW = rest ? ctx.measureText(rest).width : 0;
  const padX = 7, boxH = 22, boxW = symW + subW + restW + padX * 2;
  const rx = align === 'center' ? x - boxW / 2 : align === 'right' ? x - boxW : x;
  const ry = y - boxH / 2;
  ctx.fillStyle = 'rgba(15, 15, 16, 0.92)';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.14)';
  ctx.lineWidth = 1;
  ctx.fillRect(rx, ry, boxW, boxH);
  ctx.strokeRect(rx, ry, boxW, boxH);
  let cx = rx + padX; const midY = y + 3;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
  ctx.font = mainFont; ctx.fillText(sym, cx, midY);
  if (dot) {
    ctx.beginPath(); ctx.arc(cx + symW * 0.5, midY - 10.5, 1.35, 0, Math.PI * 2); ctx.fill();
  }
  cx += symW;
  if (sub) { ctx.font = subFont; ctx.fillText(sub, cx, midY + 2.8); cx += subW; }
  if (rest) { ctx.font = restFont; ctx.fillStyle = '#ededed'; ctx.fillText(rest, cx, midY); }
  ctx.restore();
}

export function drawTag(ctx, showLabels, x, y, text, color, align = 'left') {
  if (!showLabels) return;
  ctx.save();
  ctx.font = '400 11px "IBM Plex Mono", monospace';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  const padX = 6, boxW = ctx.measureText(text).width + padX * 2, boxH = 18;
  const rx = align === 'center' ? x - boxW / 2 : align === 'right' ? x - boxW : x;
  const ry = y - boxH / 2;
  ctx.fillStyle = 'rgba(15, 15, 16, 0.9)';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.14)';
  ctx.lineWidth = 1;
  ctx.fillRect(rx, ry, boxW, boxH);
  ctx.strokeRect(rx, ry, boxW, boxH);
  ctx.fillStyle = color;
  ctx.fillText(text, x + (align === 'left' ? padX : align === 'right' ? -padX : 0), y);
  ctx.restore();
}

export function drawCSBox(ctx, s, x, y, w, h, label, movingTop = false) {
  s.csRect = { x, y, w, h };
  if (!s.showCS) return;
  const isHi = s.focus === 'cs' || s.hoverTarget === 'cs';
  const alpha = s.focus === 'cv' ? 0.25 : isHi ? 1.0 : 0.85;
  ctx.save();
  ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
  ctx.lineWidth = isHi ? 2.2 : 1.5;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  const tk = 9;
  ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(1, alpha + 0.15)})`;
  ctx.lineWidth = 2;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx, cy + sy * tk); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * tk, cy); ctx.stroke();
  }
  if (s.showLabels) {
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label, x + 12, y - 6);
    if (movingTop) {
      ctx.textAlign = 'right'; ctx.fillStyle = '#d99b26';
      ctx.fillText('batas bergerak (padat)', x + w - 12, y - 6);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}
