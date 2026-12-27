import { useCallback, useEffect, useRef, useState } from 'react';
import { fmt1 } from '../lib/format.js';
import { CALC_DEFAULTS, CALC_DT_MAX, CALC_DT_MIN, CALC_K_MAX, CALC_K_MIN, CALC_N_MAX, CALC_N_MIN, CALC_T_DERIV_MAX, CALC_T_INT_MAX, CALC_T_INT_MIN, computeCalculusSeries, stepCalculusEase } from './calculus.js';
import { applyChartMode, createHistoryChart } from './chart.js';
import { drawGrid } from './draw.js';
import { resolveInspect } from './inspect.js';
import { createHistory, createParticles, createSimState, HISTORY_LENGTH, HYDRAULIC_DEFAULTS, INITIAL_TELEMETRY, JET_ELBOW_DEFAULTS, ROCKET_DEFAULTS, ROCKET_PRESETS } from './initial.js';
import { computeElbowMomentum, computeHydraulicBalance } from './derive.js';
import { stepPhysics } from './physics.js';
import { drawScene } from './scenes.js';

/**
 * Seluruh state dan efek simulasi Mechanical-Lab:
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
  const [calcSubMode, setCalcSubModeState] = useState(CALC_DEFAULTS.subMode);
  const [calcCurve, setCalcCurve] = useState(CALC_DEFAULTS.curve);
  const [calcDt, setCalcDt] = useState(CALC_DEFAULTS.dt);
  const [calcN, setCalcN] = useState(CALC_DEFAULTS.n);
  const [calcK, setCalcK] = useState(CALC_DEFAULTS.k);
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
    s.calcSubMode = calcSubMode; s.calcCurve = calcCurve;
    s.calcDt = calcDt; s.calcN = calcN; s.calcK = calcK;
    s.fluid = fluid; s.showCS = showCS; s.showParticles = showParticles;
    s.showLabels = showLabels; s.focus = focus;
  }, [mode, running, mIn, mOut, vJet, jetAngle, jetSubMode, elbowVIn, elbowVOut, elbowAngle, pistonVel, hydBoundary, hydFrontBias, hydLeak, hydAirBubble, rocketM0, rocketMDry, rocketMdot, rocketVe, rocketFrame, calcSubMode, calcCurve, calcDt, calcN, calcK, fluid, showCS, showParticles, showLabels, focus]);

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
      calcT: s.calcT,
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
    if (m === 'calculus') {
      const s = simRef.current;
      const series = computeCalculusSeries({
        calcSubMode: s.calcSubMode,
        calcCurve: s.calcCurve,
        calcT: s.calcT,
        calcK: s.calcK,
      }, HISTORY_LENGTH);
      for (let i = 0; i < HISTORY_LENGTH; i++) {
        h.labels[i] = series.labels[i];
        h.a[i] = series.a[i];
        h.b[i] = series.b[i];
        h.c[i] = series.c[i];
      }
      if (chartObjRef.current) chartObjRef.current.update();
      return;
    }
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

  const setCalcT = useCallback((raw) => {
    const s = simRef.current;
    const minT = s.calcSubMode === 'integral' ? CALC_T_INT_MIN : 0;
    const maxT = s.calcSubMode === 'integral' ? CALC_T_INT_MAX : CALC_T_DERIV_MAX;
    const nextT = Number.isFinite(raw) ? Math.max(minT, Math.min(maxT, raw)) : s.calcT;
    s.calcT = nextT;
    syncTelemetry(s);
  }, [syncTelemetry]);

  const setCalcSubMode = useCallback((nextSub) => {
    const sub = nextSub === 'integral' ? 'integral' : 'derivative';
    const s = simRef.current;
    s.calcSubMode = sub;
    s.calcT = sub === 'integral' ? CALC_DEFAULTS.tInt : CALC_DEFAULTS.t;
    setCalcSubModeState(sub);
    clearInspect();
    seedHistory('calculus', mIn, mOut, vJet, jetAngle);
    syncTelemetry(s);
  }, [clearInspect, jetAngle, mIn, mOut, seedHistory, syncTelemetry, vJet]);

  const applyCalcPreset = useCallback((preset) => {
    if (!preset) return;
    const s = simRef.current;
    const sub = preset.subMode === 'integral' ? 'integral' : 'derivative';
    const minT = sub === 'integral' ? CALC_T_INT_MIN : 0;
    const maxT = sub === 'integral' ? CALC_T_INT_MAX : CALC_T_DERIV_MAX;
    const nextT = Math.max(minT, Math.min(maxT, preset.t ?? (sub === 'integral' ? CALC_DEFAULTS.tInt : CALC_DEFAULTS.t)));
    const nextCurve = preset.curve || s.calcCurve;
    const nextDt = preset.dt !== undefined ? Math.max(CALC_DT_MIN, Math.min(CALC_DT_MAX, preset.dt)) : s.calcDt;
    const nextN = preset.n !== undefined ? Math.max(CALC_N_MIN, Math.min(CALC_N_MAX, Math.round(preset.n))) : s.calcN;
    const nextK = preset.k !== undefined ? Math.max(CALC_K_MIN, Math.min(CALC_K_MAX, preset.k)) : s.calcK;
    s.calcSubMode = sub;
    s.calcCurve = nextCurve;
    s.calcT = nextT;
    s.calcDt = nextDt;
    s.calcN = nextN;
    s.calcK = nextK;
    setCalcSubModeState(sub);
    setCalcCurve(nextCurve);
    setCalcDt(nextDt);
    setCalcN(nextN);
    setCalcK(nextK);
    clearInspect();
    seedHistory('calculus', mIn, mOut, vJet, jetAngle);
    syncTelemetry(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearInspect, jetAngle, mIn, mOut, seedHistory, syncTelemetry, vJet]);

  const switchScenario = useCallback((nextMode) => {
    setMode(nextMode);
    const s = simRef.current;
    s.overflowing = false; s.empty = false;
    clearInspect();
    if (nextMode === 'calculus') {
      s.calcSubMode = CALC_DEFAULTS.subMode;
      s.calcCurve = CALC_DEFAULTS.curve;
      s.calcT = CALC_DEFAULTS.t;
      s.calcDt = CALC_DEFAULTS.dt;
      s.calcN = CALC_DEFAULTS.n;
      s.calcK = CALC_DEFAULTS.k;
      s.calcDispT = CALC_DEFAULTS.t;
      s.calcDispDt = CALC_DEFAULTS.dt;
      s.calcDispK = CALC_DEFAULTS.k;
      setCalcSubModeState(CALC_DEFAULTS.subMode);
      setCalcCurve(CALC_DEFAULTS.curve);
      setCalcDt(CALC_DEFAULTS.dt);
      setCalcN(CALC_DEFAULTS.n);
      setCalcK(CALC_DEFAULTS.k);
      seedHistory('calculus', mIn, mOut, vJet, jetAngle);
      syncTelemetry(s);
    } else if (nextMode === 'tank') {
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
    } else {
      s.jetSubMode = 'plate';
      setJetSubModeState('plate');
      setMIn(5.0); setVJet(10.0); setJetAngle(90); seedHistory('jet', 5.0, 5.0, 10.0, 90);
    }
  }, [clearInspect, resetRocketRun, seedHistory, syncTelemetry, vJet, jetAngle]);

  const handleReset = useCallback(() => {
    const s = simRef.current;
    s.time = 0; s.overflowing = false; s.empty = false; s.chartTickAccum = 0;
    clearInspect();
    if (mode === 'calculus') {
      const nextT = calcSubMode === 'integral' ? CALC_DEFAULTS.tInt : CALC_DEFAULTS.t;
      s.calcCurve = CALC_DEFAULTS.curve;
      s.calcT = nextT;
      s.calcDt = CALC_DEFAULTS.dt;
      s.calcN = CALC_DEFAULTS.n;
      s.calcK = CALC_DEFAULTS.k;
      s.calcDispT = nextT;
      s.calcDispDt = CALC_DEFAULTS.dt;
      s.calcDispK = CALC_DEFAULTS.k;
      setCalcCurve(CALC_DEFAULTS.curve);
      setCalcDt(CALC_DEFAULTS.dt);
      setCalcN(CALC_DEFAULTS.n);
      setCalcK(CALC_DEFAULTS.k);
      seedHistory('calculus', mIn, mOut, vJet, jetAngle);
      syncTelemetry(s);
    }
    else if (mode === 'tank') { s.mStored = 45.0; setMIn(6.0); setMOut(4.0); seedHistory('tank', 6.0, 4.0, vJet, jetAngle); }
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
  }, [clearInspect, calcSubMode, jetSubMode, mode, resetRocketRun, seedHistory, syncTelemetry, vJet, jetAngle]);

  // Keyboard shortcuts (Space, R) — jangan membajak kontrol interaktif atau shortcut browser.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      const isEditable = target instanceof Element && Boolean(
        target.closest('input, select, textarea, [contenteditable="true"], [contenteditable=""]')
      );
      if (e.code === 'Space') {
        if (simRef.current.mode === 'calculus') return;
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
  }, [applyInspectAt, mode, calcSubMode, calcCurve, calcDt, calcN, calcK, telemetry.calcT, jetSubMode, elbowAngle, elbowVIn, elbowVOut, hydBoundary, hydFrontBias, hydLeak, hydAirBubble, rocketFrame, rocketMdot, rocketVe, showCS, showLabels, mIn, mOut, jetAngle, telemetry.empty, telemetry.overflowing, telemetry.rocketBurnout]);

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
    applyChartMode(chartObjRef.current, mode, jetSubMode, calcSubMode);
  }, [mode, jetSubMode, calcSubMode]);

  // Di mode teori kalkulus, perbarui grafik pasangan hanya saat pengguna mengubah parameter.
  useEffect(() => {
    if (mode !== 'calculus' || !chartObjRef.current) return;
    seedHistory('calculus', mIn, mOut, vJet, jetAngle);
  }, [mode, calcSubMode, calcCurve, calcK, telemetry.calcT, seedHistory, mIn, mOut, vJet, jetAngle]);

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

      // Step physics (khusus kalkulus: statis tanpa animasi otomatis, hanya easing tipis saat kontrol digeser)
      if (s.mode === 'calculus') {
        stepCalculusEase(s, dt);
      } else if (s.running) {
        stepPhysics(s, dt, parts, historyRef.current, chartObjRef.current, setPistonVel);
      }

      // Render canvas
      drawGrid(ctx, viewW, viewH);
      drawScene(ctx, s, parts, viewW, viewH);

      if (s.mode !== 'calculus') {
        uiAccum += dt;
        if (uiAccum >= 0.1) {
          uiAccum = 0;
          syncTelemetry(s);
        }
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
    calcSubMode, setCalcSubMode, calcCurve, setCalcCurve,
    calcDt, setCalcDt, calcN, setCalcN, calcK, setCalcK, setCalcT, applyCalcPreset,
    fluid, setFluid, showCS, setShowCS, showParticles, setShowParticles,
    showLabels, setShowLabels, focus, setFocus,
    telemetry, inspectInfo,
    canvasRef, chartCanvasRef,
    onCanvasMove, onCanvasLeave,
    switchScenario, handleReset,
  };
}
