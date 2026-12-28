// Langkah fisika per frame: neraca massa, gerak piston, partikel aliran, dan sampel grafik.
import { fmt1 } from '../lib/format.js';
import { computeElbowMomentum, computeHydraulicBalance, computePlanetary, computePumpGaugesPower, computePumpMotorPower, computePumpPower, computeScrewPower } from './derive.js';
import { HYDRAULIC_DEFAULTS } from './initial.js';

export function stepPhysics(s, dt, parts, history, chart, onPistonVelChange) {
  s.time += dt;
  if (s.mode === 'tank') {
    s.mStored += (s.mIn - s.mOut) * dt;
    if (s.mStored >= s.mMax) { s.mStored = s.mMax; s.overflowing = s.mIn > s.mOut; s.empty = false; }
    else if (s.mStored <= 0) { s.mStored = 0; s.empty = s.mOut > s.mIn; s.overflowing = false; }
    else { s.overflowing = false; s.empty = false; }
  } else if (s.mode === 'hydraulic') {
    const mLeak = s.hydLeak ? s.mIn * HYDRAULIC_DEFAULTS.leakFrac : 0;
    if (s.hydAirBubble) {
      const targetBubble = Math.min(10.0, s.mIn * 1.2);
      const tau = 3.5;
      const rawRate = (targetBubble - s.hydBubbleMass) / tau;
      const maxStore = Math.max(0, s.mIn - mLeak);
      const maxRelease = -s.hydBubbleMass / Math.max(dt, 0.016);
      s.hydBubbleRate = Math.max(maxRelease, Math.min(maxStore, rawRate));
      s.hydBubbleMass = Math.max(0, s.hydBubbleMass + s.hydBubbleRate * dt);
    } else {
      s.hydBubbleMass = 0;
      s.hydBubbleRate = 0;
    }
    s.mStored = HYDRAULIC_DEFAULTS.baseMass + s.hydBubbleMass;
  } else if (s.mode === 'moving') {
    s.mStored = Math.max(5, Math.min(100, s.mStored + (s.mIn - s.mOut) * dt));
    s.pistonPos += s.pistonVel * dt * 0.25;
    if (s.pistonPos >= 0.88) { s.pistonPos = 0.88; if (s.pistonVel > 0) { s.pistonVel = -s.pistonVel; onPistonVelChange(Number(s.pistonVel.toFixed(1))); } }
    else if (s.pistonPos <= 0.22) { s.pistonPos = 0.22; if (s.pistonVel < 0) { s.pistonVel = -s.pistonVel; onPistonVelChange(Number(s.pistonVel.toFixed(1))); } }
  } else if (s.mode === 'rocket') {
    const mAvail = Math.max(0, s.rocketMass - s.rocketMDry);
    const vPrev = s.rocketVel;
    if (mAvail > 1e-6 && s.rocketMdot > 0.05) {
      const dtBurn = Math.min(dt, mAvail / s.rocketMdot);
      const mNext = Math.max(s.rocketMDry, s.rocketMass - s.rocketMdot * dtBurn);
      // Integrasi eksak Tsiolkovsky per langkah: Δv = ve * ln(m / mNext),
      // setara dengan a = (ṁ * ve) / m(t) untuk gerak 1D vertikal ideal (tanpa drag & gravitasi).
      if (mNext > 0 && s.rocketMass > 0) {
        s.rocketVel += s.rocketVe * Math.log(s.rocketMass / mNext);
      }
      s.rocketMass = mNext;
      s.rocketBurnTime += dtBurn;
      s.rocketBurnout = s.rocketMass <= s.rocketMDry + 1e-6;
    } else {
      s.rocketMass = Math.max(s.rocketMDry, s.rocketMass);
      s.rocketBurnout = s.rocketMass <= s.rocketMDry + 1e-6;
    }
    s.rocketAlt += 0.5 * (vPrev + s.rocketVel) * dt;
    s.rocketScroll += s.rocketVel * dt * 2.2;
  } else if (s.mode === 'pump') {
    if (s.pumpSubMode === 'ex2' || s.pumpSubMode === 'ex3') {
      const isEx3 = s.pumpSubMode === 'ex3';
      const pm = isEx3
        ? computePumpGaugesPower({
          pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpOmegaRpm: s.pumpOmegaRpm,
          pumpP1: s.pumpP1, pumpP2: s.pumpP2, pumpP3: s.pumpP3,
          pumpP4: s.pumpP4, pumpP5: s.pumpP5, pumpArea: s.pumpArea,
        })
        : computePumpMotorPower({
          pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpTorque: s.pumpTorque,
          pumpOmegaRpm: s.pumpOmegaRpm, pumpP3: s.pumpP3, pumpP4: s.pumpP4,
          pumpArea: s.pumpArea, pumpLossPct: s.pumpLossPct,
        });
      if (pm.omegaRpm > 0.5) {
        const spinP = Math.min(8.5, 0.7 + (pm.omegaRpm / 200) * 2.8);
        const ratio = pm.dpDisp / Math.max(0.05, pm.dmDisp);
        s.pumpShaftAngle = (s.pumpShaftAngle + spinP * dt) % (Math.PI * 2);
        s.pumpMotorAngle = (s.pumpMotorAngle + spinP * ratio * dt) % (Math.PI * 2);
      }
      if (pm.vCyl > 1e-4) {
        const visSpeed = Math.min(0.45, 0.05 + Math.abs(pm.vCyl) * 0.55);
        s.pumpPistonPos += visSpeed * dt;
        if (s.pumpPistonPos > 0.82) s.pumpPistonPos = 0.16;
      }
    } else {
      const pm = computePumpPower({
        pumpTorque: s.pumpTorque,
        pumpOmegaRpm: s.pumpOmegaRpm,
        pumpP3: s.pumpP3,
        pumpP4: s.pumpP4,
        pumpArea: s.pumpArea,
        pumpLossPct: s.pumpLossPct,
      });
      // Skala visual agar putaran poros dan langkah piston terbaca tenang di layar 60fps
      // sementara angka fisika yang ditampilkan tetap persis sesuai persamaan.
      if (pm.omegaRpm > 0.5) {
        const spinRate = Math.min(8.5, 0.7 + (pm.omegaRpm / 200) * 2.8);
        s.pumpShaftAngle = (s.pumpShaftAngle + spinRate * dt) % (Math.PI * 2);
      }
      if (pm.hasForce && pm.pOut > 0.05 && pm.vCyl !== null) {
        const dir = pm.vCyl >= 0 ? 1 : -1;
        const visSpeed = Math.min(0.42, 0.055 + Math.abs(pm.vCyl) * 3.8);
        s.pumpPistonPos += dir * visSpeed * dt;
        if (s.pumpPistonPos > 0.82) s.pumpPistonPos = 0.16;
        else if (s.pumpPistonPos < 0.16) s.pumpPistonPos = 0.82;
      }
    }
  } else if (s.mode === 'planetary') {
    const pg = computePlanetary({
      planetNs: s.planetNs, planetNr: s.planetNr,
      planetOmegaIn: s.planetOmegaIn, planetTorqueIn: s.planetTorqueIn,
      planetLock: s.planetLock,
    });
    // Kecepatan visual diskalakan agar gigi terbaca halus (tanda + = CCW = sudut layar berkurang).
    const scale = 0.018;
    const isArmFrame = s.planetFrame === 'arm';
    const wS = isArmFrame ? pg.omegaSRel : pg.omegaS;
    const wA = isArmFrame ? 0 : pg.omegaA;
    const wR = isArmFrame ? pg.omegaRRel : pg.omegaR;
    const wP = isArmFrame ? pg.omegaPRel : pg.omegaP;
    s.planetAngleSun = (s.planetAngleSun - wS * scale * dt) % (Math.PI * 2);
    s.planetAngleArm = (s.planetAngleArm - wA * scale * dt) % (Math.PI * 2);
    s.planetAngleRing = (s.planetAngleRing - wR * scale * dt) % (Math.PI * 2);
    s.planetAngleSpin = (s.planetAngleSpin - wP * scale * dt) % (Math.PI * 2);
  } else if (s.mode === 'screw') {
    const sc = computeScrewPower({
      screwLeadMm: s.screwLeadMm, screwTorque: s.screwTorque,
      screwOmega: s.screwOmega, screwLossPct: s.screwLossPct,
      screwStretchPct: s.screwStretchPct,
    });
    if (sc.omega > 0.05) {
      const phaseRate = Math.min(4.2, sc.omega * 0.42);
      s.screwPhase = (s.screwPhase + phaseRate * dt) % 1;
      const strokeRate = Math.min(0.28, 0.04 + sc.vMmS * 0.012);
      s.screwStroke += strokeRate * dt;
      if (s.screwStroke > 0.85) s.screwStroke = 0.15;
    }
  }

  const hyd = s.mode === 'hydraulic'
    ? computeHydraulicBalance({
      mIn: s.mIn,
      hydFrontBias: s.hydFrontBias,
      hydLeak: s.hydLeak,
      hydAirBubble: s.hydAirBubble,
      hydBubbleMass: s.hydBubbleMass,
      hydBubbleRate: s.hydBubbleRate,
    })
    : null;
  const pumpState = s.mode === 'pump'
    ? (s.pumpSubMode === 'ex3'
      ? computePumpGaugesPower({
        pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpOmegaRpm: s.pumpOmegaRpm,
        pumpP1: s.pumpP1, pumpP2: s.pumpP2, pumpP3: s.pumpP3,
        pumpP4: s.pumpP4, pumpP5: s.pumpP5, pumpArea: s.pumpArea,
      })
      : s.pumpSubMode === 'ex2'
        ? computePumpMotorPower({
          pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpTorque: s.pumpTorque,
          pumpOmegaRpm: s.pumpOmegaRpm, pumpP3: s.pumpP3, pumpP4: s.pumpP4,
          pumpArea: s.pumpArea, pumpLossPct: s.pumpLossPct,
        })
        : computePumpPower({
          pumpTorque: s.pumpTorque,
          pumpOmegaRpm: s.pumpOmegaRpm,
          pumpP3: s.pumpP3,
          pumpP4: s.pumpP4,
          pumpArea: s.pumpArea,
          pumpLossPct: s.pumpLossPct,
        }))
    : null;
  const outEff = s.mode === 'hydraulic' ? hyd.wheelsTotal : s.mode === 'jet' ? s.mIn : (s.empty ? 0 : s.mOut);
  const sIn = s.mode === 'jet' ? (0.35 + (s.vJet / 20) * 1.45) : (0.25 + (s.mIn / 15) * 1.4);
  const sOut = 0.25 + (outEff / 15) * 1.4;
  const rocketMdotEff = (s.mode === 'rocket' && !s.rocketBurnout && s.rocketMdot > 0.05) ? s.rocketMdot : 0;
  const sRocket = 0.65 + (s.rocketVe / 80) * 1.45;
  const wheelRates = hyd ? [hyd.mFL, hyd.mFR, hyd.mBL, hyd.mBR] : null;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (s.mode === 'rocket') {
      if (rocketMdotEff > 0.05) {
        p.t += dt * sRocket;
        if (p.t > 1) p.t -= 1;
      }
    } else if (s.mode === 'pump') {
      const isEx2Or3 = s.pumpSubMode === 'ex2' || s.pumpSubMode === 'ex3';
      const hasValveLoss = s.pumpSubMode === 'ex3' ? pumpState.dpValve > 0.05 : pumpState.lossFrac > 0.005;
      if (i < 48) {
        const flowSp = isEx2Or3
          ? (pumpState.omegaRpm > 0.5 ? Math.min(1.4, 0.24 + (pumpState.qIn3S / 3.0) * 0.55) : 0)
          : ((pumpState.omegaRpm > 0.5 && pumpState.pIn > 0.05)
            ? Math.min(1.4, 0.24 + (pumpState.pOut / 240) * 0.65)
            : 0);
        p.t += dt * flowSp;
      } else if (hasValveLoss && pumpState.omegaRpm > 0.5) {
        const lossPower = s.pumpSubMode === 'ex3' ? pumpState.pValve : pumpState.pLoss;
        const lossSp = Math.min(1.4, 0.22 + (Math.max(0, lossPower) / 120) * 0.65);
        p.t += dt * lossSp;
      }
      if (p.t > 1) p.t -= 1;
    } else if (s.mode === 'jet') {
      if (s.jetSubMode === 'elbow') {
        const vLocal = p.t < 0.5 ? s.elbowVIn : s.elbowVOut;
        const sp = s.mIn > 0.05 ? (0.35 + (vLocal / 20) * 1.45) : 0;
        p.t += dt * sp;
      } else {
        p.t += dt * (s.mIn > 0.05 ? sIn : 0);
      }
      if (p.t > 1) p.t -= 1;
    } else if (s.mode === 'hydraulic') {
      if (i < 16) {
        p.t += dt * (s.mIn > 0.05 ? sIn : 0);
      } else if (i < 60) {
        const wRate = wheelRates[i % 4];
        p.t += dt * (wRate > 0.05 ? (0.22 + (wRate / 6) * 1.15) : 0);
      } else {
        p.t += dt * (hyd.leakRate > 0.05 ? (0.38 + (hyd.leakRate / 4) * 1.0) : 0);
      }
      if (p.t > 1) p.t -= 1;
    } else if (p.zone === 'in') {
      p.t += dt * (s.mIn > 0.05 ? sIn : 0); if (p.t > 1) p.t -= 1;
    } else if (p.zone === 'out') {
      p.t += dt * (outEff > 0.05 ? sOut : 0); if (p.t > 1) p.t -= 1;
    } else {
      const sw = 0.3 + (s.mIn + outEff) * 0.05;
      p.x += p.vx * dt * sw; p.y += p.vy * dt * sw;
      if (p.x < 0.05 || p.x > 0.95) p.vx *= -1;
      if (p.y < 0.08 || p.y > 0.92) p.vy *= -1;
      p.x = Math.max(0.05, Math.min(0.95, p.x)); p.y = Math.max(0.08, Math.min(0.92, p.y));
    }
  }

  s.chartTickAccum += dt;
  if (s.chartTickAccum >= 0.5) {
    s.chartTickAccum = 0;
    const h = history;
    const isJet = s.mode === 'jet';
    const cosT = Math.cos((s.jetAngle * Math.PI) / 180);
    const rate = s.mode === 'hydraulic' ? hyd.imbalance
      : isJet ? 0
        : ((s.overflowing && s.mIn > s.mOut) || (s.empty && s.mOut > s.mIn) ? 0 : s.mIn - s.mOut);
    h.labels.shift(); h.labels.push(fmt1(s.time) + 's');
    if (s.mode === 'rocket') {
      const rThrust = rocketMdotEff * s.rocketVe;
      h.a.shift(); h.a.push(Number(rThrust.toFixed(2)));
      h.b.shift(); h.b.push(Number(s.rocketVel.toFixed(2)));
      h.c.shift(); h.c.push(Number(s.rocketMass.toFixed(2)));
    } else if (s.mode === 'planetary') {
      const pg = computePlanetary({
        planetNs: s.planetNs, planetNr: s.planetNr,
        planetOmegaIn: s.planetOmegaIn, planetTorqueIn: s.planetTorqueIn,
        planetLock: s.planetLock,
      });
      h.a.shift(); h.a.push(Number(pg.omegaS.toFixed(2)));
      h.b.shift(); h.b.push(Number(pg.omegaR.toFixed(2)));
      h.c.shift(); h.c.push(Number(pg.omegaA.toFixed(2)));
    } else if (s.mode === 'screw') {
      const sc = computeScrewPower({
        screwLeadMm: s.screwLeadMm, screwTorque: s.screwTorque,
        screwOmega: s.screwOmega, screwLossPct: s.screwLossPct,
        screwStretchPct: s.screwStretchPct,
      });
      h.a.shift(); h.a.push(Number(sc.pApplied.toFixed(2)));
      h.b.shift(); h.b.push(Number(sc.pExert.toFixed(2)));
      h.c.shift(); h.c.push(Number(sc.pLoss.toFixed(2)));
    } else if (s.mode === 'pump') {
      if (s.pumpSubMode === 'ex2' || s.pumpSubMode === 'ex3') {
        h.a.shift(); h.a.push(Number(pumpState.pIn.toFixed(2)));
        h.b.shift(); h.b.push(Number(pumpState.pMotor.toFixed(2)));
        h.c.shift(); h.c.push(Number(pumpState.pCyl.toFixed(2)));
      } else {
        h.a.shift(); h.a.push(Number(pumpState.pIn.toFixed(2)));
        h.b.shift(); h.b.push(Number(pumpState.pOut.toFixed(2)));
        h.c.shift(); h.c.push(Number(pumpState.pLoss.toFixed(2)));
      }
    } else if (isJet && s.jetSubMode === 'elbow') {
      const el = computeElbowMomentum({
        mIn: s.mIn, elbowVIn: s.elbowVIn, elbowVOut: s.elbowVOut, elbowAngle: s.elbowAngle,
      });
      h.a.shift(); h.a.push(Number(el.fx.toFixed(2)));
      h.b.shift(); h.b.push(Number(el.fy.toFixed(2)));
      h.c.shift(); h.c.push(Number(el.fMag.toFixed(2)));
    } else {
      h.a.shift(); h.a.push(Number((isJet ? s.mIn * s.vJet : s.mIn).toFixed(2)));
      h.b.shift(); h.b.push(Number((isJet ? s.mIn * s.vJet * cosT : outEff).toFixed(2)));
      h.c.shift(); h.c.push(Number((isJet ? s.mIn * s.vJet * (1 - cosT) : rate).toFixed(2)));
    }
    if (chart) chart.update();
  }
}
