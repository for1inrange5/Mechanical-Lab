# VirtMech-Lab

Simulasi web interaktif untuk mempelajari konsep dasar teknik mesin (mengacu pada **MIT 2.000 — How and Why Machines Work**): **Control Volume (CV)**, **Control Surface (CS)**, neraca massa, dan **Momentum Flow**.

Dibangun sebagai aplikasi **React 18 + Vite** dengan antarmuka instrumen teknik gelap yang tenang (*unslop* graphite theme), tanpa gradien neon maupun dekorasi berlebih, serta dilengkapi persamaan LaTeX yang terbarui secara langsung mengikuti parameter simulasi.

## Skenario Materi

Setiap konsep dipisahkan ke dalam skenario independen dengan kontrol, metrik, grafik, dan kartu materi masing-masing:

1. **Tangki Statis (Fixed CV)** — Neraca massa murni ($\sum \dot{m}_{\text{in}} - \sum \dot{m}_{\text{out}} = \frac{dm_{\text{CV}}}{dt}$), membedakan batas CS berpori (pipa) dan dinding padat, lengkap dengan kondisi cepat (*Isi*, *Tunak*, *Kuras*) serta indikator luapan (*overflow*).
2. **Sistem Rem Hidrolik 4 Roda (Automotive Braking CV)** — Manifold bercabang dari master silinder ke 4 kaliper roda (`FL`, `FR`, `BL`, `BR`) dengan pengaturan bias depan-belakang (default **60/40**, opsi **50/50**), pilihan batas CS pipa/manifold kaku vs ujung piston, serta toggle gangguan **Bocor (manifold, 25%)** dan **Gelembung udara (kompresibel)** untuk mengamati `d(ρV)/dt ≠ 0` dan membandingkannya dengan kondisi normal.
3. **Piston Bergerak (Moving CV)** — Visualisasi batas CS atas yang ikut bergerak mengikuti kepala piston sehingga volume $V(t)$ berubah terhadap waktu, beserta konsep kecepatan relatif $\vec{v}_{\text{rel}} = \vec{v} - \vec{v}_{\text{CS}}$.
4. **Momentum Flow — Jet ke Pelat/Sudu & Belokan Pipa (Elbow)** — Dua sub-mode dalam satu skenario:
   - **Jet ke pelat:** semburan air menumbuk pelat datar (90°), deflektor sudut bebas (θ), atau mangkuk turbin Pelton (180°) lengkap dengan beban statis setara ($m_{\text{ekuiv}} = F/g$) serta preset **Selang**, **Cuci jet**, dan **Pelton**.
   - **Belokan pipa (elbow):** aliran masuk horizontal (+x) dan keluar berbelok **45° / 90° / 135°** dengan kecepatan masuk/keluar terpisah (`v_in`, `v_out`); menghitung gaya vektor $\vec{F} = \dot{m}(\vec{v}_{\text{out}} - \vec{v}_{\text{in}})$ (komponen `Fx`, `Fy`, resultan `|F|`, sudut `α`) serta pasangan aksi-reaksi pada dinding belokan (`F_dinding = −F`).
5. **Roket (Moving CV)** — Model roket 1D vertikal ideal (tanpa drag dan tanpa gravitasi) dengan massa berubah $m(t) = m_0 - \dot{m}t \ge m_{\text{dry}}$, gaya dorong $F_{\text{thrust}} = \dot{m}_{\text{eff}} v_e$, percepatan $a = F / m(t)$ (integrasi eksak Tsiolkovsky per langkah), preset **Roket ringan** dan **Roket berat**, serta pembanding kerangka **Acuan roket** vs **Acuan tanah** ($v_{\text{gas,tanah}} = v_{\text{roket}} - v_e$).
6. **Pompa & Silinder Hidrolik (Power Balance — Ex I / II / III)** — Tiga sub-mode Contoh I–III **MIT PSDAM Lab (2002)**:
   - **Ex I (Pompa & silinder):** menyorot titik **Power in** ($T_p\omega_p$) dan **Power out** ($F_{\text{cyl}}v_{\text{cyl}}$) di batas sistem; default $F_{\text{cyl}} = 10.000\text{ lbf}$, $v_{\text{cyl}} = 0{,}0167\text{ in/s}$, lengkap dengan konversi SI ringkas dan slider rugi daya `P_loss`.
   - **Ex II (Pompa, motor, & silinder):** dua keluaran daya ($T_m\omega_m$ dan $F_{\text{cyl}}v_{\text{cyl}}$) dengan kontinuitas debit $Q_p = Q_m = Q_{\text{cyl}}$ ($\omega_m = 500/2\pi\text{ rpm}$, $v_{\text{cyl}} = 0{,}2653\text{ in/s}$); menjelaskan perbedaan $T_m = 12{,}60$ (neraca global dengan $p_4 = 33{,}2\text{ psi}$) vs $8{,}91\text{ in}\cdot\text{lbf}$ (catatan slide / saat $p_4 = 10\text{ psi}$).
   - **Ex III (Gauge `p₁–p₅` & CS lokal pompa):** memakai Control Surface lokal pada pompa ($T_p = 7{,}16\text{ in}\cdot\text{lbf}$), motor ($T_m = 8{,}91\text{ in}\cdot\text{lbf}$), katup (rugi pencekikan bila $p_3 > p_4$), dan silinder ($F_{\text{cyl}} = 54{,}0\text{ lbf}$), sekaligus mengaudit daya sisa $(p_5 - p_1)Q$.
7. **Hubungan Roda Gigi Planet (Planetary Gear)** — Animasi roda gigi saling mengait (sun, 3 planet, carrier/arm, dan ring bergigi dalam) berbasis persamaan Patrick Petri $-\frac{N_s}{N_r} = \frac{\omega_r - \omega_a}{\omega_s - \omega_a}$. Mendukung penguncian **Arm** (*reverse*), **Ring** (reduksi gigi 1, $4\times$ torsi), dan **Sun** (*overdrive*), serta toggle kerangka **Acuan tanah** vs **Duduk di arm**.
8. **Mekanisme Ulir (Lead Screw)** — Animasi poros berulir bergerak melewati mur diam (*grounded*) dengan dimensi **Lead ($l$)**, neraca daya $P_{\text{applied}} = P_{\text{exert}} + P_{\text{loss}} + \frac{dE_{\text{stretch}}}{dt}$, indikator **self-locking** (rugi gesekan $\ge 50\%$), bar alokasi daya real-time, dan preset **Ideal 0%**, **Nyata 60%**, serta **Lead 2 mm**.

Semua anotasi penting di kanvas — label CV/CS, keterangan komponen (Master, Kaliper, kepala piston, dinding silinder, pelat/mangkuk Pelton, penyangga, dinding penahan, badan/tangki propelan/nosel roket, dinding padat, batas bergerak), dan tag besaran (`m_in`, `m_out`, `v_p`, `P_in,x`, `P_out,x`, `F_pelat`, `F_thrust`, `m(t)`, `v_roket`, `v_gas,tanah`, `θ`, dll.) — menampilkan sorotan tipis dan penjelasan singkat saat diarahkan kursor (desktop) atau diketuk (sentuh).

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
VirtMech-Lab/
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
3. Push ke `main` (atau jalankan workflow *Deploy to GitHub Pages* secara manual), lalu situs tersedia di `https://<username>.github.io/VirtMech-Lab/`.

`base: './'` pada `vite.config.js` membuat aset hasil build tetap dimuat dengan benar saat disajikan dari sub-path repositori.

## Pintasan Keyboard

- `Space` — Jeda / lanjutkan simulasi
- `R` — Ulang (*reset*) parameter skenario aktif
