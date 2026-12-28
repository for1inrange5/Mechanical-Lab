import { fmt1, fmt2, fmt4, fmtDot1, fmtInt, fmtSignedTex1, fmtTex1, fmtTex2, fmtTex4, fmtTexInt } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function EquationPanel({
  mode, mIn, mOutEff, rateEff, vJet, jetAngle, cosTheta, pIn, pOut, fPlate, eqMass,
  jetSubMode, elbow, elbowVIn, elbowVOut, elbowAngle,
  hydBoundary, hyd, hydLeak, hydAirBubble,
  rocketM0, rocketMDry, rocketMdot, rocketMdotEff, rocketVe, rocketMass, rocketVel,
  rocketBurnTime, rocketBurnout, rocketThrust, rocketAccel, rocketVGasGround, rocketFrame,
  pump, pumpSubMode, pumpEx2, pumpEx3,
  planetary, screw,
}) {
  if (mode === 'planetary') {
    const outSym = planetary.outputName === 'Ring' ? '\\omega_r' : '\\omega_a';
    const ratioFormula = planetary.lock === 'arm'
      ? `\\frac{\\omega_r}{\\omega_s} = -\\frac{N_s}{N_r} = -\\frac{${planetary.ns}}{${planetary.nr}} = ${planetary.ratio.toFixed(3).replace('.', '{,}')}`
      : planetary.lock === 'ring'
        ? `\\frac{\\omega_a}{\\omega_s} = \\frac{N_s}{N_r + N_s} = \\frac{${planetary.ns}}{${planetary.nr + planetary.ns}} = ${planetary.ratio.toFixed(3).replace('.', '{,}')}`
        : `\\frac{\\omega_r}{\\omega_a} = \\frac{N_r + N_s}{N_r} = \\frac{${planetary.nr + planetary.ns}}{${planetary.nr}} = ${planetary.ratio.toFixed(3).replace('.', '{,}')}`;
    const insight = planetary.lock === 'arm'
      ? <>Arm dikunci (<Tex math="\omega_a = 0" />): output ring berputar berlawanan arah dengan input ({fmt1(planetary.torqueMult)}× torsi, seperti gigi mundur/reverse transmisi otomatis).</>
      : planetary.lock === 'ring'
        ? <>Ring dikunci (<Tex math="\omega_r = 0" />): output arm searah namun lebih lambat dengan torsi naik {fmt1(planetary.torqueMult)}× (dipakai pada gigi 1, bor listrik, dan final drive).</>
        : <>Sun dikunci (<Tex math="\omega_s = 0" />): output ring berputar lebih cepat dari input arm (overdrive, rasio {planetary.ratio.toFixed(2).replace('.', ',')}×) dengan torsi lebih ringan.</>;
    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan Patrick Petri (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Kunci komponen {planetary.lockedName.toLowerCase()} (<Tex math="\omega = 0" />) lalu selesaikan aljabarnya</p>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Persamaan dasar (arm ditahan &amp; relatif)</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="-\frac{N_s}{N_r} = \frac{\omega'_r}{\omega'_s} = \frac{\omega_r - \omega_a}{\omega_s - \omega_a}" />
          </div>
          <div className="text-[12px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`-\\frac{${planetary.ns}}{${planetary.nr}} = \\frac{(${fmtSignedTex1(planetary.omegaR)}) - (${fmtSignedTex1(planetary.omegaA)})}{(${fmtSignedTex1(planetary.omegaS)}) - (${fmtSignedTex1(planetary.omegaA)})}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Train ratio ({planetary.lockedName} ditahan)</div>
          <div className="text-[12.5px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={ratioFormula} />
          </div>
          <div className="text-[12px] text-pos border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`${outSym} = ${fmtSignedTex1(planetary.omegaOut)}\\;\\text{rpm} \\quad;\\quad \\omega_p = ${fmtSignedTex1(planetary.omegaP)}\\;\\text{rpm}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Torsi ideal (daya kekal)</div>
          <div className="text-[12.5px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\tau_{\\text{out}} = \\tau_{\\text{in}}\\frac{|\\omega_{\\text{in}}|}{|\\omega_{\\text{out}}|} = ${fmtTex1(planetary.torqueIn)} \\times ${fmtTex1(planetary.torqueMult)} = ${fmtTex1(planetary.torqueOut)}\\;\\text{N}\\cdot\\text{m}`} />
          </div>
        </div>
        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'screw') {
    const wExpr = screw.isExactTwoPi ? '2\\pi' : fmtTex2(screw.omega);
    const insight = screw.pApplied < 0.05
      ? <>Tidak ada daya masuk (<Tex math="\omega = 0" /> atau torsi nol), sehingga laju maju poros dan rugi gesekan nol.</>
      : screw.selfLocking
        ? `Rugi gesekan ${screw.lossPct}% membuat efisiensi turun ke ${Math.round(screw.effPct)}%, namun lead kecil tetap memberi gaya dorong ${fmtInt(screw.fExert)} N (≈ ${fmtInt(screw.kgfExert)} kgf) dan membuat ulir bersifat self-locking.`
        : screw.lossPct === 0 && screw.stretchPct === 0
          ? `Kondisi ideal tanpa rugi gesekan: seluruh daya ${fmt1(screw.pApplied)} W menghasilkan gaya dorong maksimum ${fmtInt(screw.fIdeal)} N (≈ ${fmtInt(screw.kgfIdeal)} kgf).`
          : `Dengan rugi ${screw.lossPct}% dan regangan ${screw.stretchPct}%, gaya dorong turun dari ${fmtInt(screw.fIdeal)} N (ideal) menjadi ${fmtInt(screw.fExert)} N (efisiensi ${Math.round(screw.effPct)}%).`;
    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan persamaan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Mekanisme ulir / lead screw (MIT PSDAM Lab)</p>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Kecepatan maju &amp; daya masuk</div>
          <div className="text-[12.5px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`v = \\left(\\frac{${wExpr}}{2\\pi}\\right)(${fmtTex4(screw.leadM)}\\;\\text{m}) = ${fmtTex4(screw.vMs)}\\;\\text{m/s}\\;(${fmtTex2(screw.vMmS)}\\;\\text{mm/s})`} />
          </div>
          <div className="text-[12.5px] text-pos border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`P_{\\text{applied}} = ${fmtTex1(screw.torque)} \\cdot ${wExpr} = ${fmtTex1(screw.pApplied)}\\;\\text{W}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Neraca daya pada CV (Watt)</div>
          <div className="text-[12px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="P_{\text{applied}} = P_{\text{exert}} + P_{\text{loss}} + \frac{dE_{\text{stretch}}}{dt}" />
          </div>
          <div className="text-[12px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`${fmtTex1(screw.pApplied)} = ${fmtTex1(screw.pExert)} + ${fmtTex1(screw.pLoss)} + ${fmtTex1(screw.pStretch)}\\;\\text{W}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Gaya dorong keluar vs ideal</div>
          <div className="text-[12.5px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            {screw.vMs > 1e-9
              ? <Tex math={`F_{\\text{exert}} = \\frac{${fmtTex1(screw.pExert)}}{${fmtTex4(screw.vMs)}} = ${fmtTexInt(screw.fExert)}\\;\\text{N}\\;(\\approx ${fmtTexInt(screw.kgfExert)}\\;\\text{kgf})`} />
              : <Tex math={`F_{\\text{exert}} = \\eta\\,\\frac{2\\pi T_{\\text{applied}}}{l} = ${fmtTexInt(screw.fExert)}\\;\\text{N}\\;(\\approx ${fmtTexInt(screw.kgfExert)}\\;\\text{kgf})`} />}
          </div>
          <div className="text-[11.5px] text-inkMuted py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\text{Ideal (0\\% rugi): } F_{\\text{ideal}} = ${fmtTexInt(screw.fIdeal)}\\;\\text{N}\\;(\\approx ${fmtTexInt(screw.kgfIdeal)}\\;\\text{kgf})`} />
          </div>
        </div>
        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'pump' && pumpSubMode === 'ex2') {
    const wpExpr = pumpEx2.isExactMitOmegaP ? '\\frac{1000}{2\\pi}' : fmtTex1(pumpEx2.omegaRpm);
    const wmExpr = pumpEx2.isExactMitOmegaM ? '\\frac{500}{2\\pi}' : fmtTex1(pumpEx2.omegaMRpm);
    const tmStr = pumpEx2.tMotor !== null ? `${fmtTex2(pumpEx2.tMotor)}\\;\\text{in}\\cdot\\text{lbf}` : '\\text{—}';
    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan persamaan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Contoh II MIT · pompa, motor, &amp; silinder</p>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Kontinuitas debit &amp; kecepatan motor</div>
          <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="Q_p = \omega_p D_p = Q_m = \omega_m D_m = A_{\text{cyl}} v_{\text{cyl}}" />
          </div>
          <div className="text-[12px] text-pos border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\omega_m = ${wpExpr}\\!\\left(\\frac{${fmtTex2(pumpEx2.dpDisp)}}{${fmtTex2(pumpEx2.dmDisp)}}\\right) = ${wmExpr}\\;\\text{rpm} = ${fmtTex2(pumpEx2.omegaMRad)}\\;\\text{rad/s}`} />
          </div>
          <div className="text-[11.5px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`v_{\\text{cyl}} = \\frac{Q}{A_{\\text{cyl}}} = \\frac{${fmtTex2(pumpEx2.qIn3S)}}{${fmtTex1(pumpEx2.area)}} = ${fmtTex4(pumpEx2.vCyl)}\\;\\text{in/s}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Neraca daya dua keluaran (P_in ≈ P_m + P_cyl)</div>
          <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="T_p\,\omega_p \approx T_m\,\omega_m + (\Delta p_{\text{cyl}} A_{\text{cyl}})\,v_{\text{cyl}}" />
          </div>
          <div className="text-[12px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`P_{\\text{in}} = ${fmtTex1(pumpEx2.pIn)},\\; P_{\\text{cyl}} = ${fmtTex1(pumpEx2.pCyl)},\\; P_{\\text{loss}} = ${fmtTex1(pumpEx2.pLoss)}\\;\\tfrac{\\text{in}\\cdot\\text{lbf}}{\\text{s}}`} />
          </div>
          <div className="text-[12.5px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`T_m = \\frac{${fmtTex1(pumpEx2.pIn)} - ${fmtTex1(pumpEx2.pCyl)} - ${fmtTex1(pumpEx2.pLoss)}}{${fmtTex2(pumpEx2.omegaMRad)}} = ${tmStr}`} />
          </div>
        </div>
        <div className="text-[13px] text-inkSecondary leading-relaxed">
          {Math.abs(pumpEx2.p4 - 10) < 0.25 && Math.abs(pumpEx2.p3 - 44) < 0.25 && pumpEx2.lossPct === 0
            ? 'Dengan p₄ = 10 psi (= tekanan masuk pompa p₁), neraca global memberi T_m = 8,91 in·lbf — persis angka pada slide MIT.'
            : 'Catatan slide MIT: teks slide menulis T_m = 8,91 in·lbf, sedangkan substitusi langsung dengan p₄ = 33,2 psi memberi 12,60 in·lbf. Selisihnya (30,8 in·lbf/s) berasal dari perbedaan tekanan p₅ − p₁ = 23,2 psi — lihat tab Ex III atau tekan preset p₄ = 10 psi.'}
        </div>
      </div>
    );
  }

  if (mode === 'pump' && pumpSubMode === 'ex3') {
    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan persamaan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Contoh III MIT · CS lokal pompa, motor, katup &amp; silinder</p>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. CS lokal pada pompa → torsi T_p</div>
          <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="T_p = \frac{\Delta p_p\,Q_p}{\omega_p} = \Delta p_p\,D_p\,\frac{1}{2\pi}" />
          </div>
          <div className="text-[12px] text-pos border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`T_p = (${fmtTex1(pumpEx3.p2)} - ${fmtTex1(pumpEx3.p1)})(${fmtTex2(pumpEx3.dpDisp)})\\!\\left(\\tfrac{1}{2\\pi}\\right) = ${fmtTex2(pumpEx3.tPump)}\\;\\text{in}\\cdot\\text{lbf}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. CS lokal pada motor &amp; silinder</div>
          <div className="text-[12px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`T_m = \\frac{(${fmtTex1(pumpEx3.p2)} - ${fmtTex1(pumpEx3.p3)})(${fmtTex2(pumpEx3.dmDisp)})}{2\\pi} = ${fmtTex2(pumpEx3.tMotor)}\\;\\text{in}\\cdot\\text{lbf}`} />
          </div>
          <div className="text-[12px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`F_{\\text{cyl}} = ${fmtTex1(pumpEx3.area)}(${fmtTex1(pumpEx3.p4)} - ${fmtTex1(pumpEx3.p5)}) = ${fmtTex1(pumpEx3.fCyl)}\\;\\text{lbf}`} />
          </div>
        </div>
        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Audit siklus daya lengkap (in·lbf/s)</div>
          <div className="text-[11.5px] text-inkSecondary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`P_m(${fmtTex1(pumpEx3.pMotor)}) + P_v(${fmtTex1(pumpEx3.pValve)}) + P_{\\text{cyl}}(${fmtTex1(pumpEx3.pCyl)}) + P_{\\text{sisa}}(${fmtTex1(pumpEx3.pResidual)}) = ${fmtTex1(pumpEx3.pIn)}`} />
          </div>
        </div>
        <div className="text-[13px] text-inkSecondary leading-relaxed">
          {pumpEx3.dpValve > 0.05
            ? `Katup menurunkan tekanan sebesar ${fmt1(pumpEx3.dpValve)} psi sehingga daya sebesar ${fmt1(pumpEx3.pValve)} in·lbf/s hilang sebagai rugi pencekikan.`
            : Math.abs(pumpEx3.dpResidual) > 0.05
              ? `P_sisa = ${fmt1(pumpEx3.pResidual)} in·lbf/s berasal dari p₅ − p₁ = ${fmt1(pumpEx3.dpResidual)} psi (di luar siklus reservoir). Pilih preset Loop rapat agar p₅ = p₁.`
              : `Loop tertutup rapat (p₅ = p₁): seluruh daya pompa (${fmt2(pumpEx3.tPump)} in·lbf) terdistribusi tepat ke motor (${fmt2(pumpEx3.tMotor)} in·lbf) dan silinder.`}
        </div>
      </div>
    );
  }

  if (mode === 'pump') {
    const omegaExpr = pump.isExactMitOmega
      ? '\\frac{1000}{2\\pi}'
      : fmtTex1(pump.omegaRpm);
    const insight = pump.pIn < 0.05
      ? 'Tidak ada daya poros yang masuk (T_p = 0 atau ω_p = 0), sehingga P_out = 0 dan piston diam.'
      : !pump.hasForce
        ? 'Selisih tekanan nol (p₃ = p₄) sehingga F_cyl = 0 lbf; kecepatan ideal tidak terdefinisi pada model tanpa gesekan/beban luar.'
        : pump.dp < 0
          ? 'Tekanan balik p₄ melebihi p₃ sehingga gaya bersih berbalik arah (−x). Periksa kembali arah koordinat dan beban sistem.'
          : pump.lossPct > 0
            ? `Sebesar ${pump.lossPct}% daya masuk (${fmt1(pump.pLoss)} in·lbf/s) terbuang lewat saluran balik ke reservoir, sehingga kecepatan piston turun menjadi ${fmt4(pump.vCyl)} in/s.`
            : 'Kondisi ideal persis seperti contoh MIT: P_loss dan dE_stored/dt diabaikan sehingga seluruh daya poros T_p·ω_p keluar sebagai F_cyl·v_cyl. Cek satuan: (in·lbf)(rad/s) ÷ lbf = in/s.';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan persamaan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Contoh I MIT PSDAM Lab · selalu cek &amp; tulis satuan</p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Gaya yang diberikan piston</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="F_{\text{cyl}} = A_{\text{cyl}}\,\Delta p_{\text{cyl}} = A_{\text{cyl}}\,(p_3 - p_4)" />
          </div>
          <div className="text-[12px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\Delta p_{\\text{cyl}} = ${fmtTexInt(pump.p3)}\\;\\text{psi} - ${fmtTexInt(pump.p4)}\\;\\text{psi} = ${fmtTexInt(pump.dp)}\\;\\text{psi}`} />
          </div>
          <div className={`text-[12.5px] py-0.5 overflow-x-auto overflow-y-hidden ${pump.dp < 0 ? 'text-neg' : 'text-amberTone'}`}>
            <Tex math={`F_{\\text{cyl}} = ${fmtTex1(pump.area)}\\;\\text{in}^2 \\cdot ${fmtTexInt(pump.dp)}\\;\\tfrac{\\text{lbf}}{\\text{in}^2} = ${fmtTexInt(pump.fCyl)}\\;\\text{lbf}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Neraca daya di batas sistem</div>
          <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="\sum P_{\text{in}} = \sum P_{\text{out}} + \sum P_{\text{loss}} + \frac{dE_{\text{stored}}}{dt}" />
          </div>
          <div className="text-[12px] text-pos border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`P_{\\text{in}} = (${fmtTex1(pump.torque)}\\;\\text{in}\\cdot\\text{lbf})\\!\\left(${omegaExpr}\\tfrac{\\text{rev}}{\\text{min}}\\right)\\!\\left(2\\pi\\tfrac{\\text{rad}}{\\text{rev}}\\right)\\!\\left(\\tfrac{1}{60}\\tfrac{\\text{min}}{\\text{s}}\\right) = ${fmtTex1(pump.pIn)}\\;\\tfrac{\\text{in}\\cdot\\text{lbf}}{\\text{s}}`} />
          </div>
          <div className="text-[11.5px] text-inkMuted py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`P_{\\text{loss}} = ${fmtTex1(pump.pLoss)}\\;\\tfrac{\\text{in}\\cdot\\text{lbf}}{\\text{s}} \\quad;\\quad P_{\\text{out}} = ${fmtTex1(pump.pOut)}\\;\\tfrac{\\text{in}\\cdot\\text{lbf}}{\\text{s}}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Kecepatan piston ({pump.lossPct === 0 ? 'T_p ω_p ≈ F_cyl v_cyl' : 'dengan rugi daya'})</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="v_{\text{cyl}} = \frac{P_{\text{out}}}{F_{\text{cyl}}} = \frac{T_p\,\omega_p - P_{\text{loss}}}{F_{\text{cyl}}}" />
          </div>
          <div className={`text-[13px] border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden ${!pump.hasForce ? 'text-inkMuted' : pump.vCyl < 0 ? 'text-neg' : 'text-accent'}`}>
            {pump.vCyl !== null
              ? <Tex math={`v_{\\text{cyl}} = \\frac{${fmtTex1(pump.pOut)}\\;\\text{in}\\cdot\\text{lbf}/\\text{s}}{${fmtTexInt(pump.fCyl)}\\;\\text{lbf}} = ${fmtTex4(pump.vCyl)}\\;\\text{in/s}`} />
              : <Tex math="v_{\text{cyl}} = \text{—}\;(\Delta p_{\text{cyl}} = 0)" />}
          </div>
        </div>

        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'jet' && jetSubMode === 'elbow') {
    const cosStr = elbow.cosT < -0.005 ? `(${fmtTex2(elbow.cosT)})` : fmtTex2(elbow.cosT);
    const insight = mIn < 0.05
      ? 'Tidak ada aliran fluida (ṁ = 0) sehingga tidak ada perubahan momentum dan gaya pada tumpuan maupun dinding nol.'
      : elbow.wallAngleDeg < 0
        ? `Fluida mendorong dinding belokan sebesar ${fmtTex1(elbow.fMag).replace(/\{,\}/g, ',')} N ke arah ${fmtSignedTex1(elbow.wallAngleDeg).replace(/\{,\}/g, ',')}° (luar tikungan), sehingga tumpuan harus menahan gaya reaksi F = ${fmtTex1(elbow.fMag).replace(/\{,\}/g, ',')} N ke arah ${fmtSignedTex1(elbow.fAngleDeg).replace(/\{,\}/g, ',')}°.`
        : 'Mengubah sudut belok dan rasio kecepatan v_out / v_in secara langsung menggeser arah dan besar resultan gaya.';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Persamaan vektor (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Sumbu +x ke kanan, +y ke atas · tekanan &amp; berat fluida diabaikan</p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Bentuk vektor momentum (aliran tunak)</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="\vec{F}_{\text{fluida}} = \dot{m}(\vec{v}_{\text{out}} - \vec{v}_{\text{in}}) = \dot{\vec{P}}_{\text{out}} - \dot{\vec{P}}_{\text{in}}" />
          </div>
          <div className="text-[12px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\vec{v}_{\\text{in}} = (${fmtTex1(elbowVIn)},\\; 0) \\quad;\\quad \\vec{v}_{\\text{out}} = (${fmtTex1(elbowVOut)}\\cos ${elbowAngle}^\\circ,\\; ${fmtTex1(elbowVOut)}\\sin ${elbowAngle}^\\circ)`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Komponen Fx dan Fy</div>
          <div className="text-[12.5px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`F_x = ${fmtTex1(mIn)}(${fmtTex1(elbowVOut)}\\cdot ${cosStr} - ${fmtTex1(elbowVIn)}) = ${fmtSignedTex1(elbow.fx)}\\;\\text{N}`} />
          </div>
          <div className="text-[12.5px] text-pos py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`F_y = ${fmtTex1(mIn)}(${fmtTex1(elbowVOut)}\\cdot ${fmtTex2(elbow.sinT)}) = ${fmtSignedTex1(elbow.fy)}\\;\\text{N}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Resultan, arah &amp; gaya pada dinding</div>
          <div className="text-[13px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`|\\vec{F}| = \\sqrt{(${fmtSignedTex1(elbow.fx)})^2 + (${fmtSignedTex1(elbow.fy)})^2} = ${fmtTex1(elbow.fMag)}\\;\\text{N} \\quad (\\alpha = ${fmtSignedTex1(elbow.fAngleDeg)}^\\circ)`} />
          </div>
          <div className="text-[12px] text-neg border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\vec{F}_{\\text{dinding}} = -\\vec{F}_{\\text{fluida}} = (${fmtSignedTex1(elbow.wallFx)},\\; ${fmtSignedTex1(elbow.wallFy)})\\;\\text{N}`} />
          </div>
        </div>

        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'hydraulic') {
    const isFault = hydLeak || hydAirBubble;
    const insight = hydLeak && hydAirBubble
      ? 'Kebocoran membuang massa keluar dari manifold dan gelembung udara menyerap aliran sementara sehingga neraca 4 roda dan suku d(ρV)/dt sama-sama tidak nol.'
      : hydLeak
        ? 'Dengan kebocoran aktif, aliran yang sampai ke 4 roda turun 25%. Bila hanya menghitung 4 kaliper, neraca tidak lagi nol (Δṁ = ṁ_bocor); saat ṁ_bocor dimasukkan ke CS, d(ρV)/dt kembali nol.'
        : hydAirBubble
          ? 'Gelembung udara bersifat kompresibel sehingga ρ efektif berubah terhadap tekanan. Saat pedal ditekan, udara menyimpan massa sementara (d(ρV)/dt ≠ 0) dan menunda gaya rem ke keempat roda.'
          : hydBoundary === 'pipe'
            ? 'Kondisi normal & CS di pipa/manifold kaku menyederhanakan analisis: batas diam, d(ρV)/dt = 0, dan jumlah aliran 4 roda selalu sama dengan aliran master.'
            : 'Saat CS menempel pada piston master dan empat kaliper bergerak, analisis menjadi lebih rumit karena perlu menghitung kecepatan relatif tiap batas.';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Persamaan aktif (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Manifold 4 roda dibanding kondisi normal (inkompresibel &amp; rapat)</p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Neraca massa 4 roda (FL, FR, BL, BR)</div>
          <div className="text-[13px] text-inkPrimary py-1 overflow-x-auto overflow-y-hidden">
            <Tex math="\dot{m}_{\text{in}} - \sum \dot{m}_{\text{roda}} - \dot{m}_{\text{bocor}} = \frac{d(\rho V)}{dt}" />
          </div>
          <div className="text-[12.5px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\sum \\dot{m}_{\\text{roda}} = ${fmtTex2(hyd.mFL)} + ${fmtTex2(hyd.mFR)} + ${fmtTex2(hyd.mBL)} + ${fmtTex2(hyd.mBR)} = ${fmtTex2(hyd.wheelsTotal)}\\;\\text{kg/s}`} />
          </div>
          <div className={`text-[12.5px] py-0.5 overflow-x-auto overflow-y-hidden ${isFault ? 'text-neg' : 'text-accent'}`}>
            <Tex math={`${fmtTex1(mIn)} - ${fmtTex2(hyd.wheelsTotal)} - ${fmtTex2(hyd.leakRate)} = ${fmtSignedTex1(hyd.bubbleRate)}\\;\\text{kg/s}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Perbandingan terhadap kondisi normal</div>
          <div className="text-[12.5px] text-inkSecondary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="\text{Normal: } \dot{m}_{\text{in}} - \sum \dot{m}_{\text{roda}} = 0 \;\;\left(\frac{d(\rho V)}{dt} = 0\right)" />
          </div>
          <div className={`text-[12.5px] border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden ${Math.abs(hyd.imbalance) > 0.05 ? 'text-amberTone' : 'text-pos'}`}>
            <Tex math={`\\text{Saat ini: } \\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{roda}} = ${fmtSignedTex1(hyd.imbalance)}\\;\\text{kg/s}`} />
          </div>
          <div className="text-[11.5px] text-inkMuted py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\dot{m}_{\\text{bocor}} = ${fmtTex2(hyd.leakRate)}\\;\\text{kg/s} \\quad;\\quad \\frac{d(\\rho V)}{dt} = ${fmtSignedTex1(hyd.bubbleRate)}\\;\\text{kg/s}`} />
          </div>
        </div>

        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'rocket') {
    const insight = rocketBurnout
      ? 'Propelan habis (m = m_dry): laju massa buang efektif menjadi nol sehingga F_thrust = 0 dan a = 0; roket meluncur konstan pada kecepatan akhirnya.'
      : rocketMdotEff <= 0.05
        ? 'Mesin mati (ṁ = 0): tidak ada gas buang yang melintasi CS bawah, sehingga gaya dorong dan percepatan nol.'
        : rocketVGasGround > 0.5
          ? 'Karena v_roket > v_e, gas buang tampak ikut naik relatif terhadap tanah (v_gas,tanah > 0), walaupun dari nosel tetap menjauh ke bawah sebesar v_e.'
          : Math.abs(rocketVGasGround) <= 0.5
            ? 'Kecepatan roket hampir sama dengan kecepatan gas buang (v_roket ≈ v_e), sehingga gas sesaat tampak diam relatif terhadap tanah.'
            : 'Selama v_roket < v_e, gas buang bergerak turun relatif terhadap tanah (v_gas,tanah < 0).';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Persamaan aktif (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Nilai diperbarui otomatis mengikuti slider · arah atas positif (+)</p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Gaya dorong &amp; massa berubah (Moving CV)</div>
          <div className="text-[13.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="F_{\text{thrust}} = \dot{m}_{\text{eff}}\,v_e" />
          </div>
          <div className="text-[13px] text-amberTone py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`F_{\\text{thrust}} = ${fmtTex1(rocketMdotEff)} \\cdot ${fmtTex1(rocketVe)} = ${fmtTex1(rocketThrust)}\\;\\text{N}`} />
          </div>
          <div className="text-[12.5px] text-pos border-t hairline pt-2 pb-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`m(t) = m_0 - \\dot{m}t_{\\text{b}} = ${fmtTex1(rocketM0)} - ${fmtTex1(rocketMdot)} \\cdot ${fmtTex2(rocketBurnTime)} = ${fmtTex1(rocketMass)}\\;\\text{kg}`} />
          </div>
          <div className="text-[11.5px] text-inkMuted py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`m(t) \\ge m_{\\text{dry}} = ${fmtTex1(rocketMDry)}\\;\\text{kg}${rocketBurnout ? '\\;(\\text{propelan habis})' : ''}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Percepatan sesaat</div>
          <div className="text-[13px] text-inkPrimary py-1 overflow-x-auto overflow-y-hidden">
            <Tex math="a = \frac{F_{\text{thrust}}}{m(t)}" />
          </div>
          <div className="text-[13px] text-accent border-t hairline pt-2.5 pb-1 overflow-x-auto overflow-y-hidden">
            <Tex math={`a = \\frac{${fmtTex1(rocketThrust)}}{${fmtTex1(rocketMass)}} = ${fmtTex2(rocketAccel)}\\;\\text{m/s}^2`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Kecepatan gas buang ({rocketFrame === 'rocket' ? 'acuan roket aktif' : 'acuan tanah aktif'})</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="v_{\text{gas,tanah}} = v_{\text{roket}} - v_e" />
          </div>
          <div className={`text-[13px] border-t hairline pt-2 pb-0.5 overflow-x-auto overflow-y-hidden ${rocketVGasGround > 0.05 ? 'text-amberTone' : rocketVGasGround < -0.05 ? 'text-neg' : 'text-inkSecondary'}`}>
            <Tex math={`v_{\\text{gas,tanah}} = ${fmtTex1(rocketVel)} - ${fmtTex1(rocketVe)} = ${fmtSignedTex1(rocketVGasGround)}\\;\\text{m/s}`} />
          </div>
          <div className="text-[11.5px] text-inkMuted py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\text{Acuan roket: } v_{\\text{gas,rel}} = -v_e = -${fmtTex1(rocketVe)}\\;\\text{m/s}`} />
          </div>
        </div>

        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  if (mode === 'jet') {
    const cosStr = cosTheta < -0.005 ? `(${fmtTex2(cosTheta)})` : fmtTex2(cosTheta);
    const insight = mIn < 0.05
      ? 'Tidak ada aliran fluida sehingga tidak ada laju momentum yang dipindahkan ke pelat.'
      : jetAngle === 0
        ? 'Fluida lolos lurus tanpa dibelokkan (cos 0° = 1), sehingga momentum arah-x tidak berubah dan gaya dorong nol.'
        : jetAngle === 90
          ? 'Pelat datar menghentikan seluruh momentum arah-x (cos 90° = 0); dorongannya sama dengan satu kali ṁ·v.'
          : jetAngle === 180
            ? 'Mangkuk turbin Pelton membalik arah air 180° (cos 180° = −1) sehingga gaya dorong menjadi 2× lebih besar daripada pelat datar.'
            : jetAngle > 90
              ? 'Karena θ > 90°, komponen momentum keluar arah-x berbalik negatif sehingga gaya dorong melebihi pelat datar (F > ṁ·v).'
              : 'Sebagian momentum arah-x masih diteruskan ke kanan (cos θ > 0) sehingga gaya dorong lebih kecil daripada pelat datar (F < ṁ·v).';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan persamaan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Nilai diperbarui otomatis mengikuti slider<span className="hidden lg:inline"> di sidebar</span></p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Hukum II Newton pada CV (aliran tunak)</div>
          <div className="text-[13.5px] text-inkPrimary overflow-x-auto">
            <Tex display math="\sum F_{\text{fluida},x} = \underbrace{\frac{dP_{\text{CV},x}}{dt}}_{=\,0} + \dot{P}_{\text{out},x} - \dot{P}_{\text{in},x}" />
          </div>
          <div className="text-[12.5px] text-inkSecondary border-t hairline pt-2 overflow-x-auto">
            <Tex math="\dot{m} = \rho A v \quad;\quad \dot{P}_{\text{in},x} = \dot{m}v \quad;\quad \dot{P}_{\text{out},x} = 2\!\left(\tfrac{\dot{m}}{2}v\cos\theta\right)" />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Substitusi momentum masuk &amp; keluar</div>
          <div className="text-[13px] text-pos overflow-x-auto">
            <Tex math={`\\dot{P}_{\\text{in},x} = ${fmtTex1(mIn)} \\cdot ${fmtTex1(vJet)} = ${fmtSignedTex1(pIn)}\\;\\text{N}`} />
          </div>
          <div className="text-[13px] text-neg overflow-x-auto">
            <Tex math={`\\dot{P}_{\\text{out},x} = ${fmtTex1(mIn)} \\cdot ${fmtTex1(vJet)} \\cdot \\cos(${jetAngle}^\\circ) = ${fmtSignedTex1(pOut)}\\;\\text{N}`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">3. Gaya dorong pada pelat &amp; beban setara</div>
          <div className="text-[13px] text-inkPrimary overflow-x-auto">
            <Tex math="F_{\text{pelat},x} = -\sum F_{\text{fluida},x} = \dot{m}v(1 - \cos\theta)" />
          </div>
          <div className="text-[13px] text-amberTone border-t hairline pt-2 overflow-x-auto">
            <Tex math={`F_{\\text{pelat},x} = ${fmtTex1(mIn)} \\cdot ${fmtTex1(vJet)} \\cdot (1 - ${cosStr}) = ${fmtTex1(fPlate)}\\;\\text{N}`} />
          </div>
          <div className="text-[12.5px] text-inkSecondary overflow-x-auto">
            <Tex math={`m_{\\text{ekuiv}} = \\frac{F_{\\text{pelat},x}}{g} = \\frac{${fmtTex1(fPlate)}}{9{,}81} \\approx ${fmtTex1(eqMass)}\\;\\text{kg}`} />
          </div>
          <div className="text-[12px] text-inkMuted overflow-x-auto">
            <Tex math="\sum F_y = \tfrac{\dot{m}}{2}v\sin\theta - \tfrac{\dot{m}}{2}v\sin\theta = 0" />
          </div>
        </div>

        <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
      </div>
    );
  }

  return (
    <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-medium text-inkPrimary">Persamaan aktif</h2>
        <p className="text-[12px] text-inkMuted mt-0.5">Nilai diperbarui otomatis mengikuti slider<span className="hidden lg:inline"> di sidebar</span></p>
      </div>

      <div className="surface-raised p-3.5 sm:p-4 flex flex-col gap-2.5">
        <div className="text-[12px] text-inkMuted">
          {mode === 'hydraulic' ? 'Neraca massa inkompresibel' : mode === 'moving' ? 'Neraca massa (Moving CV)' : 'Hukum kekekalan massa (Fixed CV)'}
        </div>
        <div className="text-[14px] text-inkPrimary overflow-x-auto">
          <Tex math={
            mode === 'hydraulic' ? '\\dot{m}_{\\text{in}} = \\dot{m}_{\\text{out}} \\;\\Rightarrow\\; \\frac{dm_{\\text{CV}}}{dt} = 0'
            : '\\sum \\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{out}} = \\frac{dm_{\\text{CV}}}{dt}'
          } />
        </div>
        <div className="text-[13px] border-t hairline pt-2.5 overflow-x-auto text-accent">
          <Tex math={`${fmtDot1(mIn)} - ${fmtDot1(mOutEff)} = ${rateEff >= 0 ? '+' : ''}${fmtDot1(rateEff)}\\;\\text{kg/s}`} />
        </div>
      </div>

      <div className="surface-raised p-3.5 sm:p-4 flex flex-col gap-2">
        <div className="text-[12px] text-inkMuted">
          {mode === 'hydraulic' ? 'Syarat batas pipa kaku' : mode === 'moving' ? 'Kecepatan relatif pada batas bergerak' : 'Hubungan debit massa'}
        </div>
        <div className="text-[13px] text-inkSecondary overflow-x-auto">
          <Tex math={
            mode === 'hydraulic' ? '\\rho = \\text{konstan},\\; V_{\\text{CV}} = \\text{konstan}'
            : mode === 'moving' ? '\\vec{v}_{\\text{rel}} = \\vec{v} - \\vec{v}_{\\text{CS}}'
            : '\\dot{m} = \\rho A v'
          } />
        </div>
      </div>

      <div className="text-[13px] text-inkSecondary leading-relaxed">
        {mode === 'hydraulic'
          ? (hydBoundary === 'pipe' ? 'Memilih CS di pipa kaku menyederhanakan analisis karena batas diam dan laju simpan massa nol.' : 'Saat CS menempel pada piston yang bergerak, analisis menjadi lebih rumit karena perlu menghitung kecepatan relatif batas.')
          : mode === 'moving'
            ? 'Batas CS atas bertipe padat dan bergerak mengikuti piston, sedangkan massa tetap keluar-masuk lewat katup bawah.'
            : 'Jika kapasitas mencapai 100 kg, fluida meluap keluar dan laju simpan efektif menjadi nol.'}
      </div>
    </div>
  );
}
