import { fmt1 } from '../lib/format.js';
import { RichText } from './Tex.jsx';

export default function SimulationCanvas({ canvasRef, mode, telemetry, inspectInfo, onCanvasMove, onCanvasLeave }) {
  // Mouse/pen memakai hover; sentuhan memakai tap (pointerdown) agar tooltip tidak langsung hilang saat jari diangkat.
  const handlePointerMove = (e) => { if (e.pointerType !== 'touch') onCanvasMove(e); };
  const handlePointerLeave = (e) => { if (e.pointerType !== 'touch') onCanvasLeave(e); };

  return (
    <section className="canvas-shell flex flex-col">
      <div className="px-3 sm:px-4 h-11 border-b hairline flex items-center justify-between gap-2 bg-[#151517]">
        <div className="flex items-center gap-2 sm:gap-3 text-[12px] text-inkSecondary min-w-0">
          <span className="font-mono text-inkMuted tabular-nums shrink-0">t = {fmt1(telemetry.time)} s</span>
          <span className="hidden sm:inline text-inkMuted">|</span>
          <span className="hidden sm:inline">Arahkan kursor ke label atau bagian skema untuk keterangan</span>
          <span className="sm:hidden text-inkMuted truncate">Ketuk label/skema untuk info</span>
        </div>
        <div className="flex items-center gap-2.5 sm:gap-3.5 text-[12px] text-inkMuted shrink-0">
          {mode === 'planetary' ? (
            <>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-pos"></span>Sun</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-amberTone"></span>Planet</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-accent"></span>Ring/Arm</span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 bg-accent/25 border border-accent/60 rounded-[2px]"></span>CV</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-3 border-t-[1.5px] border-dashed border-accent"></span>CS</span>
              {mode === 'jet' && <span className="hidden sm:flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-amberTone"></span>Momentum</span>}
              {mode === 'rocket' && <span className="hidden sm:flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-amberTone"></span>Dorong</span>}
              {(mode === 'pump' || mode === 'screw') && <span className="hidden sm:flex items-center gap-1.5"><span className="inline-block w-2 h-2 rounded-full bg-pos"></span>Daya</span>}
            </>
          )}
        </div>
      </div>
      <div className="canvas-stage relative w-full h-[300px] sm:h-[400px]">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={onCanvasMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={onCanvasLeave}
          className={`w-full h-full block touch-manipulation ${inspectInfo ? 'cursor-help' : ''}`}
        />
        {inspectInfo && (
          <div role="status" aria-live="polite" className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-[340px] bg-bgDeep/95 border hairline rounded-[8px] px-3 py-2 text-[12px] leading-snug text-inkSecondary pointer-events-none">
            <div className="font-medium text-inkPrimary mb-0.5"><RichText text={inspectInfo.title} /></div>
            <div><RichText text={inspectInfo.body} /></div>
          </div>
        )}
      </div>
    </section>
  );
}
