// Konfigurasi Chart.js untuk grafik riwayat 20 detik terakhir.
import Chart from 'chart.js/auto';

export function createHistoryChart(canvas, history) {
  return new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: history.labels,
      datasets: [
        { label: 'm_in (kg/s)', data: history.a, borderColor: '#4cc38a', borderWidth: 1.75, pointRadius: 0, tension: 0.25 },
        { label: 'm_out (kg/s)', data: history.b, borderColor: '#e5484d', borderWidth: 1.75, pointRadius: 0, tension: 0.25 },
        { label: 'dm/dt (kg/s)', data: history.c, borderColor: '#38bdf8', borderWidth: 2, backgroundColor: 'rgba(56, 189, 248, 0.08)', fill: true, pointRadius: 0, tension: 0.25 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0f0f10', borderColor: 'rgba(237,237,237,0.12)', borderWidth: 1,
          titleFont: { family: 'IBM Plex Mono', size: 11 }, bodyFont: { family: 'IBM Plex Mono', size: 11 },
          titleColor: '#a1a1a6', bodyColor: '#ededed', padding: 10, cornerRadius: 6,
        },
      },
      scales: {
        x: { grid: { color: 'rgba(237,237,237,0.04)', drawTicks: false }, border: { color: 'rgba(237,237,237,0.08)' }, ticks: { color: '#85858b', font: { family: 'IBM Plex Mono', size: 11 }, maxTicksLimit: 6 } },
        y: {
          suggestedMin: -12, suggestedMax: 16,
          grid: { color: 'rgba(237,237,237,0.05)', drawTicks: false },
          border: { color: 'rgba(237,237,237,0.08)' },
          ticks: { color: '#85858b', font: { family: 'IBM Plex Mono', size: 11 } },
          title: { display: false, text: '', color: '#85858b', font: { family: 'IBM Plex Mono', size: 10 } },
        },
        y1: {
          display: false,
          position: 'right',
          suggestedMin: 0, suggestedMax: 140,
          grid: { drawOnChartArea: false, drawTicks: false },
          border: { color: 'rgba(237,237,237,0.08)' },
          ticks: { color: '#85858b', font: { family: 'IBM Plex Mono', size: 11 } },
          title: { display: false, text: 'v (m/s) · m (kg)', color: '#85858b', font: { family: 'IBM Plex Mono', size: 10 } },
        },
      },
    },
  });
}

// Ganti label dataset, warna, dan rentang sumbu Y sesuai skenario aktif.
export function applyChartMode(chart, mode, jetSubMode = 'plate', calcSubMode = 'derivative') {
  const ds = chart.data.datasets;
  const y = chart.options.scales.y;
  const y1 = chart.options.scales.y1;

  if (mode === 'calculus' && calcSubMode === 'integral') {
    ds[0].label = 'Riemann Σ (kg)';
    ds[0].borderColor = '#d99b26';
    ds[0].yAxisID = 'y';
    ds[1].label = 'Eksak ∫ (kg)';
    ds[1].borderColor = '#38bdf8';
    ds[1].yAxisID = 'y';
    ds[2].label = 'Laju ṁ(t) (kg/s)';
    ds[2].borderColor = '#4cc38a';
    ds[2].backgroundColor = 'rgba(76, 195, 138, 0.08)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y1';
    y.suggestedMin = -25;
    y.suggestedMax = 45;
    y.title.display = true;
    y.title.text = 'Akumulasi Δm (kg)';
    y1.display = true;
    y1.suggestedMin = -16;
    y1.suggestedMax = 16;
    y1.title.display = true;
    y1.title.text = 'Laju ṁ(t) (kg/s)';
  } else if (mode === 'calculus') {
    ds[0].label = 'Δm/Δt sekan (kg/s)';
    ds[0].borderColor = '#d99b26';
    ds[0].yAxisID = 'y';
    ds[1].label = 'dm/dt sesaat (kg/s)';
    ds[1].borderColor = '#38bdf8';
    ds[1].yAxisID = 'y';
    ds[2].label = 'Galat |sekan − sesaat| (kg/s)';
    ds[2].borderColor = '#e5484d';
    ds[2].backgroundColor = 'rgba(229, 72, 77, 0.08)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y';
    y.suggestedMin = -14;
    y.suggestedMax = 14;
    y.title.display = true;
    y.title.text = 'Laju (kg/s)';
    y1.display = false;
    y1.title.display = false;
  } else if (mode === 'rocket') {
    ds[0].label = 'F_thrust (N)';
    ds[0].borderColor = '#d99b26';
    ds[0].yAxisID = 'y';
    ds[1].label = 'v_roket (m/s)';
    ds[1].borderColor = '#38bdf8';
    ds[1].yAxisID = 'y1';
    ds[2].label = 'm(t) (kg)';
    ds[2].borderColor = '#4cc38a';
    ds[2].backgroundColor = 'rgba(76, 195, 138, 0.08)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y1';
    y.suggestedMin = 0;
    y.suggestedMax = 200;
    y.title.display = true;
    y.title.text = 'F_thrust (N)';
    y1.display = true;
    y1.suggestedMin = 0;
    y1.suggestedMax = 140;
    y1.title.display = true;
    y1.title.text = 'v (m/s) · m (kg)';
  } else if (mode === 'jet' && jetSubMode === 'elbow') {
    ds[0].label = 'F_x (N)';
    ds[0].borderColor = '#38bdf8';
    ds[0].yAxisID = 'y';
    ds[1].label = 'F_y (N)';
    ds[1].borderColor = '#4cc38a';
    ds[1].yAxisID = 'y';
    ds[2].label = '|F| resultan (N)';
    ds[2].borderColor = '#d99b26';
    ds[2].backgroundColor = 'rgba(217, 155, 38, 0.10)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y';
    y.suggestedMin = -120;
    y.suggestedMax = 140;
    y.title.display = true;
    y.title.text = 'Gaya (N)';
    y1.display = false;
    y1.title.display = false;
  } else if (mode === 'jet') {
    ds[0].label = 'P_in,x (N)';
    ds[0].borderColor = '#4cc38a';
    ds[0].yAxisID = 'y';
    ds[1].label = 'P_out,x (N)';
    ds[1].borderColor = '#e5484d';
    ds[1].yAxisID = 'y';
    ds[2].label = 'F_pelat (N)';
    ds[2].borderColor = '#d99b26';
    ds[2].backgroundColor = 'rgba(217, 155, 38, 0.10)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y';
    y.suggestedMin = -80;
    y.suggestedMax = 160;
    y.title.display = false;
    y1.display = false;
    y1.title.display = false;
  } else if (mode === 'hydraulic') {
    ds[0].label = 'm_in (kg/s)';
    ds[0].borderColor = '#4cc38a';
    ds[0].yAxisID = 'y';
    ds[1].label = 'Σm_roda (kg/s)';
    ds[1].borderColor = '#e5484d';
    ds[1].yAxisID = 'y';
    ds[2].label = 'Selisih / d(ρV)/dt (kg/s)';
    ds[2].borderColor = '#38bdf8';
    ds[2].backgroundColor = 'rgba(56, 189, 248, 0.08)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y';
    y.suggestedMin = -4;
    y.suggestedMax = 12;
    y.title.display = false;
    y1.display = false;
    y1.title.display = false;
  } else {
    ds[0].label = 'm_in (kg/s)';
    ds[0].borderColor = '#4cc38a';
    ds[0].yAxisID = 'y';
    ds[1].label = 'm_out (kg/s)';
    ds[1].borderColor = '#e5484d';
    ds[1].yAxisID = 'y';
    ds[2].label = 'dm/dt (kg/s)';
    ds[2].borderColor = '#38bdf8';
    ds[2].backgroundColor = 'rgba(56, 189, 248, 0.08)';
    ds[2].fill = true;
    ds[2].yAxisID = 'y';
    y.suggestedMin = -12;
    y.suggestedMax = 16;
    y.title.display = false;
    y1.display = false;
    y1.title.display = false;
  }
  chart.update();
}
