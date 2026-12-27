// Teks keterangan (tooltip) dan hit-testing anotasi kanvas tiap skenario.
// Hotspot didaftarkan saat drawScene agar posisinya selalu sinkron dengan
// layout dan animasi; pencarian dilakukan saat pointer event (bukan di loop 60fps).
import { drawMathTag, drawTag } from './draw.js';

const EDGE_PAD = 12;   // toleransi tepi CS (px logis), sama seperti perilaku lama
const LABEL_PAD_X = 2; // kotak tag sudah punya padding internal; tambahan kecil agar tepi CS tetap mudah ditunjuk
const LABEL_PAD_Y = 5;

const tank = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Wilayah ruang tempat kita menghitung massa tersimpan dan laju perubahannya.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS)',
    body: 'Permukaan tertutup imajiner yang membungkus CV untuk memantau aliran massa.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV)',
    body: 'Ruang di dalam tangki yang diamati; massa tersimpan berubah mengikuti selisih aliran masuk dan keluar.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) tetap',
    body: 'Batas imajiner di sekeliling tangki tidak ikut bergerak bersama fluida; hanya pipa berpori yang dilalui massa.',
    highlight: 'cs',
  },
  massTag: {
    title: 'Massa tersimpan (m_CV)',
    body: 'Massa fluida di dalam CV saat ini. Nilainya naik saat m_in > m_out dan turun saat m_out > m_in.',
    highlight: 'cv',
  },
  csInLabel: {
    title: 'CS berpori · pipa masuk',
    body: 'Bagian CS di mulut pipa kiri yang dapat dilalui fluida; massa masuk melintasi batas ini dengan laju m_in.',
    highlight: 'cs',
  },
  csOutLabel: {
    title: 'CS berpori · pipa keluar',
    body: 'Bagian CS di mulut pipa kanan yang dapat dilalui fluida; massa keluar melintasi batas ini dengan laju m_out.',
    highlight: 'cs',
  },
  solidWallLabel: {
    title: 'Dinding padat',
    body: 'Bagian CS yang kedap dan tidak dilalui massa; hanya pipa berpori yang menyumbang aliran masuk dan keluar.',
    highlight: 'cs',
  },
  mInTag: {
    title: 'Laju massa masuk (m_in)',
    body: 'Debit massa yang masuk ke CV melalui pipa kiri tiap detik; atur dengan slider Masuk atau preset kondisi cepat.',
  },
  mOutTag: {
    title: 'Laju massa keluar (m_out)',
    body: 'Debit massa yang keluar dari CV melalui pipa kanan tiap detik; atur dengan slider Keluar atau preset kondisi cepat.',
  },
  overflowTag: {
    title: 'Meluap (overflow)',
    body: 'Tangki mencapai kapasitas 100 kg; kelebihan massa keluar dari tangki sehingga laju simpan efektif menjadi nol.',
  },
  inletPipe: {
    title: 'Pipa masuk',
    body: 'Fluida memasuki tangki dari kiri melalui pipa; debitnya mengatur laju massa masuk ke CV.',
  },
  outletPipe: {
    title: 'Pipa keluar',
    body: 'Fluida meninggalkan tangki ke kanan melalui pipa; debitnya mengatur laju massa keluar dari CV.',
  },
};

const hydraulic = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Ruang di dalam pipa kaku yang diamati; fluida tak termampatkan mengisi volume yang tetap.',
    highlight: 'cv',
  },
  cs: (s) => s.hydBoundary === 'piston'
    ? {
      title: 'Control Surface (CS)',
      body: 'Batas CS menempel pada piston master yang bergerak. Untuk pipa kaku, memilih CS melintang di pipa lebih disarankan.',
      highlight: 'cs',
    }
    : {
      title: 'Control Surface (CS)',
      body: 'Batas CS melintang di pipa kaku. Karena fluida tak termampatkan, m_in = m_out dan dm/dt = 0.',
      highlight: 'cs',
    },
  csLabel: (s) => s.hydBoundary === 'piston'
    ? {
      title: 'CS menempel piston (bergerak)',
      body: 'CS mengikuti ujung piston master yang bergerak; batas ini membuat analisis lebih rumit daripada memotong pipa kaku.',
      highlight: 'cs',
    }
    : {
      title: 'CS di pipa kaku (disarankan)',
      body: 'CS dipilih melintang di bagian lurus pipa kaku, jauh dari piston, agar aliran masuk dan keluar mudah dibandingkan.',
      highlight: 'cs',
    },
  movingBoundary: {
    title: 'Batas bergerak (padat)',
    body: 'Sisi CS ini menempel pada piston yang bergerak; dindingnya padat sehingga tidak dilalui massa.',
    highlight: 'cs',
  },
  masterLabel: {
    title: 'Master silinder',
    body: 'Silinder utama yang digerakkan pedal rem; fluida tak termampatkan di dalamnya didorong masuk ke pipa kaku.',
  },
  kaliperLabel: {
    title: 'Kaliper',
    body: 'Unit rem di ujung kanan pipa; menerima debit massa yang sama seketika dengan yang meninggalkan master silinder.',
  },
  master: {
    title: 'Master silinder',
    body: 'Silinder utama yang digerakkan pedal rem; fluida tak termampatkan di dalamnya didorong masuk ke pipa kaku.',
  },
  kaliper: {
    title: 'Kaliper',
    body: 'Unit rem di ujung kanan pipa; menerima debit massa yang sama seketika dengan yang meninggalkan master silinder.',
  },
  pipe: {
    title: 'Pipa kaku',
    body: 'Pipa rem yang kaku dan penuh fluida tak termampatkan; volume CV di dalamnya tetap sehingga massa tidak menumpuk.',
  },
  flowTag: {
    title: 'Aliran tunak pipa hidrolik',
    body: 'Debit massa masuk sama dengan yang keluar (m_in = m_out) sehingga laju simpan dm/dt = 0,0 kg/s setiap saat.',
  },
};

const moving = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Ruang silinder di bawah kepala piston; massa dan volumenya dapat berubah terhadap waktu.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS)',
    body: 'Permukaan tertutup imajiner yang membungkus CV; sisi atasnya menempel pada kepala piston dan ikut bergerak.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV) · V(t) berubah',
    body: 'Volume CV berubah terhadap waktu karena batas atasnya bergerak mengikuti kepala piston: dV/dt = A_p · v_p.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) bergerak',
    body: 'Batas atas CS menempel pada kepala piston dan bergerak naik-turun; sisi samping dan bawah tetap di dinding silinder.',
    highlight: 'cs',
  },
  movingBoundary: {
    title: 'Batas bergerak (padat)',
    body: 'Kepala piston adalah batas padat yang bergerak: tidak dilalui massa, tetapi mengubah volume CV saat naik atau turun.',
    highlight: 'cs',
  },
  vPistonTag: {
    title: 'Kecepatan piston (v_p)',
    body: 'Kecepatan kepala piston; positif saat ekspansi (volume CV membesar) dan negatif saat kompresi. Atur lewat slider Kecepatan piston.',
  },
  mInTag: {
    title: 'Laju massa masuk (m_in)',
    body: 'Debit massa yang masuk lewat saluran bawah kiri silinder tiap detik; atur dengan slider Masuk.',
  },
  mOutTag: {
    title: 'Laju massa keluar (m_out)',
    body: 'Debit massa yang keluar lewat saluran bawah kanan silinder tiap detik; atur dengan slider Keluar.',
  },
  rod: {
    title: 'Batang piston',
    body: 'Batang yang menghubungkan kepala piston ke luar silinder; bergerak naik-turun mengikuti kecepatan piston.',
  },
  pistonHead: {
    title: 'Kepala piston (batas padat)',
    body: 'Dinding padat yang bergerak naik-turun di dalam silinder; tidak dilalui massa fluida, tetapi mengubah volume CV.',
    highlight: 'cs',
  },
  cylinder: {
    title: 'Dinding silinder',
    body: 'Dinding kedap yang menampung piston; bagian di atas kepala piston berada di luar Control Volume yang diamati.',
  },
  inPort: {
    title: 'Saluran masuk',
    body: 'Fluida masuk ke CV melalui saluran di dinding bawah kiri silinder; kepala piston yang bergerak tetap batas padat.',
  },
  outPort: {
    title: 'Saluran keluar',
    body: 'Fluida keluar dari CV melalui saluran di dinding bawah kanan silinder; aliran hanya melintas lewat saluran masuk dan keluar.',
  },
};

const nozzle = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Ruang di dalam nosel yang mempercepat fluida dari kecepatan masuk ke kecepatan jet.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS)',
    body: 'Batas imajiner yang membungkus nosel tempat kita mengukur momentum masuk dan keluar.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV) · nosel',
    body: 'Ruang di dalam nosel yang mempercepat fluida; selisih momentum keluar dan masuk menentukan gaya pada dudukan.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) · nosel (inersia)',
    body: 'Batas imajiner yang membungkus nosel. Dipilih dalam kerangka inersia agar hukum Newton untuk CV berlaku.',
    highlight: 'cs',
  },
  massTag: {
    title: 'Debit massa nosel (m)',
    body: 'Debit massa yang sama masuk dan keluar karena aliran tunak; nilainya diatur dengan slider Debit.',
    highlight: 'cv',
  },
  pInTag: {
    title: 'Momentum masuk (P_in)',
    body: 'Laju momentum konvektif yang masuk ke CV: P_in = ṁ · v_in, dengan satuan Newton (kg·m/s²).',
  },
  vInTag: {
    title: 'Kecepatan masuk (v_in)',
    body: 'Kecepatan fluida di pipa masuk sebelum dipercepat nosel; atur lewat slider Kecepatan masuk.',
  },
  pOutTag: {
    title: 'Momentum keluar (P_out)',
    body: 'Laju momentum konvektif yang keluar dari CV: P_out = ṁ · v_out. Makin cepat jet, makin besar momentum keluar.',
  },
  vOutTag: {
    title: 'Kecepatan jet (v_out)',
    body: 'Kecepatan fluida saat keluar dari ujung nosel; atur lewat slider Kecepatan jet.',
  },
  fReaksiTag: {
    title: 'Gaya reaksi (F_reaksi)',
    body: 'Gaya pada dudukan nosel: F_reaksi = ṁ · (v_out − v_in), berlawanan arah dengan percepatan jet.',
  },
  inlet: {
    title: 'Pipa masuk nosel',
    body: 'Fluida masuk lewat pipa kiri dengan kecepatan v_in dan momentum P_in sebelum memasuki bagian nosel yang menyempit.',
  },
  flange: {
    title: 'Flensa nosel',
    body: 'Sambungan antara pipa masuk dan bagian nosel yang menyempit; ikut meneruskan beban gaya reaksi ke dudukan nosel.',
  },
  jet: {
    title: 'Jet keluar',
    body: 'Fluida yang dipercepat menyembur ke kanan dengan kecepatan v_out; momentum yang dibawa keluar sebesar P_out.',
  },
  mount: {
    title: 'Dudukan nosel',
    body: 'Penahan nosel di bagian bawah; dudukan merasakan gaya reaksi yang berlawanan arah dengan percepatan jet.',
  },
};

const INFO = { tank, hydraulic, moving, nozzle };

export function resetInspect(s) {
  if (!s.hotspots) s.hotspots = [];
  s.hotspots.length = 0;
}

function pushRect(s, kind, id, rect, padX, padY, visualRect = rect) {
  if (!rect || !INFO[s.mode]?.[id]) return;
  s.hotspots.push({
    kind, id,
    x: rect.x - padX, y: rect.y - padY,
    w: rect.w + padX * 2, h: rect.h + padY * 2,
    vx: visualRect.x, vy: visualRect.y,
    vw: visualRect.w, vh: visualRect.h,
  });
}

export function markLabel(s, id, rect, padX = LABEL_PAD_X, padY = LABEL_PAD_Y) {
  pushRect(s, 'label', id, rect, padX, padY, rect);
}

export function markPart(s, id, rect, visualRect = rect) {
  pushRect(s, 'part', id, rect, 0, 0, visualRect);
}

// Sorotan tipis pada komponen atau label yang sedang diinspeksi (tanpa efek glow berlebih).
export function drawHoverHighlight(ctx, s) {
  const id = s.hoverId;
  if (!id || id === 'cv' || id === 'cs') return;
  const matches = s.hotspots.filter((h) => h.id === id);
  if (!matches.length) return;
  const isLabel = matches[0].kind === 'label';
  ctx.save();
  ctx.strokeStyle = isLabel ? 'rgba(56, 189, 248, 0.8)' : 'rgba(56, 189, 248, 0.65)';
  ctx.fillStyle = isLabel ? 'rgba(56, 189, 248, 0.08)' : 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = isLabel ? 1.25 : 1.75;
  for (const h of matches) {
    const pad = isLabel ? 2 : 1;
    const rx = h.vx - pad, ry = h.vy - pad, rw = h.vw + pad * 2, rh = h.vh + pad * 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, 4);
    else ctx.rect(rx, ry, rw, rh);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Label teks langsung di kanvas (bukan drawTag): catat kotak teks saat digambar.
export function markTextLabel(s, id, ctx, text, x, baselineY, size = 12, align = 'center') {
  if (!s.showLabels) return;
  const w = ctx.measureText(text).width;
  const rx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  markLabel(s, id, { x: rx, y: baselineY - size, w, h: size + 2 }, 5, 5);
}

export function tagWithInspect(ctx, s, id, x, y, text, color, align = 'left') {
  const rect = drawTag(ctx, s.showLabels, x, y, text, color, align);
  markLabel(s, id, rect);
  return rect;
}

export function mathTagWithInspect(ctx, s, id, x, y, sym, sub, dot, rest, color, align = 'center') {
  const rect = drawMathTag(ctx, s.showLabels, x, y, sym, sub, dot, rest, color, align);
  markLabel(s, id, rect);
  return rect;
}

function pickHotspot(s, kind, x, y) {
  for (let i = s.hotspots.length - 1; i >= 0; i--) {
    const h = s.hotspots[i];
    if (h.kind !== kind) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

function resolveInfo(s, id) {
  const entry = INFO[s.mode]?.[id];
  if (!entry) return null;
  const info = typeof entry === 'function' ? entry(s) : entry;
  return { id, highlight: info.highlight || null, title: info.title, body: info.body };
}

// Urutan prioritas: label > tepi CS > dalam CV > komponen skema > kosong.
export function resolveInspect(s, x, y) {
  const labelId = pickHotspot(s, 'label', x, y);
  if (labelId) return resolveInfo(s, labelId);

  const b = s.csRect;
  if (b.w > 0 && b.h > 0) {
    if (s.showCS) {
      const nearEdge =
        ((Math.abs(x - b.x) < EDGE_PAD || Math.abs(x - (b.x + b.w)) < EDGE_PAD) && y >= b.y - EDGE_PAD && y <= b.y + b.h + EDGE_PAD) ||
        ((Math.abs(y - b.y) < EDGE_PAD || Math.abs(y - (b.y + b.h)) < EDGE_PAD) && x >= b.x - EDGE_PAD && x <= b.x + b.w + EDGE_PAD);
      if (nearEdge) return resolveInfo(s, 'cs');
    }
    const inside = x > b.x + EDGE_PAD && x < b.x + b.w - EDGE_PAD && y > b.y + EDGE_PAD && y < b.y + b.h - EDGE_PAD;
    if (inside) return resolveInfo(s, 'cv');
  }

  const partId = pickHotspot(s, 'part', x, y);
  if (partId) return resolveInfo(s, partId);
  return null;
}
