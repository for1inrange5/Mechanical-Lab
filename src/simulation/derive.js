// Nilai turunan untuk ditampilkan di UI (KPI, judul halaman, status rezim).
import { CONCEPTS } from '../data/concepts.js';
import { FLUIDS } from '../data/fluids.js';
import { CALC_DEFAULTS, computeCalculusState } from './calculus.js';
import { HYDRAULIC_DEFAULTS, JET_ELBOW_DEFAULTS, ROCKET_DEFAULTS } from './initial.js';

export const GRAVITY = 9.81;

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
  calcSubMode = CALC_DEFAULTS.subMode,
  calcCurve = CALC_DEFAULTS.curve,
  calcDt = CALC_DEFAULTS.dt,
  calcN = CALC_DEFAULTS.n,
  calcK = CALC_DEFAULTS.k,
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
  const calc = computeCalculusState({
    calcSubMode,
    calcCurve,
    calcT: telemetry.calcT,
    calcDt,
    calcN,
    calcK,
  });
  const concept = mode === 'calculus'
    ? (calcSubMode === 'integral' ? CONCEPTS.calculusInt : CONCEPTS.calculusDeriv)
    : (mode === 'jet' && jetSubMode === 'elbow') ? CONCEPTS.elbow : CONCEPTS[mode];
  // Header + regime status
  let pageTitle = 'Tangki statis dan neraca massa';
  let pageSubtitle = 'Bandingkan ruang di dalam batas (Control Volume) dengan permukaan imajiner tempat fluida melintas (Control Surface)';
  let regimeDot = 'bg-pos', regimeLabel = 'Akumulasi · tak tunak';

  if (mode === 'calculus') {
    pageTitle = 'Kalkulus dari nol (Prasyarat)';
    pageSubtitle = 'Pahami arti fisik turunan (laju sesaat dm/dt) dan integral (akumulasi luas ∫ ṁ dt) yang dipakai di seluruh simulasi Control Volume dan Momentum Flow';
    if (calc.subMode === 'integral') {
      regimeDot = calc.intErr < 0.25 ? 'bg-pos' : 'bg-amberTone';
      regimeLabel = calc.intErr < 0.05
        ? `Riemann ≈ eksak · N = ${calc.n}`
        : `Aproksimasi luas · N = ${calc.n}`;
    } else if (Math.abs(calc.tangent) < 0.15) {
      regimeDot = 'bg-accent';
      regimeLabel = 'Titik datar · dm/dt ≈ 0';
    } else if (calc.tangent > 0) {
      regimeDot = 'bg-pos';
      regimeLabel = 'Kurva naik · dm/dt > 0';
    } else {
      regimeDot = 'bg-neg';
      regimeLabel = 'Kurva turun · dm/dt < 0';
    }
  } else if (mode === 'tank') {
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
  } else {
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
  }

  return {
    mOutEff, rateEff, pIn, pOut, fPlate, eqMass, cosTheta, sinTheta,
    hyd, elbow, calc,
    rocketMass, rocketVel, rocketBurnTime, rocketBurnout, rocketMdotEff,
    rocketThrust, rocketAccel, rocketVGasGround, rocketPropRemain, rocketPropFrac,
    fluidObj, concept,
    pageTitle, pageSubtitle, regimeDot, regimeLabel,
  };
}
