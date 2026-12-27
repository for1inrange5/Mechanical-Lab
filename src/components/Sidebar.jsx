import { fmt1 } from '../lib/format.js';
import PlaybackButtons from './PlaybackButtons.jsx';
import ScenarioTabs from './ScenarioTabs.jsx';
import { FluidPicker, LayerControls, ScenarioControls } from './ControlGroups.jsx';

// Sidebar desktop (>= 1024px). Pada mobile, kontrol yang sama dirender lewat MobileChrome.
export default function Sidebar({ sim, mOutEff, fluidObj }) {
  const { mode, running, setRunning, switchScenario, handleReset, fluid, setFluid } = sim;

  return (
    <aside className="w-full lg:w-[276px] lg:min-h-screen bg-bgDeep border-b lg:border-b-0 lg:border-r hairline flex-shrink-0 flex flex-col">
      <div className="px-4 h-16 flex items-center justify-between border-b hairline">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[6px] bg-bgRaised border hairline flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2.5" y="2.5" width="11" height="11" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="2.5 1.8" />
              <rect x="5" y="6" width="6" height="5" fill="#38bdf8" fillOpacity="0.28" />
              <line x1="0.5" y1="8" x2="4.5" y2="8" stroke="#4cc38a" strokeWidth="1.3" />
              <line x1="11.5" y1="8" x2="15.5" y2="8" stroke="#e5484d" strokeWidth="1.3" />
            </svg>
          </div>
          <span className="text-[15px] font-medium tracking-tight text-inkPrimary">Mechanical-Lab</span>
        </div>
        <span className="font-mono text-[11px] text-inkMuted tabular-nums">React 18</span>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-5 overflow-y-auto">
        {/* Scenarios */}
        <div className="flex flex-col gap-2">
          <div className="text-[12px] text-inkMuted px-1">Materi dan skenario</div>
          <ScenarioTabs mode={mode} onSelect={switchScenario} variant="stacked" />
        </div>

        {/* Playback */}
        <PlaybackButtons running={running} onToggle={() => setRunning((r) => !r)} onReset={handleReset} staticMode={mode === 'calculus'} />

        {/* Dynamic Controls */}
        <ScenarioControls sim={sim} mOutEff={mOutEff} />

        {/* Fluid (sembunyikan di mode roket dan kalkulus) */}
        {mode !== 'rocket' && mode !== 'calculus' && <FluidPicker fluid={fluid} setFluid={setFluid} fluidObj={fluidObj} />}

        {/* Visual toggles */}
        <LayerControls sim={sim} />

        <div className="mt-auto pt-4 border-t hairline flex items-center justify-between text-[12px] text-inkMuted px-1">
          {mode === 'calculus' ? (
            <span className="text-inkMuted">Geser slider untuk eksplorasi</span>
          ) : (
            <div className="flex items-center gap-1.5"><span className="keycap">Space</span><span>Jeda</span></div>
          )}
          <div className="flex items-center gap-1.5"><span className="keycap">R</span><span>Ulang</span></div>
        </div>
      </div>
    </aside>
  );
}
