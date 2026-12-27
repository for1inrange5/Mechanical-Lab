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
              ? (isCalcInt ? 'Riwayat jumlah Riemann, integral eksak, dan laju ṁ(t)' : 'Riwayat laju rata-rata (sekan) vs sesaat (singgung)')
              : mode === 'rocket' ? 'Riwayat dorongan, kecepatan, dan massa roket' : isElbow ? 'Riwayat komponen gaya pada belokan pipa' : mode === 'jet' ? 'Riwayat momentum pada pelat/sudu' : mode === 'hydraulic' ? 'Riwayat neraca manifold 4 roda' : mode === 'moving' ? 'Riwayat aliran pada silinder' : 'Riwayat neraca massa'}
          </h2>
          <p className="text-[12px] text-inkMuted mt-0.5">
            {mode === 'calculus'
              ? (isCalcInt
                ? 'Akumulasi Riemann Σ dan eksak ∫ (sumbu kiri, kg) dibanding laju sesaat ṁ(t) (sumbu kanan, kg/s) dalam 20 detik terakhir'
                : 'Amati garis amber (Δm/Δt) merapat ke garis biru (dm/dt) dan galat merah turun ke nol saat Δt diperkecil')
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
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="\sum \dot{m}(t_i)\,\Delta t" /> (kg)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\int_0^t \dot{m}(\tau)\,d\tau" /> (kg)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\dot{m}(t)" /> (kg/s)</span>
            </>
          ) : mode === 'calculus' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="\frac{\Delta m}{\Delta t}" /> (kg/s)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\frac{dm}{dt}" /> (kg/s)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span>Galat</span>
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
