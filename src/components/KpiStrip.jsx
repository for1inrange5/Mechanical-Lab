import { fmt1, fmt2, fmt4, fmtFlow, fmtInt, fmtSigned1 } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function KpiStrip({
  mode, mIn, mOutEff, rateEff, pistonVel, telemetry,
  pIn, pOut, fPlate, eqMass, jetAngle,
  jetSubMode, elbow,
  hyd, hydLeak, hydAirBubble,
  rocketMass, rocketVel, rocketThrust, rocketAccel, rocketVGasGround, rocketPropRemain, rocketBurnout, rocketMdotEff,
  pump, pumpSubMode, pumpEx2, pumpEx3,
  planetary, screw,
}) {
  return (
    <section className="grid grid-cols-2 auto-rows-fr lg:grid-cols-4 gap-2 sm:gap-4">
      {mode === 'planetary' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Output {planetary.outputName} <Tex math={planetary.outputName === 'Ring' ? '\\omega_r' : '\\omega_a'} className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${planetary.omegaOut < -0.05 ? 'text-amberTone' : 'text-accent'}`}>{fmtSigned1(planetary.omegaOut)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">rpm · {Math.abs(planetary.omegaOut) < 0.05 ? 'diam' : planetary.omegaOut > 0 ? 'CCW (searah)' : 'CW (berbalik)'}</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Rasio <Tex math="\omega_{\text{out}}/\omega_{\text{in}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{planetary.ratio.toFixed(2).replace('.', ',')}×</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kunci {planetary.lockedName} · <Tex math={`-\\frac{N_s}{N_r} = ${(-planetary.ns / planetary.nr).toFixed(2).replace('.', '{,}')}`} /></div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Torsi output <Tex math="\tau_{\text{out}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmt1(planetary.torqueOut)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N·m · {fmt1(planetary.torqueMult)}× torsi input</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Planet <Tex math="\omega_p" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmtSigned1(planetary.omegaP)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">rpm · <Tex math={`N_p = ${planetary.np}`} /> gigi</div>
          </div>
        </>
      ) : mode === 'screw' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Laju maju <Tex math="v" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-accent">{fmt2(screw.vMmS)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">mm/s · {fmt4(screw.vMs)} m/s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Daya masuk <Tex math="P_{\text{applied}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmt1(screw.pApplied)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">W · berguna {fmt1(screw.pExert)} W</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya dorong <Tex math="F_{\text{exert}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmtInt(screw.fExert)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · ≈ {fmtInt(screw.kgfExert)} kgf (ideal {fmtInt(screw.fIdeal)})</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Rugi gesekan <Tex math="P_{\text{loss}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${screw.selfLocking ? 'text-neg' : 'text-inkPrimary'}`}>{fmt1(screw.pLoss)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">W · {screw.lossPct}% · {screw.selfLocking ? 'self-locking' : 'non-self-lock'}</div>
          </div>
        </>
      ) : mode === 'pump' && pumpSubMode === 'ex2' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Putaran motor <Tex math="\omega_m" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{pumpEx2.isExactMitOmegaM ? '500/(2π)' : fmt1(pumpEx2.omegaMRpm)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">rpm · {fmt2(pumpEx2.omegaMRad)} rad/s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Torsi motor <Tex math="T_m" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${pumpEx2.tMotor !== null && pumpEx2.tMotor < 0 ? 'text-neg' : 'text-amberTone'}`}>{pumpEx2.tMotor !== null ? fmt2(pumpEx2.tMotor) : '—'}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">in·lbf · P_m = {fmt1(pumpEx2.pMotor)} in·lbf/s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya piston <Tex math="F_{\text{cyl}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-accent">{fmt1(pumpEx2.fCyl)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">lbf · v_cyl = {fmt4(pumpEx2.vCyl)} in/s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Debit aliran <Tex math="Q" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt2(pumpEx2.qIn3S)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">in³/s · {fmt1(pumpEx2.qIn3Min)} in³/min</div>
          </div>
        </>
      ) : mode === 'pump' && pumpSubMode === 'ex3' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Torsi pompa <Tex math="T_p" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmt2(pumpEx3.tPump)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">in·lbf · Δp_p = {fmt1(pumpEx3.dpPump)} psi</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Putaran motor <Tex math="\omega_m" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{pumpEx3.isExactMitOmegaM ? '500/(2π)' : fmt1(pumpEx3.omegaMRpm)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">rpm · {fmt2(pumpEx3.omegaMRad)} rad/s</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Torsi motor <Tex math="T_m" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmt2(pumpEx3.tMotor)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">in·lbf · Δp_m = {fmt1(pumpEx3.dpMotor)} psi</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya piston <Tex math="F_{\text{cyl}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-accent">{fmt1(pumpEx3.fCyl)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">lbf · v_cyl = {fmt4(pumpEx3.vCyl)} in/s</div>
          </div>
        </>
      ) : mode === 'pump' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Daya masuk <Tex math="P_{\text{in}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-pos">{fmt1(pump.pIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">in·lbf/s · ≈ {fmt1(pump.pInWatt)} W</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya piston <Tex math="F_{\text{cyl}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${pump.dp < 0 ? 'text-neg' : 'text-amberTone'}`}>{fmtInt(pump.fCyl)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">lbf · ≈ {fmt1(pump.fCylKN)} kN</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Kecepatan <Tex math="v_{\text{cyl}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${!pump.hasForce ? 'text-inkMuted' : pump.vCyl < 0 ? 'text-neg' : 'text-accent'}`}>
              {pump.vCyl !== null ? fmt4(pump.vCyl) : '—'}
            </div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              {pump.vCylMmS !== null ? `in/s · ≈ ${fmt2Or1(pump.vCylMmS)} mm/s` : 'Δp = 0 (tak terdefinisi)'}
            </div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Daya keluar <Tex math="P_{\text{out}}" className="text-inkPrimary" /></div>
            <div className={`font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums ${pump.lossPct > 0 ? 'text-amberTone' : 'text-inkPrimary'}`}>{fmt1(pump.pOut)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">
              in·lbf/s · rugi {fmt1(pump.pLoss)} ({pump.lossPct}%)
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

function fmt2Or1(n) {
  if (!Number.isFinite(n)) return '0,0';
  return (Math.abs(n) < 10 ? n.toFixed(2) : n.toFixed(1)).replace('.', ',');
}
