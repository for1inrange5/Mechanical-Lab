import { fmt1 } from '../lib/format.js';
import PlaybackButtons from './PlaybackButtons.jsx';
import ScenarioTabs from './ScenarioTabs.jsx';
import { FluidPicker, LayerControls, ScenarioControls } from './ControlGroups.jsx';

// Bar atas mobile: brand + tombol playback + tab skenario (sticky; 4 kolom di layar <= 359px).
export function MobileTopBar({ sim, onSelectScenario }) {
  const { mode, running, setRunning, handleReset } = sim;

  return (
    <header className="lg:hidden sticky top-0 z-40 bg-bgDeep/95 backdrop-blur">
      <div className="h-14 px-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-[6px] bg-bgRaised border hairline flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2.5" y="2.5" width="11" height="11" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="2.5 1.8" />
              <rect x="5" y="6" width="6" height="5" fill="#38bdf8" fillOpacity="0.28" />
              <line x1="0.5" y1="8" x2="4.5" y2="8" stroke="#4cc38a" strokeWidth="1.3" />
              <line x1="11.5" y1="8" x2="15.5" y2="8" stroke="#e5484d" strokeWidth="1.3" />
            </svg>
          </div>
          <span className="text-[14px] font-medium tracking-tight text-inkPrimary truncate">Mechanical-Lab</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <PlaybackButtons running={running} onToggle={() => setRunning((r) => !r)} onReset={handleReset} compact staticMode={mode === 'calculus'} />
        </div>
      </div>
      <div className="h-12 px-3 flex items-center border-t border-b hairline overflow-hidden">
        <ScenarioTabs mode={mode} onSelect={onSelectScenario} variant="chips" />
      </div>
    </header>
  );
}

// Panel kontrol inline mobile, tampil tepat di bawah kanvas (kanvas sticky selama panel terlihat).
export function MobileControls({ sim, mOutEff, fluidObj }) {
  const { mode, fluid, setFluid } = sim;

  return (
    <section className="surface-card p-4 sm:p-5 flex flex-col gap-5 lg:hidden" aria-label="Kontrol simulasi">
      <ScenarioControls sim={sim} mOutEff={mOutEff} />
      {mode !== 'rocket' && mode !== 'calculus' && <FluidPicker fluid={fluid} setFluid={setFluid} fluidObj={fluidObj} />}
      <LayerControls sim={sim} />
    </section>
  );
}
