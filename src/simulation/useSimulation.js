import { useCallback, useEffect, useRef, useState } from 'react';
import { fmt1 } from '../lib/format.js';
import { applyChartMode, createHistoryChart } from './chart.js';
import { drawGrid } from './draw.js';
import { resolveInspect } from './inspect.js';
import { createHistory, createParticles, createSimState, HISTORY_LENGTH, HYDRAULIC_DEFAULTS, INITIAL_TELEMETRY, JET_ELBOW_DEFAULTS, PLANETARY_DEFAULTS, PLANETARY_PRESETS, PUMP_DEFAULTS, PUMP_EX2_DEFAULTS, PUMP_EX2_PRESETS, PUMP_EX3_DEFAULTS, PUMP_EX3_PRESETS, PUMP_PRESETS, ROCKET_DEFAULTS, ROCKET_PRESETS, SCREW_DEFAULTS, SCREW_PRESETS } from './initial.js';
import { computeElbowMomentum, computeHydraulicBalance, computePlanetary, computePumpGaugesPower, computePumpMotorPower, computePumpPower, computeScrewPower } from './derive.js';
import { stepPhysics } from './physics.js';
import { drawScene } from './scenes.js';

/**
 * Seluruh state dan efek simulasi VirtMech-Lab:
 * - kontrol React (mode, slider, toggle) yang dicerminkan ke simRef,
 * - loop 60fps (fisika + render Canvas + telemetry 10fps),
 * - grafik riwayat Chart.js,
 * - aksi skenario (switch, reset) dan pintasan keyboard.
 */
export function useSimulation() {
  const [mode, setMode] = useState('tank');
  const [running, setRunning] = useState(true);
  const [mIn, setMIn] = useState(6.0);
  const [mOut, setMOut] = useState(4.0);
  const [vJet, setVJet] = useState(10.0);
  const [jetAngle, setJetAngle] = useState(90);
  const [jetSubMode, setJetSubModeState] = useState(JET_ELBOW_DEFAULTS.subMode);
  const [elbowVIn, setElbowVIn] = useState(JET_ELBOW_DEFAULTS.vIn);
  const [elbowVOut, setElbowVOut] = useState(JET_ELBOW_DEFAULTS.vOut);
  const [elbowAngle, setElbowAngle] = useState(JET_ELBOW_DEFAULTS.angle);
  const [pistonVel, setPistonVel] = useState(0.4);
  const [hydBoundary, setHydBoundary] = useState(HYDRAULIC_DEFAULTS.boundary);
  const [hydFrontBias, setHydFrontBias] = useState(HYDRAULIC_DEFAULTS.frontBias);
  const [hydLeak, setHydLeakState] = useState(HYDRAULIC_DEFAULTS.leak);
  const [hydAirBubble, setHydAirBubbleState] = useState(HYDRAULIC_DEFAULTS.airBubble);
  const [rocketM0, setRocketM0State] = useState(ROCKET_DEFAULTS.m0);
  const [rocketMDry, setRocketMDryState] = useState(ROCKET_DEFAULTS.mDry);
  const [rocketMdot, setRocketMdot] = useState(ROCKET_DEFAULTS.mDot);
  const [rocketVe, setRocketVe] = useState(ROCKET_DEFAULTS.ve);
  const [rocketFrame, setRocketFrame] = useState(ROCKET_DEFAULTS.frame);
  const [pumpTorque, setPumpTorque] = useState(PUMP_DEFAULTS.torque);
  const [pumpOmegaRpm, setPumpOmegaRpm] = useState(PUMP_DEFAULTS.omegaRpm);
  const [pumpP3, setPumpP3] = useState(PUMP_DEFAULTS.p3);
  const [pumpP4, setPumpP4] = useState(PUMP_DEFAULTS.p4);
  const [pumpArea, setPumpArea] = useState(PUMP_DEFAULTS.area);
  const [pumpLossPct, setPumpLossPct] = useState(PUMP_DEFAULTS.lossPct);
  const [pumpSubMode, setPumpSubModeState] = useState('ex1');
  const [pumpDp, setPumpDp] = useState(PUMP_EX2_DEFAULTS.dp);
  const [pumpDm, setPumpDm] = useState(PUMP_EX2_DEFAULTS.dm);
  const [pumpP1, setPumpP1] = useState(PUMP_EX3_DEFAULTS.p1);
  const [pumpP2, setPumpP2] = useState(PUMP_EX3_DEFAULTS.p2);
  const [pumpP5, setPumpP5] = useState(PUMP_EX3_DEFAULTS.p5);
  const [planetNs, setPlanetNsState] = useState(PLANETARY_DEFAULTS.ns);
  const [planetNr, setPlanetNrState] = useState(PLANETARY_DEFAULTS.nr);
  const [planetOmegaIn, setPlanetOmegaIn] = useState(PLANETARY_DEFAULTS.omegaIn);
  const [planetTorqueIn, setPlanetTorqueIn] = useState(PLANETARY_DEFAULTS.torqueIn);
  const [planetLock, setPlanetLock] = useState(PLANETARY_DEFAULTS.lock);
  const [planetFrame, setPlanetFrame] = useState(PLANETARY_DEFAULTS.frame);
  const [screwLeadMm, setScrewLeadMm] = useState(SCREW_DEFAULTS.leadMm);
  const [screwTorque, setScrewTorque] = useState(SCREW_DEFAULTS.torque);
  const [screwOmega, setScrewOmega] = useState(SCREW_DEFAULTS.omega);
  const [screwLossPct, setScrewLossPct] = useState(SCREW_DEFAULTS.lossPct);
  const [screwStretchPct, setScrewStretchPct] = useState(SCREW_DEFAULTS.stretchPct);
  const [fluid, setFluid] = useState('water');
  const [showCS, setShowCS] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [focus, setFocus] = useState('both');
  const [inspectInfo, setInspectInfo] = useState(null);

  // Live simulation telemetry synced at ~10fps to React state
  const [telemetry, setTelemetry] = useState(INITIAL_TELEMETRY);

  const simRef = useRef(null);
  if (!simRef.current) simRef.current = createSimState();
  const particlesRef = useRef(null);
  if (!particlesRef.current) particlesRef.current = createParticles();
  const historyRef = useRef(null);
  if (!historyRef.current) historyRef.current = createHistory();

  const canvasRef = useRef(null);
  const chartCanvasRef = useRef(null);
  const chartObjRef = useRef(null);
  const hoverKeyRef = useRef(null);
  const lastPointerRef = useRef(null);

  const clearInspect = useCallback(() => {
    hoverKeyRef.current = null;
    lastPointerRef.current = null;
    simRef.current.hoverTarget = null;
    simRef.current.hoverId = null;
    setInspectInfo(null);
  }, []);

  const applyInspectAt = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const s = simRef.current;
    const mx = (clientX - rect.left) * ((s.viewW || rect.width) / rect.width);
    const my = (clientY - rect.top) * ((s.viewH || rect.height) / rect.height);
    const hit = resolveInspect(s, mx, my);
    const nextId = hit ? hit.id : null;
    const nextKey = hit ? `${hit.id}|${hit.title}|${hit.body}` : null;
    if (hoverKeyRef.current === nextKey) return;
    hoverKeyRef.current = nextKey;
    s.hoverId = nextId;
    s.hoverTarget = hit ? (hit.highlight || hit.id) : null;
    setInspectInfo(hit ? { title: hit.title, body: hit.body } : null);
  }, []);

  // Ketuk/klik di luar kanvas juga menutup tooltip inspeksi.
  useEffect(() => {
    const onDocPointerDown = (e) => {
      if (!canvasRef.current?.contains(e.target)) clearInspect();
    };
    document.addEventListener('pointerdown', onDocPointerDown);
    return () => document.removeEventListener('pointerdown', onDocPointerDown);
  }, [clearInspect]);

  // Mirror React controls into mutable simRef for 60fps loop
  useEffect(() => {
    const s = simRef.current;
    s.mode = mode; s.running = running; s.mIn = mIn; s.mOut = mOut;
    s.vJet = vJet; s.jetAngle = jetAngle; s.pistonVel = pistonVel;
    s.jetSubMode = jetSubMode; s.elbowVIn = elbowVIn; s.elbowVOut = elbowVOut; s.elbowAngle = elbowAngle;
    s.hydBoundary = hydBoundary; s.hydFrontBias = hydFrontBias;
    s.hydLeak = hydLeak; s.hydAirBubble = hydAirBubble;
    s.rocketM0 = rocketM0; s.rocketMDry = rocketMDry; s.rocketMdot = rocketMdot;
    s.rocketVe = rocketVe; s.rocketFrame = rocketFrame;
    s.pumpTorque = pumpTorque; s.pumpOmegaRpm = pumpOmegaRpm;
    s.pumpP3 = pumpP3; s.pumpP4 = pumpP4; s.pumpArea = pumpArea; s.pumpLossPct = pumpLossPct;
    s.pumpSubMode = pumpSubMode; s.pumpDp = pumpDp; s.pumpDm = pumpDm;
    s.pumpP1 = pumpP1; s.pumpP2 = pumpP2; s.pumpP5 = pumpP5;
    s.planetNs = planetNs; s.planetNr = planetNr; s.planetOmegaIn = planetOmegaIn;
    s.planetTorqueIn = planetTorqueIn; s.planetLock = planetLock; s.planetFrame = planetFrame;
    s.screwLeadMm = screwLeadMm; s.screwTorque = screwTorque; s.screwOmega = screwOmega;
    s.screwLossPct = screwLossPct; s.screwStretchPct = screwStretchPct;
    s.fluid = fluid; s.showCS = showCS; s.showParticles = showParticles;
    s.showLabels = showLabels; s.focus = focus;
  }, [mode, running, mIn, mOut, vJet, jetAngle, jetSubMode, elbowVIn, elbowVOut, elbowAngle, pistonVel, hydBoundary, hydFrontBias, hydLeak, hydAirBubble, rocketM0, rocketMDry, rocketMdot, rocketVe, rocketFrame, pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct, pumpSubMode, pumpDp, pumpDm, pumpP1, pumpP2, pumpP5, planetNs, planetNr, planetOmegaIn, planetTorqueIn, planetLock, planetFrame, screwLeadMm, screwTorque, screwOmega, screwLossPct, screwStretchPct, fluid, showCS, showParticles, showLabels, focus]);

  const syncTelemetry = useCallback((s) => {
    setTelemetry({
      time: s.time,
      mStored: s.mStored,
      pistonPos: s.pistonPos,
      overflowing: s.overflowing,
      empty: s.empty,
      rocketMass: s.rocketMass,
      rocketVel: s.rocketVel,
      rocketAlt: s.rocketAlt,
      rocketBurnTime: s.rocketBurnTime,
      rocketBurnout: s.rocketBurnout,
      hydBubbleMass: s.hydBubbleMass,
      hydBubbleRate: s.hydBubbleRate,
    });
  }, []);

  const setHydLeak = useCallback((nextVal) => {
    const s = simRef.current;
    const next = typeof nextVal === 'function' ? nextVal(s.hydLeak) : Boolean(nextVal);
    s.hydLeak = next;
    setHydLeakState(next);
    if (s.hydAirBubble) {
      const mLeak = next ? s.mIn * HYDRAULIC_DEFAULTS.leakFrac : 0;
      s.hydBubbleRate = Math.min(Math.max(0, s.mIn - mLeak), s.hydBubbleRate);
    }
    syncTelemetry(s);
  }, [syncTelemetry]);

  const setHydAirBubble = useCallback((nextVal) => {
    const s = simRef.current;
    const next = typeof nextVal === 'function' ? nextVal(s.hydAirBubble) : Boolean(nextVal);
    s.hydAirBubble = next;
    setHydAirBubbleState(next);
    s.hydBubbleMass = 0;
    if (next) {
      const mLeak = s.hydLeak ? s.mIn * HYDRAULIC_DEFAULTS.leakFrac : 0;
      const targetBubble = Math.min(10.0, s.mIn * 1.2);
      s.hydBubbleRate = Math.max(0, Math.min(Math.max(0, s.mIn - mLeak), targetBubble / 3.5));
    } else {
      s.hydBubbleRate = 0;
    }
    s.mStored = HYDRAULIC_DEFAULTS.baseMass + s.hydBubbleMass;
    syncTelemetry(s);
  }, [syncTelemetry]);

  const seedHistory = useCallback((m, mi, mo, vj, ang, rState = null) => {
    const h = historyRef.current;
    let a; let b; let c;
    if (m === 'rocket' && rState) {
      const mDotEff = (!rState.burnout && rState.mDot > 0.05) ? rState.mDot : 0;
      a = mDotEff * rState.ve;
      b = rState.vel;
      c = rState.mass;
    } else if (m === 'hydraulic') {
      const s = simRef.current;
      const hyd = computeHydraulicBalance({
        mIn: mi,
        hydFrontBias: s.hydFrontBias,
        hydLeak: s.hydLeak,
        hydAirBubble: s.hydAirBubble,
        hydBubbleMass: s.hydBubbleMass,
        hydBubbleRate: s.hydBubbleRate,
      });
      a = mi;
      b = hyd.wheelsTotal;
      c = hyd.imbalance;
    } else if (m === 'planetary') {
      const s = simRef.current;
      const pg = computePlanetary({
        planetNs: s.planetNs, planetNr: s.planetNr,
        planetOmegaIn: s.planetOmegaIn, planetTorqueIn: s.planetTorqueIn,
        planetLock: s.planetLock,
      });
      a = pg.omegaS; b = pg.omegaR; c = pg.omegaA;
    } else if (m === 'screw') {
      const s = simRef.current;
      const sc = computeScrewPower({
        screwLeadMm: s.screwLeadMm, screwTorque: s.screwTorque,
        screwOmega: s.screwOmega, screwLossPct: s.screwLossPct,
        screwStretchPct: s.screwStretchPct,
      });
      a = sc.pApplied; b = sc.pExert; c = sc.pLoss;
    } else if (m === 'pump') {
      const s = simRef.current;
      if (s.pumpSubMode === 'ex3') {
        const pm = computePumpGaugesPower({
          pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpOmegaRpm: s.pumpOmegaRpm,
          pumpP1: s.pumpP1, pumpP2: s.pumpP2, pumpP3: s.pumpP3,
          pumpP4: s.pumpP4, pumpP5: s.pumpP5, pumpArea: s.pumpArea,
        });
        a = pm.pIn; b = pm.pMotor; c = pm.pCyl;
      } else if (s.pumpSubMode === 'ex2') {
        const pm = computePumpMotorPower({
          pumpDp: s.pumpDp, pumpDm: s.pumpDm, pumpTorque: s.pumpTorque,
          pumpOmegaRpm: s.pumpOmegaRpm, pumpP3: s.pumpP3, pumpP4: s.pumpP4,
          pumpArea: s.pumpArea, pumpLossPct: s.pumpLossPct,
        });
        a = pm.pIn; b = pm.pMotor; c = pm.pCyl;
      } else {
        const pm = computePumpPower({
          pumpTorque: s.pumpTorque,
          pumpOmegaRpm: s.pumpOmegaRpm,
          pumpP3: s.pumpP3,
          pumpP4: s.pumpP4,
          pumpArea: s.pumpArea,
          pumpLossPct: s.pumpLossPct,
        });
        a = pm.pIn;
        b = pm.pOut;
        c = pm.pLoss;
      }
    } else if (m === 'jet' && simRef.current.jetSubMode === 'elbow') {
      const s = simRef.current;
      const el = computeElbowMomentum({
        mIn: mi, elbowVIn: s.elbowVIn, elbowVOut: s.elbowVOut, elbowAngle: s.elbowAngle,
      });
      a = el.fx;
      b = el.fy;
      c = el.fMag;
    } else {
      const isJet = m === 'jet';
      const cosT = Math.cos((ang * Math.PI) / 180);
      const outEff = isJet ? mi : mo;
      a = isJet ? mi * vj : mi;
      b = isJet ? mi * vj * cosT : outEff;
      c = isJet ? mi * vj * (1 - cosT) : (mi - mo);
    }
    for (let i = 0; i < HISTORY_LENGTH; i++) {
      h.labels[i] = i === HISTORY_LENGTH - 1 ? fmt1(simRef.current.time) + 's' : '';
      h.a[i] = Number(a.toFixed(2));
      h.b[i] = Number(b.toFixed(2));
      h.c[i] = Number(c.toFixed(2));
    }
    if (chartObjRef.current) chartObjRef.current.update();
  }, []);

  const resetRocketRun = useCallback((m0, mDry, mDot, ve) => {
    const s = simRef.current;
    s.time = 0;
    s.chartTickAccum = 0;
    s.rocketM0 = m0;
    s.rocketMDry = mDry;
    s.rocketMdot = mDot;
    s.rocketVe = ve;
    s.rocketMass = m0;
    s.rocketVel = 0;
    s.rocketAlt = 0;
    s.rocketScroll = 0;
    s.rocketBurnTime = 0;
    s.rocketBurnout = false;
    seedHistory('rocket', mIn, mOut, vJet, jetAngle, { mDot, ve, vel: 0, mass: m0, burnout: false });
    syncTelemetry(s);
  }, [jetAngle, mIn, mOut, seedHistory, syncTelemetry, vJet]);

  const setRocketM0 = useCallback((raw) => {
    const s = simRef.current;
    const minM0 = s.rocketMDry + 1;
    const nextM0 = Number.isFinite(raw) ? Math.max(minM0, Math.min(150, raw)) : s.rocketM0;
    setRocketM0State(nextM0);
    resetRocketRun(nextM0, s.rocketMDry, s.rocketMdot, s.rocketVe);
  }, [resetRocketRun]);

  const setRocketMDry = useCallback((raw) => {
    const s = simRef.current;
    const maxDry = Math.max(5, s.rocketM0 - 1);
    const nextDry = Number.isFinite(raw) ? Math.max(5, Math.min(maxDry, raw)) : s.rocketMDry;
    setRocketMDryState(nextDry);
    s.rocketMDry = nextDry;
    if (s.rocketMass < nextDry) s.rocketMass = nextDry;
    s.rocketBurnout = s.rocketMass <= nextDry + 1e-6;
    syncTelemetry(s);
  }, [syncTelemetry]);

  const setJetSubMode = useCallback((nextSub) => {
    const sub = nextSub === 'elbow' ? 'elbow' : 'plate';
    const s = simRef.current;
    s.jetSubMode = sub;
    setJetSubModeState(sub);
    clearInspect();
    if (sub === 'elbow') {
      s.elbowVIn = JET_ELBOW_DEFAULTS.vIn;
      s.elbowVOut = JET_ELBOW_DEFAULTS.vOut;
      s.elbowAngle = JET_ELBOW_DEFAULTS.angle;
      setMIn(JET_ELBOW_DEFAULTS.mIn);
      setElbowVIn(JET_ELBOW_DEFAULTS.vIn);
      setElbowVOut(JET_ELBOW_DEFAULTS.vOut);
      setElbowAngle(JET_ELBOW_DEFAULTS.angle);
      seedHistory('jet', JET_ELBOW_DEFAULTS.mIn, JET_ELBOW_DEFAULTS.mIn, vJet, jetAngle);
    } else {
      setMIn(5.0);
      setVJet(10.0);
      setJetAngle(90);
      seedHistory('jet', 5.0, 5.0, 10.0, 90);
    }
  }, [clearInspect, jetAngle, seedHistory, vJet]);

  const applyRocketPreset = useCallback((presetKey) => {
    const preset = ROCKET_PRESETS[presetKey];
    if (!preset) return;
    setRocketM0State(preset.m0);
    setRocketMDryState(preset.mDry);
    setRocketMdot(preset.mDot);
    setRocketVe(preset.ve);
    resetRocketRun(preset.m0, preset.mDry, preset.mDot, preset.ve);
  }, [resetRocketRun]);

  const applyPumpPreset = useCallback((presetKey) => {
    const s = simRef.current;
    const sub = s.pumpSubMode;
    if (sub === 'ex2') {
      const preset = PUMP_EX2_PRESETS[presetKey];
      if (!preset) return;
      s.pumpDp = preset.dp; s.pumpDm = preset.dm; s.pumpTorque = preset.torque;
      s.pumpOmegaRpm = preset.omegaRpm; s.pumpP3 = preset.p3; s.pumpP4 = preset.p4;
      s.pumpArea = preset.area; s.pumpLossPct = preset.lossPct; s.pumpPistonPos = 0.28;
      setPumpDp(preset.dp); setPumpDm(preset.dm); setPumpTorque(preset.torque);
      setPumpOmegaRpm(preset.omegaRpm); setPumpP3(preset.p3); setPumpP4(preset.p4);
      setPumpArea(preset.area); setPumpLossPct(preset.lossPct);
    } else if (sub === 'ex3') {
      const preset = PUMP_EX3_PRESETS[presetKey];
      if (!preset) return;
      s.pumpDp = preset.dp; s.pumpDm = preset.dm; s.pumpOmegaRpm = preset.omegaRpm;
      s.pumpP1 = preset.p1; s.pumpP2 = preset.p2; s.pumpP3 = preset.p3;
      s.pumpP4 = preset.p4; s.pumpP5 = preset.p5; s.pumpArea = preset.area; s.pumpPistonPos = 0.28;
      setPumpDp(preset.dp); setPumpDm(preset.dm); setPumpOmegaRpm(preset.omegaRpm);
      setPumpP1(preset.p1); setPumpP2(preset.p2); setPumpP3(preset.p3);
      setPumpP4(preset.p4); setPumpP5(preset.p5); setPumpArea(preset.area);
    } else {
      const preset = PUMP_PRESETS[presetKey];
      if (!preset) return;
      s.pumpTorque = preset.torque;
      s.pumpOmegaRpm = preset.omegaRpm;
      s.pumpP3 = preset.p3;
      s.pumpP4 = preset.p4;
      s.pumpArea = preset.area;
      s.pumpLossPct = preset.lossPct;
      s.pumpPistonPos = 0.28;
      setPumpTorque(preset.torque);
      setPumpOmegaRpm(preset.omegaRpm);
      setPumpP3(preset.p3);
      setPumpP4(preset.p4);
      setPumpArea(preset.area);
      setPumpLossPct(preset.lossPct);
    }
    seedHistory('pump', mIn, mOut, vJet, jetAngle);
  }, [jetAngle, mIn, mOut, seedHistory, vJet]);

  const setPumpSubMode = useCallback((nextSub) => {
    const sub = nextSub === 'ex2' || nextSub === 'ex3' ? nextSub : 'ex1';
    const s = simRef.current;
    s.pumpSubMode = sub;
    s.pumpShaftAngle = 0;
    s.pumpMotorAngle = 0;
    setPumpSubModeState(sub);
    clearInspect();
    applyPumpPreset('mit');
  }, [applyPumpPreset, clearInspect]);

  const setPlanetNs = useCallback((raw) => {
    const nextNs = Math.max(12, Math.min(40, Math.round(raw / 2) * 2));
    setPlanetNsState(nextNs);
    simRef.current.planetNs = nextNs;
    if (simRef.current.planetNr < nextNs + 16) {
      const minNr = Math.min(100, nextNs + 16);
      setPlanetNrState(minNr);
      simRef.current.planetNr = minNr;
    }
  }, []);

  const setPlanetNr = useCallback((raw) => {
    const minNr = simRef.current.planetNs + 16;
    const nextNr = Math.max(minNr, Math.min(100, Math.round(raw / 2) * 2));
    setPlanetNrState(nextNr);
    simRef.current.planetNr = nextNr;
  }, []);

  const applyPlanetaryPreset = useCallback((presetKey) => {
    const preset = PLANETARY_PRESETS[presetKey];
    if (!preset) return;
    const s = simRef.current;
    s.planetNs = preset.ns; s.planetNr = preset.nr;
    s.planetOmegaIn = preset.omegaIn; s.planetTorqueIn = preset.torqueIn;
    s.planetLock = preset.lock;
    setPlanetNsState(preset.ns); setPlanetNrState(preset.nr);
    setPlanetOmegaIn(preset.omegaIn); setPlanetTorqueIn(preset.torqueIn);
    setPlanetLock(preset.lock);
    seedHistory('planetary', mIn, mOut, vJet, jetAngle);
  }, [jetAngle, mIn, mOut, seedHistory, vJet]);

  const applyScrewPreset = useCallback((presetKey) => {
    const preset = SCREW_PRESETS[presetKey];
    if (!preset) return;
    const s = simRef.current;
    s.screwLeadMm = preset.leadMm; s.screwTorque = preset.torque;
    s.screwOmega = preset.omega; s.screwLossPct = preset.lossPct;
    s.screwStretchPct = preset.stretchPct; s.screwStroke = 0.35;
    setScrewLeadMm(preset.leadMm); setScrewTorque(preset.torque);
    setScrewOmega(preset.omega); setScrewLossPct(preset.lossPct);
    setScrewStretchPct(preset.stretchPct);
    seedHistory('screw', mIn, mOut, vJet, jetAngle);
  }, [jetAngle, mIn, mOut, seedHistory, vJet]);

  const switchScenario = useCallback((nextMode) => {
    setMode(nextMode);
    const s = simRef.current;
    s.overflowing = false; s.empty = false;
    clearInspect();
    if (nextMode === 'tank') {
      s.mStored = 45.0; setMIn(6.0); setMOut(4.0); seedHistory('tank', 6.0, 4.0, vJet, jetAngle);
    } else if (nextMode === 'hydraulic') {
      s.mStored = HYDRAULIC_DEFAULTS.baseMass;
      s.hydBoundary = HYDRAULIC_DEFAULTS.boundary;
      s.hydFrontBias = HYDRAULIC_DEFAULTS.frontBias;
      s.hydLeak = HYDRAULIC_DEFAULTS.leak;
      s.hydAirBubble = HYDRAULIC_DEFAULTS.airBubble;
      s.hydBubbleMass = 0;
      s.hydBubbleRate = 0;
      setHydBoundary(HYDRAULIC_DEFAULTS.boundary);
      setHydFrontBias(HYDRAULIC_DEFAULTS.frontBias);
      setHydLeakState(HYDRAULIC_DEFAULTS.leak);
      setHydAirBubbleState(HYDRAULIC_DEFAULTS.airBubble);
      setMIn(HYDRAULIC_DEFAULTS.mIn);
      seedHistory('hydraulic', HYDRAULIC_DEFAULTS.mIn, HYDRAULIC_DEFAULTS.mIn, vJet, jetAngle);
      syncTelemetry(s);
    } else if (nextMode === 'moving') {
      s.mStored = 32.0; s.pistonPos = 0.45; setMIn(5.0); setMOut(5.0); setPistonVel(0.4);
      seedHistory('moving', 5.0, 5.0, vJet, jetAngle);
    } else if (nextMode === 'rocket') {
      setRocketM0State(ROCKET_DEFAULTS.m0);
      setRocketMDryState(ROCKET_DEFAULTS.mDry);
      setRocketMdot(ROCKET_DEFAULTS.mDot);
      setRocketVe(ROCKET_DEFAULTS.ve);
      setRocketFrame(ROCKET_DEFAULTS.frame);
      s.rocketFrame = ROCKET_DEFAULTS.frame;
      resetRocketRun(ROCKET_DEFAULTS.m0, ROCKET_DEFAULTS.mDry, ROCKET_DEFAULTS.mDot, ROCKET_DEFAULTS.ve);
    } else if (nextMode === 'pump') {
      s.pumpSubMode = 'ex1';
      setPumpSubModeState('ex1');
      applyPumpPreset('mit');
      s.pumpShaftAngle = 0;
      s.pumpMotorAngle = 0;
    } else if (nextMode === 'planetary') {
      s.planetFrame = PLANETARY_DEFAULTS.frame;
      setPlanetFrame(PLANETARY_DEFAULTS.frame);
      s.planetAngleSun = 0; s.planetAngleArm = 0; s.planetAngleRing = 0; s.planetAngleSpin = 0;
      applyPlanetaryPreset('caseB');
    } else if (nextMode === 'screw') {
      s.screwPhase = 0;
      applyScrewPreset('real');
    } else {
      s.jetSubMode = 'plate';
      setJetSubModeState('plate');
      setMIn(5.0); setVJet(10.0); setJetAngle(90); seedHistory('jet', 5.0, 5.0, 10.0, 90);
    }
  }, [applyPlanetaryPreset, applyPumpPreset, applyScrewPreset, clearInspect, resetRocketRun, seedHistory, syncTelemetry, vJet, jetAngle]);

  const handleReset = useCallback(() => {
    const s = simRef.current;
    s.time = 0; s.overflowing = false; s.empty = false; s.chartTickAccum = 0;
    clearInspect();
    if (mode === 'tank') { s.mStored = 45.0; setMIn(6.0); setMOut(4.0); seedHistory('tank', 6.0, 4.0, vJet, jetAngle); }
    else if (mode === 'hydraulic') {
      s.mStored = HYDRAULIC_DEFAULTS.baseMass;
      s.hydBoundary = HYDRAULIC_DEFAULTS.boundary;
      s.hydFrontBias = HYDRAULIC_DEFAULTS.frontBias;
      s.hydLeak = HYDRAULIC_DEFAULTS.leak;
      s.hydAirBubble = HYDRAULIC_DEFAULTS.airBubble;
      s.hydBubbleMass = 0;
      s.hydBubbleRate = 0;
      setHydBoundary(HYDRAULIC_DEFAULTS.boundary);
      setHydFrontBias(HYDRAULIC_DEFAULTS.frontBias);
      setHydLeakState(HYDRAULIC_DEFAULTS.leak);
      setHydAirBubbleState(HYDRAULIC_DEFAULTS.airBubble);
      setMIn(HYDRAULIC_DEFAULTS.mIn);
      seedHistory('hydraulic', HYDRAULIC_DEFAULTS.mIn, HYDRAULIC_DEFAULTS.mIn, vJet, jetAngle);
      syncTelemetry(s);
    }
    else if (mode === 'moving') { s.mStored = 32.0; s.pistonPos = 0.45; setMIn(5.0); setMOut(5.0); setPistonVel(0.4); seedHistory('moving', 5.0, 5.0, vJet, jetAngle); }
    else if (mode === 'rocket') {
      setRocketM0State(ROCKET_DEFAULTS.m0);
      setRocketMDryState(ROCKET_DEFAULTS.mDry);
      setRocketMdot(ROCKET_DEFAULTS.mDot);
      setRocketVe(ROCKET_DEFAULTS.ve);
      setRocketFrame(ROCKET_DEFAULTS.frame);
      s.rocketFrame = ROCKET_DEFAULTS.frame;
      resetRocketRun(ROCKET_DEFAULTS.m0, ROCKET_DEFAULTS.mDry, ROCKET_DEFAULTS.mDot, ROCKET_DEFAULTS.ve);
    }
    else if (mode === 'pump') {
      applyPumpPreset('mit');
      s.pumpShaftAngle = 0;
      s.pumpMotorAngle = 0;
    }
    else if (mode === 'planetary') {
      s.planetFrame = PLANETARY_DEFAULTS.frame;
      setPlanetFrame(PLANETARY_DEFAULTS.frame);
      s.planetAngleSun = 0; s.planetAngleArm = 0; s.planetAngleRing = 0; s.planetAngleSpin = 0;
      applyPlanetaryPreset('caseB');
    }
    else if (mode === 'screw') {
      s.screwPhase = 0;
      applyScrewPreset('real');
    }
    else if (mode === 'jet' && jetSubMode === 'elbow') {
      s.elbowVIn = JET_ELBOW_DEFAULTS.vIn;
      s.elbowVOut = JET_ELBOW_DEFAULTS.vOut;
      s.elbowAngle = JET_ELBOW_DEFAULTS.angle;
      setMIn(JET_ELBOW_DEFAULTS.mIn);
      setElbowVIn(JET_ELBOW_DEFAULTS.vIn);
      setElbowVOut(JET_ELBOW_DEFAULTS.vOut);
      setElbowAngle(JET_ELBOW_DEFAULTS.angle);
      seedHistory('jet', JET_ELBOW_DEFAULTS.mIn, JET_ELBOW_DEFAULTS.mIn, vJet, jetAngle);
    }
    else { setMIn(5.0); setVJet(10.0); setJetAngle(90); seedHistory('jet', 5.0, 5.0, 10.0, 90); }
  }, [applyPlanetaryPreset, applyPumpPreset, applyScrewPreset, clearInspect, jetSubMode, mode, resetRocketRun, seedHistory, syncTelemetry, vJet, jetAngle]);

  // Keyboard shortcuts (Space, R) — jangan membajak kontrol interaktif atau shortcut browser.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      const isEditable = target instanceof Element && Boolean(
        target.closest('input, select, textarea, [contenteditable="true"], [contenteditable=""]')
      );
      if (e.code === 'Space') {
        const isInteractive = target instanceof Element && (
          isEditable || Boolean(target.closest('button, a[href], [role="switch"], [role="tab"]'))
        );
        if (isInteractive) return;
        e.preventDefault();
        setRunning((r) => !r);
      } else if ((e.key === 'r' || e.key === 'R') && !isEditable) {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleReset]);

  // Segarkan tooltip jika kontrol berubah saat kursor diam di atas komponen (mis. batas CS / sudut jet / toggle label).
  useEffect(() => {
    if (!lastPointerRef.current) return;
    const raf = requestAnimationFrame(() => {
      if (!lastPointerRef.current) return;
      applyInspectAt(lastPointerRef.current.clientX, lastPointerRef.current.clientY);
    });
    return () => cancelAnimationFrame(raf);
  }, [applyInspectAt, mode, jetSubMode, elbowAngle, elbowVIn, elbowVOut, hydBoundary, hydFrontBias, hydLeak, hydAirBubble, rocketFrame, rocketMdot, rocketVe, pumpSubMode, pumpDp, pumpDm, pumpP1, pumpP2, pumpP5, pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct, planetNs, planetNr, planetOmegaIn, planetTorqueIn, planetLock, planetFrame, screwLeadMm, screwTorque, screwOmega, screwLossPct, screwStretchPct, showCS, showLabels, mIn, mOut, jetAngle, telemetry.empty, telemetry.overflowing, telemetry.rocketBurnout]);

  // Initialize Chart.js once
  useEffect(() => {
    if (!chartCanvasRef.current) return;
    const chart = createHistoryChart(chartCanvasRef.current, historyRef.current);
    chartObjRef.current = chart;
    return () => { chart.destroy(); chartObjRef.current = null; };
  }, []);

  // Update Chart.js config when switching mode or sub-mode
  useEffect(() => {
    if (!chartObjRef.current) return;
    applyChartMode(chartObjRef.current, mode, jetSubMode, pumpSubMode);
  }, [mode, jetSubMode, pumpSubMode]);

  // Main 60fps Simulation & Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let viewW = 800, viewH = 380;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = Math.max(280, rect.width);
      viewH = Math.max(260, rect.height);
      simRef.current.viewW = viewW;
      simRef.current.viewH = viewH;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTs = performance.now();
    let uiAccum = 0;

    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const s = simRef.current;
      const parts = particlesRef.current;

      // Step physics
      if (s.running) {
        stepPhysics(s, dt, parts, historyRef.current, chartObjRef.current, setPistonVel);
      }

      // Render canvas
      drawGrid(ctx, viewW, viewH);
      drawScene(ctx, s, parts, viewW, viewH);

      uiAccum += dt;
      if (uiAccum >= 0.1) {
        uiAccum = 0;
        syncTelemetry(s);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', resize); };
  }, [syncTelemetry]);

  // Inspeksi anotasi kanvas: cari hotspot dari drawScene terakhir (klik/hover/tap).
  const onCanvasMove = useCallback((e) => {
    lastPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
    applyInspectAt(e.clientX, e.clientY);
  }, [applyInspectAt]);

  const onCanvasLeave = useCallback(() => {
    clearInspect();
  }, [clearInspect]);

  return {
    mode, running, setRunning,
    mIn, setMIn, mOut, setMOut, vJet, setVJet, jetAngle, setJetAngle,
    jetSubMode, setJetSubMode, elbowVIn, setElbowVIn, elbowVOut, setElbowVOut, elbowAngle, setElbowAngle,
    pistonVel, setPistonVel,
    hydBoundary, setHydBoundary, hydFrontBias, setHydFrontBias,
    hydLeak, setHydLeak, hydAirBubble, setHydAirBubble,
    rocketM0, setRocketM0, rocketMDry, setRocketMDry,
    rocketMdot, setRocketMdot, rocketVe, setRocketVe,
    rocketFrame, setRocketFrame, applyRocketPreset,
    pumpTorque, setPumpTorque, pumpOmegaRpm, setPumpOmegaRpm,
    pumpP3, setPumpP3, pumpP4, setPumpP4, pumpArea, setPumpArea,
    pumpLossPct, setPumpLossPct, applyPumpPreset,
    pumpSubMode, setPumpSubMode, pumpDp, setPumpDp, pumpDm, setPumpDm,
    pumpP1, setPumpP1, pumpP2, setPumpP2, pumpP5, setPumpP5,
    planetNs, setPlanetNs, planetNr, setPlanetNr, planetOmegaIn, setPlanetOmegaIn,
    planetTorqueIn, setPlanetTorqueIn, planetLock, setPlanetLock,
    planetFrame, setPlanetFrame, applyPlanetaryPreset,
    screwLeadMm, setScrewLeadMm, screwTorque, setScrewTorque,
    screwOmega, setScrewOmega, screwLossPct, setScrewLossPct,
    screwStretchPct, setScrewStretchPct, applyScrewPreset,
    fluid, setFluid, showCS, setShowCS, showParticles, setShowParticles,
    showLabels, setShowLabels, focus, setFocus,
    telemetry, inspectInfo,
    canvasRef, chartCanvasRef,
    onCanvasMove, onCanvasLeave,
    switchScenario, handleReset,
  };
}
