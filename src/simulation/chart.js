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
        y: { suggestedMin: -12, suggestedMax: 16, grid: { color: 'rgba(237,237,237,0.05)', drawTicks: false }, border: { color: 'rgba(237,237,237,0.08)' }, ticks: { color: '#85858b', font: { family: 'IBM Plex Mono', size: 11 } } },
      },
    },
  });
}

// Ganti label dataset, warna, dan rentang sumbu Y sesuai skenario aktif.
export function applyChartMode(chart, mode) {
  if (mode === 'nozzle') {
    chart.data.datasets[0].label = 'P_in (N)';
    chart.data.datasets[1].label = 'P_out (N)';
    chart.data.datasets[2].label = 'F_reaksi (N)';
    chart.data.datasets[2].borderColor = '#d99b26';
    chart.data.datasets[2].backgroundColor = 'rgba(217, 155, 38, 0.10)';
    chart.options.scales.y.suggestedMin = -10;
    chart.options.scales.y.suggestedMax = 100;
  } else {
    chart.data.datasets[0].label = 'm_in (kg/s)';
    chart.data.datasets[1].label = 'm_out (kg/s)';
    chart.data.datasets[2].label = 'dm/dt (kg/s)';
    chart.data.datasets[2].borderColor = '#38bdf8';
    chart.data.datasets[2].backgroundColor = 'rgba(56, 189, 248, 0.08)';
    chart.options.scales.y.suggestedMin = -12;
    chart.options.scales.y.suggestedMax = 16;
  }
  chart.update();
}
