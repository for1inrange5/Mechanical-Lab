import { fmtDot1, fmtSignedTex1, fmtTex1, fmtTex2 } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function EquationPanel({
  mode, mIn, mOutEff, rateEff, vJet, jetAngle, cosTheta, pIn, pOut, fPlate, eqMass,
  jetSubMode, elbow, elbowVIn, elbowVOut, elbowAngle, calc,
  hydBoundary, hyd, hydLeak, hydAirBubble,
  rocketM0, rocketMDry, rocketMdot, rocketMdotEff, rocketVe, rocketMass, rocketVel,
  rocketBurnTime, rocketBurnout, rocketThrust, rocketAccel, rocketVGasGround, rocketFrame,
}) {
  if (mode === 'calculus') {
    const kTex = fmtTex1(calc.k);
    const curveFormulaTex = calc.curveId === 'linear'
      ? `m(t) = 20 + ${fmtTex1(3 * calc.k)}t \\quad;\\quad \\dot{m}(t) = ${fmtTex1(3 * calc.k)}`
      : calc.curveId === 'quad'
        ? `m(t) = 10 + ${fmtTex2(0.3 * calc.k)}t^2 \\quad;\\quad \\dot{m}(t) = ${fmtTex2(0.6 * calc.k)}t`
        : `m(t) = 50 + ${fmtTex1(20 * calc.k)}\\sin\\!\\left(\\tfrac{\\pi}{6}t\\right) \\quad;\\quad \\dot{m}(t) = ${fmtTex1((20 * calc.k * Math.PI) / 6)}\\cos\\!\\left(\\tfrac{\\pi}{6}t\\right)`;

    if (calc.subMode === 'integral') {
      const insight = calc.curveId === 'linear'
        ? 'Karena laju ṁ(t) konstan, luas persegi panjang bahkan pada N = 2 langsung tepat sama dengan integral eksak (galat = 0).'
        : calc.intErr < 0.15
          ? 'Dengan N besar, potongan tipis selebar Δt mengikuti bentuk kurva hampir sempurna sehingga jumlah Riemann mendekati integral eksak.'
          : calc.curveId === 'wave' && calc.tInt >= 5.5 && calc.tInt <= 6.5
            ? 'Menarik: di dekat t = 6 s, luas positif (mengisi) dan luas negatif (menguras) hampir saling meniadakan sehingga Δm mendekati nol.'
            : 'Perhatikan celah antara puncak tangga balok (amber) dan kurva putih. Naikkan slider N untuk menyusutkan lebar Δt dan memangkas galat.';

      return (
        <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
          <div>
            <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan integral (live)</h2>
            <p className="text-[12px] text-inkMuted mt-0.5">Jumlah Riemann kiri menuju luas bertanda eksak</p>
          </div>

          <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
            <div className="text-[12px] text-inkMuted">1. Dari balok tipis ke integral</div>
            <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math="\int_0^t \dot{m}(\tau)\,d\tau = \lim_{N \to \infty} \sum_{i=0}^{N-1} \dot{m}(t_i)\,\Delta t" />
            </div>
            <div className="text-[12px] text-amberTone border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math={`N = ${calc.n},\\; \\Delta t = \\frac{${fmtTex1(calc.tInt)}}{${calc.n}} = ${fmtTex2(calc.stripDt)}\\;\\text{s} \\;\\Rightarrow\\; \\Sigma = ${fmtSignedTex1(calc.riemann)}\\;\\text{kg}`} />
            </div>
            <div className="text-[12px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math={`\\text{Eksak: } \\int_0^{${fmtTex1(calc.tInt)}} \\dot{m}(\\tau)\\,d\\tau = ${fmtSignedTex1(calc.exactInt)}\\;\\text{kg} \\quad (\\text{galat } ${fmtTex2(calc.intErr)})`} />
            </div>
          </div>

          <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
            <div className="text-[12px] text-inkMuted">2. Teorema Dasar Kalkulus &amp; kurva aktif (k = {kTex.replace(/\{,\}/g, ',')})</div>
            <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math="m(t) = m_0 + \int_0^t \dot{m}(\tau)\,d\tau \iff \frac{dm}{dt} = \dot{m}(t)" />
            </div>
            <div className="text-[11.5px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math={curveFormulaTex} />
            </div>
            <div className="text-[12px] text-pos py-0.5 overflow-x-auto overflow-y-hidden">
              <Tex math={`m(${fmtTex1(calc.tInt)}) = ${fmtTex1(calc.curve.m0)} + (${fmtSignedTex1(calc.exactInt)}) = ${fmtTex1(calc.mAtInt)}\\;\\text{kg}`} />
            </div>
          </div>

          <div className="text-[13px] text-inkSecondary leading-relaxed">{insight}</div>
        </div>
      );
    }

    const insight = calc.curveId === 'linear'
      ? 'Pada garis lurus, kemiringan selalu sama di mana pun: laju rata-rata Δm/Δt dan laju sesaat dm/dt selalu identik (galat = 0).'
      : Math.abs(calc.tangent) < 0.15
        ? 'Titik puncak/lembah! Kurva sesaat datar sehingga garis singgung mendatar dan dm/dt ≈ 0 — persis seperti keadaan tunak pada tangki.'
        : calc.derivErr < 0.08
          ? 'Saat Δt sangat kecil, garis sekan sudah hampir menempel pada garis singgung: inilah inti limit Δt → 0.'
          : 'Geser Δt mendekati 0,05 s untuk menyaksikan garis sekan (amber) berputar dan menyatu tepat di atas garis singgung (biru).';

    return (
      <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">Penurunan turunan (live)</h2>
          <p className="text-[12px] text-inkMuted mt-0.5">Dari kemiringan rata-rata (sekan) ke laju sesaat (singgung)</p>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">1. Definisi limit turunan</div>
          <div className="text-[13px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="\frac{dm}{dt} = \lim_{\Delta t \to 0} \frac{m(t + \Delta t) - m(t)}{\Delta t}" />
          </div>
          <div className="text-[12px] text-amberTone border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\frac{\\Delta m}{\\Delta t} = \\frac{${fmtTex1(calc.m2)} - ${fmtTex1(calc.m1)}}{${fmtTex2(calc.dt)}} = ${fmtSignedTex1(calc.secant)}\\;\\text{kg/s}`} />
          </div>
          <div className="text-[12px] text-accent py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={`\\left.\\frac{dm}{dt}\\right|_{t=${fmtTex1(calc.tDeriv)}} = ${fmtSignedTex1(calc.tangent)}\\;\\text{kg/s} \\quad (\\text{galat } ${fmtTex2(calc.derivErr)})`} />
          </div>
        </div>

        <div className="surface-raised p-3 sm:p-3.5 flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted">2. Kamus notasi titik untuk skenario 1–5 (k = {kTex.replace(/\{,\}/g, ',')})</div>
          <div className="text-[12.5px] text-inkPrimary py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math="\dot{m} \equiv \frac{dm}{dt}, \quad \dot{P} \equiv \frac{dP}{dt}, \quad a \equiv \frac{dv}{dt}" />
          </div>
          <div className="text-[11.5px] text-inkSecondary border-t hairline pt-2 py-0.5 overflow-x-auto overflow-y-hidden">
            <Tex math={curveFormulaTex} />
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
