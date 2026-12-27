# Mechanical-Lab

Simulasi web interaktif untuk mempelajari konsep dasar teknik mesin (mengacu pada **MIT 2.000 — How and Why Machines Work**): **Control Volume (CV)**, **Control Surface (CS)**, neraca massa, dan **Momentum Flow**.

Dibangun sebagai aplikasi **React 18 + Vite** dengan antarmuka instrumen teknik gelap yang tenang (*unslop* graphite theme), tanpa gradien neon maupun dekorasi berlebih, serta dilengkapi persamaan LaTeX yang terbarui secara langsung mengikuti parameter simulasi.

## Skenario Materi

Setiap konsep dipisahkan ke dalam skenario independen dengan kontrol, metrik, grafik, dan kartu materi masing-masing:

1. **Tangki Statis (Fixed CV)** — Neraca massa murni ($\sum \dot{m}_{\text{in}} - \sum \dot{m}_{\text{out}} = \frac{dm_{\text{CV}}}{dt}$), membedakan batas CS berpori (pipa) dan dinding padat, lengkap dengan kondisi cepat (*Isi*, *Tunak*, *Kuras*) serta indikator luapan (*overflow*).
2. **Pipa Rem Hidrolik (Incompressible CV)** — Menunjukkan keseimbangan massa seketika ($\dot{m}_{\text{in}} = \dot{m}_{\text{out}}, \frac{dm}{dt} = 0$) dan perbandingan pemilihan batas CS di pipa kaku vs ujung piston bergerak.
3. **Piston Bergerak (Moving CV)** — Visualisasi batas CS atas yang ikut bergerak mengikuti kepala piston sehingga volume $V(t)$ berubah terhadap waktu, beserta konsep kecepatan relatif $\vec{v}_{\text{rel}} = \vec{v} - \vec{v}_{\text{CS}}$.
4. **Nosel Penyempit (Momentum Flow)** — Simulasi aliran momentum konvektif ($\dot{\vec{P}} = \dot{m}\vec{v}$) pada nosel dengan dudukan penahan, partikel jet yang dipercepat, vektor gaya reaksi $F_{\text{reaksi}}$, serta preset **Selang**, **Nosel jet**, dan **Roket**.

Semua anotasi penting di kanvas — label CV/CS, keterangan komponen (Master, Kaliper, kepala piston, dinding silinder, flensa nosel, dinding padat, batas bergerak, dudukan nosel), dan tag besaran (`m_in`, `m_out`, `v_p`, `P_in`, `P_out`, `F_reaksi`, dll.) — menampilkan sorotan tipis dan penjelasan singkat saat diarahkan kursor (desktop) atau diketuk (sentuh).

## Teknologi yang Digunakan

- **React 18** (`react`, `react-dom`) — komponen UI modular berbasis JSX di bawah `src/`, state dikelola dengan hooks (`useState`, `useRef`, `useEffect`, `useCallback`).
- **Vite 7** — dev server dengan HMR dan build produksi ter-minifikasi.
- **Tailwind CSS 3** — tema kustom (`tailwind.config.js`): palet graphite, aksen biru/amber, tipografi IBM Plex.
- **HTML5 High-DPI Canvas 2D API** — animasi partikel aliran 60 fps, visualisasi batas CV/CS, vektor gaya/momentum, hotspot inspeksi label/skema, dan rendering notasi matematika ber-overdot ($\dot{m}, \dot{P}$).
- **KaTeX 0.16** — rendering persamaan LaTeX real-time dengan fallback HTML/CSS otomatis.
- **Chart.js 4** — grafik riwayat 20 detik terakhir untuk neraca massa (kg/s) maupun aliran momentum (Newton).
- **Lucide React** — ikon garis seragam.
- **IBM Plex Sans & IBM Plex Mono** — tipografi teknis dengan angka tabular (`tabular-nums`).

## Cara Menjalankan Lokal

Prasyarat: **Node.js 20.19+ atau 22.12+** dan npm.

```bash
npm install
npm run dev      # server pengembangan di http://localhost:5173
```

Perintah lain:

```bash
npm run build    # build produksi ke folder dist/
npm run preview  # menyajikan hasil build secara lokal
```

> Sebelumnya proyek ini berupa satu berkas `index.html` *zero-build* (React + Babel dari CDN). Sekarang seluruh logika sudah dimodularkan ke `src/` dan `index.html` hanyalah titik masuk Vite.

## Struktur Proyek

```text
Mechanical-Lab/
├─ index.html                    # Titik masuk Vite (mount #root, font, favicon)
├─ package.json
├─ vite.config.js                # base './' agar kompatibel dengan GitHub Pages
├─ tailwind.config.js            # Tema warna, font, darkMode class
├─ postcss.config.js
├─ .github/workflows/deploy.yml  # Build + deploy otomatis ke GitHub Pages
└─ src/
   ├─ main.jsx                   # Bootstrap React (createRoot + StrictMode)
   ├─ App.jsx                    # Komposisi halaman: sidebar desktop / chrome mobile + konten
   ├─ index.css                  # Tailwind layers + gaya kustom (tombol, slider, mobile, dll.)
   ├─ components/
   │  ├─ Sidebar.jsx             # Sidebar desktop: skenario, slider, preset, fluida, toggle visual
   │  ├─ MobileChrome.jsx        # Bar atas mobile sticky + panel kontrol inline
   │  ├─ ControlGroups.jsx       # Grup kontrol bersama desktop & mobile
   │  ├─ ScenarioTabs.jsx        # Tab skenario (stacked desktop / chips mobile)
   │  ├─ PlaybackButtons.jsx     # Tombol Jeda/Lanjut + Ulang
   │  ├─ KpiStrip.jsx            # Empat kartu metrik utama
   │  ├─ SimulationCanvas.jsx    # Panggung canvas + tooltip inspeksi semua label/anotasi
   │  ├─ HistoryChart.jsx        # Kartu grafik riwayat (Chart.js)
   │  ├─ EquationPanel.jsx       # Persamaan aktif + substitusi nilai
   │  ├─ ConceptCards.jsx        # Kartu materi inti per skenario
   │  ├─ Tex.jsx                 # Renderer KaTeX dengan fallback
   │  └─ LucideIcon.jsx          # Pemetaan ikon lucide-react
   ├─ data/
   │  ├─ fluids.js               # Properti & warna fluida kerja
   │  ├─ scenarios.js            # Daftar skenario (label desktop + chip mobile)
   │  ├─ concepts.js             # Konten kartu materi
   │  └─ texFallback.js          # Fallback HTML/CSS notasi matematika
   ├─ lib/
   │  ├─ format.js               # Format angka (koma desimal, tanda +/−)
   │  └─ useMediaQuery.js        # Hook breakpoint desktop (>=1024px)
   └─ simulation/
      ├─ useSimulation.js        # State, efek, loop 60fps, aksi skenario, keyboard
      ├─ physics.js              # Langkah fisika per frame (neraca massa, partikel)
      ├─ scenes.js               # Adegan canvas tiap skenario + pendaftaran hotspot
      ├─ draw.js                 # Primitif gambar: grid, panah, tag, kotak CS
      ├─ inspect.js              # Teks keterangan & hit-testing hotspot anotasi kanvas
      ├─ chart.js                # Konfigurasi Chart.js per mode
      ├─ derive.js               # Nilai turunan untuk KPI, judul, status rezim
      └─ initial.js              # State awal simulasi, partikel, riwayat grafik
```

## Dokumentasi Pengembangan

- [AGENTS.md](./AGENTS.md) — panduan kerja agen/kontributor: visi produk, konstitusi desain, arsitektur & aturan teknis, kontrak fisika, dan checklist verifikasi.
- [ROADMAP.md](./ROADMAP.md) — rencana pengembangan bertahap (Fase 0–3) beserta kriteria penerimaan.

## Deploy ke GitHub Pages

Repositori ini otomatis di-build dan di-deploy oleh GitHub Actions setiap kali ada push ke branch `main` (lihat `.github/workflows/deploy.yml`).

1. Buka **Settings → Pages** di repositori GitHub.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
3. Push ke `main` (atau jalankan workflow *Deploy to GitHub Pages* secara manual), lalu situs tersedia di `https://<username>.github.io/Mechanical-Lab/`.

`base: './'` pada `vite.config.js` membuat aset hasil build tetap dimuat dengan benar saat disajikan dari sub-path repositori.

## Pintasan Keyboard

- `Space` — Jeda / lanjutkan simulasi
- `R` — Ulang (*reset*) parameter skenario aktif
