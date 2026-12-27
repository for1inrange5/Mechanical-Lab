import Tex from './Tex.jsx';

export default function HistoryChart({ mode, chartCanvasRef }) {
  return (
    <div className="surface-card p-4 sm:p-5 xl:col-span-7 flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-inkPrimary">
            {mode === 'nozzle' ? 'Riwayat aliran momentum nosel' : mode === 'hydraulic' ? 'Riwayat aliran pipa hidrolik' : mode === 'moving' ? 'Riwayat aliran pada silinder' : 'Riwayat neraca massa'}
          </h2>
          <p className="text-[12px] text-inkMuted mt-0.5">
            {mode === 'nozzle' ? 'Perbandingan momentum masuk, momentum keluar, dan gaya reaksi (Newton)' : 'Perbandingan laju massa masuk, keluar, dan laju simpan dalam 20 detik terakhir'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-inkSecondary">
          {mode === 'nozzle' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-pos inline-block"></span><Tex math="\dot{P}_{\text{in}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-neg inline-block"></span><Tex math="\dot{P}_{\text{out}}" /></span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amberTone inline-block"></span><Tex math="F_{\text{reaksi}}" /></span>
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
