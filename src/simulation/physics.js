// Langkah fisika per frame: neraca massa, gerak piston, partikel aliran, dan sampel grafik.
import { fmt1 } from '../lib/format.js';

export function stepPhysics(s, dt, parts, history, chart, onPistonVelChange) {
  s.time += dt;
  if (s.mode === 'tank') {
    s.mStored += (s.mIn - s.mOut) * dt;
    if (s.mStored >= s.mMax) { s.mStored = s.mMax; s.overflowing = s.mIn > s.mOut; s.empty = false; }
    else if (s.mStored <= 0) { s.mStored = 0; s.empty = s.mOut > s.mIn; s.overflowing = false; }
    else { s.overflowing = false; s.empty = false; }
  } else if (s.mode === 'hydraulic') {
    s.mStored = 18.0;
  } else if (s.mode === 'moving') {
    s.mStored = Math.max(5, Math.min(100, s.mStored + (s.mIn - s.mOut) * dt));
    s.pistonPos += s.pistonVel * dt * 0.25;
    if (s.pistonPos >= 0.88) { s.pistonPos = 0.88; if (s.pistonVel > 0) { s.pistonVel = -s.pistonVel; onPistonVelChange(Number(s.pistonVel.toFixed(1))); } }
    else if (s.pistonPos <= 0.22) { s.pistonPos = 0.22; if (s.pistonVel < 0) { s.pistonVel = -s.pistonVel; onPistonVelChange(Number(s.pistonVel.toFixed(1))); } }
  }

  const outEff = (s.mode === 'hydraulic' || s.mode === 'nozzle') ? s.mIn : (s.empty ? 0 : s.mOut);
  const sIn = s.mode === 'nozzle' ? (0.18 + (s.vIn / 10) * 1.1) : (0.25 + (s.mIn / 15) * 1.4);
  const sOut = s.mode === 'nozzle' ? (0.25 + (s.vOut / 20) * 2.4) : (0.25 + (outEff / 15) * 1.4);
  for (const p of parts) {
    if (s.mode === 'nozzle') {
      const localSpeed = sIn + (sOut - sIn) * Math.pow(p.t, 1.5);
      p.t += dt * (s.mIn > 0.05 ? localSpeed : 0);
      if (p.t > 1) p.t -= 1;
    } else if (s.mode === 'hydraulic' || p.zone === 'in') {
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
    const isNoz = s.mode === 'nozzle';
    const rate = (s.mode === 'hydraulic' || isNoz) ? 0 : ((s.overflowing && s.mIn > s.mOut) || (s.empty && s.mOut > s.mIn) ? 0 : s.mIn - s.mOut);
    h.labels.shift(); h.labels.push(fmt1(s.time) + 's');
    h.a.shift(); h.a.push(Number((isNoz ? s.mIn * s.vIn : s.mIn).toFixed(2)));
    h.b.shift(); h.b.push(Number((isNoz ? s.mIn * s.vOut : outEff).toFixed(2)));
    h.c.shift(); h.c.push(Number((isNoz ? s.mIn * (s.vOut - s.vIn) : rate).toFixed(2)));
    if (chart) chart.update();
  }
}
