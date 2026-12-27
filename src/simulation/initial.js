// Nilai awal untuk state simulasi, partikel, riwayat grafik, dan telemetry.
import { CALC_DEFAULTS } from './calculus.js';

export const HISTORY_LENGTH = 40;

export const HYDRAULIC_DEFAULTS = {
  mIn: 6.0,
  boundary: 'pipe',
  frontBias: 60, // 60/40 depan-belakang (FL 30%, FR 30%, BL 20%, BR 20%)
  leak: false,
  leakFrac: 0.25,
  airBubble: false,
  baseMass: 18.0,
};

export const JET_ELBOW_DEFAULTS = {
  subMode: 'plate',
  mIn: 5.0,
  vIn: 10.0,
  vOut: 10.0,
  angle: 90,
};

export const ROCKET_DEFAULTS = {
  m0: 50.0,
  mDry: 12.0,
  mDot: 3.0,
  ve: 40.0,
  frame: 'rocket',
};

export const ROCKET_PRESETS = {
  light: { label: 'Roket ringan', m0: 35.0, mDry: 8.0, mDot: 4.0, ve: 35.0 },
  heavy: { label: 'Roket berat', m0: 120.0, mDry: 40.0, mDot: 6.0, ve: 30.0 },
};

export const INITIAL_TELEMETRY = {
  time: 0,
  mStored: 45.0,
  pistonPos: 0.45,
  overflowing: false,
  empty: false,
  rocketMass: ROCKET_DEFAULTS.m0,
  rocketVel: 0.0,
  rocketAlt: 0.0,
  rocketBurnTime: 0.0,
  rocketBurnout: false,
  hydBubbleMass: 0.0,
  hydBubbleRate: 0.0,
  calcT: CALC_DEFAULTS.t,
};

// State mutable yang dibaca loop 60fps lewat ref (tidak memicu re-render).
export function createSimState() {
  return {
    mode: 'tank', running: true, time: 0, mIn: 6.0, mOut: 4.0, vJet: 10.0, jetAngle: 90,
    jetSubMode: JET_ELBOW_DEFAULTS.subMode,
    elbowVIn: JET_ELBOW_DEFAULTS.vIn,
    elbowVOut: JET_ELBOW_DEFAULTS.vOut,
    elbowAngle: JET_ELBOW_DEFAULTS.angle,
    mStored: 45.0, mMax: 100.0, pistonPos: 0.45, pistonVel: 0.4,
    hydBoundary: HYDRAULIC_DEFAULTS.boundary,
    hydFrontBias: HYDRAULIC_DEFAULTS.frontBias,
    hydLeak: HYDRAULIC_DEFAULTS.leak,
    hydAirBubble: HYDRAULIC_DEFAULTS.airBubble,
    hydBubbleMass: 0.0,
    hydBubbleRate: 0.0,
    rocketM0: ROCKET_DEFAULTS.m0, rocketMDry: ROCKET_DEFAULTS.mDry,
    rocketMdot: ROCKET_DEFAULTS.mDot, rocketVe: ROCKET_DEFAULTS.ve,
    rocketFrame: ROCKET_DEFAULTS.frame,
    rocketMass: ROCKET_DEFAULTS.m0, rocketVel: 0.0, rocketAlt: 0.0,
    rocketScroll: 0.0, rocketBurnTime: 0.0, rocketBurnout: false,
    calcSubMode: CALC_DEFAULTS.subMode,
    calcCurve: CALC_DEFAULTS.curve,
    calcT: CALC_DEFAULTS.t,
    calcDt: CALC_DEFAULTS.dt,
    calcN: CALC_DEFAULTS.n,
    calcK: CALC_DEFAULTS.k,
    calcDispT: CALC_DEFAULTS.t,
    calcDispDt: CALC_DEFAULTS.dt,
    calcDispK: CALC_DEFAULTS.k,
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
    branch: i % 2 === 0 ? -1 : 1,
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
