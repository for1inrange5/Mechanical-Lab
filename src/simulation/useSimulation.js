import { useCallback, useEffect, useRef, useState } from 'react';
import { fmt1 } from '../lib/format.js';
import { applyChartMode, createHistoryChart } from './chart.js';
import { drawGrid } from './draw.js';
import { createHistory, createParticles, createSimState, HISTORY_LENGTH, INITIAL_TELEMETRY } from './initial.js';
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
  const [vIn, setVIn] = useState(2.0);
  const [vOut, setVOut] = useState(8.0);
  const [pistonVel, setPistonVel] = useState(0.4);
  const [hydBoundary, setHydBoundary] = useState('pipe');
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

  // Mirror React controls into mutable simRef for 60fps loop
  useEffect(() => {
    const s = simRef.current;
    s.mode = mode; s.running = running; s.mIn = mIn; s.mOut = mOut;
    s.vIn = vIn; s.vOut = vOut; s.pistonVel = pistonVel; s.hydBoundary = hydBoundary;
    s.fluid = fluid; s.showCS = showCS; s.showParticles = showParticles;
    s.showLabels = showLabels; s.focus = focus;
  }, [mode, running, mIn, mOut, vIn, vOut, pistonVel, hydBoundary, fluid, showCS, showParticles, showLabels, focus]);

  const seedHistory = useCallback((m, mi, mo, vi, vo) => {
    const isNoz = m === 'nozzle';
    const outEff = (m === 'hydraulic' || m === 'nozzle') ? mi : mo;
    const a = isNoz ? mi * vi : mi;
    const b = isNoz ? mi * vo : outEff;
    const c = isNoz ? mi * (vo - vi) : (m === 'hydraulic' ? 0 : mi - mo);
    const h = historyRef.current;
    for (let i = 0; i < HISTORY_LENGTH; i++) {
      h.labels[i] = i === HISTORY_LENGTH - 1 ? fmt1(simRef.current.time) + 's' : '';
      h.a[i] = Number(a.toFixed(2));
      h.b[i] = Number(b.toFixed(2));
      h.c[i] = Number(c.toFixed(2));
    }
    if (chartObjRef.current) chartObjRef.current.update();
  }, []);

  const switchScenario = useCallback((nextMode) => {
    setMode(nextMode);
    const s = simRef.current;
    s.overflowing = false; s.empty = false; s.hoverTarget = null;
    setInspectInfo(null);
    if (nextMode === 'tank') {
      s.mStored = 45.0; setMIn(6.0); setMOut(4.0); seedHistory('tank', 6.0, 4.0, vIn, vOut);
    } else if (nextMode === 'hydraulic') {
      s.mStored = 18.0; setMIn(6.0); seedHistory('hydraulic', 6.0, 6.0, vIn, vOut);
    } else if (nextMode === 'moving') {
      s.mStored = 32.0; s.pistonPos = 0.45; setMIn(5.0); setMOut(5.0); setPistonVel(0.4);
      seedHistory('moving', 5.0, 5.0, vIn, vOut);
    } else {
      setMIn(5.0); setVIn(2.0); setVOut(8.0); seedHistory('nozzle', 5.0, 5.0, 2.0, 8.0);
    }
  }, [seedHistory, vIn, vOut]);

  const handleReset = useCallback(() => {
    const s = simRef.current;
    s.time = 0; s.overflowing = false; s.empty = false; s.chartTickAccum = 0;
    s.hoverTarget = null; setInspectInfo(null);
    if (mode === 'tank') { s.mStored = 45.0; setMIn(6.0); setMOut(4.0); seedHistory('tank', 6.0, 4.0, vIn, vOut); }
    else if (mode === 'hydraulic') { s.mStored = 18.0; setMIn(6.0); seedHistory('hydraulic', 6.0, 6.0, vIn, vOut); }
    else if (mode === 'moving') { s.mStored = 32.0; s.pistonPos = 0.45; setMIn(5.0); setMOut(5.0); setPistonVel(0.4); seedHistory('moving', 5.0, 5.0, vIn, vOut); }
    else { setMIn(5.0); setVIn(2.0); setVOut(8.0); seedHistory('nozzle', 5.0, 5.0, 2.0, 8.0); }
  }, [mode, seedHistory, vIn, vOut]);

  // Keyboard shortcuts (Space, R)
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') { e.preventDefault(); setRunning((r) => !r); }
      else if (e.key === 'r' || e.key === 'R') handleReset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleReset]);

  // Initialize Chart.js once
  useEffect(() => {
    if (!chartCanvasRef.current) return;
    const chart = createHistoryChart(chartCanvasRef.current, historyRef.current);
    chartObjRef.current = chart;
    return () => { chart.destroy(); chartObjRef.current = null; };
  }, []);

  // Update Chart.js config when switching mode
  useEffect(() => {
    if (!chartObjRef.current) return;
    applyChartMode(chartObjRef.current, mode);
  }, [mode]);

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
        setTelemetry({
          time: s.time,
          mStored: s.mStored,
          pistonPos: s.pistonPos,
          overflowing: s.overflowing,
          empty: s.empty,
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', resize); };
  }, []);

  // Hover detection on canvas
  const onCanvasMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const b = simRef.current.csRect, pad = 12;
    const nearEdge =
      ((Math.abs(mx - b.x) < pad || Math.abs(mx - (b.x + b.w)) < pad) && my >= b.y - pad && my <= b.y + b.h + pad) ||
      ((Math.abs(my - b.y) < pad || Math.abs(my - (b.y + b.h)) < pad) && mx >= b.x - pad && mx <= b.x + b.w + pad);
    const inside = mx > b.x + pad && mx < b.x + b.w - pad && my > b.y + pad && my < b.y + b.h - pad;

    if (nearEdge && showCS) {
      simRef.current.hoverTarget = 'cs';
      setInspectInfo({
        title: 'Control Surface (CS)',
        body: mode === 'nozzle'
          ? 'Batas imajiner yang membungkus nosel tempat kita mengukur momentum masuk dan keluar.'
          : 'Permukaan tertutup imajiner yang membungkus CV untuk memantau aliran massa.',
      });
    } else if (inside) {
      simRef.current.hoverTarget = 'cv';
      setInspectInfo({
        title: 'Control Volume (CV)',
        body: mode === 'nozzle'
          ? 'Ruang di dalam nosel yang mempercepat fluida dari kecepatan masuk ke kecepatan jet.'
          : 'Wilayah ruang tempat kita menghitung massa tersimpan dan laju perubahannya.',
      });
    } else {
      simRef.current.hoverTarget = null;
      setInspectInfo(null);
    }
  }, [mode, showCS]);

  const onCanvasLeave = useCallback(() => {
    simRef.current.hoverTarget = null;
    setInspectInfo(null);
  }, []);

  return {
    mode, running, setRunning,
    mIn, setMIn, mOut, setMOut, vIn, setVIn, vOut, setVOut,
    pistonVel, setPistonVel, hydBoundary, setHydBoundary,
    fluid, setFluid, showCS, setShowCS, showParticles, setShowParticles,
    showLabels, setShowLabels, focus, setFocus,
    telemetry, inspectInfo,
    canvasRef, chartCanvasRef,
    onCanvasMove, onCanvasLeave,
    switchScenario, handleReset,
  };
}
