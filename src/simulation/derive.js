// Nilai turunan untuk ditampilkan di UI (KPI, judul halaman, status rezim).
import { CONCEPTS } from '../data/concepts.js';
import { FLUIDS } from '../data/fluids.js';

export function deriveScenario({ mode, mIn, mOut, vIn, vOut, pistonVel, telemetry, fluid }) {
  const mOutEff = (mode === 'hydraulic' || mode === 'nozzle') ? mIn : (telemetry.empty ? 0 : mOut);
  const rateEff = (mode === 'hydraulic' || mode === 'nozzle') ? 0
    : (telemetry.overflowing && mIn > mOut) || (telemetry.empty && mOut > mIn) ? 0 : (mIn - mOut);
  const pIn = mIn * vIn;
  const pOut = mIn * vOut;
  const fReak = mIn * (vOut - vIn);
  const fluidObj = FLUIDS[fluid];
  const concept = CONCEPTS[mode];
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
    pageTitle = 'Pipa rem hidrolik (Incompressible CV)';
    pageSubtitle = 'Fluida tak termampatkan di dalam pipa kaku membuat laju massa masuk dan keluar selalu sama setiap saat';
    regimeDot = 'bg-accent'; regimeLabel = 'Keadaan tunak · seimbang';
  } else if (mode === 'moving') {
    pageTitle = 'Silinder piston bergerak (Moving CV)';
    pageSubtitle = 'Batas atas Control Surface ikut bergerak mengikuti kepala piston sehingga volume CV berubah terhadap waktu';
    regimeDot = 'bg-accent';
    regimeLabel = pistonVel > 0.05 ? 'Ekspansi · V(t) membesar' : pistonVel < -0.05 ? 'Kompresi · V(t) mengecil' : 'Piston diam · volume tetap';
  } else {
    pageTitle = 'Nosel penyempit dan Momentum Flow';
    pageSubtitle = 'Percepatan aliran fluida melalui nosel mengubah aliran momentum konvektif dan menimbulkan gaya reaksi pada dudukan';
    regimeDot = 'bg-amberTone';
    regimeLabel = fReak > 0.05 ? 'Akselerasi jet · ada gaya dorong' : 'Kecepatan seragam · F = 0';
  }

  return {
    mOutEff, rateEff, pIn, pOut, fReak, fluidObj, concept,
    pageTitle, pageSubtitle, regimeDot, regimeLabel,
  };
}
