import { CALCULUS_BRIDGE, CALCULUS_CHAPTERS } from '../data/calculusTheory.js';
import Tex from './Tex.jsx';

// Modul teori lengkap & berurutan (Bab 1–6 + tabel jembatan ke skenario 1–5) untuk "0. Calculus".
export default function CalculusTheory({ onApplyPreset, onSelectScenario }) {
  return (
    <section className="surface-card p-4 sm:p-6 flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b hairline pb-3 sm:pb-4">
        <div>
          <h2 className="text-[16px] sm:text-[17px] font-medium text-inkPrimary">Teori lengkap: Kalkulus dari nol sampai akhir</h2>
          <p className="text-[13px] text-inkSecondary mt-1 max-w-[72ch]">
            Dibaca berurutan dari Bab 1 hingga Bab 6 tanpa asumsi pengetahuan awal. Tidak ada animasi otomatis — klik tombol pada tiap bab untuk menguji langsung di grafik atas.
          </p>
        </div>
        <div className="font-mono text-[12px] text-inkMuted tabular-nums shrink-0">Prasyarat 0 / 5 · 6 Bab</div>
      </div>

      {/* Lompat cepat antar bab */}
      <nav aria-label="Daftar bab kalkulus" className="flex flex-wrap gap-1.5">
        {CALCULUS_CHAPTERS.map((ch) => (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            className="btn-secondary h-8 px-2.5 flex items-center text-[12px] text-inkSecondary hover:text-inkPrimary"
          >
            {ch.num}
          </a>
        ))}
        <a
          href="#calc-bridge"
          className="btn-secondary h-8 px-2.5 flex items-center text-[12px] text-accent"
        >
          Jembatan 1–5
        </a>
      </nav>

      {/* Bab 1 sampai Bab 6 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        {CALCULUS_CHAPTERS.map((ch) => (
          <article key={ch.id} id={ch.id} className="surface-raised p-4 flex flex-col gap-2.5 scroll-mt-28">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-inkMuted uppercase tracking-wide">{ch.num}</span>
              <button
                type="button"
                onClick={() => onApplyPreset(ch.preset)}
                className="text-[11.5px] font-mono text-accent hover:text-inkPrimary transition-colors"
              >
                {ch.actionLabel} ↑
              </button>
            </div>
            <h3 className="text-[14px] font-medium text-inkPrimary leading-snug">{ch.title}</h3>
            <div className={`py-1.5 px-2.5 bg-bgDeep/70 border hairline rounded-[6px] text-[11.5px] sm:text-[13.5px] ${ch.color} overflow-x-auto overflow-y-hidden`}>
              <Tex math={ch.tex} display={true} />
            </div>
            <p className="text-[13px] text-inkSecondary leading-relaxed">{ch.body}</p>
            <p className="text-[12px] font-mono text-inkMuted leading-relaxed border-t hairline pt-2 mt-auto">
              {ch.note}
            </p>
          </article>
        ))}
      </div>

      {/* Tabel jembatan ke skenario 1–5 */}
      <div id="calc-bridge" className="flex flex-col gap-3 pt-2 border-t hairline scroll-mt-28">
        <div>
          <h3 className="text-[15px] font-medium text-inkPrimary">Jembatan: di mana rumus kalkulus dipakai di web ini?</h3>
          <p className="text-[12.5px] text-inkSecondary mt-0.5">Setelah paham keenam bab di atas, seluruh notasi pada skenario 1–5 langsung terbaca alami.</p>
        </div>

        <div className="overflow-x-auto border hairline rounded-[8px] bg-bgDeep/60">
          <table className="w-full text-left border-collapse text-[12.5px] min-w-[560px]">
            <thead>
              <tr className="border-b hairline text-inkMuted font-mono text-[11px]">
                <th className="py-2.5 px-3 font-medium">Skenario</th>
                <th className="py-2.5 px-3 font-medium">Rumus kalkulus</th>
                <th className="py-2.5 px-3 font-medium">Arti fisik</th>
                <th className="py-2.5 px-3 font-medium text-right">Buka</th>
              </tr>
            </thead>
            <tbody>
              {CALCULUS_BRIDGE.map((row) => (
                <tr key={row.mode} className="border-b last:border-b-0 hairline">
                  <td className="py-2.5 px-3 text-inkPrimary font-medium whitespace-nowrap">{row.name}</td>
                  <td className="py-2.5 px-3 text-accent whitespace-nowrap">
                    <Tex math={row.tex} />
                  </td>
                  <td className="py-2.5 px-3 text-inkSecondary leading-snug">{row.meaning}</td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectScenario(row.mode)}
                      className="btn-secondary h-7 px-2.5 text-[11.5px] text-inkPrimary"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
