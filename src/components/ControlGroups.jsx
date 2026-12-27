import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmt2, fmtSigned1 } from '../lib/format.js';
import { CALC_CURVES, CALC_DT_MAX, CALC_DT_MIN, CALC_K_MAX, CALC_K_MIN, CALC_N_MAX, CALC_N_MIN, CALC_T_DERIV_MAX, CALC_T_INT_MAX, CALC_T_INT_MIN } from '../simulation/calculus.js';
import { ROCKET_PRESETS } from '../simulation/initial.js';
import Tex from './Tex.jsx';

// Grup kontrol yang dipakai bersama oleh Sidebar desktop dan panel kontrol mobile.
export function ScenarioControls({ sim, mOutEff }) {
  const {
    mode, mIn, setMIn, mOut, setMOut, vJet, setVJet, jetAngle, setJetAngle,
    jetSubMode, setJetSubMode, elbowVIn, setElbowVIn, elbowVOut, setElbowVOut, elbowAngle, setElbowAngle,
    pistonVel, setPistonVel,
    hydBoundary, setHydBoundary, hydFrontBias, setHydFrontBias,
    hydLeak, setHydLeak, hydAirBubble, setHydAirBubble,
    rocketM0, setRocketM0, rocketMDry, setRocketMDry,
    rocketMdot, setRocketMdot, rocketVe, setRocketVe,
    rocketFrame, setRocketFrame, applyRocketPreset,
    calcSubMode, setCalcSubMode, calcCurve, setCalcCurve,
    calcDt, setCalcDt, calcN, setCalcN, calcK, setCalcK, setCalcT, telemetry,
  } = sim;
  const isCalcInt = calcSubMode === 'integral';
  const calcTMin = isCalcInt ? CALC_T_INT_MIN : 0;
  const calcTMax = isCalcInt ? CALC_T_INT_MAX : CALC_T_DERIV_MAX;
  const calcTVal = Math.max(calcTMin, Math.min(calcTMax, telemetry?.calcT ?? 0));

  return (
    <div className="flex flex-col gap-3.5">
      <div className="text-[12px] text-inkMuted px-1">
        {mode === 'calculus'
          ? (isCalcInt ? 'Parameter kalkulus (Integral)' : 'Parameter kalkulus (Turunan)')
          : mode === 'rocket'
            ? 'Parameter roket (1D vertikal ideal)'
            : mode === 'jet'
              ? (jetSubMode === 'elbow' ? 'Parameter belokan pipa (Momentum 2D)' : 'Parameter semburan jet (Momentum Flow)')
              : mode === 'hydraulic'
                ? 'Parameter pipa hidrolik'
                : mode === 'moving'
                  ? 'Parameter silinder piston'
                  : 'Parameter aliran massa'}
      </div>

      {mode === 'calculus' && (
        <>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            <button
              type="button"
              aria-pressed={!isCalcInt}
              onClick={() => setCalcSubMode('derivative')}
              className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${!isCalcInt ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
            >Turunan</button>
            <button
              type="button"
              aria-pressed={isCalcInt}
              onClick={() => setCalcSubMode('integral')}
              className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${isCalcInt ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
            >Integral</button>
          </div>

          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Bentuk kurva contoh</div>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.values(CALC_CURVES).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={calcCurve === c.id}
                  onClick={() => setCalcCurve(c.id)}
                  className={`surface-raised h-10 lg:h-7 px-1.5 text-[11.5px] ${calcCurve === c.id ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
                >{c.label}</button>
              ))}
            </div>
            <div className="text-[11.5px] font-mono text-inkMuted leading-snug">
              {CALC_CURVES[calcCurve]?.hint}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderCalcT" className="text-inkSecondary">
                {isCalcInt ? <>Batas atas <Tex math="t" /></> : <>Waktu evaluasi <Tex math="t" /></>}
              </label>
              <span className="font-mono text-accent tabular-nums">{fmt1(calcTVal)} s</span>
            </div>
            <input
              id="sliderCalcT"
              type="range"
              min={calcTMin}
              max={calcTMax}
              step="0.1"
              value={calcTVal}
              onChange={(e) => setCalcT(parseFloat(e.target.value))}
            />
          </div>

          {!isCalcInt ? (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="sliderCalcDt" className="text-inkSecondary">Lebar langkah <Tex math="\Delta t" /></label>
                <span className="font-mono text-amberTone tabular-nums">{fmt2(calcDt)} s</span>
              </div>
              <input
                id="sliderCalcDt"
                type="range"
                min={CALC_DT_MIN}
                max={CALC_DT_MAX}
                step="0.05"
                value={calcDt}
                onChange={(e) => setCalcDt(parseFloat(e.target.value))}
              />
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {[2.0, 0.5, 0.05].map((presetDt) => (
                  <button
                    key={presetDt}
                    type="button"
                    aria-pressed={Math.abs(calcDt - presetDt) < 0.01}
                    onClick={() => setCalcDt(presetDt)}
                    className={`btn-secondary h-10 lg:h-7 text-[11.5px] font-mono ${Math.abs(calcDt - presetDt) < 0.01 ? 'text-inkPrimary border-accent/50' : 'text-inkMuted'}`}
                  >Δt={presetDt === 0.05 ? '0,05' : fmt1(presetDt)}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="sliderCalcN" className="text-inkSecondary">Jumlah potongan <Tex math="N" /></label>
                <span className="font-mono text-amberTone tabular-nums">{calcN} balok</span>
              </div>
              <input
                id="sliderCalcN"
                type="range"
                min={CALC_N_MIN}
                max={CALC_N_MAX}
                step="1"
                value={calcN}
                onChange={(e) => setCalcN(parseInt(e.target.value, 10))}
              />
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                {[4, 12, 48].map((presetN) => (
                  <button
                    key={presetN}
                    type="button"
                    aria-pressed={calcN === presetN}
                    onClick={() => setCalcN(presetN)}
                    className={`btn-secondary h-10 lg:h-7 text-[11.5px] font-mono ${calcN === presetN ? 'text-inkPrimary border-accent/50' : 'text-inkMuted'}`}
                  >N={presetN}</button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderCalcK" className="text-inkSecondary">Skala laju <Tex math="k" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(calcK)}×</span>
            </div>
            <input
              id="sliderCalcK"
              type="range"
              min={CALC_K_MIN}
              max={CALC_K_MAX}
              step="0.1"
              value={calcK}
              onChange={(e) => setCalcK(parseFloat(e.target.value))}
            />
          </div>
          <div className="text-[11.5px] font-mono text-inkMuted px-1 leading-snug">
            {isCalcInt
              ? 'Naikkan N agar luas balok mendekati kurva eksak'
              : 'Kecilkan Δt → 0 agar garis sekan menempel di singgung'}
          </div>
        </>
      )}

      {mode === 'jet' && (
        <div className="grid grid-cols-2 gap-1.5 px-1">
          <button
            type="button"
            aria-pressed={jetSubMode === 'plate'}
            onClick={() => setJetSubMode('plate')}
            className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${jetSubMode === 'plate' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
          >Jet ke pelat</button>
          <button
            type="button"
            aria-pressed={jetSubMode === 'elbow'}
            onClick={() => setJetSubMode('elbow')}
            className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${jetSubMode === 'elbow' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
          >Belokan pipa</button>
        </div>
      )}

      {mode !== 'rocket' && mode !== 'calculus' && (
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="sliderIn" className="text-inkSecondary">
              {mode === 'jet' || mode === 'hydraulic' ? <>Debit <Tex math="\dot{m}" /></> : <>Masuk <Tex math="\dot{m}_{\text{in}}" /></>}
            </label>
            <span className="font-mono text-pos tabular-nums">{fmt1(mIn)} kg/s</span>
          </div>
          <input id="sliderIn" type="range" min="0" max="15" step="0.5" value={mIn} onChange={(e) => setMIn(parseFloat(e.target.value))} />
        </div>
      )}

      {mode === 'rocket' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketM0" className="text-inkSecondary">Massa awal <Tex math="m_0" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(rocketM0)} kg</span>
            </div>
            <input
              id="sliderRocketM0"
              type="range"
              min={rocketMDry + 1}
              max="150"
              step="1"
              value={rocketM0}
              onChange={(e) => setRocketM0(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketMDry" className="text-inkSecondary">Massa kering <Tex math="m_{\text{dry}}" /></label>
              <span className="font-mono text-inkPrimary tabular-nums">{fmt1(rocketMDry)} kg</span>
            </div>
            <input
              id="sliderRocketMDry"
              type="range"
              min="5"
              max={Math.max(5, rocketM0 - 1)}
              step="1"
              value={rocketMDry}
              onChange={(e) => setRocketMDry(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketMdot" className="text-inkSecondary">Laju buang <Tex math="\dot{m}" /></label>
              <span className="font-mono text-neg tabular-nums">{fmt1(rocketMdot)} kg/s</span>
            </div>
            <input
              id="sliderRocketMdot"
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={rocketMdot}
              onChange={(e) => setRocketMdot(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketVe" className="text-inkSecondary">Kecepatan gas <Tex math="v_e" /></label>
              <span className="font-mono text-amberTone tabular-nums">{fmt1(rocketVe)} m/s</span>
            </div>
            <input
              id="sliderRocketVe"
              type="range"
              min="5"
              max="80"
              step="1"
              value={rocketVe}
              onChange={(e) => setRocketVe(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[13px] text-inkSecondary">Kerangka acuan</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={rocketFrame === 'rocket'}
                onClick={() => setRocketFrame('rocket')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${rocketFrame === 'rocket' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Acuan roket</button>
              <button
                type="button"
                aria-pressed={rocketFrame === 'ground'}
                onClick={() => setRocketFrame('ground')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${rocketFrame === 'ground' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Acuan tanah</button>
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Preset roket</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => applyRocketPreset('light')}>{ROCKET_PRESETS.light.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => applyRocketPreset('heavy')}>{ROCKET_PRESETS.heavy.label}</button>
            </div>
          </div>
          <div className="text-[12px] font-mono text-inkMuted px-1 leading-snug">
            Gas buang ideal · tanpa drag &amp; gravitasi
          </div>
        </>
      )}

      {(mode === 'tank' || mode === 'moving') && (
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="sliderOut" className="text-inkSecondary">Keluar <Tex math="\dot{m}_{\text{out}}" /></label>
            <span className="font-mono text-neg tabular-nums">{fmt1(mOutEff)} kg/s</span>
          </div>
          <input id="sliderOut" type="range" min="0" max="15" step="0.5" value={mOut} onChange={(e) => setMOut(parseFloat(e.target.value))} />
        </div>
      )}

      {mode === 'jet' && jetSubMode === 'elbow' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderElbowVIn" className="text-inkSecondary">Kecepatan masuk <Tex math="v_{\text{in}}" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(elbowVIn)} m/s</span>
            </div>
            <input id="sliderElbowVIn" type="range" min="1" max="20" step="0.5" value={elbowVIn} onChange={(e) => setElbowVIn(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderElbowVOut" className="text-inkSecondary">Kecepatan keluar <Tex math="v_{\text{out}}" /></label>
              <span className="font-mono text-neg tabular-nums">{fmt1(elbowVOut)} m/s</span>
            </div>
            <input id="sliderElbowVOut" type="range" min="1" max="20" step="0.5" value={elbowVOut} onChange={(e) => setElbowVOut(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-inkSecondary">Sudut belok <Tex math="\theta" /></span>
              <span className="font-mono text-amberTone tabular-nums">{elbowAngle}°</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[45, 90, 135].map((ang) => (
                <button
                  key={ang}
                  type="button"
                  aria-pressed={elbowAngle === ang}
                  onClick={() => setElbowAngle(ang)}
                  className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${elbowAngle === ang ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
                >{ang}°</button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setElbowVIn(10.0); setElbowVOut(10.0); setElbowAngle(90); }}>Seragam (90°)</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setElbowVIn(8.0); setElbowVOut(16.0); setElbowAngle(90); }}>Mengecil (90°)</button>
            </div>
          </div>
          <div className="text-[11.5px] font-mono text-inkMuted px-1 leading-snug">
            +x kanan, +y atas · tekanan &amp; berat diabaikan
          </div>
        </>
      )}

      {mode === 'jet' && jetSubMode === 'plate' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderVJet" className="text-inkSecondary">Kecepatan jet <Tex math="v" /></label>
              <span className="font-mono text-amberTone tabular-nums">{fmt1(vJet)} m/s</span>
            </div>
            <input id="sliderVJet" type="range" min="1.0" max="20" step="0.5" value={vJet} onChange={(e) => setVJet(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderAngle" className="text-inkSecondary">Sudut belok <Tex math="\theta" /></label>
              <span className="font-mono text-amberTone tabular-nums">{jetAngle}°</span>
            </div>
            <input id="sliderAngle" type="range" min="0" max="180" step="5" value={jetAngle} onChange={(e) => setJetAngle(parseInt(e.target.value, 10))} />
            <div className="flex items-center justify-between text-[11px] font-mono text-inkMuted">
              <span>0° lolos</span>
              <span>90° pelat</span>
              <span>180° Pelton</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus nyata</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(2.0); setVJet(6.0); setJetAngle(90); }}>Selang</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(4.0); setVJet(15.0); setJetAngle(90); }}>Cuci jet</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setVJet(14.0); setJetAngle(180); }}>Pelton</button>
            </div>
          </div>
        </>
      )}

      {mode === 'moving' && (
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="sliderPiston" className="text-inkSecondary">Kecepatan piston <Tex math="v_p" /></label>
            <span className="font-mono text-accent tabular-nums">{fmtSigned1(pistonVel)} m/s</span>
          </div>
          <input id="sliderPiston" type="range" min="-1.2" max="1.2" step="0.1" value={pistonVel} onChange={(e) => setPistonVel(parseFloat(e.target.value))} />
        </div>
      )}

      {mode === 'hydraulic' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderHydBias" className="text-inkSecondary">Bias depan / belakang</label>
              <span className="font-mono text-accent tabular-nums">{hydFrontBias}/{100 - hydFrontBias}%</span>
            </div>
            <input
              id="sliderHydBias"
              type="range"
              min="40"
              max="80"
              step="5"
              value={hydFrontBias}
              onChange={(e) => setHydFrontBias(parseInt(e.target.value, 10))}
            />
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <button
                type="button"
                aria-pressed={hydFrontBias === 60}
                onClick={() => setHydFrontBias(60)}
                className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${hydFrontBias === 60 ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >60/40 (Standar)</button>
              <button
                type="button"
                aria-pressed={hydFrontBias === 50}
                onClick={() => setHydFrontBias(50)}
                className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${hydFrontBias === 50 ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >50/50 (Rata)</button>
            </div>
          </div>

          <div className="flex flex-col gap-2 px-1">
            <div className="text-[13px] text-inkSecondary">Letak batas CS</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={hydBoundary === 'pipe'}
                onClick={() => setHydBoundary('pipe')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${hydBoundary === 'pipe' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Pipa kaku</button>
              <button
                type="button"
                aria-pressed={hydBoundary === 'piston'}
                onClick={() => setHydBoundary('piston')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${hydBoundary === 'piston' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Ujung piston</button>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-1 pt-2 border-t hairline">
            <div className="text-[12px] text-inkMuted">Gangguan sistem (uji ≠ 0)</div>
            <button
              type="button"
              role="switch"
              aria-checked={hydLeak}
              onClick={() => setHydLeak((v) => !v)}
              className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
            >
              <span>Bocor (manifold, 25%)</span>
              <span aria-hidden="true" className="toggle-btn" />
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={hydAirBubble}
              onClick={() => setHydAirBubble((v) => !v)}
              className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
            >
              <span>Gelembung udara (kompresibel)</span>
              <span aria-hidden="true" className="toggle-btn" />
            </button>
            <div className="text-[11.5px] font-mono text-inkMuted leading-snug">
              {hydLeak && hydAirBubble
                ? 'Aktif: kebocoran + kompresi udara'
                : hydLeak
                  ? 'Aktif: ṁ_bocor keluar dari manifold'
                  : hydAirBubble
                    ? 'Aktif: d(ρV)/dt ≠ 0 (pedal empuk)'
                    : 'Normal: rapat & inkompresibel (d(ρV)/dt = 0)'}
            </div>
          </div>
        </>
      )}

      {mode === 'tank' && (
        <div className="flex flex-col gap-2 px-1">
          <div className="text-[12px] text-inkMuted">Kondisi cepat</div>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(9.0); setMOut(3.0); }}>Isi</button>
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(6.0); setMOut(6.0); }}>Tunak</button>
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(2.0); setMOut(8.0); }}>Kuras</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function FluidPicker({ fluid, setFluid, fluidObj }) {
  return (
    <div className="flex flex-col gap-2 px-1">
      <div className="text-[12px] text-inkMuted">Fluida kerja (<Tex math="\rho" />)</div>
      <div className="grid grid-cols-3 gap-1.5">
        {Object.entries(FLUIDS).map(([key, f]) => (
          <button
            key={key}
            type="button"
            aria-pressed={fluid === key}
            onClick={() => setFluid(key)}
            style={{ borderColor: fluid === key ? 'rgba(56,189,248,0.5)' : undefined, color: fluid === key ? '#ededed' : '#a1a1a6' }}
            className="btn-secondary h-10 lg:h-8 text-[12px]"
          >
            {f.name}
          </button>
        ))}
      </div>
      <div className="text-[12px] font-mono text-inkMuted tabular-nums">
        ρ = {fluidObj.rho.toLocaleString('id-ID')} kg/m³ · {fluidObj.note}
      </div>
    </div>
  );
}

export function LayerControls({ sim }) {
  const { mode, showCS, setShowCS, showParticles, setShowParticles, showLabels, setShowLabels, focus, setFocus } = sim;
  if (mode === 'calculus') {
    return (
      <div className="flex flex-col gap-3 px-1 pt-3 border-t hairline">
        <div className="text-[12px] text-inkMuted">Lapisan visual</div>
        <button
          type="button"
          role="switch"
          aria-checked={showLabels}
          onClick={() => setShowLabels((v) => !v)}
          className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
        >
          <span>Label grafik</span>
          <span aria-hidden="true" className="toggle-btn" />
        </button>
      </div>
    );
  }
  const toggles = [
    { label: 'Batas Control Surface', checked: showCS, onToggle: () => setShowCS((v) => !v) },
    { label: 'Partikel aliran', checked: showParticles, onToggle: () => setShowParticles((v) => !v) },
    { label: 'Label skema', checked: showLabels, onToggle: () => setShowLabels((v) => !v) },
  ];

  return (
    <div className="flex flex-col gap-3 px-1 pt-3 border-t hairline">
      <div className="text-[12px] text-inkMuted">Lapisan visual</div>
      {toggles.map((t) => (
        <button
          key={t.label}
          type="button"
          role="switch"
          aria-checked={t.checked}
          onClick={t.onToggle}
          className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
        >
          <span>{t.label}</span>
          <span aria-hidden="true" className="toggle-btn" />
        </button>
      ))}
      <div className="flex flex-col gap-1.5 pt-1">
        <span className="text-[12px] text-inkMuted">Fokus inspeksi</span>
        <div className="grid grid-cols-3 gap-1.5">
          {[['both', 'Semua'], ['cv', 'CV'], ['cs', 'CS']].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              aria-pressed={focus === k}
              onClick={() => setFocus(k)}
              style={{ borderColor: focus === k ? 'rgba(56,189,248,0.5)' : undefined, color: focus === k ? '#ededed' : '#a1a1a6' }}
              className="btn-secondary h-10 lg:h-7 text-[12px]"
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
