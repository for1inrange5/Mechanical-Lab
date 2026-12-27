# Mechanical-Lab

Simulasi web interaktif untuk mempelajari konsep dasar teknik mesin (mengacu pada **MIT 2.000 — How and Why Machines Work**): **Control Volume (CV)**, **Control Surface (CS)**, neraca massa, dan **Momentum Flow**.

Dirancang dengan antarmuka instrumen teknik gelap yang tenang (*unslop* graphite theme), tanpa gradien neon maupun dekorasi berlebih, serta dilengkapi persamaan LaTeX yang terbarui secara langsung mengikuti parameter simulasi.

## Skenario Materi

Setiap konsep dipisahkan ke dalam skenario independen dengan kontrol, metrik, grafik, dan kartu materi masing-masing:

1. **Tangki Statis (Fixed CV)** — Neraca massa murni ($\sum \dot{m}_{\text{in}} - \sum \dot{m}_{\text{out}} = \frac{dm_{\text{CV}}}{dt}$), membedakan batas CS berpori (pipa) dan dinding padat, lengkap dengan kondisi cepat (*Isi*, *Tunak*, *Kuras*) serta indikator luapan (*overflow*).
2. **Pipa Rem Hidrolik (Incompressible CV)** — Menunjukkan keseimbangan massa seketika ($\dot{m}_{\text{in}} = \dot{m}_{\text{out}}, \frac{dm}{dt} = 0$) dan perbandingan pemilihan batas CS di pipa kaku vs ujung piston bergerak.
3. **Piston Bergerak (Moving CV)** — Visualisasi batas CS atas yang ikut bergerak mengikuti kepala piston sehingga volume $V(t)$ berubah terhadap waktu, beserta konsep kecepatan relatif $\vec{v}_{\text{rel}} = \vec{v} - \vec{v}_{\text{CS}}$.
4. **Nosel Penyempit (Momentum Flow)** — Simulasi aliran momentum konvektif ($\dot{\vec{P}} = \dot{m}\vec{v}$) pada nosel dengan dudukan penahan, partikel jet yang dipercepat, vektor gaya reaksi $F_{\text{reaksi}}$, serta preset **Selang**, **Nosel jet**, dan **Roket**.

## Teknologi yang Digunakan

- **React 18** (`react`, `react-dom`, `@babel/standalone`) — Pengelolaan state interaktif dan komponen UI modular tanpa langkah build (*zero-build*) agar langsung berjalan di GitHub Pages.
- **HTML5 High-DPI Canvas 2D API** — Animasi partikel aliran 60 fps, visualisasi batas CV/CS, vektor gaya/momentum, dan rendering notasi matematika ber-overdot ($\dot{m}, \dot{P}$).
- **KaTeX 0.16** — Rendering persamaan LaTeX real-time dengan fallback HTML/CSS otomatis.
- **Chart.js 4** — Grafik riwayat 20 detik terakhir untuk neraca massa (kg/s) maupun aliran momentum (Newton).
- **Tailwind CSS 3 & Lucide Icons** — Tata letak responsif dan ikon garis seragam.
- **IBM Plex Sans & IBM Plex Mono** — Tipografi teknis dengan angka tabular (`tabular-nums`).

## Cara Menjalankan Lokal

Karena proyek ini tidak memerlukan proses *build*, cukup buka `index.html` langsung di browser atau jalankan server statis lokal:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## Pintasan Keyboard

- `Space` — Jeda / lanjutkan simulasi
- `R` — Ulang (*reset*) parameter skenario aktif
