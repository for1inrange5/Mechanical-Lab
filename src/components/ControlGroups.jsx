import { FLUIDS } from '../data/fluids.js';
import { fmt1, fmt2, fmtInt, fmtSigned1 } from '../lib/format.js';
import { PLANETARY_PRESETS, PUMP_EX2_PRESETS, PUMP_EX3_PRESETS, PUMP_MIT_OMEGA_RPM, PUMP_PRESETS, ROCKET_PRESETS, SCREW_DEFAULT_OMEGA, SCREW_PRESETS } from '../simulation/initial.js';
import Tex from './Tex.jsx';

// Grup kontrol yang dipakai bersama oleh Sidebar desktop dan panel kontrol mobile.
export function ScenarioControls({ sim, mOutEff }) {
  const {
    mode, mIn, setMIn, mOut, setMOut, vJet, setVJet, jetAngle, setJetAngle,
    jetSubMode, setJetSubMode, elbowVIn, setElbowVIn, elbowVOut, setElbowVOut, elbowAngle, setElbowAngle,
    pistonVel, setPistonVel,
    hydBoundary, setHydBoundary, hydFrontBias, setHydFrontBias,
    hydLeak, setHydLeak, hydAirBubble, setHydAirBubble,
    rocketM0, setRocketM0, rocketMDry, setRocketMDry,
    rocketMdot, setRocketMdot, rocketVe, setRocketVe,
    rocketFrame, setRocketFrame, applyRocketPreset,
    pumpTorque, setPumpTorque, pumpOmegaRpm, setPumpOmegaRpm,
    pumpP3, setPumpP3, pumpP4, setPumpP4, pumpArea, setPumpArea,
    pumpLossPct, setPumpLossPct, applyPumpPreset,
    pumpSubMode, setPumpSubMode, pumpDp, setPumpDp, pumpDm, setPumpDm,
    pumpP1, setPumpP1, pumpP2, setPumpP2, pumpP5, setPumpP5,
    planetNs, setPlanetNs, planetNr, setPlanetNr, planetOmegaIn, setPlanetOmegaIn,
    planetTorqueIn, setPlanetTorqueIn, planetLock, setPlanetLock,
    planetFrame, setPlanetFrame, applyPlanetaryPreset,
    screwLeadMm, setScrewLeadMm, screwTorque, setScrewTorque,
    screwOmega, setScrewOmega, screwLossPct, setScrewLossPct,
    screwStretchPct, setScrewStretchPct, applyScrewPreset,
  } = sim;

  const isExactMitOmega = Math.abs(pumpOmegaRpm - PUMP_MIT_OMEGA_RPM) < 0.01;
  const isExactTwoPi = Math.abs(screwOmega - SCREW_DEFAULT_OMEGA) < 0.02;
  const planetNp = Math.round((planetNr - planetNs) / 2);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="text-[12px] text-inkMuted px-1">
        {mode === 'planetary'
          ? 'Parameter roda gigi planet'
          : mode === 'screw'
            ? 'Parameter mekanisme ulir (Lead Screw)'
            : mode === 'pump'
          ? (pumpSubMode === 'ex2'
            ? 'Parameter pompa, motor & silinder (Ex II)'
            : pumpSubMode === 'ex3'
              ? 'Parameter & gauge p₁–p₅ (Ex III)'
              : 'Parameter pompa & silinder (Ex I)')
          : mode === 'rocket'
          ? 'Parameter roket (1D vertikal ideal)'
          : mode === 'jet'
            ? (jetSubMode === 'elbow' ? 'Parameter belokan pipa (Momentum 2D)' : 'Parameter semburan jet (Momentum Flow)')
            : mode === 'hydraulic'
              ? 'Parameter pipa hidrolik'
              : mode === 'moving'
                ? 'Parameter silinder piston'
                : 'Parameter aliran massa'}
      </div>

      {mode === 'jet' && (
        <div className="grid grid-cols-2 gap-1.5 px-1">
          <button
            type="button"
            aria-pressed={jetSubMode === 'plate'}
            onClick={() => setJetSubMode('plate')}
            className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${jetSubMode === 'plate' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
          >Jet ke pelat</button>
          <button
            type="button"
            aria-pressed={jetSubMode === 'elbow'}
            onClick={() => setJetSubMode('elbow')}
            className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${jetSubMode === 'elbow' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
          >Belokan pipa</button>
        </div>
      )}

      {mode !== 'rocket' && mode !== 'pump' && mode !== 'planetary' && mode !== 'screw' && (
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="sliderIn" className="text-inkSecondary">
              {mode === 'jet' || mode === 'hydraulic' ? <>Debit <Tex math="\dot{m}" /></> : <>Masuk <Tex math="\dot{m}_{\text{in}}" /></>}
            </label>
            <span className="font-mono text-pos tabular-nums">{fmt1(mIn)} kg/s</span>
          </div>
          <input id="sliderIn" type="range" min="0" max="15" step="0.5" value={mIn} onChange={(e) => setMIn(parseFloat(e.target.value))} />
        </div>
      )}

      {mode === 'planetary' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="text-[13px] text-inkSecondary">Komponen dikunci (<Tex math="\omega = 0" />)</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[['arm', 'Arm'], ['ring', 'Ring'], ['sun', 'Sun']].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={planetLock === k}
                  onClick={() => setPlanetLock(k)}
                  className={`surface-raised h-10 lg:h-8 px-1.5 text-[12px] ${planetLock === k ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
                >{lbl}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="text-[13px] text-inkSecondary">Kerangka pandang</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={planetFrame === 'ground'}
                onClick={() => setPlanetFrame('ground')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${planetFrame === 'ground' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Acuan tanah</button>
              <button
                type="button"
                aria-pressed={planetFrame === 'arm'}
                onClick={() => setPlanetFrame('arm')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${planetFrame === 'arm' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Duduk di arm</button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderPlanetNs" className="text-inkSecondary">Gigi Sun <Tex math="N_s" /></label>
              <span className="font-mono text-pos tabular-nums">{planetNs}</span>
            </div>
            <input id="sliderPlanetNs" type="range" min="12" max="40" step="2" value={planetNs} onChange={(e) => setPlanetNs(parseInt(e.target.value, 10))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderPlanetNr" className="text-inkSecondary">Gigi Ring <Tex math="N_r" /></label>
              <span className="font-mono text-accent tabular-nums">{planetNr}</span>
            </div>
            <input id="sliderPlanetNr" type="range" min={planetNs + 16} max="100" step="2" value={planetNr} onChange={(e) => setPlanetNr(parseInt(e.target.value, 10))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderPlanetOmega" className="text-inkSecondary">Input <Tex math="\omega_{\text{in}}" /></label>
              <span className="font-mono text-pos tabular-nums">{fmtSigned1(planetOmegaIn)} rpm</span>
            </div>
            <input id="sliderPlanetOmega" type="range" min="-200" max="200" step="10" value={planetOmegaIn} onChange={(e) => setPlanetOmegaIn(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderPlanetTorque" className="text-inkSecondary">Torsi input <Tex math="\tau_{\text{in}}" /></label>
              <span className="font-mono text-amberTone tabular-nums">{fmt1(planetTorqueIn)} N·m</span>
            </div>
            <input id="sliderPlanetTorque" type="range" min="1" max="50" step="1" value={planetTorqueIn} onChange={(e) => setPlanetTorqueIn(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPlanetaryPreset('caseA')}>{PLANETARY_PRESETS.caseA.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPlanetaryPreset('caseB')}>{PLANETARY_PRESETS.caseB.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPlanetaryPreset('overdrive')}>{PLANETARY_PRESETS.overdrive.label}</button>
            </div>
          </div>
          <div className="text-[11.5px] text-inkMuted px-1 leading-snug">
            <Tex math={`N_p = \\frac{N_r - N_s}{2} = ${planetNp}`} /> gigi · <span className="font-mono">+ = CCW</span>
          </div>
        </>
      )}

      {mode === 'screw' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderScrewLead" className="text-inkSecondary">Lead <Tex math="l" /></label>
              <span className="font-mono text-accent tabular-nums">{fmt1(screwLeadMm)} mm</span>
            </div>
            <input id="sliderScrewLead" type="range" min="1" max="20" step="0.5" value={screwLeadMm} onChange={(e) => setScrewLeadMm(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderScrewTorque" className="text-inkSecondary">Torsi <Tex math="T_{\text{applied}}" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(screwTorque)} N·m</span>
            </div>
            <input id="sliderScrewTorque" type="range" min="0.5" max="30" step="0.5" value={screwTorque} onChange={(e) => setScrewTorque(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderScrewOmega" className="text-inkSecondary">Putaran <Tex math="\omega" /></label>
              <span className="font-mono text-pos tabular-nums">{isExactTwoPi ? '2π' : fmt2(screwOmega)} rad/s</span>
            </div>
            <input id="sliderScrewOmega" type="range" min="0" max="25" step="0.1" value={screwOmega} onChange={(e) => setScrewOmega(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderScrewLoss" className="text-inkSecondary">Rugi gesekan <Tex math="P_{\text{loss}}" /></label>
              <span className={`font-mono tabular-nums ${screwLossPct >= 50 ? 'text-neg' : 'text-inkMuted'}`}>{screwLossPct}%</span>
            </div>
            <input id="sliderScrewLoss" type="range" min="0" max="85" step="5" value={screwLossPct} onChange={(e) => setScrewLossPct(parseInt(e.target.value, 10))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderScrewStretch" className="text-inkSecondary">Regangan <Tex math="\frac{dE_{\text{stretch}}}{dt}" /></label>
              <span className="font-mono text-accent tabular-nums">{screwStretchPct}%</span>
            </div>
            <input id="sliderScrewStretch" type="range" min="0" max="30" step="5" value={screwStretchPct} onChange={(e) => setScrewStretchPct(parseInt(e.target.value, 10))} />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyScrewPreset('ideal')}>{SCREW_PRESETS.ideal.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyScrewPreset('real')}>{SCREW_PRESETS.real.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyScrewPreset('fine')}>{SCREW_PRESETS.fine.label}</button>
            </div>
          </div>
          <div className="text-[11.5px] font-mono text-inkMuted px-1 leading-snug">
            Self-locking umum saat rugi gesekan ≥ 50%
          </div>
        </>
      )}

      {mode === 'pump' && (
        <>
          <div className="grid grid-cols-3 gap-1.5 px-1">
            {[['ex1', 'Ex I'], ['ex2', 'Ex II'], ['ex3', 'Ex III']].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                aria-pressed={pumpSubMode === k}
                onClick={() => setPumpSubMode(k)}
                className={`surface-raised h-10 lg:h-8 px-1.5 text-[12px] ${pumpSubMode === k ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >{lbl}</button>
            ))}
          </div>

          {pumpSubMode === 'ex1' && (
            <>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpTorque" className="text-inkSecondary">Torsi pompa <Tex math="T_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{fmt1(pumpTorque)} in·lbf</span>
                </div>
                <input id="sliderPumpTorque" type="range" min="1" max="50" step="1" value={pumpTorque} onChange={(e) => setPumpTorque(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpOmega" className="text-inkSecondary">Putaran <Tex math="\omega_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{isExactMitOmega ? '1000/(2π)' : fmt1(pumpOmegaRpm)} rpm</span>
                </div>
                <input id="sliderPumpOmega" type="range" min="0" max="500" step="1" value={pumpOmegaRpm} onChange={(e) => setPumpOmegaRpm(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP3" className="text-inkSecondary">Tekanan masuk <Tex math="p_3" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmtInt(pumpP3)} psi</span>
                </div>
                <input id="sliderPumpP3" type="range" min="0" max="3000" step="1" value={pumpP3} onChange={(e) => setPumpP3(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP4" className="text-inkSecondary">Tekanan balik <Tex math="p_4" /></label>
                  <span className="font-mono text-inkPrimary tabular-nums">{fmtInt(pumpP4)} psi</span>
                </div>
                <input id="sliderPumpP4" type="range" min="0" max="500" step="1" value={pumpP4} onChange={(e) => setPumpP4(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpArea" className="text-inkSecondary">Luas piston <Tex math="A_{\text{cyl}}" /></label>
                  <span className="font-mono text-accent tabular-nums">{fmt1(pumpArea)} in²</span>
                </div>
                <input id="sliderPumpArea" type="range" min="1" max="40" step="1" value={pumpArea} onChange={(e) => setPumpArea(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpLoss" className="text-inkSecondary">Rugi daya <Tex math="P_{\text{loss}}" /></label>
                  <span className={`font-mono tabular-nums ${pumpLossPct > 0 ? 'text-neg' : 'text-inkMuted'}`}>{pumpLossPct}%</span>
                </div>
                <input id="sliderPumpLoss" type="range" min="0" max="60" step="5" value={pumpLossPct} onChange={(e) => setPumpLossPct(parseInt(e.target.value, 10))} />
              </div>
              <div className="flex flex-col gap-2 px-1">
                <div className="text-[12px] text-inkMuted">Contoh kasus</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11.5px]" onClick={() => applyPumpPreset('mit')}>{PUMP_PRESETS.mit.label}</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11.5px]" onClick={() => applyPumpPreset('light')}>Ringan</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11.5px]" onClick={() => applyPumpPreset('loss')}>{PUMP_PRESETS.loss.label}</button>
                </div>
              </div>
            </>
          )}

          {pumpSubMode === 'ex2' && (
            <>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpDp" className="text-inkSecondary">Perpindahan pompa <Tex math="D_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{fmt2(pumpDp)} in³/rev</span>
                </div>
                <input id="sliderPumpDp" type="range" min="0.1" max="2.0" step="0.05" value={pumpDp} onChange={(e) => setPumpDp(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpDm" className="text-inkSecondary">Perpindahan motor <Tex math="D_m" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmt2(pumpDm)} in³/rev</span>
                </div>
                <input id="sliderPumpDm" type="range" min="0.2" max="3.0" step="0.05" value={pumpDm} onChange={(e) => setPumpDm(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpTorque" className="text-inkSecondary">Torsi pompa <Tex math="T_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{fmt2(pumpTorque)} in·lbf</span>
                </div>
                <input id="sliderPumpTorque" type="range" min="1" max="30" step="0.02" value={pumpTorque} onChange={(e) => setPumpTorque(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpOmega" className="text-inkSecondary">Putaran <Tex math="\omega_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{isExactMitOmega ? '1000/(2π)' : fmt1(pumpOmegaRpm)} rpm</span>
                </div>
                <input id="sliderPumpOmega" type="range" min="0" max="500" step="1" value={pumpOmegaRpm} onChange={(e) => setPumpOmegaRpm(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP3" className="text-inkSecondary">Tekanan <Tex math="p_3" /></label>
                  <span className="font-mono text-inkPrimary tabular-nums">{fmt1(pumpP3)} psi</span>
                </div>
                <input id="sliderPumpP3" type="range" min="0" max="200" step="1" value={pumpP3} onChange={(e) => setPumpP3(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP4" className="text-inkSecondary">Tekanan balik <Tex math="p_4" /></label>
                  <span className="font-mono text-inkPrimary tabular-nums">{fmt1(pumpP4)} psi</span>
                </div>
                <input id="sliderPumpP4" type="range" min="0" max="150" step="0.2" value={pumpP4} onChange={(e) => setPumpP4(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpArea" className="text-inkSecondary">Luas piston <Tex math="A_{\text{cyl}}" /></label>
                  <span className="font-mono text-accent tabular-nums">{fmt1(pumpArea)} in²</span>
                </div>
                <input id="sliderPumpArea" type="range" min="1" max="20" step="0.5" value={pumpArea} onChange={(e) => setPumpArea(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpLoss" className="text-inkSecondary">Rugi daya <Tex math="P_{\text{loss}}" /></label>
                  <span className={`font-mono tabular-nums ${pumpLossPct > 0 ? 'text-neg' : 'text-inkMuted'}`}>{pumpLossPct}%</span>
                </div>
                <input id="sliderPumpLoss" type="range" min="0" max="60" step="5" value={pumpLossPct} onChange={(e) => setPumpLossPct(parseInt(e.target.value, 10))} />
              </div>
              <div className="flex flex-col gap-2 px-1">
                <div className="text-[12px] text-inkMuted">Contoh kasus</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('mit')}>MIT</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('closed')}>{PUMP_EX2_PRESETS.closed.label}</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('equalD')}>{PUMP_EX2_PRESETS.equalD.label}</button>
                </div>
              </div>
            </>
          )}

          {pumpSubMode === 'ex3' && (
            <>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpDp" className="text-inkSecondary">Perpindahan pompa <Tex math="D_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{fmt2(pumpDp)} in³/rev</span>
                </div>
                <input id="sliderPumpDp" type="range" min="0.1" max="2.0" step="0.05" value={pumpDp} onChange={(e) => setPumpDp(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpDm" className="text-inkSecondary">Perpindahan motor <Tex math="D_m" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmt2(pumpDm)} in³/rev</span>
                </div>
                <input id="sliderPumpDm" type="range" min="0.2" max="3.0" step="0.05" value={pumpDm} onChange={(e) => setPumpDm(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpOmega" className="text-inkSecondary">Putaran <Tex math="\omega_p" /></label>
                  <span className="font-mono text-pos tabular-nums">{isExactMitOmega ? '1000/(2π)' : fmt1(pumpOmegaRpm)} rpm</span>
                </div>
                <input id="sliderPumpOmega" type="range" min="0" max="500" step="1" value={pumpOmegaRpm} onChange={(e) => setPumpOmegaRpm(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP1" className="text-inkSecondary">Tekanan <Tex math="p_1" /></label>
                  <span className="font-mono text-inkPrimary tabular-nums">{fmt1(pumpP1)} psi</span>
                </div>
                <input id="sliderPumpP1" type="range" min="0" max="80" step="1" value={pumpP1} onChange={(e) => setPumpP1(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP2" className="text-inkSecondary">Tekanan <Tex math="p_2" /></label>
                  <span className="font-mono text-pos tabular-nums">{fmt1(pumpP2)} psi</span>
                </div>
                <input id="sliderPumpP2" type="range" min="10" max="250" step="1" value={pumpP2} onChange={(e) => setPumpP2(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP3" className="text-inkSecondary">Tekanan <Tex math="p_3" /></label>
                  <span className="font-mono text-amberTone tabular-nums">{fmt1(pumpP3)} psi</span>
                </div>
                <input id="sliderPumpP3" type="range" min="0" max="200" step="1" value={pumpP3} onChange={(e) => setPumpP3(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP4" className="text-inkSecondary">Tekanan <Tex math="p_4" /></label>
                  <span className="font-mono text-accent tabular-nums">{fmt1(pumpP4)} psi</span>
                </div>
                <input id="sliderPumpP4" type="range" min="0" max="200" step="1" value={pumpP4} onChange={(e) => setPumpP4(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpP5" className="text-inkSecondary">Tekanan <Tex math="p_5" /></label>
                  <span className="font-mono text-inkPrimary tabular-nums">{fmt1(pumpP5)} psi</span>
                </div>
                <input id="sliderPumpP5" type="range" min="0" max="100" step="0.2" value={pumpP5} onChange={(e) => setPumpP5(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-1.5 px-1">
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="sliderPumpArea" className="text-inkSecondary">Luas piston <Tex math="A_{\text{cyl}}" /></label>
                  <span className="font-mono text-accent tabular-nums">{fmt1(pumpArea)} in²</span>
                </div>
                <input id="sliderPumpArea" type="range" min="1" max="20" step="0.5" value={pumpArea} onChange={(e) => setPumpArea(parseFloat(e.target.value))} />
              </div>
              <div className="flex flex-col gap-2 px-1">
                <div className="text-[12px] text-inkMuted">Contoh kasus</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('mit')}>MIT</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('throttle')}>{PUMP_EX3_PRESETS.throttle.label}</button>
                  <button type="button" className="btn-secondary h-10 lg:h-7 px-1 text-[11px]" onClick={() => applyPumpPreset('closed')}>{PUMP_EX3_PRESETS.closed.label}</button>
                </div>
              </div>
            </>
          )}

          <div className="text-[11.5px] font-mono text-inkMuted px-1 leading-snug">
            Satuan MIT · ω_p otomatis rpm → rad/s
          </div>
        </>
      )}

      {mode === 'rocket' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketM0" className="text-inkSecondary">Massa awal <Tex math="m_0" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(rocketM0)} kg</span>
            </div>
            <input
              id="sliderRocketM0"
              type="range"
              min={rocketMDry + 1}
              max="150"
              step="1"
              value={rocketM0}
              onChange={(e) => setRocketM0(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketMDry" className="text-inkSecondary">Massa kering <Tex math="m_{\text{dry}}" /></label>
              <span className="font-mono text-inkPrimary tabular-nums">{fmt1(rocketMDry)} kg</span>
            </div>
            <input
              id="sliderRocketMDry"
              type="range"
              min="5"
              max={Math.max(5, rocketM0 - 1)}
              step="1"
              value={rocketMDry}
              onChange={(e) => setRocketMDry(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketMdot" className="text-inkSecondary">Laju buang <Tex math="\dot{m}" /></label>
              <span className="font-mono text-neg tabular-nums">{fmt1(rocketMdot)} kg/s</span>
            </div>
            <input
              id="sliderRocketMdot"
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={rocketMdot}
              onChange={(e) => setRocketMdot(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderRocketVe" className="text-inkSecondary">Kecepatan gas <Tex math="v_e" /></label>
              <span className="font-mono text-amberTone tabular-nums">{fmt1(rocketVe)} m/s</span>
            </div>
            <input
              id="sliderRocketVe"
              type="range"
              min="5"
              max="80"
              step="1"
              value={rocketVe}
              onChange={(e) => setRocketVe(parseFloat(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[13px] text-inkSecondary">Kerangka acuan</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={rocketFrame === 'rocket'}
                onClick={() => setRocketFrame('rocket')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${rocketFrame === 'rocket' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Acuan roket</button>
              <button
                type="button"
                aria-pressed={rocketFrame === 'ground'}
                onClick={() => setRocketFrame('ground')}
                className={`surface-raised h-10 lg:h-8 px-2 text-[12px] ${rocketFrame === 'ground' ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >Acuan tanah</button>
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Preset roket</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => applyRocketPreset('light')}>{ROCKET_PRESETS.light.label}</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => applyRocketPreset('heavy')}>{ROCKET_PRESETS.heavy.label}</button>
            </div>
          </div>
          <div className="text-[12px] font-mono text-inkMuted px-1 leading-snug">
            Gas buang ideal · tanpa drag &amp; gravitasi
          </div>
        </>
      )}

      {(mode === 'tank' || mode === 'moving') && (
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="sliderOut" className="text-inkSecondary">Keluar <Tex math="\dot{m}_{\text{out}}" /></label>
            <span className="font-mono text-neg tabular-nums">{fmt1(mOutEff)} kg/s</span>
          </div>
          <input id="sliderOut" type="range" min="0" max="15" step="0.5" value={mOut} onChange={(e) => setMOut(parseFloat(e.target.value))} />
        </div>
      )}

      {mode === 'jet' && jetSubMode === 'elbow' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderElbowVIn" className="text-inkSecondary">Kecepatan masuk <Tex math="v_{\text{in}}" /></label>
              <span className="font-mono text-pos tabular-nums">{fmt1(elbowVIn)} m/s</span>
            </div>
            <input id="sliderElbowVIn" type="range" min="1" max="20" step="0.5" value={elbowVIn} onChange={(e) => setElbowVIn(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderElbowVOut" className="text-inkSecondary">Kecepatan keluar <Tex math="v_{\text{out}}" /></label>
              <span className="font-mono text-neg tabular-nums">{fmt1(elbowVOut)} m/s</span>
            </div>
            <input id="sliderElbowVOut" type="range" min="1" max="20" step="0.5" value={elbowVOut} onChange={(e) => setElbowVOut(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-inkSecondary">Sudut belok <Tex math="\theta" /></span>
              <span className="font-mono text-amberTone tabular-nums">{elbowAngle}°</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[45, 90, 135].map((ang) => (
                <button
                  key={ang}
                  type="button"
                  aria-pressed={elbowAngle === ang}
                  onClick={() => setElbowAngle(ang)}
                  className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${elbowAngle === ang ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
                >{ang}°</button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setElbowVIn(10.0); setElbowVOut(10.0); setElbowAngle(90); }}>Seragam (90°)</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setElbowVIn(8.0); setElbowVOut(16.0); setElbowAngle(90); }}>Mengecil (90°)</button>
            </div>
          </div>
          <div className="text-[11.5px] font-mono text-inkMuted px-1 leading-snug">
            +x kanan, +y atas · tekanan &amp; berat diabaikan
          </div>
        </>
      )}

      {mode === 'jet' && jetSubMode === 'plate' && (
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderVJet" className="text-inkSecondary">Kecepatan jet <Tex math="v" /></label>
              <span className="font-mono text-amberTone tabular-nums">{fmt1(vJet)} m/s</span>
            </div>
            <input id="sliderVJet" type="range" min="1.0" max="20" step="0.5" value={vJet} onChange={(e) => setVJet(parseFloat(e.target.value))} />
          </div>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderAngle" className="text-inkSecondary">Sudut belok <Tex math="\theta" /></label>
              <span className="font-mono text-amberTone tabular-nums">{jetAngle}°</span>
            </div>
            <input id="sliderAngle" type="range" min="0" max="180" step="5" value={jetAngle} onChange={(e) => setJetAngle(parseInt(e.target.value, 10))} />
            <div className="flex items-center justify-between text-[11px] font-mono text-inkMuted">
              <span>0° lolos</span>
              <span>90° pelat</span>
              <span>180° Pelton</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 px-1">
            <div className="text-[12px] text-inkMuted">Contoh kasus nyata</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(2.0); setVJet(6.0); setJetAngle(90); }}>Selang</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(4.0); setVJet(15.0); setJetAngle(90); }}>Cuci jet</button>
              <button type="button" className="btn-secondary h-10 lg:h-7 text-[12px]" onClick={() => { setMIn(5.0); setVJet(14.0); setJetAngle(180); }}>Pelton</button>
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
        <>
          <div className="flex flex-col gap-1.5 px-1">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sliderHydBias" className="text-inkSecondary">Bias depan / belakang</label>
              <span className="font-mono text-accent tabular-nums">{hydFrontBias}/{100 - hydFrontBias}%</span>
            </div>
            <input
              id="sliderHydBias"
              type="range"
              min="40"
              max="80"
              step="5"
              value={hydFrontBias}
              onChange={(e) => setHydFrontBias(parseInt(e.target.value, 10))}
            />
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <button
                type="button"
                aria-pressed={hydFrontBias === 60}
                onClick={() => setHydFrontBias(60)}
                className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${hydFrontBias === 60 ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >60/40 (Standar)</button>
              <button
                type="button"
                aria-pressed={hydFrontBias === 50}
                onClick={() => setHydFrontBias(50)}
                className={`surface-raised h-10 lg:h-7 px-2 text-[12px] ${hydFrontBias === 50 ? 'text-inkPrimary border-accent/50 bg-bgRaised' : 'text-inkMuted bg-transparent'}`}
              >50/50 (Rata)</button>
            </div>
          </div>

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

          <div className="flex flex-col gap-3 px-1 pt-2 border-t hairline">
            <div className="text-[12px] text-inkMuted">Gangguan sistem (uji ≠ 0)</div>
            <button
              type="button"
              role="switch"
              aria-checked={hydLeak}
              onClick={() => setHydLeak((v) => !v)}
              className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
            >
              <span>Bocor (manifold, 25%)</span>
              <span aria-hidden="true" className="toggle-btn" />
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={hydAirBubble}
              onClick={() => setHydAirBubble((v) => !v)}
              className="flex items-center justify-between gap-2 w-full text-left text-[13px] text-inkSecondary py-2 -my-2"
            >
              <span>Gelembung udara (kompresibel)</span>
              <span aria-hidden="true" className="toggle-btn" />
            </button>
            <div className="text-[11.5px] font-mono text-inkMuted leading-snug">
              {hydLeak && hydAirBubble
                ? 'Aktif: kebocoran + kompresi udara'
                : hydLeak
                  ? 'Aktif: ṁ_bocor keluar dari manifold'
                  : hydAirBubble
                    ? 'Aktif: d(ρV)/dt ≠ 0 (pedal empuk)'
                    : 'Normal: rapat & inkompresibel (d(ρV)/dt = 0)'}
            </div>
          </div>
        </>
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
