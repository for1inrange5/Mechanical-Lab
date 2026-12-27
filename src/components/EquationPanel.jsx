import { fmtDot1 } from '../lib/format.js';
import Tex from './Tex.jsx';

export default function EquationPanel({ mode, mIn, mOutEff, rateEff, vIn, vOut, fReak, hydBoundary }) {
  return (
    <div className="surface-card p-4 sm:p-5 xl:col-span-5 flex flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-medium text-inkPrimary">Persamaan aktif</h2>
        <p className="text-[12px] text-inkMuted mt-0.5">Nilai diperbarui otomatis mengikuti slider<span className="hidden lg:inline"> di sidebar</span></p>
      </div>

      <div className="surface-raised p-3.5 sm:p-4 flex flex-col gap-2.5">
        <div className="text-[12px] text-inkMuted">
          {mode === 'nozzle' ? 'Neraca momentum aliran tunak' : mode === 'hydraulic' ? 'Neraca massa inkompresibel' : mode === 'moving' ? 'Neraca massa (Moving CV)' : 'Hukum kekekalan massa (Fixed CV)'}
        </div>
        <div className="text-[14px] text-inkPrimary overflow-x-auto">
          <Tex math={
            mode === 'nozzle' ? '\\sum F_x = \\dot{P}_{\\text{out}} - \\dot{P}_{\\text{in}} = \\dot{m}(v_{\\text{out}} - v_{\\text{in}})'
            : mode === 'hydraulic' ? '\\dot{m}_{\\text{in}} = \\dot{m}_{\\text{out}} \\;\\Rightarrow\\; \\frac{dm_{\\text{CV}}}{dt} = 0'
            : '\\sum \\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{out}} = \\frac{dm_{\\text{CV}}}{dt}'
          } />
        </div>
        <div className={`text-[13px] border-t hairline pt-2.5 overflow-x-auto ${mode === 'nozzle' ? 'text-amberTone' : 'text-accent'}`}>
          <Tex math={
            mode === 'nozzle'
              ? `${fmtDot1(mIn)}\\cdot(${fmtDot1(vOut)} - ${fmtDot1(vIn)}) = ${fReak >= 0 ? '+' : ''}${fmtDot1(fReak)}\\;\\text{N}`
              : `${fmtDot1(mIn)} - ${fmtDot1(mOutEff)} = ${rateEff >= 0 ? '+' : ''}${fmtDot1(rateEff)}\\;\\text{kg/s}`
          } />
        </div>
      </div>

      <div className="surface-raised p-3.5 sm:p-4 flex flex-col gap-2">
        <div className="text-[12px] text-inkMuted">
          {mode === 'nozzle' ? 'Definisi laju aliran momentum' : mode === 'hydraulic' ? 'Syarat batas pipa kaku' : mode === 'moving' ? 'Kecepatan relatif pada batas bergerak' : 'Hubungan debit massa'}
        </div>
        <div className="text-[13px] text-inkSecondary overflow-x-auto">
          <Tex math={
            mode === 'nozzle' ? '\\dot{\\vec{P}} = \\dot{m}\\vec{v} = \\rho A v^2\\,\\hat{n}'
            : mode === 'hydraulic' ? '\\rho = \\text{konstan},\\; V_{\\text{CV}} = \\text{konstan}'
            : mode === 'moving' ? '\\vec{v}_{\\text{rel}} = \\vec{v} - \\vec{v}_{\\text{CS}}'
            : '\\dot{m} = \\rho A v'
          } />
        </div>
      </div>

      <div className="text-[13px] text-inkSecondary leading-relaxed">
        {mode === 'nozzle'
          ? 'Ketika fluida dipercepat keluar ke kanan, nosel menerima gaya dorong reaksi ke arah kiri (prinsip selang pemadam dan mesin roket).'
          : mode === 'hydraulic'
            ? (hydBoundary === 'pipe' ? 'Memilih CS di pipa kaku menyederhanakan analisis karena batas diam dan laju simpan massa nol.' : 'Saat CS menempel pada piston yang bergerak, analisis menjadi lebih rumit karena perlu menghitung kecepatan relatif batas.')
            : mode === 'moving'
              ? 'Batas CS atas bertipe padat dan bergerak mengikuti piston, sedangkan massa tetap keluar-masuk lewat katup bawah.'
              : 'Jika kapasitas mencapai 100 kg, fluida meluap keluar dan laju simpan efektif menjadi nol.'}
      </div>
    </div>
  );
}
