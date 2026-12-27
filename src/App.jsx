import ConceptCards from './components/ConceptCards.jsx';
import EquationPanel from './components/EquationPanel.jsx';
import HistoryChart from './components/HistoryChart.jsx';
import KpiStrip from './components/KpiStrip.jsx';
import Sidebar from './components/Sidebar.jsx';
import SimulationCanvas from './components/SimulationCanvas.jsx';
import { deriveScenario } from './simulation/derive.js';
import { useSimulation } from './simulation/useSimulation.js';

export default function App() {
  const sim = useSimulation();
  const { mode, mIn, mOut, vIn, vOut, pistonVel, telemetry, fluid } = sim;
  const {
    mOutEff, rateEff, pIn, pOut, fReak, fluidObj, concept,
    pageTitle, pageSubtitle, regimeDot, regimeLabel,
  } = deriveScenario({ mode, mIn, mOut, vIn, vOut, pistonVel, telemetry, fluid });

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar sim={sim} mOutEff={mOutEff} fluidObj={fluidObj} />

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1440px]">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-medium leading-[1.15] tracking-tight text-inkPrimary">{pageTitle}</h1>
            <p className="text-[14px] text-inkSecondary mt-1.5 max-w-[70ch]">{pageSubtitle}</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 whitespace-nowrap">
            <span className={`inline-block w-2 h-2 rounded-full ${regimeDot}`}></span>
            <span className="font-mono text-[12px] text-inkSecondary tabular-nums">{regimeLabel}</span>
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
          fReak={fReak}
        />

        <SimulationCanvas
          canvasRef={sim.canvasRef}
          mode={mode}
          telemetry={telemetry}
          inspectInfo={sim.inspectInfo}
          onCanvasMove={sim.onCanvasMove}
          onCanvasLeave={sim.onCanvasLeave}
        />

        {/* Chart + Live KaTeX Equation */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <HistoryChart mode={mode} chartCanvasRef={sim.chartCanvasRef} />
          <EquationPanel
            mode={mode}
            mIn={mIn}
            mOutEff={mOutEff}
            rateEff={rateEff}
            vIn={vIn}
            vOut={vOut}
            fReak={fReak}
            hydBoundary={sim.hydBoundary}
          />
        </section>

        <ConceptCards concept={concept} />
      </main>
    </div>
  );
}
