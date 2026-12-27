// Nilai awal untuk state simulasi, partikel, riwayat grafik, dan telemetry.
export const HISTORY_LENGTH = 40;

export const INITIAL_TELEMETRY = {
  time: 0,
  mStored: 45.0,
  pistonPos: 0.45,
  overflowing: false,
  empty: false,
};

// State mutable yang dibaca loop 60fps lewat ref (tidak memicu re-render).
export function createSimState() {
  return {
    mode: 'tank', running: true, time: 0, mIn: 6.0, mOut: 4.0, vIn: 2.0, vOut: 8.0,
    mStored: 45.0, mMax: 100.0, pistonPos: 0.45, pistonVel: 0.4, hydBoundary: 'pipe',
    fluid: 'water', showCS: true, showParticles: true, showLabels: true, focus: 'both',
    hoverTarget: null, hoverId: null, overflowing: false, empty: false, chartTickAccum: 0,
    csRect: { x: 0, y: 0, w: 0, h: 0 },
    viewW: 800, viewH: 380, hotspots: [],
  };
}

// 68 partikel: 22 di pipa masuk, 24 di dalam CV, 22 di pipa keluar.
export function createParticles() {
  return Array.from({ length: 68 }, (_, i) => ({
    zone: i < 22 ? 'in' : i < 46 ? 'cv' : 'out',
    t: Math.random(),
    lane: (Math.random() - 0.5) * 0.72,
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.22,
    size: 1.6 + Math.random() * 1.4,
  }));
}

// Riwayat grafik awal (kondisi tunak tangki: in 6, out 4, dm/dt 2).
export function createHistory() {
  return {
    labels: Array(HISTORY_LENGTH).fill(''),
    a: Array(HISTORY_LENGTH).fill(6.0),
    b: Array(HISTORY_LENGTH).fill(4.0),
    c: Array(HISTORY_LENGTH).fill(2.0),
  };
}
