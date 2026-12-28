// Nilai turunan untuk ditampilkan di UI (KPI, judul halaman, status rezim).
import { CONCEPTS } from '../data/concepts.js';
import { FLUIDS } from '../data/fluids.js';
import { HYDRAULIC_DEFAULTS, JET_ELBOW_DEFAULTS, PLANETARY_DEFAULTS, PUMP_DEFAULTS, PUMP_EX2_DEFAULTS, PUMP_EX3_DEFAULTS, PUMP_MIT_OMEGA_RPM, ROCKET_DEFAULTS, SCREW_DEFAULT_OMEGA, SCREW_DEFAULTS } from './initial.js';

export const GRAVITY = 9.81;

export const PUMP_CONVERSIONS = {
  inLbfPerSecToWatt: 0.112984829,
  lbfToNewton: 4.448221615,
  inPerSecToMmPerSec: 25.4,
};

/**
 * Neraca daya murni untuk Contoh I MIT PSDAM Lab (Pompa & silinder hidrolik).
 * Satuan utama mengikuti slide MIT: T_p (in·lbf), ω_p (rpm → rad/s), p_3/p_4 (psi),
 * A_cyl (in²), F_cyl (lbf), P (in·lbf/s), v_cyl (in/s).
 * Invarian: P_out + P_loss === P_in (dE_stored/dt = 0).
 */
export function computePumpPower({
  pumpTorque = PUMP_DEFAULTS.torque,
  pumpOmegaRpm = PUMP_DEFAULTS.omegaRpm,
  pumpP3 = PUMP_DEFAULTS.p3,
  pumpP4 = PUMP_DEFAULTS.p4,
  pumpArea = PUMP_DEFAULTS.area,
  pumpLossPct = PUMP_DEFAULTS.lossPct,
  pumpSubMode = 'ex1',
  pumpDp = PUMP_EX2_DEFAULTS.dp,
  pumpDm = PUMP_EX2_DEFAULTS.dm,
  pumpP1 = PUMP_EX3_DEFAULTS.p1,
  pumpP2 = PUMP_EX3_DEFAULTS.p2,
  pumpP5 = PUMP_EX3_DEFAULTS.p5,
  planetNs = PLANETARY_DEFAULTS.ns,
  planetNr = PLANETARY_DEFAULTS.nr,
  planetOmegaIn = PLANETARY_DEFAULTS.omegaIn,
  planetTorqueIn = PLANETARY_DEFAULTS.torqueIn,
  planetLock = PLANETARY_DEFAULTS.lock,
  screwLeadMm = SCREW_DEFAULTS.leadMm,
  screwTorque = SCREW_DEFAULTS.torque,
  screwOmega = SCREW_DEFAULTS.omega,
  screwLossPct = SCREW_DEFAULTS.lossPct,
  screwStretchPct = SCREW_DEFAULTS.stretchPct,
}) {
  const torque = Math.max(0, Number.isFinite(pumpTorque) ? pumpTorque : PUMP_DEFAULTS.torque);
  const omegaRpm = Math.max(0, Number.isFinite(pumpOmegaRpm) ? pumpOmegaRpm : PUMP_DEFAULTS.omegaRpm);
  const p3 = Number.isFinite(pumpP3) ? pumpP3 : PUMP_DEFAULTS.p3;
  const p4 = Number.isFinite(pumpP4) ? pumpP4 : PUMP_DEFAULTS.p4;
  const area = Math.max(0.5, Number.isFinite(pumpArea) ? pumpArea : PUMP_DEFAULTS.area);
  const lossPct = Math.max(0, Math.min(95, Number.isFinite(pumpLossPct) ? pumpLossPct : PUMP_DEFAULTS.lossPct));

  const omegaRad = omegaRpm * ((2 * Math.PI) / 60);
  const pIn = torque * omegaRad;
  const lossFrac = lossPct / 100;
  const pLoss = pIn * lossFrac;
  const pOut = pIn - pLoss;
  const dp = p3 - p4;
  const fCyl = area * dp;
  const hasForce = Math.abs(fCyl) > 1e-6;
  const vCyl = hasForce ? pOut / fCyl : null;
  const isExactMitOmega = Math.abs(omegaRpm - PUMP_MIT_OMEGA_RPM) < 0.01;
  return {
    torque, omegaRpm, omegaRad, isExactMitOmega,
    p3, p4, area, lossPct, lossFrac,
    pIn, pInWatt: pIn * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    pLoss, pLossWatt: pLoss * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    pOut, pOutWatt: pOut * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    dp, fCyl, fCylKN: (fCyl * PUMP_CONVERSIONS.lbfToNewton) / 1000,
    hasForce, vCyl, vCylMmS: vCyl !== null ? vCyl * PUMP_CONVERSIONS.inPerSecToMmPerSec : null,
  };
}

/**
 * Contoh II MIT PSDAM Lab (2002): Pompa, motor, & silinder (neraca daya global + kontinuitas debit).
 * Invarian: P_motor + P_cyl + P_loss === P_in.
 */
export function computePumpMotorPower({
  pumpDp = PUMP_EX2_DEFAULTS.dp,
  pumpDm = PUMP_EX2_DEFAULTS.dm,
  pumpTorque = PUMP_EX2_DEFAULTS.torque,
  pumpOmegaRpm = PUMP_EX2_DEFAULTS.omegaRpm,
  pumpP3 = PUMP_EX2_DEFAULTS.p3,
  pumpP4 = PUMP_EX2_DEFAULTS.p4,
  pumpArea = PUMP_EX2_DEFAULTS.area,
  pumpLossPct = PUMP_EX2_DEFAULTS.lossPct,
}) {
  const dpDisp = Math.max(0.05, Number.isFinite(pumpDp) ? pumpDp : PUMP_EX2_DEFAULTS.dp);
  const dmDisp = Math.max(0.05, Number.isFinite(pumpDm) ? pumpDm : PUMP_EX2_DEFAULTS.dm);
  const torque = Math.max(0, Number.isFinite(pumpTorque) ? pumpTorque : PUMP_EX2_DEFAULTS.torque);
  const omegaRpm = Math.max(0, Number.isFinite(pumpOmegaRpm) ? pumpOmegaRpm : PUMP_EX2_DEFAULTS.omegaRpm);
  const p3 = Number.isFinite(pumpP3) ? pumpP3 : PUMP_EX2_DEFAULTS.p3;
  const p4 = Number.isFinite(pumpP4) ? pumpP4 : PUMP_EX2_DEFAULTS.p4;
  const area = Math.max(0.5, Number.isFinite(pumpArea) ? pumpArea : PUMP_EX2_DEFAULTS.area);
  const lossPct = Math.max(0, Math.min(95, Number.isFinite(pumpLossPct) ? pumpLossPct : PUMP_EX2_DEFAULTS.lossPct));

  const omegaPRad = omegaRpm * ((2 * Math.PI) / 60);
  const omegaPRevS = omegaRpm / 60;
  const qIn3Min = omegaRpm * dpDisp;
  const qIn3S = omegaPRevS * dpDisp;
  const omegaMRpm = omegaRpm * (dpDisp / dmDisp);
  const omegaMRad = omegaMRpm * ((2 * Math.PI) / 60);
  const vCyl = qIn3S / area;
  const dpCyl = p3 - p4;
  const fCyl = area * dpCyl;
  const pCyl = fCyl * vCyl;
  const pIn = torque * omegaPRad;
  const lossFrac = lossPct / 100;
  const pLoss = pIn * lossFrac;
  const pMotor = pIn - pLoss - pCyl;
  const hasMotorSpeed = omegaMRad > 1e-6;
  const tMotor = hasMotorSpeed ? pMotor / omegaMRad : null;
  const isExactMitOmegaP = Math.abs(omegaRpm - PUMP_MIT_OMEGA_RPM) < 0.01;
  const isExactMitOmegaM = Math.abs(omegaMRpm - (500 / (2 * Math.PI))) < 0.01;

  return {
    dpDisp, dmDisp, torque, omegaRpm, omegaPRad, omegaMRpm, omegaMRad,
    isExactMitOmegaP, isExactMitOmegaM,
    p3, p4, area, lossPct, lossFrac,
    qIn3Min, qIn3S, vCyl, vCylMmS: vCyl * PUMP_CONVERSIONS.inPerSecToMmPerSec,
    dpCyl, fCyl, fCylKN: (fCyl * PUMP_CONVERSIONS.lbfToNewton) / 1000,
    pIn, pInWatt: pIn * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    pLoss, pCyl, pMotor, pMotorWatt: pMotor * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    tMotor, hasMotorSpeed,
  };
}

/**
 * Contoh III MIT PSDAM Lab (2002): Pompa, motor, katup, & silinder dengan pengukur p₁–p₅.
 * Invarian: P_motor + P_valve + P_cyl + P_residual === P_in.
 */
export function computePumpGaugesPower({
  pumpDp = PUMP_EX3_DEFAULTS.dp,
  pumpDm = PUMP_EX3_DEFAULTS.dm,
  pumpOmegaRpm = PUMP_EX3_DEFAULTS.omegaRpm,
  pumpP1 = PUMP_EX3_DEFAULTS.p1,
  pumpP2 = PUMP_EX3_DEFAULTS.p2,
  pumpP3 = PUMP_EX3_DEFAULTS.p3,
  pumpP4 = PUMP_EX3_DEFAULTS.p4,
  pumpP5 = PUMP_EX3_DEFAULTS.p5,
  pumpArea = PUMP_EX3_DEFAULTS.area,
}) {
  const dpDisp = Math.max(0.05, Number.isFinite(pumpDp) ? pumpDp : PUMP_EX3_DEFAULTS.dp);
  const dmDisp = Math.max(0.05, Number.isFinite(pumpDm) ? pumpDm : PUMP_EX3_DEFAULTS.dm);
  const omegaRpm = Math.max(0, Number.isFinite(pumpOmegaRpm) ? pumpOmegaRpm : PUMP_EX3_DEFAULTS.omegaRpm);
  const p1 = Number.isFinite(pumpP1) ? pumpP1 : PUMP_EX3_DEFAULTS.p1;
  const p2 = Number.isFinite(pumpP2) ? pumpP2 : PUMP_EX3_DEFAULTS.p2;
  const p3 = Number.isFinite(pumpP3) ? pumpP3 : PUMP_EX3_DEFAULTS.p3;
  const p4 = Number.isFinite(pumpP4) ? pumpP4 : PUMP_EX3_DEFAULTS.p4;
  const p5 = Number.isFinite(pumpP5) ? pumpP5 : PUMP_EX3_DEFAULTS.p5;
  const area = Math.max(0.5, Number.isFinite(pumpArea) ? pumpArea : PUMP_EX3_DEFAULTS.area);

  const omegaPRad = omegaRpm * ((2 * Math.PI) / 60);
  const omegaPRevS = omegaRpm / 60;
  const qIn3Min = omegaRpm * dpDisp;
  const qIn3S = omegaPRevS * dpDisp;
  const omegaMRpm = omegaRpm * (dpDisp / dmDisp);
  const omegaMRad = omegaMRpm * ((2 * Math.PI) / 60);
  const vCyl = qIn3S / area;

  const dpPump = p2 - p1;
  const dpMotor = p2 - p3;
  const dpValve = p3 - p4;
  const dpCyl = p4 - p5;
  const dpResidual = p5 - p1;

  const tPump = (dpPump * dpDisp) / (2 * Math.PI);
  const tMotor = (dpMotor * dmDisp) / (2 * Math.PI);
  const fCyl = area * dpCyl;

  const pIn = dpPump * qIn3S;        // === tPump * omegaPRad
  const pMotor = dpMotor * qIn3S;    // === tMotor * omegaMRad
  const pValve = dpValve * qIn3S;    // rugi pencekikan katup
  const pCyl = dpCyl * qIn3S;        // === fCyl * vCyl
  const pResidual = dpResidual * qIn3S;

  const isExactMitOmegaP = Math.abs(omegaRpm - PUMP_MIT_OMEGA_RPM) < 0.01;
  const isExactMitOmegaM = Math.abs(omegaMRpm - (500 / (2 * Math.PI))) < 0.01;

  return {
    dpDisp, dmDisp, omegaRpm, omegaPRad, omegaMRpm, omegaMRad,
    isExactMitOmegaP, isExactMitOmegaM,
    p1, p2, p3, p4, p5, area,
    qIn3Min, qIn3S, vCyl, vCylMmS: vCyl * PUMP_CONVERSIONS.inPerSecToMmPerSec,
    dpPump, dpMotor, dpValve, dpCyl, dpResidual,
    tPump, tMotor, fCyl, fCylKN: (fCyl * PUMP_CONVERSIONS.lbfToNewton) / 1000,
    pIn, pInWatt: pIn * PUMP_CONVERSIONS.inLbfPerSecToWatt,
    pMotor, pValve, pCyl, pResidual,
  };
}

/**
 * Hubungan roda gigi planet (persamaan umum Patrick Petri):
 *   -N_s / N_r = (ω_r - ω_a) / (ω_s - ω_a)
 *   ⇔ N_s·ω_s + N_r·ω_r = (N_s + N_r)·ω_a
 * Invarian: |ω_in·τ_in| === |ω_out·τ_out| (daya ideal).
 */
export function computePlanetary({
  planetNs = PLANETARY_DEFAULTS.ns,
  planetNr = PLANETARY_DEFAULTS.nr,
  planetOmegaIn = PLANETARY_DEFAULTS.omegaIn,
  planetTorqueIn = PLANETARY_DEFAULTS.torqueIn,
  planetLock = PLANETARY_DEFAULTS.lock,
}) {
  const ns = Math.max(8, Math.round(Number.isFinite(planetNs) ? planetNs : PLANETARY_DEFAULTS.ns));
  const nr = Math.max(ns + 8, Math.round(Number.isFinite(planetNr) ? planetNr : PLANETARY_DEFAULTS.nr));
  const np = (nr - ns) / 2;
  const omegaIn = Number.isFinite(planetOmegaIn) ? planetOmegaIn : PLANETARY_DEFAULTS.omegaIn;
  const torqueIn = Math.max(0, Number.isFinite(planetTorqueIn) ? planetTorqueIn : PLANETARY_DEFAULTS.torqueIn);
  const lock = planetLock === 'arm' || planetLock === 'sun' ? planetLock : 'ring';

  let omegaS = 0; let omegaR = 0; let omegaA = 0;
  let omegaOut = 0; let ratio = 0;
  let inputName = 'Sun'; let outputName = 'Arm'; let lockedName = 'Ring';

  if (lock === 'arm') {
    // Kasus A: arm ditahan (ω_a = 0), input sun, output ring (reverse).
    omegaA = 0;
    omegaS = omegaIn;
    ratio = -ns / nr;
    omegaR = ratio * omegaS;
    omegaOut = omegaR;
    inputName = 'Sun'; outputName = 'Ring'; lockedName = 'Arm';
  } else if (lock === 'ring') {
    // Kasus B: ring ditahan (ω_r = 0), input sun, output arm (reduksi).
    omegaR = 0;
    omegaS = omegaIn;
    ratio = ns / (nr + ns);
    omegaA = ratio * omegaS;
    omegaOut = omegaA;
    inputName = 'Sun'; outputName = 'Arm'; lockedName = 'Ring';
  } else {
    // Kasus C: sun ditahan (ω_s = 0), input arm, output ring (overdrive).
    omegaS = 0;
    omegaA = omegaIn;
    ratio = (nr + ns) / nr;
    omegaR = ratio * omegaA;
    omegaOut = omegaR;
    inputName = 'Arm'; outputName = 'Ring'; lockedName = 'Sun';
  }

  // Kecepatan relatif terhadap arm (trik Patrick Petri: duduk di atas arm).
  const omegaSRel = omegaS - omegaA;
  const omegaRRel = omegaR - omegaA;
  const omegaARel = 0;
  const omegaPRel = np > 0 ? -(ns / np) * omegaSRel : 0;
  const omegaP = omegaA + omegaPRel;

  const torqueMult = Math.abs(ratio) > 1e-6 ? 1 / Math.abs(ratio) : 0;
  const torqueOut = torqueIn * torqueMult;
  const powerW = torqueIn * Math.abs(omegaIn) * ((2 * Math.PI) / 60);

  return {
    ns, nr, np, lock, inputName, outputName, lockedName,
    omegaIn, omegaOut, ratio,
    omegaS, omegaR, omegaA, omegaP,
    omegaSRel, omegaRRel, omegaARel, omegaPRel,
    torqueIn, torqueOut, torqueMult, powerW,
  };
}

/**
 * Mekanisme ulir / lead screw (MIT PSDAM Lab).
 * Invarian: P_exert + P_loss + P_stretch === P_applied; F_exert * v === P_exert.
 */
export function computeScrewPower({
  screwLeadMm = SCREW_DEFAULTS.leadMm,
  screwTorque = SCREW_DEFAULTS.torque,
  screwOmega = SCREW_DEFAULTS.omega,
  screwLossPct = SCREW_DEFAULTS.lossPct,
  screwStretchPct = SCREW_DEFAULTS.stretchPct,
}) {
  const leadMm = Math.max(0.5, Number.isFinite(screwLeadMm) ? screwLeadMm : SCREW_DEFAULTS.leadMm);
  const leadM = leadMm / 1000;
  const torque = Math.max(0, Number.isFinite(screwTorque) ? screwTorque : SCREW_DEFAULTS.torque);
  const omega = Math.max(0, Number.isFinite(screwOmega) ? screwOmega : SCREW_DEFAULTS.omega);
  const lossPct = Math.max(0, Math.min(90, Number.isFinite(screwLossPct) ? screwLossPct : SCREW_DEFAULTS.lossPct));
  const rawStretch = Math.max(0, Math.min(40, Number.isFinite(screwStretchPct) ? screwStretchPct : SCREW_DEFAULTS.stretchPct));
  const stretchPct = Math.min(rawStretch, Math.max(0, 95 - lossPct));

  const lossFrac = lossPct / 100;
  const stretchFrac = stretchPct / 100;
  const effFrac = Math.max(0, 1 - lossFrac - stretchFrac);
  const effPct = effFrac * 100;

  const vMs = (omega / (2 * Math.PI)) * leadM;
  const vMmS = vMs * 1000;
  const pApplied = torque * omega;
  const pLoss = pApplied * lossFrac;
  const pStretch = pApplied * stretchFrac;
  const pExert = pApplied - pLoss - pStretch;

  const hasVel = vMs > 1e-9;
  const fIdeal = (2 * Math.PI * torque) / leadM;
  const fExert = hasVel ? pExert / vMs : fIdeal * effFrac;
  const kgfIdeal = fIdeal / GRAVITY;
  const kgfExert = fExert / GRAVITY;
  const selfLocking = lossPct >= 50;
  const isExactTwoPi = Math.abs(omega - SCREW_DEFAULT_OMEGA) < 0.02;

  return {
    leadMm, leadM, torque, omega, isExactTwoPi,
    lossPct, stretchPct, effPct, lossFrac, stretchFrac, effFrac,
    vMs, vMmS,
    pApplied, pLoss, pStretch, pExert,
    fIdeal, fExert, kgfIdeal, kgfExert,
    selfLocking,
  };
}

/**
 * Momentum 2D untuk belokan pipa (elbow): masuk horizontal (+x), keluar pada sudut θ dari +x (+y ke atas).
 * Mengembalikan gaya pada fluida F = ṁ(v_out - v_in) sekaligus pasangan aksi-reaksi pada dinding F_dinding = -F.
 */
export function computeElbowMomentum({
  mIn,
  elbowVIn = JET_ELBOW_DEFAULTS.vIn,
  elbowVOut = JET_ELBOW_DEFAULTS.vOut,
  elbowAngle = JET_ELBOW_DEFAULTS.angle,
}) {
  const rad = (elbowAngle * Math.PI) / 180;
  const cosT = Math.abs(Math.cos(rad)) < 1e-9 ? 0 : Math.cos(rad);
  const sinT = Math.abs(Math.sin(rad)) < 1e-9 ? 0 : Math.sin(rad);
  const pInX = mIn * elbowVIn;
  const pInY = 0;
  const pOutX = mIn * elbowVOut * cosT;
  const pOutY = mIn * elbowVOut * sinT;
  const fx = pOutX - pInX;
  const fy = pOutY - pInY;
  const fMag = Math.hypot(fx, fy);
  const fAngleDeg = fMag > 0.05 ? (Math.atan2(fy, fx) * 180) / Math.PI : 0;
  const wallFx = -fx;
  const wallFy = -fy;
  const wallAngleDeg = fMag > 0.05 ? (Math.atan2(wallFy, wallFx) * 180) / Math.PI : 0;
  return {
    cosT, sinT, pInX, pInY, pOutX, pOutY,
    fx, fy, fMag, fAngleDeg,
    wallFx, wallFy, wallAngleDeg,
  };
}

/**
 * Neraca massa murni untuk manifold rem hidrolik 4 roda (FL, FR, BL, BR).
 * Invarian: mFL + mFR + mBL + mBR === wheelsTotal, dan wheelsTotal + leakRate + bubbleRate === mIn.
 */
export function computeHydraulicBalance({
  mIn,
  hydFrontBias = HYDRAULIC_DEFAULTS.frontBias,
  hydLeak = false,
  hydAirBubble = false,
  hydBubbleMass = 0,
  hydBubbleRate = 0,
}) {
  const frontBias = Math.max(40, Math.min(80, Number.isFinite(hydFrontBias) ? hydFrontBias : HYDRAULIC_DEFAULTS.frontBias));
  const frontFrac = frontBias / 100;
  const rearFrac = 1 - frontFrac;
  const leakRate = hydLeak ? mIn * HYDRAULIC_DEFAULTS.leakFrac : 0;
  const bubbleMass = hydAirBubble ? Math.max(0, Number.isFinite(hydBubbleMass) ? hydBubbleMass : 0) : 0;
  const bubbleRate = hydAirBubble ? (Number.isFinite(hydBubbleRate) ? hydBubbleRate : 0) : 0;
  const wheelsTotal = Math.max(0, mIn - leakRate - bubbleRate);
  const mFL = wheelsTotal * frontFrac * 0.5;
  const mFR = mFL;
  const mBL = wheelsTotal * rearFrac * 0.5;
  const mBR = mBL;
  const imbalance = mIn - wheelsTotal;
  return {
    frontBias, frontFrac, rearFrac,
    leakRate, bubbleMass, bubbleRate,
    wheelsTotal, mFL, mFR, mBL, mBR,
    imbalance,
  };
}

export function deriveScenario({
  mode, mIn, mOut, vJet, jetAngle, pistonVel, telemetry, fluid,
  hydFrontBias = HYDRAULIC_DEFAULTS.frontBias,
  hydLeak = false,
  hydAirBubble = false,
  jetSubMode = JET_ELBOW_DEFAULTS.subMode,
  elbowVIn = JET_ELBOW_DEFAULTS.vIn,
  elbowVOut = JET_ELBOW_DEFAULTS.vOut,
  elbowAngle = JET_ELBOW_DEFAULTS.angle,
  rocketM0 = ROCKET_DEFAULTS.m0,
  rocketMDry = ROCKET_DEFAULTS.mDry,
  rocketMdot = ROCKET_DEFAULTS.mDot,
  rocketVe = ROCKET_DEFAULTS.ve,
  pumpTorque = PUMP_DEFAULTS.torque,
  pumpOmegaRpm = PUMP_DEFAULTS.omegaRpm,
  pumpP3 = PUMP_DEFAULTS.p3,
  pumpP4 = PUMP_DEFAULTS.p4,
  pumpArea = PUMP_DEFAULTS.area,
  pumpLossPct = PUMP_DEFAULTS.lossPct,
  pumpSubMode = 'ex1',
  pumpDp = PUMP_EX2_DEFAULTS.dp,
  pumpDm = PUMP_EX2_DEFAULTS.dm,
  pumpP1 = PUMP_EX3_DEFAULTS.p1,
  pumpP2 = PUMP_EX3_DEFAULTS.p2,
  pumpP5 = PUMP_EX3_DEFAULTS.p5,
  planetNs = PLANETARY_DEFAULTS.ns,
  planetNr = PLANETARY_DEFAULTS.nr,
  planetOmegaIn = PLANETARY_DEFAULTS.omegaIn,
  planetTorqueIn = PLANETARY_DEFAULTS.torqueIn,
  planetLock = PLANETARY_DEFAULTS.lock,
  screwLeadMm = SCREW_DEFAULTS.leadMm,
  screwTorque = SCREW_DEFAULTS.torque,
  screwOmega = SCREW_DEFAULTS.omega,
  screwLossPct = SCREW_DEFAULTS.lossPct,
  screwStretchPct = SCREW_DEFAULTS.stretchPct,
}) {
  const hyd = computeHydraulicBalance({
    mIn,
    hydFrontBias,
    hydLeak,
    hydAirBubble,
    hydBubbleMass: telemetry.hydBubbleMass,
    hydBubbleRate: telemetry.hydBubbleRate,
  });
  const mOutEff = mode === 'hydraulic' ? hyd.wheelsTotal : mode === 'jet' ? mIn : (telemetry.empty ? 0 : mOut);
  const rateEff = mode === 'hydraulic' ? hyd.imbalance
    : mode === 'jet' ? 0
      : (telemetry.overflowing && mIn > mOut) || (telemetry.empty && mOut > mIn) ? 0 : (mIn - mOut);
  const jetRad = (jetAngle * Math.PI) / 180;
  const cosTheta = Math.abs(Math.cos(jetRad)) < 1e-9 ? 0 : Math.cos(jetRad);
  const sinTheta = Math.abs(Math.sin(jetRad)) < 1e-9 ? 0 : Math.sin(jetRad);
  const pIn = mIn * vJet;
  const pOut = mIn * vJet * cosTheta;
  const fPlate = mIn * vJet * (1 - cosTheta);
  const eqMass = fPlate / GRAVITY;
  const elbow = computeElbowMomentum({ mIn, elbowVIn, elbowVOut, elbowAngle });
  const pump = computePumpPower({ pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct });
  const pumpEx2 = computePumpMotorPower({ pumpDp, pumpDm, pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct });
  const pumpEx3 = computePumpGaugesPower({ pumpDp, pumpDm, pumpOmegaRpm, pumpP1, pumpP2, pumpP3, pumpP4, pumpP5, pumpArea });
  const planetary = computePlanetary({ planetNs, planetNr, planetOmegaIn, planetTorqueIn, planetLock });
  const screw = computeScrewPower({ screwLeadMm, screwTorque, screwOmega, screwLossPct, screwStretchPct });

  // Roket (1D vertikal ideal, tanpa drag dan tanpa gravitasi; arah atas +)
  const rocketMass = Number.isFinite(telemetry.rocketMass) ? telemetry.rocketMass : rocketM0;
  const rocketVel = Number.isFinite(telemetry.rocketVel) ? telemetry.rocketVel : 0;
  const rocketBurnTime = Number.isFinite(telemetry.rocketBurnTime) ? telemetry.rocketBurnTime : 0;
  const rocketBurnout = Boolean(telemetry.rocketBurnout || rocketMass <= rocketMDry + 1e-6);
  const rocketMdotEff = (!rocketBurnout && rocketMdot > 0.05) ? rocketMdot : 0;
  const rocketThrust = rocketMdotEff * rocketVe;
  const rocketAccel = rocketMass > 0 ? rocketThrust / rocketMass : 0;
  const rocketVGasGround = rocketVel - rocketVe;
  const rocketPropRemain = Math.max(0, rocketMass - rocketMDry);
  const rocketPropMax = Math.max(1e-6, rocketM0 - rocketMDry);
  const rocketPropFrac = Math.max(0, Math.min(1, rocketPropRemain / rocketPropMax));

  const fluidObj = FLUIDS[fluid];
  const concept = (mode === 'jet' && jetSubMode === 'elbow')
    ? CONCEPTS.elbow
    : mode === 'pump'
      ? (pumpSubMode === 'ex2' ? CONCEPTS.pumpEx2 : pumpSubMode === 'ex3' ? CONCEPTS.pumpEx3 : CONCEPTS.pump)
      : CONCEPTS[mode];
  // Header + regime status
  let pageTitle = 'Tangki statis dan neraca massa';
  let pageSubtitle = 'Bandingkan ruang di dalam batas (Control Volume) dengan permukaan imajiner tempat fluida melintas (Control Surface)';
  let regimeDot = 'bg-pos', regimeLabel = 'Akumulasi · tak tunak';

  if (mode === 'tank') {
    if (Math.abs(rateEff) < 0.05) {
      regimeDot = 'bg-accent';
      regimeLabel = telemetry.overflowing ? 'Meluap · volume penuh' : telemetry.empty ? 'Kosong · tanpa aliran keluar' : 'Keadaan tunak · stabil';
    } else if (rateEff < 0) {
      regimeDot = 'bg-neg'; regimeLabel = 'Pengurasan · tak tunak';
    }
  } else if (mode === 'hydraulic') {
    pageTitle = 'Sistem rem hidrolik 4 roda (Automotive Braking CV)';
    pageSubtitle = 'Manifold bercabang membagi aliran master ke empat roda (FL, FR, BL, BR); aktifkan kebocoran atau gelembung udara untuk melihat saat neraca tidak lagi nol';
    if (hydLeak && hydAirBubble) {
      regimeDot = 'bg-neg';
      regimeLabel = 'Bocor + udara kompresibel · ≠ 0';
    } else if (hydLeak) {
      regimeDot = 'bg-neg';
      regimeLabel = 'Kebocoran aktif · Σṁ_roda < ṁ_in';
    } else if (hydAirBubble) {
      regimeDot = 'bg-amberTone';
      regimeLabel = Math.abs(hyd.bubbleRate) > 0.05 ? 'Gelembung udara · d(ρV)/dt ≠ 0' : 'Gelembung udara · terkompresi';
    } else {
      regimeDot = 'bg-accent';
      regimeLabel = 'Normal · d(ρV)/dt = 0';
    }
  } else if (mode === 'moving') {
    pageTitle = 'Silinder piston bergerak (Moving CV)';
    pageSubtitle = 'Batas atas Control Surface ikut bergerak mengikuti kepala piston sehingga volume CV berubah terhadap waktu';
    regimeDot = 'bg-accent';
    regimeLabel = pistonVel > 0.05 ? 'Ekspansi · V(t) membesar' : pistonVel < -0.05 ? 'Kompresi · V(t) mengecil' : 'Piston diam · volume tetap';
  } else if (mode === 'jet') {
    if (jetSubMode === 'elbow') {
      pageTitle = 'Belokan pipa / Elbow (Momentum Flow 2D)';
      pageSubtitle = 'Aliran horizontal masuk dan berbelok pada sudut θ; perubahan vektor momentum menghasilkan komponen gaya Fx, Fy, dan resultan pada tumpuan maupun dinding belokan';
      if (mIn < 0.05) {
        regimeDot = 'bg-inkMuted';
        regimeLabel = 'Tanpa aliran · F = 0';
      } else {
        regimeDot = 'bg-amberTone';
        regimeLabel = `Elbow ${elbowAngle}° · |F| = ${Math.round(elbow.fMag)} N`;
      }
    } else {
      pageTitle = 'Semburan jet ke pelat/sudu (Momentum Flow)';
      pageSubtitle = 'Aliran fluida menumbuk pelat atau mangkuk simetris pada sudut belok θ; perubahan momentum arah-x menimbulkan gaya dorong nyata pada penyangga';
      regimeDot = 'bg-amberTone';
      if (mIn < 0.05) regimeLabel = 'Tanpa aliran · F = 0';
      else if (jetAngle === 0) regimeLabel = 'Lolos lurus (0°) · F = 0';
      else if (jetAngle === 90) regimeLabel = 'Pelat datar (90°) · F = ṁv';
      else if (jetAngle === 180) regimeLabel = 'Mangkuk Pelton (180°) · F = 2ṁv';
      else if (jetAngle < 90) regimeLabel = 'Defleksi maju · F < ṁv';
      else regimeLabel = 'Defleksi balik · F > ṁv';
    }
  } else if (mode === 'rocket') {
    pageTitle = 'Roket dan momentum buang (Moving CV)';
    pageSubtitle = 'Gas buang meninggalkan Control Volume bergerak (model 1D vertikal ideal tanpa drag dan gravitasi); bandingkan pengamatan dari acuan roket dan acuan tanah';
    if (rocketBurnout) {
      regimeDot = 'bg-accent';
      regimeLabel = 'Propelan habis — meluncur';
    } else if (rocketMdotEff > 0.05) {
      regimeDot = 'bg-pos';
      regimeLabel = 'Berakselerasi';
    } else if (rocketVel > 0.05) {
      regimeDot = 'bg-amberTone';
      regimeLabel = 'Mesin mati — meluncur';
    } else {
      regimeDot = 'bg-inkMuted';
      regimeLabel = 'Diam';
    }
  } else if (mode === 'planetary') {
    pageTitle = 'Hubungan roda gigi planet (Planetary Gear)';
    pageSubtitle = 'Turunkan rasio kecepatan dari trik Patrick Petri: tahan arm diam lalu ubah ke kecepatan relatif untuk kombinasi input, output, dan pengunci mana pun';
    if (Math.abs(planetary.omegaIn) < 0.5) {
      regimeDot = 'bg-inkMuted';
      regimeLabel = 'Berhenti · $\\omega_{\\text{in}} = 0$';
    } else if (planetary.lock === 'arm') {
      regimeDot = 'bg-amberTone';
      regimeLabel = `Reverse · rasio ${planetary.ratio.toFixed(2).replace('.', ',')}×`;
    } else if (planetary.lock === 'ring') {
      regimeDot = 'bg-pos';
      regimeLabel = `Reduksi · torsi ${planetary.torqueMult.toFixed(1).replace('.', ',')}×`;
    } else {
      regimeDot = 'bg-accent';
      regimeLabel = `Overdrive · rasio ${planetary.ratio.toFixed(2).replace('.', ',')}×`;
    }
  } else if (mode === 'screw') {
    pageTitle = 'Mekanisme ulir & aliran daya (Lead Screw)';
    pageSubtitle = 'Ubah gerak putar (torsi) menjadi gaya dorong lurus lewat lead ($l$); amati rugi gesekan ulir, regangan elastis poros, dan syarat self-locking';
    if (screw.pApplied < 0.05) {
      regimeDot = 'bg-inkMuted';
      regimeLabel = 'Diam · tanpa torsi/putaran';
    } else if (screw.selfLocking) {
      regimeDot = 'bg-amberTone';
      regimeLabel = `Self-locking · rugi ${screw.lossPct}%`;
    } else if (screw.lossPct === 0 && screw.stretchPct === 0) {
      regimeDot = 'bg-pos';
      regimeLabel = 'Ideal · η = 100%';
    } else {
      regimeDot = 'bg-accent';
      regimeLabel = `Non-self-lock · η = ${Math.round(screw.effPct)}%`;
    }
  } else {
    if (pumpSubMode === 'ex2') {
      pageTitle = 'Pompa, motor, & silinder (Contoh II)';
      pageSubtitle = 'Kontinuitas debit volumetrik dan neraca daya dua keluaran (poros motor dan batang piston) untuk mencari kecepatan ω_m dan torsi motor T_m';
      if (pumpEx2.pIn < 0.05) {
        regimeDot = 'bg-inkMuted';
        regimeLabel = 'Tanpa daya masuk · P_in = 0';
      } else if (pumpEx2.pMotor < 0) {
        regimeDot = 'bg-neg';
        regimeLabel = 'T_m < 0 · beban silinder > P_in';
      } else if (pumpEx2.lossPct > 0) {
        regimeDot = 'bg-amberTone';
        regimeLabel = `Ada rugi daya · ${pumpEx2.lossPct}% ke reservoir`;
      } else {
        regimeDot = 'bg-pos';
        regimeLabel = 'Ideal · P_in ≈ P_motor + P_cyl';
      }
    } else if (pumpSubMode === 'ex3') {
      pageTitle = 'Pompa, motor, & silinder dengan gauge p₁–p₅ (Contoh III)';
      pageSubtitle = 'Pilih Control Surface lokal pada pompa, motor, katup, dan silinder untuk menghitung T_p, ω_m, T_m, rugi katup, serta sisa tekanan balik';
      if (pumpEx3.omegaRpm < 0.5) {
        regimeDot = 'bg-inkMuted';
        regimeLabel = 'Pompa diam · Q = 0';
      } else if (pumpEx3.dpValve > 0.05) {
        regimeDot = 'bg-neg';
        regimeLabel = `Rugi katup · Δp_v = ${pumpEx3.dpValve.toFixed(1).replace('.', ',')} psi`;
      } else if (Math.abs(pumpEx3.dpResidual) > 0.05) {
        regimeDot = 'bg-amberTone';
        regimeLabel = `Sisa p₅ − p₁ = ${pumpEx3.dpResidual.toFixed(1).replace('.', ',')} psi`;
      } else {
        regimeDot = 'bg-pos';
        regimeLabel = 'Loop tertutup · neraca lengkap';
      }
    } else {
      pageTitle = 'Pompa & silinder hidrolik (Power Balance)';
      pageSubtitle = 'Lacak daya masuk lewat poros pompa dan daya keluar lewat batang piston yang melintasi batas sistem untuk menghitung gaya serta kecepatan piston';
      if (pump.pIn < 0.05) {
        regimeDot = 'bg-inkMuted';
        regimeLabel = 'Tanpa daya masuk · P_in = 0';
      } else if (!pump.hasForce) {
        regimeDot = 'bg-neg';
        regimeLabel = 'Δp = 0 · F_cyl = 0 lbf';
      } else if (pump.dp < 0) {
        regimeDot = 'bg-neg';
        regimeLabel = 'Tekanan balik (p₃ < p₄) · mundur';
      } else if (pump.lossPct > 0) {
        regimeDot = 'bg-amberTone';
        regimeLabel = `Ada rugi daya · ${pump.lossPct}% ke reservoir`;
      } else {
        regimeDot = 'bg-pos';
        regimeLabel = 'Ideal · P_in ≈ P_out';
      }
    }
  }

  return {
    mOutEff, rateEff, pIn, pOut, fPlate, eqMass, cosTheta, sinTheta,
    hyd, elbow, pump, pumpEx2, pumpEx3, planetary, screw,
    rocketMass, rocketVel, rocketBurnTime, rocketBurnout, rocketMdotEff,
    rocketThrust, rocketAccel, rocketVGasGround, rocketPropRemain, rocketPropFrac,
    fluidObj, concept,
    pageTitle, pageSubtitle, regimeDot, regimeLabel,
  };
}
