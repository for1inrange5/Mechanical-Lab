import { fmt1, fmtSigned1 } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function KpiStrip({ mode, mIn, mOutEff, rateEff, pistonVel, telemetry, pIn, pOut, fReak }) {
  return (
    <section className="grid grid-cols-2 auto-rows-fr lg:grid-cols-4 gap-2 sm:gap-4">
      {mode === 'nozzle' ? (
        <>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Debit massa <Tex math="\dot{m}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(mIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">kg/s · aliran tunak</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Momentum masuk <Tex math="\dot{P}_{\text{in}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmt1(pIn)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · sisi pipa lebar</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Momentum keluar <Tex math="\dot{P}_{\text{out}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-amberTone">{fmt1(pOut)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">N · sisi jet keluar</div>
          </div>
          <div className="surface-card p-2.5 sm:p-5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
            <div className="text-[12px] sm:text-[13px] text-inkSecondary">Gaya reaksi <Tex math="F_{\text{reaksi}}" className="text-inkPrimary" /></div>
            <div className="font-mono text-[22px] sm:text-[28px] font-medium leading-none tabular-nums text-inkPrimary">{fmtSigned1(fReak)}</div>
            <div className="text-[10px] min-[381px]:text-[11px] sm:text-[12px] text-inkMuted font-mono leading-snug">{fReak > 0.05 ? 'N · dorong ke kiri' : fReak < -0.05 ? 'N · dorong ke kanan' : 'N · seimbang'}</div>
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
