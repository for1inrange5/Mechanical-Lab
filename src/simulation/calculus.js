// Model matematika murni untuk skenario "0. Calculus" (Turunan & Integral dari nol).
// Semua kurva merepresentasikan tangki yang sama sehingga m'(t) = ṁ(t) dan m(t) = m0 + ∫₀ᵗ ṁ(τ) dτ.

export const CALC_T_MAX = 12;
export const CALC_T_DERIV_MAX = 8; // t + Δt selalu ≤ 8 + 4 = 12 s agar tidak terpotong di tepi kanan
export const CALC_T_INT_MIN = 0.5;
export const CALC_T_INT_MAX = 12;
export const CALC_DT_MIN = 0.05;
export const CALC_DT_MAX = 4.0;
export const CALC_N_MIN = 2;
export const CALC_N_MAX = 48;
export const CALC_K_MIN = 0.2;
export const CALC_K_MAX = 2.0;

export const CALC_DEFAULTS = {
  subMode: 'derivative', // 'derivative' | 'integral'
  curve: 'wave',         // 'wave' | 'linear' | 'quad'
  t: 1.5,
  tInt: 7.5,
  dt: 2.0,
  n: 6,
  k: 1.0,
};

const OMEGA = Math.PI / 6; // satu siklus penuh tepat pada t = 0..12 s (puncak t=3, nol t=6, lembah t=9)

export const CALC_CURVES = {
  wave: {
    id: 'wave',
    label: 'Naik-turun',
    m0: 50,
    yMass: [0, 100],
    yRate: [-24, 24],
    value: (t, k) => 50 + 20 * k * Math.sin(OMEGA * t),
    rate: (t, k) => 20 * k * OMEGA * Math.cos(OMEGA * t),
    integral: (t, k) => 20 * k * Math.sin(OMEGA * t),
    hint: 'Mengisi → puncak (ṁ = 0) → menguras',
  },
  linear: {
    id: 'linear',
    label: 'Lurus',
    m0: 20,
    yMass: [0, 100],
    yRate: [-2, 8],
    value: (t, k) => 20 + 3 * k * t,
    rate: (_t, k) => 3 * k,
    integral: (t, k) => 3 * k * t,
    hint: 'Laju konstan · sekan = singgung & Riemann = eksak',
  },
  quad: {
    id: 'quad',
    label: 'Lengkung',
    m0: 10,
    yMass: [0, 100],
    yRate: [-2, 16],
    value: (t, k) => 10 + 0.3 * k * t * t,
    rate: (t, k) => 0.6 * k * t,
    integral: (t, k) => 0.3 * k * t * t,
    hint: 'Laju bertambah linear · seperti gerak dipercepat',
  },
};

function clamp(val, min, max, fallback) {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

/**
 * Hitung seluruh besaran turunan dan integral (jumlah Riemann kiri) secara murni.
 */
export function computeCalculusState({
  calcSubMode = CALC_DEFAULTS.subMode,
  calcCurve = CALC_DEFAULTS.curve,
  calcT = CALC_DEFAULTS.t,
  calcDt = CALC_DEFAULTS.dt,
  calcN = CALC_DEFAULTS.n,
  calcK = CALC_DEFAULTS.k,
} = {}) {
  const subMode = calcSubMode === 'integral' ? 'integral' : 'derivative';
  const curve = CALC_CURVES[calcCurve] ? CALC_CURVES[calcCurve] : CALC_CURVES.wave;
  const k = clamp(calcK, CALC_K_MIN, CALC_K_MAX, CALC_DEFAULTS.k);
  const dt = clamp(calcDt, CALC_DT_MIN, CALC_DT_MAX, CALC_DEFAULTS.dt);
  const n = Math.round(clamp(calcN, CALC_N_MIN, CALC_N_MAX, CALC_DEFAULTS.n));

  // Mode turunan: garis sekan [t1, t1 + dt] vs garis singgung tepat di t1
  const tDeriv = clamp(calcT, 0, CALC_T_DERIV_MAX, CALC_DEFAULTS.t);
  const t2 = tDeriv + dt;
  const m1 = curve.value(tDeriv, k);
  const m2 = curve.value(t2, k);
  const deltaM = m2 - m1;
  const secant = deltaM / dt;
  const tangent = curve.rate(tDeriv, k);
  const derivErr = Math.abs(secant - tangent);

  // Mode integral: jumlah Riemann kiri dari 0 sampai tInt dengan N potongan seragam
  const tInt = clamp(calcT, CALC_T_INT_MIN, CALC_T_INT_MAX, CALC_DEFAULTS.tInt);
  const stripDt = tInt / n;
  const bars = [];
  let riemann = 0;
  for (let i = 0; i < n; i++) {
    const t0 = i * stripDt;
    const t1 = (i + 1) * stripDt;
    const h = curve.rate(t0, k);
    const area = h * stripDt;
    riemann += area;
    bars.push({ t0, t1, h, area });
  }
  const exactInt = curve.integral(tInt, k);
  const intErr = Math.abs(riemann - exactInt);
  const mAtInt = curve.m0 + exactInt;
  const rateAtInt = curve.rate(tInt, k);

  return {
    subMode,
    curve,
    curveId: curve.id,
    k,
    dt,
    n,
    tActive: subMode === 'integral' ? tInt : tDeriv,
    // Turunan
    tDeriv,
    t2,
    m1,
    m2,
    deltaM,
    secant,
    tangent,
    derivErr,
    // Integral
    tInt,
    stripDt,
    bars,
    riemann,
    exactInt,
    intErr,
    mAtInt,
    rateAtInt,
  };
}

/**
 * Bangkitkan deret statis sepanjang domain teori t ∈ [0, 12 s] untuk grafik pasangan di bawah kanvas.
 * - Mode turunan: menampilkan ṁ(t) = dm/dt, garis nol, dan titik evaluasi t.
 * - Mode integral: menampilkan m(t) = m0 + ∫₀ᵗ ṁ(τ) dτ, garis acuan m0, dan titik batas atas t.
 */
export function computeCalculusSeries({
  calcSubMode = CALC_DEFAULTS.subMode,
  calcCurve = CALC_DEFAULTS.curve,
  calcT = CALC_DEFAULTS.t,
  calcK = CALC_DEFAULTS.k,
}, count = 40) {
  const isInt = calcSubMode === 'integral';
  const curve = CALC_CURVES[calcCurve] ? CALC_CURVES[calcCurve] : CALC_CURVES.wave;
  const k = clamp(calcK, CALC_K_MIN, CALC_K_MAX, CALC_DEFAULTS.k);
  const tActive = isInt
    ? clamp(calcT, CALC_T_INT_MIN, CALC_T_INT_MAX, CALC_DEFAULTS.tInt)
    : clamp(calcT, 0, CALC_T_DERIV_MAX, CALC_DEFAULTS.t);

  const labels = [];
  const a = [];
  const b = [];
  const c = [];
  let nearestIdx = 0;
  let nearestDiff = Infinity;

  const labeledInts = new Set();
  for (let i = 0; i < count; i++) {
    const t = (CALC_T_MAX * i) / (count - 1);
    const diff = Math.abs(t - tActive);
    if (diff < nearestDiff) {
      nearestDiff = diff;
      nearestIdx = i;
    }
    const nearInt = Math.round(t);
    if (nearInt % 2 === 0 && !labeledInts.has(nearInt) && Math.abs(t - nearInt) <= (CALC_T_MAX / (count - 1)) * 0.55) {
      labeledInts.add(nearInt);
      labels.push(`${nearInt}s`);
    } else {
      labels.push('');
    }
    if (isInt) {
      a.push(Number(curve.value(t, k).toFixed(2)));
      b.push(curve.m0);
    } else {
      a.push(Number(curve.rate(t, k).toFixed(2)));
      b.push(0);
    }
    c.push(null);
  }
  c[nearestIdx] = isInt
    ? Number(curve.value(tActive, k).toFixed(2))
    : Number(curve.rate(tActive, k).toFixed(2));

  return { labels, a, b, c };
}

/**
 * Easing sederhana (tanpa animasi berkelanjutan) saat pengguna menggeser kontrol atau memilih bab.
 * Berhenti total begitu selisih < 0,002 sehingga tampilan tetap tenang seperti buku teori.
 */
export function stepCalculusEase(s, dt) {
  const alpha = 1 - Math.exp(-14 * dt);
  const ease = (curr, target) => {
    const diff = target - curr;
    return Math.abs(diff) < 0.002 ? target : curr + diff * alpha;
  };
  s.calcDispT = ease(s.calcDispT ?? s.calcT, s.calcT);
  s.calcDispDt = ease(s.calcDispDt ?? s.calcDt, s.calcDt);
  s.calcDispK = ease(s.calcDispK ?? s.calcK, s.calcK);
}
