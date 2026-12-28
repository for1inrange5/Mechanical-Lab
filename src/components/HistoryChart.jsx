import Tex from './Tex.jsx';

export default function HistoryChart({ mode, jetSubMode = 'plate', pumpSubMode = 'ex1', chartCanvasRef }) {
  const isElbow = mode === 'jet' && jetSubMode === 'elbow';
  const isPumpMulti = mode === 'pump' && (pumpSubMode === 'ex2' || pumpSubMode === 'ex3');
  return (
    <div className="surface-card p-4 sm:p-5 xl:col-span-7 flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">
            {mode === 'planetary' ? 'Riwayat kecepatan sudut planetary gear' : mode === 'screw' ? 'Riwayat neraca daya mekanisme ulir' : mode === 'pump' ? 'Riwayat neraca daya (Power Balance)' : mode === 'rocket' ? 'Riwayat dorongan, kecepatan, dan massa roket' : isElbow ? 'Riwayat komponen gaya pada belokan pipa' : mode === 'jet' ? 'Riwayat momentum pada pelat/sudu' : mode === 'hydraulic' ? 'Riwayat neraca manifold 4 roda' : mode === 'moving' ? 'Riwayat aliran pada silinder' : 'Riwayat neraca massa'}
          </h2>
          <p className="text-[12px] text-inkMuted mt-0.5">
            {mode === 'planetary'
              ? <>Kecepatan absolut sun (<Tex math="\omega_s" />), ring (<Tex math="\omega_r" />), dan arm (<Tex math="\omega_a" />) dalam rpm (positif = CCW)</>
              : mode === 'screw'
                ? <>Daya masuk (<Tex math="P_{\text{applied}}" />), kerja dorong keluar (<Tex math="P_{\text{exert}}" />), dan rugi gesekan (<Tex math="P_{\text{loss}}" />) dalam Watt</>
                : mode === 'pump'
              ? (isPumpMulti
                ? 'Daya poros pompa (P_in), daya motor (P_motor), dan daya silinder (P_cyl) dalam in·lbf/s'
                : 'Daya poros masuk (P_in), daya mekanik piston keluar (P_out), dan rugi daya (P_loss) dalam in·lbf/s')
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
          {mode === 'planetary' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\omega_s" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="\omega_r" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="\omega_a" /></span>
            </>
          ) : mode === 'screw' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="P_{\text{applied}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="P_{\text{exert}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="P_{\text{loss}}" /></span>
            </>
          ) : mode === 'pump' ? (
            isPumpMulti ? (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="P_{\text{in}}" /></span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="P_m" /></span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="P_{\text{cyl}}" /></span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="P_{\text{in}}" /></span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-accent inline-block"></span><Tex math="P_{\text{out}}" /></span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="P_{\text{loss}}" /></span>
              </>
            )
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
