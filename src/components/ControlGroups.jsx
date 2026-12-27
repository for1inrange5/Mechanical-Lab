import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmtSigned1 } from '../lib/format.js';
import Tex from './Tex.jsx';

// Grup kontrol yang dipakai bersama oleh Sidebar desktop dan panel kontrol mobile.
export function ScenarioControls({ sim, mOutEff }) {
  const {
    mode, mIn, setMIn, mOut, setMOut, vIn, setVIn, vOut, setVOut,
    pistonVel, setPistonVel, hydBoundary, setHydBoundary,
  } = sim;

  return (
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
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(4.0); setVIn(2.0); setVOut(7.0); }}>Selang</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(6.0); setVIn(2.5); setVOut(12.0); }}>Nosel jet</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(10.0); setVIn(0.5); setVOut(18.0); }}>Roket</button>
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
        <div className="flex flex-col gap-2 px-1">
          <div className="text-[13px] text-inkSecondary">Letak batas CS</div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={hydBoundary === 'pipe'}
              onClick={() => setHydBoundary('pipe')}
              className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${hydBoundary === 'pipe' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
            >Pipa kaku</button>
            <button
              type="button"
              aria-pressed={hydBoundary === 'piston'}
              onClick={() => setHydBoundary('piston')}
              className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${hydBoundary === 'piston' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
            >Ujung piston</button>
          </div>
        </div>
      )}

      {mode === 'tank' && (
        <div className="flex flex-col gap-2 px-1">
          <div className="text-[12px] text-inkMuted">Kondisi cepat</div>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(9.0); setMOut(3.0); }}>Isi</button>
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(6.0); setMOut(6.0); }}>Tunak</button>
            <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(2.0); setMOut(8.0); }}>Kuras</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function FluidPicker({ fluid, setFluid, fluidObj }) {
  return (
    <div className="flex flex-col gap-2 px-1">
      <div className="text-[12px] text-inkMuted">Fluida kerja (<Tex math="\rho" />)</div>
      <div className="grid grid-cols-3 gap-1.5">
        {Object.entries(FLUIDS).map(([key, f]) => (
          <button
            key={key}
            type="button"
            aria-pressed={fluid === key}
            onClick={() => setFluid(key)}
            style={{ borderColor: fluid === key ? 'rgba(56,189,248,0.5)' : undefined, color: fluid === key ? '#ededed' : '#a1a1a6' }}
            className="btn-secondary h-10 lg:h-8 text-[12px]"
          >
            {f.name}
          </button>
        ))}
      </div>
      <div className="text-[12px] font-mono text-inkMuted tabular-nums">
        ρ = {fluidObj.rho.toLocaleString('id-ID')} kg/m³ · {fluidObj.note}
      </div>
    </div>
  );
}

export function LayerControls({ sim }) {
  const { showCS, setShowCS, showParticles, setShowParticles, showLabels, setShowLabels, focus, setFocus } = sim;
  const toggles = [
    { label: 'Batas Control Surface', checked: showCS, onToggle: () => setShowCS((v) => !v) },
    { label: 'Partikel aliran', checked: showParticles, onToggle: () => setShowParticles((v) => !v) },
    { label: 'Label skema', checked: showLabels, onToggle: () => setShowLabels((v) => !v) },
  ];

  return (
    <div className="flex flex-col gap-3 px-1 pt-3 border-t hairline">
      <div className="text-[12px] text-inkMuted">Lapisan visual</div>
      {toggles.map((t) => (
        <button
          key={t.label}
          type="button"
          role="switch"
          aria-checked={t.checked}
          onClick={t.onToggle}
          className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
        >
          <span>{t.label}</span>
          <span aria-hidden="true" className="toggle-btn" />
        </button>
      ))}
      <div className="flex flex-col gap-1.5 pt-1">
        <span className="text-[12px] text-inkMuted">Fokus inspeksi</span>
        <div className="grid grid-cols-3 gap-1.5">
          {[['both', 'Semua'], ['cv', 'CV'], ['cs', 'CS']].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              aria-pressed={focus === k}
              onClick={() => setFocus(k)}
              style={{ borderColor: focus === k ? 'rgba(56,189,248,0.5)' : undefined, color: focus === k ? '#ededed' : '#a1a1a6' }}
              className="btn-secondary h-10 lg:h-7 text-[12px]"
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
