import { FLUIDS } from '../data/fluids.js';
import { SCENARIOS } from '../data/scenarios.js';
import { fmt1, fmtSigned1 } from '../lib/format.js';
import LucideIcon from './LucideIcon.jsx';
import Tex from './Tex.jsx';

export default function Sidebar({ sim, mOutEff, fluidObj }) {
  const {
    mode, running, setRunning, mIn, setMIn, mOut, setMOut, vIn, setVIn, vOut, setVOut,
    pistonVel, setPistonVel, hydBoundary, setHydBoundary, fluid, setFluid,
    showCS, setShowCS, showParticles, setShowParticles, showLabels, setShowLabels,
    focus, setFocus, switchScenario, handleReset,
  } = sim;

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
          <div className="flex flex-col gap-1" role="tablist">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={mode === sc.id}
                data-active={String(mode === sc.id)}
                onClick={() => switchScenario(sc.id)}
                className="mode-tab w-full h-9 px-2.5 flex items-center gap-2 text-[14px]"
              >
                <LucideIcon name={sc.icon} className="w-4 h-4 text-inkMuted" />
                <span className="truncate">{sc.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Playback */}
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary h-9 px-3 flex-1 flex items-center justify-center gap-2 text-[13px] font-medium">
            <LucideIcon name={running ? 'pause' : 'play'} className="w-4 h-4" />
            <span>{running ? 'Jeda' : 'Lanjut'}</span>
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary h-9 px-3 flex items-center justify-center gap-1.5 text-[13px]">
            <LucideIcon name="rotate-ccw" className="w-4 h-4 text-inkSecondary" />
            <span>Ulang</span>
          </button>
        </div>

        {/* Dynamic Controls */}
        <div className="flex flex-col gap-3.5">
          <div className="text-[12px] text-inkMuted px-1">
            {mode === 'nozzle' ? 'Parameter nosel (Momentum Flow)' : mode === 'hydraulic' ? 'Parameter pipa hidrolik' : mode === 'moving' ? 'Parameter silinder piston' : 'Parameter aliran massa'}
          </div>

          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderIn" className="text-inkSecondary">
                {mode === 'nozzle' || mode === 'hydraulic' ? <>Debit <Tex math="\dot{m}" /></> : <>Masuk <Tex math="\dot{m}_{\text{in}}" /></>}
              </label>
              <span className="font-mono text-pos tabular-nums">{fmt1(mIn)} kg/s</span>
            </div>
            <input id="sliderIn" type="range" min="0" max="15" step="0.5" value={mIn} onChange={(e) => setMIn(parseFloat(e.target.value))} />
          </div>

          {(mode === 'tank' || mode === 'moving') && (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="sliderOut" className="text-inkSecondary">Keluar <Tex math="\dot{m}_{\text{out}}" /></label>
                <span className="font-mono text-neg tabular-nums">{fmt1(mOutEff)} kg/s</span>
              </div>
              <input id="sliderOut" type="range" min="0" max="15" step="0.5" value={mOut} onChange={(e) => setMOut(parseFloat(e.target.value))} />
            </div>
          )}

          {mode === 'nozzle' && (
            <>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderVIn" className="text-inkSecondary">Kecepatan masuk <Tex math="v_{\text{in}}" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmt1(vIn)} m/s</span>
                </div>
                <input id="sliderVIn" type="range" min="0.5" max="10" step="0.5" value={vIn} onChange={(e) => setVIn(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderVOut" className="text-inkSecondary">Kecepatan jet <Tex math="v_{\text{out}}" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmt1(vOut)} m/s</span>
                </div>
                <input id="sliderVOut" type="range" min="1.0" max="20" step="0.5" value={vOut} onChange={(e) => setVOut(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="text-[12px] text-inkMuted">Contoh kasus</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(4.0); setVIn(2.0); setVOut(7.0); }}>Selang</button>
                  <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(6.0); setVIn(2.5); setVOut(12.0); }}>Nosel jet</button>
                  <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(10.0); setVIn(0.5); setVOut(18.0); }}>Roket</button>
                </div>
              </div>
            </>
          )}

          {mode === 'moving' && (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="flex items-center justify-between text-[13px]">
                <label htmlFor="sliderPiston" className="text-inkSecondary">Kecepatan piston <Tex math="v_p" /></label>
                <span className="font-mono text-accent tabular-nums">{fmtSigned1(pistonVel)} m/s</span>
              </div>
              <input id="sliderPiston" type="range" min="-1.2" max="1.2" step="0.1" value={pistonVel} onChange={(e) => setPistonVel(parseFloat(e.target.value))} />
            </div>
          )}

          {mode === 'hydraulic' && (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="text-[13px] text-inkSecondary">Letak batas CS</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => setHydBoundary('pipe')} className={`surface-raised h-8 px-2 text-[12px] ${hydBoundary === 'pipe' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}>Pipa kaku</button>
                <button type="button" onClick={() => setHydBoundary('piston')} className={`surface-raised h-8 px-2 text-[12px] ${hydBoundary === 'piston' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}>Ujung piston</button>
              </div>
            </div>
          )}

          {mode === 'tank' && (
            <div className="flex flex-col gap-1.5 px-1">
              <div className="text-[12px] text-inkMuted">Kondisi cepat</div>
              <div className="grid grid-cols-3 gap-1.5">
                <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(9.0); setMOut(3.0); }}>Isi</button>
                <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(6.0); setMOut(6.0); }}>Tunak</button>
                <button type="button" className="btn-secondary h-7 text-[12px]" onClick={() => { setMIn(2.0); setMOut(8.0); }}>Kuras</button>
              </div>
            </div>
          )}
        </div>

        {/* Fluid */}
        <div className="flex flex-col gap-2 px-1">
          <div className="text-[12px] text-inkMuted">Fluida kerja (<Tex math="\rho" />)</div>
          <div className="grid grid-cols-3 gap-1.5">
            {Object.entries(FLUIDS).map(([key, f]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFluid(key)}
                style={{ borderColor: fluid === key ? 'rgba(56,189,248,0.5)' : undefined, color: fluid === key ? '#ededed' : '#a1a1a6' }}
                className="btn-secondary h-8 text-[12px]"
              >
                {f.name}
              </button>
            ))}
          </div>
          <div className="text-[12px] font-mono text-inkMuted tabular-nums">
            ρ = {fluidObj.rho.toLocaleString('id-ID')} kg/m³ · {fluidObj.note}
          </div>
        </div>

        {/* Visual toggles */}
        <div className="flex flex-col gap-3 px-1 pt-2 border-t hairline">
          <div className="text-[12px] text-inkMuted">Lapisan visual</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] text-inkSecondary">Batas Control Surface</span>
            <button type="button" role="switch" aria-checked={showCS} onClick={() => setShowCS((v) => !v)} className="toggle-btn" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] text-inkSecondary">Partikel aliran</span>
            <button type="button" role="switch" aria-checked={showParticles} onClick={() => setShowParticles((v) => !v)} className="toggle-btn" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] text-inkSecondary">Label skema</span>
            <button type="button" role="switch" aria-checked={showLabels} onClick={() => setShowLabels((v) => !v)} className="toggle-btn" />
          </div>
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="text-[12px] text-inkMuted">Fokus inspeksi</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[['both', 'Semua'], ['cv', 'CV'], ['cs', 'CS']].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFocus(k)}
                  style={{ borderColor: focus === k ? 'rgba(56,189,248,0.5)' : undefined, color: focus === k ? '#ededed' : '#a1a1a6' }}
                  className="btn-secondary h-7 text-[12px]"
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t hairline flex items-center justify-between text-[12px] text-inkMuted px-1">
          <div className="flex items-center gap-1.5"><span className="keycap">Space</span><span>Jeda</span></div>
          <div className="flex items-center gap-1.5"><span className="keycap">R</span><span>Ulang</span></div>
        </div>
      </div>
    </aside>
  );
}
