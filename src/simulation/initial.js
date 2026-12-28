// Nilai awal untuk state simulasi, partikel, riwayat grafik, dan telemetry.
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

// Contoh I MIT PSDAM Lab (2002): Pompa & silinder hidrolik (satuan imperial persis slide).
export const PUMP_MIT_OMEGA_RPM = 1000 / (2 * Math.PI);

export const PUMP_DEFAULTS = {
  torque: 10.0,            // in·lbf
  omegaRpm: PUMP_MIT_OMEGA_RPM, // 1000/(2π) rpm ≈ 159,155 rpm = 16,67 rad/s
  p3: 1014.0,              // psi (ruang cap-end)
  p4: 14.0,                // psi (ruang rod-end / atmosfer)
  area: 10.0,              // in²
  lossPct: 0,              // % rugi daya (0% = ideal seperti slide MIT)
};

export const PUMP_PRESETS = {
  mit: { label: 'Contoh MIT', ...PUMP_DEFAULTS },
  light: { label: 'Beban ringan', torque: 10.0, omegaRpm: PUMP_MIT_OMEGA_RPM, p3: 264.0, p4: 14.0, area: 10.0, lossPct: 0 },
  loss: { label: 'Rugi 25%', torque: 10.0, omegaRpm: PUMP_MIT_OMEGA_RPM, p3: 1014.0, p4: 14.0, area: 10.0, lossPct: 25 },
};

// Contoh II MIT PSDAM Lab (2002): Pompa, motor, & silinder (mencari T_m dan ω_m).
export const PUMP_EX2_DEFAULTS = {
  dp: 0.5,                 // in³/rev
  dm: 1.0,                 // in³/rev
  torque: 7.16,            // in·lbf
  omegaRpm: PUMP_MIT_OMEGA_RPM,
  p3: 44.0,                // psi
  p4: 33.2,                // psi
  area: 5.0,               // in²
  lossPct: 0,
};

export const PUMP_EX2_PRESETS = {
  mit: { label: 'Contoh MIT', ...PUMP_EX2_DEFAULTS },
  closed: { label: 'p₄ = 10 psi', ...PUMP_EX2_DEFAULTS, p4: 10.0 },
  equalD: { label: 'D_m = D_p', ...PUMP_EX2_DEFAULTS, dm: 0.5 },
};

// Contoh III MIT PSDAM Lab (2002): Pompa, motor, & silinder dengan pengukur p₁–p₅.
export const PUMP_EX3_DEFAULTS = {
  dp: 0.5,                 // in³/rev
  dm: 1.0,                 // in³/rev
  omegaRpm: PUMP_MIT_OMEGA_RPM,
  p1: 10.0,                // psi
  p2: 100.0,               // psi
  p3: 44.0,                // psi
  p4: 44.0,                // psi
  p5: 33.2,                // psi
  area: 5.0,               // in²
};

export const PUMP_EX3_PRESETS = {
  mit: { label: 'Contoh MIT', ...PUMP_EX3_DEFAULTS },
  throttle: { label: 'Rugi katup', ...PUMP_EX3_DEFAULTS, p3: 60.0, p4: 44.0 },
  closed: { label: 'Loop rapat', ...PUMP_EX3_DEFAULTS, p5: 10.0 },
};

// Skenario 7: Hubungan roda gigi planet (trik Patrick Petri).
export const PLANETARY_DEFAULTS = {
  ns: 20,
  nr: 60,
  omegaIn: 100,       // rpm (+ = CCW)
  torqueIn: 10,       // N·m
  lock: 'ring',       // 'arm' (Kasus A: reverse) | 'ring' (Kasus B: reduksi) | 'sun' (overdrive)
  frame: 'ground',    // 'ground' (absolut) | 'arm' (relatif / duduk di atas arm)
};

export const PLANETARY_PRESETS = {
  caseA: { label: 'Reverse', ns: 20, nr: 60, omegaIn: 100, torqueIn: 10, lock: 'arm' },
  caseB: { label: 'Gigi 1', ns: 20, nr: 60, omegaIn: 100, torqueIn: 10, lock: 'ring' },
  overdrive: { label: 'Overdrive', ns: 20, nr: 60, omegaIn: 100, torqueIn: 10, lock: 'sun' },
};

// Skenario 8: Mekanisme ulir / lead screw (MIT PSDAM Lab).
export const SCREW_DEFAULT_OMEGA = 2 * Math.PI; // 1 putaran/detik ≈ 6,28 rad/s

export const SCREW_DEFAULTS = {
  leadMm: 4.0,              // mm/rev
  torque: 5.0,              // N·m
  omega: SCREW_DEFAULT_OMEGA, // rad/s
  lossPct: 60,              // % rugi gesekan
  stretchPct: 0,            // % regangan elastis dE_stretch/dt
};

export const SCREW_PRESETS = {
  ideal: { label: 'Ideal 0%', leadMm: 4.0, torque: 5.0, omega: SCREW_DEFAULT_OMEGA, lossPct: 0, stretchPct: 0 },
  real: { label: 'Nyata 60%', leadMm: 4.0, torque: 5.0, omega: SCREW_DEFAULT_OMEGA, lossPct: 60, stretchPct: 0 },
  fine: { label: 'Lead 2 mm', leadMm: 2.0, torque: 5.0, omega: SCREW_DEFAULT_OMEGA, lossPct: 60, stretchPct: 0 },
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
    pumpTorque: PUMP_DEFAULTS.torque, pumpOmegaRpm: PUMP_DEFAULTS.omegaRpm,
    pumpP3: PUMP_DEFAULTS.p3, pumpP4: PUMP_DEFAULTS.p4,
    pumpArea: PUMP_DEFAULTS.area, pumpLossPct: PUMP_DEFAULTS.lossPct,
    pumpSubMode: 'ex1', pumpDp: PUMP_EX2_DEFAULTS.dp, pumpDm: PUMP_EX2_DEFAULTS.dm,
    pumpP1: PUMP_EX3_DEFAULTS.p1, pumpP2: PUMP_EX3_DEFAULTS.p2, pumpP5: PUMP_EX3_DEFAULTS.p5,
    pumpShaftAngle: 0.0, pumpMotorAngle: 0.0, pumpPistonPos: 0.28,
    planetNs: PLANETARY_DEFAULTS.ns, planetNr: PLANETARY_DEFAULTS.nr,
    planetOmegaIn: PLANETARY_DEFAULTS.omegaIn, planetTorqueIn: PLANETARY_DEFAULTS.torqueIn,
    planetLock: PLANETARY_DEFAULTS.lock, planetFrame: PLANETARY_DEFAULTS.frame,
    planetAngleSun: 0.0, planetAngleArm: 0.0, planetAngleRing: 0.0, planetAngleSpin: 0.0,
    screwLeadMm: SCREW_DEFAULTS.leadMm, screwTorque: SCREW_DEFAULTS.torque,
    screwOmega: SCREW_DEFAULTS.omega, screwLossPct: SCREW_DEFAULTS.lossPct,
    screwStretchPct: SCREW_DEFAULTS.stretchPct,
    screwPhase: 0.0, screwStroke: 0.35,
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
