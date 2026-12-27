import { fmt1 } from '../lib/format.js';

export default function SimulationCanvas({ canvasRef, mode, telemetry, inspectInfo, onCanvasMove, onCanvasLeave }) {
  return (
    <section className="canvas-shell flex flex-col">
      <div className="px-4 h-11 border-b hairline flex items-center justify-between gap-2 bg-[#151517]">
        <div className="flex items-center gap-3 text-[12px] text-inkSecondary">
          <span className="font-mono text-inkMuted tabular-nums">t = {fmt1(telemetry.time)} s</span>
          <span className="hidden sm:inline text-inkMuted">|</span>
          <span className="hidden sm:inline">Arahkan kursor ke batas putus-putus untuk inspeksi CS vs CV</span>
        </div>
        <div className="flex items-center gap-3.5 text-[12px] text-inkMuted">
          <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 bg-accent/25 border border-accent/60 rounded-[2px]"></span>CV</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-3 border-t-[1.5px] border-dashed border-accent"></span>CS</span>
          {mode === 'nozzle' && <span className="hidden sm:flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-amberTone"></span>Momentum</span>}
        </div>
      </div>
      <div className="relative w-full h-[360px] sm:h-[400px]">
        <canvas
          ref={canvasRef}
          onMouseMove={onCanvasMove}
          onMouseLeave={onCanvasLeave}
          className="w-full h-full block"
        />
        {inspectInfo && (
          <div className="absolute bottom-3 left-3 max-w-[340px] bg-bgDeep/95 border hairline rounded-[8px] px-3 py-2 text-[12px] text-inkSecondary pointer-events-none">
            <div className="font-medium text-inkPrimary mb-0.5">{inspectInfo.title}</div>
            <div>{inspectInfo.body}</div>
          </div>
        )}
      </div>
    </section>
  );
}
