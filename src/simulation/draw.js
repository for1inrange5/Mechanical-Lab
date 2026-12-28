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
  if (!showLabels) return null;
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
  return { x: rx, y: ry, w: boxW, h: boxH };
}

export function drawTag(ctx, showLabels, x, y, text, color, align = 'left') {
  if (!showLabels) return null;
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
  return { x: rx, y: ry, w: boxW, h: boxH };
}

export function drawCSBox(ctx, s, x, y, w, h, label, movingTop = false, opts = {}) {
  const {
    labelLift = 0,
    movingLabel = 'batas bergerak (padat)',
    csBelow = false,
    csBelowY = null,
    csAlign = 'left',
    movingY = null,
    movingAlign = 'right',
    movingX = null,
    labelPill = false,
  } = typeof opts === 'number' ? { labelLift: opts } : opts;
  const viewW = s.viewW || 800;
  s.csRect = { x, y, w, h };
  const labels = { csLabel: null, movingLabel: null };
  if (!s.showCS) return labels;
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
    ctx.textBaseline = 'bottom';
    const csW = ctx.measureText(label).width;
    const mW = movingTop ? ctx.measureText(movingLabel).width : 0;
    const clampLeft = (lx, lw) => Math.max(8, Math.min(viewW - lw - 8, lx));
    const drawInlineLabel = (text, color, lx, baseY, tw) => {
      if (labelPill) {
        ctx.fillStyle = 'rgba(15, 15, 16, 0.88)';
        ctx.fillRect(lx - 4, baseY - 13, tw + 8, 15);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = color;
      ctx.fillText(text, lx, baseY);
      return { x: lx, y: baseY - 13, w: tw, h: 14 };
    };
    // Jika dua label tidak muat dalam satu baris (mis. kanvas sempit), susun vertikal agar tidak tumpang tindih.
    const autoStack = movingTop && !csBelow && movingY === null && 12 + csW + 16 + mW + 12 > w;
    const csBase = csBelow
      ? (csBelowY ?? y + h + 20)
      : (autoStack ? y - 22 : y - 6) - labelLift;
    const rawCsX = csAlign === 'center' ? x + (w - csW) / 2 : csAlign === 'right' ? x + w - 12 - csW : x + 12;
    const csX = clampLeft(rawCsX, csW);
    labels.csLabel = drawInlineLabel(label, '#38bdf8', csX, csBase, csW);
    if (movingTop) {
      const mBase = movingY ?? y - 6;
      const rawMX = movingX !== null
        ? (movingAlign === 'center' ? movingX - mW / 2 : movingAlign === 'right' ? movingX - mW : movingX)
        : autoStack ? x + 12 : x + w - 12 - mW;
      const mX = clampLeft(rawMX, mW);
      labels.movingLabel = drawInlineLabel(movingLabel, '#d99b26', mX, mBase, mW);
    }
  }
  ctx.restore();
  return labels;
}

// Gambar teks ber-overdot (mis. ṁ = 5,0 kg/s) tanpa kotak tag berat.
export function drawDottedText(ctx, prefix, rest, x, baselineY, color = '#a1a1a6') {
  ctx.save();
  ctx.font = '400 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const pw = ctx.measureText(prefix).width;
  const rw = ctx.measureText(rest).width;
  const total = pw + rw;
  const sx = x - total / 2;
  ctx.fillStyle = color;
  ctx.fillText(prefix + rest, sx, baselineY);
  ctx.beginPath();
  ctx.arc(sx + pw * 0.5, baselineY - 10, 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return { x: sx, y: baselineY - 12, w: total, h: 14 };
}

// Pecah teks yang mengandung token `sym_sub` (mis. `N_p`, `ω′_a`, `τ_out`) menjadi segmen biasa dan matematika.
function parseMathRuns(text) {
  const re = /([A-Za-zα-ωΑ-Ω]+′?)_([A-Za-z0-9,]+)/g;
  const runs = [];
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) runs.push({ text: text.slice(last, m.index) });
    runs.push({ sym: m[1], sub: m[2] });
    last = re.lastIndex;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs;
}

function measureMathRuns(ctx, text, font, size, weight) {
  const mathFont = `italic ${weight} ${Math.round(size * 1.12)}px "KaTeX_Math", "KaTeX_Main", Georgia, serif`;
  const subFont = `500 ${Math.max(8, Math.round(size * 0.72))}px "KaTeX_Main", "IBM Plex Sans", Georgia, serif`;
  const runs = parseMathRuns(text);
  let totalW = 0;
  ctx.save();
  const items = runs.map((r) => {
    if (!r.sym) {
      ctx.font = font;
      const w = ctx.measureText(r.text).width;
      totalW += w;
      return { ...r, w };
    }
    const base = r.sym.endsWith('′') ? r.sym.slice(0, -1) : r.sym;
    const prime = r.sym.endsWith('′') ? '′' : '';
    ctx.font = mathFont;
    const bw = ctx.measureText(base).width;
    let pw = 0;
    if (prime) {
      ctx.font = `400 ${Math.round(size * 1.05)}px "KaTeX_Main", Georgia, serif`;
      pw = ctx.measureText(prime).width;
    }
    ctx.font = subFont;
    const subw = ctx.measureText(r.sub).width;
    const w = bw + pw + 0.6 + subw;
    totalW += w;
    return { base, prime, sub: r.sub, bw, pw, subw, w };
  });
  ctx.restore();
  return { items, totalW, mathFont, subFont };
}

function paintMathRuns(ctx, measured, startX, baselineY, font, size, color) {
  let cx = startX;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  for (const r of measured.items) {
    if (!r.base) {
      ctx.font = font;
      ctx.fillText(r.text, cx, baselineY);
      cx += r.w;
    } else {
      ctx.font = measured.mathFont;
      ctx.fillText(r.base, cx, baselineY);
      if (r.prime) {
        ctx.font = `400 ${Math.round(size * 1.05)}px "KaTeX_Main", Georgia, serif`;
        ctx.fillText(r.prime, cx + r.bw + 0.3, baselineY - Math.round(size * 0.08));
      }
      ctx.font = measured.subFont;
      ctx.fillText(r.sub, cx + r.bw + r.pw + 0.6, baselineY + Math.round(size * 0.24));
      cx += r.w;
    }
  }
  ctx.restore();
}

// Gambar teks kanvas dengan subskrip matematika asli (bukan garis bawah literal seperti `N_p`).
export function drawMathSubText(ctx, text, x, baselineY, opts = {}) {
  const {
    font = '400 11px "IBM Plex Mono", monospace',
    size = 11,
    weight = '500',
    color = '#ededed',
    align = 'left',
  } = opts;
  const measured = measureMathRuns(ctx, text, font, size, weight);
  const startX = align === 'center' ? x - measured.totalW / 2 : align === 'right' ? x - measured.totalW : x;
  paintMathRuns(ctx, measured, startX, baselineY, font, size, color);
  return { x: startX, y: baselineY - size, w: measured.totalW, h: size + 4 };
}

// Gambar tag pill berlatar gelap dengan dukungan subskrip matematika asli (mis. `ω′_a = 0`).
export function drawMathPill(ctx, showLabels, x, y, text, color, align = 'left') {
  if (!showLabels) return null;
  const font = '400 11px "IBM Plex Mono", monospace';
  const size = 11;
  const padX = 6;
  const boxH = 19;
  const measured = measureMathRuns(ctx, text, font, size, '500');
  const boxW = measured.totalW + padX * 2;
  const rx = align === 'center' ? x - boxW / 2 : align === 'right' ? x - boxW : x;
  const ry = y - boxH / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 15, 16, 0.9)';
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.14)';
  ctx.lineWidth = 1;
  ctx.fillRect(rx, ry, boxW, boxH);
  ctx.strokeRect(rx, ry, boxW, boxH);
  ctx.restore();
  paintMathRuns(ctx, measured, rx + padX, y + 3.5, font, size, color);
  return { x: rx, y: ry, w: boxW, h: boxH };
}
