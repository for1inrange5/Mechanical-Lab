import Tex from './Tex.jsx';

export default function HistoryChart({ mode, jetSubMode = 'plate', calcSubMode = 'derivative', chartCanvasRef }) {
  const isElbow = mode === 'jet' && jetSubMode === 'elbow';
  const isCalcInt = mode === 'calculus' && calcSubMode === 'integral';
  return (
    <div className="surface-card p-4 sm:p-5 xl:col-span-7 flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">
            {mode === 'calculus'
              ? (isCalcInt ? 'Pasangan teori: kurva massa m(t) = m₀ + ∫ ṁ dτ' : 'Pasangan teori: kurva turunan ṁ(t) = dm/dt')
              : mode === 'rocket' ? 'Riwayat dorongan, kecepatan, dan massa roket' : isElbow ? 'Riwayat komponen gaya pada belokan pipa' : mode === 'jet' ? 'Riwayat momentum pada pelat/sudu' : mode === 'hydraulic' ? 'Riwayat neraca manifold 4 roda' : mode === 'moving' ? 'Riwayat aliran pada silinder' : 'Riwayat neraca massa'}
          </h2>
          <p className="text-[12px] text-inkMuted mt-0.5">
            {mode === 'calculus'
              ? (isCalcInt
                ? 'Hasil integral dari grafik laju di atas sepanjang t = 0–12 s; garis putus-putus menandai massa awal m₀'
                : 'Gradien dari grafik massa di atas sepanjang t = 0–12 s; puncak/lembah m(t) selalu tepat saat ṁ(t) memotong nol')
              : mode === 'rocket'
                ? 'Gaya dorong (sumbu kiri, N), kecepatan roket dan massa total (sumbu kanan, m/s & kg) dalam 20 detik terakhir'
                : isElbow
                  ? 'Komponen Fx, Fy, dan resultan |F| = ṁ|v_out − v_in| dalam Newton (20 detik terakhir)'
                  : mode === 'jet'
                    ? 'Momentum masuk, keluar arah-x (negatif saat membalik), dan gaya dorong pada pelat (N)'
                    : mode === 'hydraulic'
                      ? 'Perbandingan debit master, total 4 roda (FL+FR+BL+BR), dan selisih / d(ρV)/dt dalam 20 detik terakhir'
                      : 'Perbandingan laju massa masuk, keluar, dan laju simpan dalam 20 detik terakhir'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-inkSecondary">
          {mode === 'calculus' && isCalcInt ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="m(t)" /> (kg)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 border-t border-dashed border-amberTone inline-block"></span><Tex math="m_0" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full border-[1.5px] border-pos inline-block"></span>Titik aktif</span>
            </>
          ) : mode === 'calculus' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\dot{m}(t)" /> (kg/s)</span>
              <span className="flex items-center gap-1.5"><span className="w-3 border-t border-dashed border-inkMuted inline-block"></span><Tex math="0" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full border-[1.5px] border-amberTone inline-block"></span>Titik aktif</span>
            </>
          ) : mode === 'rocket' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="F_{\text{thrust}}" /> (N)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="v_{\text{roket}}" /> (m/s)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="m(t)" /> (kg)</span>
            </>
          ) : isElbow ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="F_x" /> (N)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="F_y" /> (N)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="|\vec{F}|" /> (N)</span>
            </>
          ) : mode === 'hydraulic' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\dot{m}_{\text{in}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="\sum \dot{m}_{\text{roda}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\frac{d(\rho V)}{dt}" /></span>
            </>
          ) : mode === 'jet' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\dot{P}_{\text{in},x}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="\dot{P}_{\text{out},x}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="F_{\text{pelat},x}" /></span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\dot{m}_{\text{in}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="\dot{m}_{\text{out}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\frac{dm}{dt}" /></span>
            </>
          )}
        </div>
      </div>
      <div className="relative h-[210px] sm:h-[240px] w-full">
        <canvas ref={chartCanvasRef}></canvas>
      </div>
    </div>
  );
}
