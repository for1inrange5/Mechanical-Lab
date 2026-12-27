import { fmt1, fmt2, fmtFlow, fmtSigned1 } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function KpiStrip({
  mode, mIn, mOutEff, rateEff, pistonVel, telemetry,
  pIn, pOut, fPlate, eqMass, jetAngle,
  jetSubMode, elbow, calc,
  hyd, hydLeak, hydAirBubble,
  rocketMass, rocketVel, rocketThrust, rocketAccel, rocketVGasGround, rocketPropRemain, rocketBurnout, rocketMdotEff,
}) {
  return (
    <section className="grid grid-cols-2 auto-rows-fr lg:grid-cols-4 gap-2 sm:gap-4">
      {mode === 'calculus' && calc.subMode === 'integral' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Riemann <Tex math="\sum \dot{m}(t_i)\,\Delta t" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmtSigned1(calc.riemann)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg · N = {calc.n} (Δt = {fmt2(calc.stripDt)} s)</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Eksak <Tex math="\int_0^t \dot{m}(\tau)\,d\tau" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${calc.exactInt > 0.05 ? 'text-pos' : calc.exactInt < -0.05 ? 'text-neg' : 'text-accent'}`}>{fmtSigned1(calc.exactInt)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {calc.exactInt > 0.05 ? 'kg · akumulasi naik (+)' : calc.exactInt < -0.05 ? 'kg · akumulasi turun (−)' : 'kg · luas bersih nol'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Galat luas <Tex math="|\Sigma - \int|" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${calc.intErr < 0.1 ? 'text-pos' : 'text-inkPrimary'}`}>{fmt2(calc.intErr)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {calc.intErr < 0.05 ? 'kg · tepat sama' : 'kg · mengecil saat N ↑'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Massa akhir <Tex math="m(t)" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(calc.mAtInt)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg · m₀ = {fmt1(calc.curve.m0)} kg</div>
          </div>
        </>
      ) : mode === 'calculus' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Massa saat ini <Tex math="m(t)" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(calc.m1)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg · pada t = {fmt1(calc.tDeriv)} s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Rata-rata <Tex math="\frac{\Delta m}{\Delta t}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmtSigned1(calc.secant)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg/s · sekan Δt = {fmt2(calc.dt)} s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Sesaat <Tex math="\frac{dm}{dt}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${Math.abs(calc.tangent) < 0.15 ? 'text-accent' : calc.tangent > 0 ? 'text-pos' : 'text-neg'}`}>{fmtSigned1(calc.tangent)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {Math.abs(calc.tangent) < 0.15 ? 'kg/s · datar / puncak' : calc.tangent > 0 ? 'kg/s · mengisi (naik)' : 'kg/s · menguras (turun)'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Galat sekan <Tex math="\left|\frac{\Delta m}{\Delta t} - \frac{dm}{dt}\right|" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${calc.derivErr < 0.1 ? 'text-pos' : 'text-inkPrimary'}`}>{fmt2(calc.derivErr)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {calc.derivErr < 0.05 ? 'kg/s · sekan ≈ singgung' : 'kg/s · turun saat Δt → 0'}
            </div>
          </div>
        </>
      ) : mode === 'jet' && jetSubMode === 'elbow' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Komponen x <Tex math="F_x" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-accent">{fmtSigned1(elbow.fx)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · dinding: {fmtSigned1(elbow.wallFx)} N</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Komponen y <Tex math="F_y" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmtSigned1(elbow.fy)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · dinding: {fmtSigned1(elbow.wallFy)} N</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Resultan <Tex math="|\vec{F}|" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmt1(elbow.fMag)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · √(F_x² + F_y²)</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Arah vektor <Tex math="\alpha" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">
              {elbow.fMag > 0.05 ? `${fmtSigned1(elbow.fAngleDeg)}°` : '—'}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {elbow.fMag > 0.05 ? `dari +x · dinding: ${fmtSigned1(elbow.wallAngleDeg)}°` : 'tanpa aliran'}
            </div>
          </div>
        </>
      ) : mode === 'hydraulic' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Aliran master <Tex math="\dot{m}_{\text{in}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(mIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg/s · bias {hyd.frontBias}/{100 - hyd.frontBias}%</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Total 4 roda <Tex math="\sum \dot{m}_{\text{roda}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${Math.abs(hyd.imbalance) > 0.05 ? 'text-amberTone' : 'text-inkPrimary'}`}>{fmt1(hyd.wheelsTotal)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              <span className="block sm:inline">FL {fmtFlow(hyd.mFL)} · FR {fmtFlow(hyd.mFR)}</span>
              <span className="hidden sm:inline"><br /></span>
              <span className="block sm:inline">BL {fmtFlow(hyd.mBL)} · BR {fmtFlow(hyd.mBR)}</span>
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">
              {hydAirBubble ? <>Laju simpan <Tex math="\frac{d(\rho V)}{dt}" className="text-inkPrimary" /></> : <>Selisih / <Tex math="\frac{d(\rho V)}{dt}" className="text-inkPrimary" /></>}
            </div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${Math.abs(hyd.imbalance) > 0.05 ? (hydLeak ? 'text-neg' : 'text-amberTone') : 'text-accent'}`}>
              {fmtSigned1(hydAirBubble && !hydLeak ? hyd.bubbleRate : hyd.imbalance)}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {hydLeak && hydAirBubble
                ? `kg/s · udara ${fmtSigned1(hyd.bubbleRate)} + bocor ${fmt1(hyd.leakRate)}`
                : hydLeak
                  ? `kg/s · bocor ${fmt1(hyd.leakRate)} (d(ρV)/dt=0)`
                  : hydAirBubble
                    ? (Math.abs(hyd.bubbleRate) > 0.05 ? 'kg/s · udara kompresibel' : 'kg/s · udara terkompresi')
                    : 'kg/s · normal (= 0)'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Massa di CV <Tex math="m_{\text{CV}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(telemetry.mStored)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {hydAirBubble
                ? `kg · +${fmt1(hyd.bubbleMass)} kg (udara)`
                : hydLeak
                  ? 'kg · bocor keluar manifold'
                  : 'kg · volume & ρ tetap'}
            </div>
          </div>
        </>
      ) : mode === 'rocket' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya dorong <Tex math="F_{\text{thrust}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${rocketThrust > 0.05 ? 'text-amberTone' : 'text-inkSecondary'}`}>{fmt1(rocketThrust)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {rocketBurnout ? 'N · propelan habis' : rocketMdotEff > 0.05 ? 'N · ṁ_eff · v_e' : 'N · mesin mati (ṁ = 0)'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Massa roket <Tex math="m(t)" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmt1(rocketMass)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {rocketBurnout ? 'kg · mencapai m_dry' : `kg · sisa prop. ${fmt1(rocketPropRemain)} kg`}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Kecepatan <Tex math="v_{\text{roket}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-accent">{fmt1(rocketVel)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              m/s · a = {fmt1(rocketAccel)} m/s²
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gas (tanah) <Tex math="v_{\text{gas,tanah}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${rocketBurnout || rocketMdotEff <= 0.05 ? 'text-inkMuted' : rocketVGasGround > 0.05 ? 'text-amberTone' : rocketVGasGround < -0.05 ? 'text-neg' : 'text-inkPrimary'}`}>
              {fmtSigned1(rocketVGasGround)}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {rocketBurnout || rocketMdotEff <= 0.05
                ? 'm/s · tanpa gas buang'
                : rocketVGasGround > 0.05
                  ? 'm/s · ikut naik (atas +)'
                  : rocketVGasGround < -0.05
                    ? 'm/s · turun (atas +)'
                    : 'm/s · diam rel. tanah'}
            </div>
          </div>
        </>
      ) : mode === 'jet' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Momentum masuk <Tex math="\dot{P}_{\text{in},x}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(pIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · arah +x (ṁ·v)</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Momentum keluar <Tex math="\dot{P}_{\text{out},x}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-neg">{fmtSigned1(pOut)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · cos {jetAngle}° {pOut < -0.05 ? '(balik arah)' : ''}</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya pada pelat <Tex math="F_{\text{pelat},x}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmt1(fPlate)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">{fPlate > 0.05 ? 'N · dorong ke kanan' : 'N · tanpa defleksi'}</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Setara beban <Tex math="m_{\text{ekuiv}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(eqMass)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg · F / 9,81 m/s²</div>
          </div>
        </>
      ) : (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">{mode === 'hydraulic' ? 'Aliran master' : mode === 'moving' ? 'Katup masuk' : 'Aliran masuk'} <Tex math="\dot{m}_{\text{in}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(mIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg/s · sisi masuk</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">{mode === 'hydraulic' ? 'Aliran kaliper' : mode === 'moving' ? 'Katup buang' : 'Aliran keluar'} <Tex math="\dot{m}_{\text{out}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(mOutEff)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg/s · sisi keluar</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">
              {mode === 'moving' ? <>Kecepatan piston <Tex math="v_p" className="text-inkPrimary" /></> : <>Laju simpan <Tex math="\frac{dm}{dt}" className="text-inkPrimary" /></>}
            </div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${mode === 'moving' ? 'text-accent' : rateEff > 0.05 ? 'text-pos' : rateEff < -0.05 ? 'text-neg' : 'text-inkSecondary'}`}>
              {mode === 'moving' ? fmtSigned1(pistonVel) : fmtSigned1(rateEff)}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {mode === 'moving' ? (pistonVel > 0.05 ? 'm/s · ekspansi' : pistonVel < -0.05 ? 'm/s · kompresi' : 'm/s · diam') : mode === 'hydraulic' ? 'kg/s · seimbang seketika' : rateEff > 0.05 ? 'kg/s · bertambah di CV' : rateEff < -0.05 ? 'kg/s · berkurang di CV' : 'kg/s · konstan di CV'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">
              {mode === 'moving' ? <>Ruang silinder <Tex math="V(t)" className="text-inkPrimary" /></> : <>Massa di CV <Tex math="m_{\text{CV}}" className="text-inkPrimary" /></>}
            </div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">
              {mode === 'moving' ? `${Math.round(telemetry.pistonPos * 100)}%` : fmt1(telemetry.mStored)}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {mode === 'moving' ? `m = ${fmt1(telemetry.mStored)} kg di CV` : mode === 'hydraulic' ? 'kg · volume pipa tetap' : telemetry.overflowing ? 'kg · penuh (meluap)' : telemetry.empty ? 'kg · kosong' : `kg · ${Math.round(telemetry.mStored)}% kapasitas`}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
