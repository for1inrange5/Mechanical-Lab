import { useCallback } from 'react';
import ConceptCards from './components/ConceptCards.jsx';
import EquationPanel from './components/EquationPanel.jsx';
import HistoryChart from './components/HistoryChart.jsx';
import KpiStrip from './components/KpiStrip.jsx';
import { MobileControls, MobileTopBar } from './components/MobileChrome.jsx';
import Sidebar from './components/Sidebar.jsx';
import SimulationCanvas from './components/SimulationCanvas.jsx';
import { RichText } from './components/Tex.jsx';
import { useIsDesktop } from './lib/useMediaQuery.js';
import { deriveScenario } from './simulation/derive.js';
import { useSimulation } from './simulation/useSimulation.js';

export default function App() {
  const sim = useSimulation();
  const isDesktop = useIsDesktop();
  const {
    mode, mIn, mOut, vJet, jetAngle, pistonVel, telemetry, fluid, switchScenario,
    jetSubMode, elbowVIn, elbowVOut, elbowAngle,
    hydFrontBias, hydLeak, hydAirBubble,
    rocketM0, rocketMDry, rocketMdot, rocketVe, rocketFrame,
    pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct,
    pumpSubMode, pumpDp, pumpDm, pumpP1, pumpP2, pumpP5,
    planetNs, planetNr, planetOmegaIn, planetTorqueIn, planetLock,
    screwLeadMm, screwTorque, screwOmega, screwLossPct, screwStretchPct,
  } = sim;
  const {
    mOutEff, rateEff, pIn, pOut, fPlate, eqMass, cosTheta,
    hyd, elbow, pump, pumpEx2, pumpEx3, planetary, screw,
    rocketMass, rocketVel, rocketBurnTime, rocketBurnout, rocketMdotEff,
    rocketThrust, rocketAccel, rocketVGasGround, rocketPropRemain,
    fluidObj, concept,
    pageTitle, pageSubtitle, regimeDot, regimeLabel,
  } = deriveScenario({
    mode, mIn, mOut, vJet, jetAngle, pistonVel, telemetry, fluid,
    jetSubMode, elbowVIn, elbowVOut, elbowAngle,
    hydFrontBias, hydLeak, hydAirBubble,
    rocketM0, rocketMDry, rocketMdot, rocketVe, rocketFrame,
    pumpTorque, pumpOmegaRpm, pumpP3, pumpP4, pumpArea, pumpLossPct,
    pumpSubMode, pumpDp, pumpDm, pumpP1, pumpP2, pumpP5,
    planetNs, planetNr, planetOmegaIn, planetTorqueIn, planetLock,
    screwLeadMm, screwTorque, screwOmega, screwLossPct, screwStretchPct,
  });

  // Di mobile, pindah skenario lewat tab atas selalu membawa pengguna kembali ke kanvas.
  const handleMobileScenario = useCallback((nextMode) => {
    switchScenario(nextMode);
    window.scrollTo(0, 0);
  }, [switchScenario]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {isDesktop ? (
        <Sidebar sim={sim} mOutEff={mOutEff} fluidObj={fluidObj} />
      ) : (
        <MobileTopBar sim={sim} onSelectScenario={handleMobileScenario} />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-3 sm:gap-6 max-w-[1440px]">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
          <div>
            <h1 className="text-[22px] sm:text-[28px] font-medium leading-[1.15] tracking-tight text-inkPrimary">{pageTitle}</h1>
            <p className="text-[13px] sm:text-[14px] text-inkSecondary mt-1 sm:mt-1.5 max-w-[70ch] leading-relaxed sm:leading-normal"><RichText text={pageSubtitle} /></p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 whitespace-nowrap">
            <span className={`inline-block w-2 h-2 rounded-full ${regimeDot}`}></span>
            <span className="font-mono text-[12px] text-inkSecondary tabular-nums"><RichText text={regimeLabel} /></span>
          </div>
        </header>

        <KpiStrip
          mode={mode}
          mIn={mIn}
          mOutEff={mOutEff}
          rateEff={rateEff}
          pistonVel={pistonVel}
          telemetry={telemetry}
          pIn={pIn}
          pOut={pOut}
          fPlate={fPlate}
          eqMass={eqMass}
          jetAngle={jetAngle}
          jetSubMode={jetSubMode}
          elbow={elbow}
          hyd={hyd}
          hydLeak={hydLeak}
          hydAirBubble={hydAirBubble}
          rocketMass={rocketMass}
          rocketVel={rocketVel}
          rocketThrust={rocketThrust}
          rocketAccel={rocketAccel}
          rocketVGasGround={rocketVGasGround}
          rocketPropRemain={rocketPropRemain}
          rocketBurnout={rocketBurnout}
          rocketMdotEff={rocketMdotEff}
          pump={pump}
          pumpSubMode={pumpSubMode}
          pumpEx2={pumpEx2}
          pumpEx3={pumpEx3}
          planetary={planetary}
          screw={screw}
        />

        {/* Di mobile: kanvas sticky + kontrol inline di bawahnya. Di desktop: kolom biasa (lg:contents). */}
        <div className="flex flex-col gap-3 sm:gap-6 lg:contents">
          <div className="mobile-canvas-sticky -mx-4 bg-bgPage px-4 py-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:bg-transparent lg:p-0">
            <SimulationCanvas
              canvasRef={sim.canvasRef}
              mode={mode}
              telemetry={telemetry}
              inspectInfo={sim.inspectInfo}
              onCanvasMove={sim.onCanvasMove}
              onCanvasLeave={sim.onCanvasLeave}
            />
          </div>
          {!isDesktop && <MobileControls sim={sim} mOutEff={mOutEff} fluidObj={fluidObj} />}
        </div>

        {/* Chart + Live KaTeX Equation */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-3 sm:gap-4">
          <HistoryChart mode={mode} jetSubMode={jetSubMode} pumpSubMode={pumpSubMode} chartCanvasRef={sim.chartCanvasRef} />
          <EquationPanel
            mode={mode}
            mIn={mIn}
            mOutEff={mOutEff}
            rateEff={rateEff}
            vJet={vJet}
            jetAngle={jetAngle}
            cosTheta={cosTheta}
            pIn={pIn}
            pOut={pOut}
            fPlate={fPlate}
            eqMass={eqMass}
            jetSubMode={jetSubMode}
            elbow={elbow}
            elbowVIn={elbowVIn}
            elbowVOut={elbowVOut}
            elbowAngle={elbowAngle}
            hydBoundary={sim.hydBoundary}
            hyd={hyd}
            hydLeak={hydLeak}
            hydAirBubble={hydAirBubble}
            rocketM0={rocketM0}
            rocketMDry={rocketMDry}
            rocketMdot={rocketMdot}
            rocketMdotEff={rocketMdotEff}
            rocketVe={rocketVe}
            rocketMass={rocketMass}
            rocketVel={rocketVel}
            rocketBurnTime={rocketBurnTime}
            rocketBurnout={rocketBurnout}
            rocketThrust={rocketThrust}
            rocketAccel={rocketAccel}
            rocketVGasGround={rocketVGasGround}
            rocketFrame={rocketFrame}
            pump={pump}
            pumpSubMode={pumpSubMode}
            pumpEx2={pumpEx2}
            pumpEx3={pumpEx3}
            planetary={planetary}
            screw={screw}
          />
        </section>

        <ConceptCards concept={concept} />
      </main>
    </div>
  );
}
