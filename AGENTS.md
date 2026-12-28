# AGENTS.md — Panduan Kerja Agen untuk VirtMech-Lab

> Dokumen ini adalah **kompas** proyek. Baca sampai habis sebelum mengubah kode.
> Backlog dan rencana pengembangan ada di [ROADMAP.md](./ROADMAP.md).

## 1. Apa ini dan untuk siapa

VirtMech-Lab adalah laboratorium simulasi interaktif berbahasa Indonesia untuk konsep dasar teknik mesin (referensi MIT 2.000 — *How and Why Machines Work*): **Control Volume (CV)**, **Control Surface (CS)**, neraca massa, dan **Momentum Flow**.

- Live: https://for1inrange5.github.io/VirtMech-Lab/
- Repo: https://github.com/for1inrange5/VirtMech-Lab
- Pengguna: mahasiswa teknik, pelajar mandiri, dan pengajar yang butuh demonstrasi kelas.
- Bukan tujuan: landing page marketing, kalkulator teknik umum, atau mesin fisika riset.

**North Star:** pengguna bisa **memprediksi → memanipulasi → mengamati → menjelaskan**.
Setiap perubahan harus membuat minimal salah satu dari empat langkah itu lebih jelas, lebih benar, atau lebih cepat. Jika sebuah fitur hanya mempercantik tanpa memperkuat salah satunya, tunda dulu.

## 2. Status jujur saat ini

Per Des 2026 (setelah item ROADMAP 1.6) — **fondasi sudah kuat, belum selesai sebagai produk belajar**.

**Sudah kuat**
- Migrasi penuh dari satu file `index.html` (CDN) ke **React 18 + Vite 7 + Tailwind CSS 3** (config file) dengan dependency npm: KaTeX, Chart.js, lucide-react.
- Delapan skenario berfungsi: Tangki statis, Pipa rem hidrolik, Piston bergerak, Jet ke pelat/sudu (Momentum Flow), Roket (Moving CV), Pompa & silinder hidrolik (Power Balance Ex I–III MIT), Hubungan roda gigi planet (trik Patrick Petri + acuan relatif "Duduk di arm"), dan Mekanisme ulir / lead screw (neraca daya, rugi gesekan, regangan, & self-locking). Canvas 60fps, grafik riwayat 20 detik, penurunan persamaan KaTeX real-time, tooltip penjelasan + highlight hover untuk semua label/anotasi dan komponen kanvas via hover/tap, shortcut `Space`/`R` (tidak membajak kontrol interaktif).
- Mobile (<1024px): bar atas sticky berisi brand, Jeda/Ulang, dan 5 tab skenario; panel kontrol inline berada di bawah kanvas; kanvas sticky saat pengguna menggulir panel kontrol. Pada 390×844 (juga 360×800) kanvas terlihat penuh di layar awal tanpa overflow horizontal. Target sentuh diperbesar (slider 36px/thumb 22px, switch 42×24, tombol 40px). Label kanvas yang berpotensi bertumpuk disusun ulang pada kanvas sempit.
- Deploy otomatis via GitHub Actions ke GitHub Pages; situs live sudah diverifikasi: tanpa 404, console error, maupun exception.

**Belum ada / masih lemah**
- Tidak ada test otomatis, linter, typecheck, atau skrip e2e yang tersimpan di repo. Verifikasi sebelumnya ad-hoc (skrip CDP di folder temp).
- `useSimulation.js` masih berupa *god hook*: 15 `useState`, mirror effect manual ke `simRef`, dan logika reset/switch yang menduplikasi nilai default di beberapa file (`initial.js`, `useSimulation.js`, `INITIAL_TELEMETRY`, preset sidebar).
- Percabangan `mode === ...` tersebar di `physics.js`, `derive.js`, `chart.js`, `scenes.js`, `Sidebar.jsx`, `KpiStrip.jsx`, `EquationPanel.jsx`, `HistoryChart.jsx`. Menambah skenario ke-5 saat ini menyentuh ~8 file.
- Aksesibilitas masih dasar: `role="tab"` tanpa roving tabindex/arrow keys, belum menghormati `prefers-reduced-motion`.
- Belum ada deep-link/URL state, persistensi localStorage, atau judul dokumen per skenario. Refresh selalu kembali ke kondisi awal.
- Fisika sengaja disederhanakan dan belum konsisten: massa jenis fluida **hanya memengaruhi warna dan teks ρ**, belum masuk perhitungan; luapan tangki hanya clamp di 100 kg; hidrolik memakai massa tersimpan konstan (ilustratif); label sumbu X chart hasil seed sebagian kosong.
- Tidak ada error boundary, meta Open Graph, atau skrip `engines` di `package.json` (Vite 7 butuh Node 20.19+ / 22.12+; CI memakai Node 24).

## 3. Konstitusi desain (jangan dilanggar tanpa alasan kuat)

- **Palet graphite gelap:** `bgDeep #0f0f10`, `bgPage #141415`, `bgCard #19191b`, `bgRaised #232325`; border hairline `rgba(237,237,237,0.08–0.14)`. Aksen: `accent #38bdf8`, `pos #4cc38a`, `neg #e5484d`, `amberTone #d99b26`. Token warna ada di `tailwind.config.js` dan `src/index.css`.
- **Tipografi:** IBM Plex Sans (UI) + IBM Plex Mono (angka, satuan, rumus). Angka pakai `tabular-nums`; desimal koma via `fmt1`; tanda plus/minus tipografis via `fmtSigned1`. Jangan memformat angka dengan `toLocaleString` di dalam loop.
- **Rasa instrumen:** padat, tenang, presisi. Radius 8–12px, tombol solid, garis tipis. Hindari gradien neon, glassmorphism, glow berlebih, emoji, copy marketing, dan kartu dekoratif tanpa data.
- **Bahasa:** seluruh teks UI berbahasa Indonesia; notasi fisika dirender lewat komponen `Tex` (KaTeX), bukan teks polos atau gambar.
- **Dependency:** jangan menambah CDN/`<script>` eksternal atau library berat tanpa alasan jelas. Font Google sudah ada di `index.html`; paket lain lewat npm.

## 4. Arsitektur & alur data

```text
React state (useSimulation: mode, slider, toggle)
   │  mirror effect (useEffect)
   ▼
simRef (mutable, dibaca loop 60fps)
   ├── stepPhysics() ──► mStored, pistonPos, particles[], history[]
   ├── drawScene(ctx, sim, particles) ──► canvas utama
   └── setTelemetry @10fps ──► deriveScenario() ──► KpiStrip, header, EquationPanel, ConceptCards
Chart.js: HistoryChart canvas + chartObjRef (imperatif, destroy saat unmount)
```

**Aturan yang tidak boleh dilanggar**

1. Loop 60fps **tidak boleh** memicu re-render tiap frame. Jangan memindahkan objek simulasi ke `useState`; jangan memanggil `setState` di `stepPhysics`/`drawScene` kecuali callback yang sudah ada (`setPistonVel` saat piston memantul). Telemetry disinkronkan maksimal 10fps.
2. `simRef` adalah sumber kebenaran selama simulasi berjalan; state React adalah sumber kebenaran untuk kontrol. Field baru **wajib** dicerminkan di mirror effect `useSimulation.js`.
3. Semua efek harus **StrictMode-safe**: cleanup chart (`chart.destroy()`), `cancelAnimationFrame`, `removeEventListener`, resize listener, dan jangan menginisialisasi resource dua kali tanpa cleanup.
4. Koordinat canvas memakai ruang logis `viewW × viewH` (bukan piksel fisik). DPR dibatasi 2. `csRect`, `viewW/viewH`, dan `hotspots` (label/tag/bagian skema, termasuk `visualRect` untuk sorotan hover) disimpan dalam koordinat logis; `onCanvasMove` mengonversi koordinat client ke logis sebelum memanggil `resolveInspect`. Jangan mencampur dengan client coordinates. Urutan prioritas inspeksi: label > tepi CS > interior CV > komponen skema. `lastPointerRef` dipakai untuk menyegarkan tooltip bila kontrol (mis. `hydBoundary`, `showCS`, `showLabels`) berubah saat kursor diam di atas kanvas.
5. `deriveScenario()`, `fmt*`, dan data di `src/data/` harus murni. Aturan nilai efektif (`mOutEff`, `rateEff`) harus konsisten antara `physics.js`, `derive.js`, `seedHistory`, dan `chart.js`.
6. Aset harus relatif terhadap `base: './'` agar jalan di sub-path GitHub Pages. Jangan hard-code `/assets` atau origin.
7. Jangan memakai `window.lucide`, CDN script, atau import React default yang tidak perlu (JSX runtime otomatis). Ikon dipetakan di `LucideIcon.jsx`.

**Peta file**

| Path | Tanggung jawab |
| --- | --- |
| `index.html` | Titik masuk Vite: meta, font, favicon, `#root` |
| `src/main.jsx` | Bootstrap React (`createRoot` + `StrictMode`) |
| `src/App.jsx` | Komposisi halaman (sidebar desktop / chrome mobile); memanggil `useSimulation` + `deriveScenario` |
| `src/lib/useMediaQuery.js` | Hook `useIsDesktop()` berbasis `matchMedia('(min-width: 1024px)')` |
| `src/components/Sidebar.jsx` | Sidebar desktop (>=1024px): navigasi skenario, play/pause/reset, slider, preset, fluida, toggle visual, fokus inspeksi |
| `src/components/MobileChrome.jsx` | Bar atas mobile sticky (brand, playback, tab skenario) + panel kontrol inline di bawah kanvas |
| `src/components/ControlGroups.jsx` | Grup kontrol bersama untuk Sidebar desktop dan panel mobile (parameter, preset, fluida, lapisan visual, fokus) |
| `src/components/ScenarioTabs.jsx` | Tab skenario: varian `stacked` (desktop) dan `chips` (mobile) |
| `src/components/PlaybackButtons.jsx` | Tombol Jeda/Lanjut + Ulang, varian normal dan `compact` mobile |
| `src/components/KpiStrip.jsx` | Empat kartu metrik utama per skenario |
| `src/components/SimulationCanvas.jsx` | Panggung canvas + tooltip inspeksi semua label/anotasi (hover/tap, `role="status"`) |
| `src/components/HistoryChart.jsx` | Bingkai kartu grafik + legenda |
| `src/components/EquationPanel.jsx` | Persamaan aktif + substitusi angka real-time |
| `src/components/ConceptCards.jsx` | Kartu materi inti per skenario |
| `src/components/Tex.jsx` | Renderer KaTeX (`renderToString`) + fallback HTML (`texFallback.js`) |
| `src/components/LucideIcon.jsx` | Pemetaan nama ikon → komponen lucide-react |
| `src/data/fluids.js` | Properti & warna fluida (air, oli, udara) |
| `src/data/scenarios.js` | Daftar skenario: label lengkap desktop + `shortLabel` chip mobile |
| `src/data/concepts.js` | Heading, intro, badge, dan 3 kartu materi tiap skenario |
| `src/data/texFallback.js` | Fallback HTML/CSS bila KaTeX gagal |
| `src/lib/format.js` | Format angka Indonesia (`fmt1`, `fmtSigned1`, `fmtDot1`) |
| `src/simulation/useSimulation.js` | State, mirror effect, loop rAF, Chart.js init, shortcut, handler inspeksi hover/tap (konversi koordinat logis), switch/reset |
| `src/simulation/physics.js` | Langkah fisika per frame (neraca massa, piston, partikel, sampel grafik) |
| `src/simulation/scenes.js` | Adegan canvas tiap skenario; mendaftarkan hotspot label/tag/bagian skema saat menggambar |
| `src/simulation/draw.js` | Primitif gambar: grid, panah, tag, kotak CS (mengembalikan rect label untuk hotspot) |
| `src/simulation/inspect.js` | Teks keterangan tiap skenario, registry hotspot, `resolveInspect` (label > tepi CS > CV > komponen), dan `drawHoverHighlight` |
| `src/simulation/chart.js` | Konfigurasi & mode Chart.js |
| `src/simulation/derive.js` | Nilai turunan untuk UI: judul, status rezim, KPI, konsep |
| `src/simulation/initial.js` | State awal, partikel, riwayat grafik, telemetry |
| `vite.config.js` | React plugin, `base: './'`, manualChunks |
| `tailwind.config.js` / `postcss.config.js` | Tema & pipeline CSS |
| `.github/workflows/deploy.yml` | Build + deploy GitHub Pages dari `main` |

## 5. Kontrak fisika & pedagogi

| Skenario | State kunci | Perilaku saat ini |
| --- | --- | --- |
| `tank` (Fixed CV) | `mStored` 0..100, `mMax=100`, `mIn`, `mOut` | `mStored += (mIn - mOut) * dt`, di-clamp; `overflowing` saat penuh dan `mIn > mOut`; `empty` saat kosong dan `mOut > mIn`; `rateEff = 0` saat overflow/empty. Default 45 kg, 6/4 kg/s. |
| `hydraulic` (Automotive Braking CV) | `mIn`, `hydBoundary` (`pipe`/`piston`), `hydFrontBias` (40..80%, default 60), `hydLeak` (bool, 25% keluar manifold), `hydAirBubble` (bool, kompresibel), `hydBubbleMass`, `hydBubbleRate` | Manifold 4 roda `FL`, `FR`, `BL`, `BR` (`computeHydraulicBalance` dipakai bersama oleh `physics.js`, `derive.js`, `scenes.js`, `useSimulation.js`). Normal: `Σṁ_roda = mIn`, `d(ρV)/dt = 0`, `mStored = 18 kg`. `hydLeak`: `leakRate = 0.25 * mIn` keluar retak manifold (`Σṁ_roda < mIn`). `hydAirBubble`: model lag kompresi orde-1 (`target = min(10, 1.2 * mIn)`, `tau = 3.5 s`) sehingga `d(ρV)/dt = bubbleRate ≠ 0` dan `mStored = 18 + hydBubbleMass`. Invarian: `wheelsTotal + leakRate + bubbleRate === mIn`. `hydBoundary` mengubah batas CS (pipa/manifold kaku vs ujung piston bergerak). |
| `moving` (Moving CV) | `mStored` 5..100, `pistonPos` 0.22..0.88, `pistonVel` −1.2..1.2 | Piston bergerak sesuai `pistonVel`; memantul di batas dan membalik tanda kecepatan (callback `setPistonVel`); KPI ke-3 = kecepatan piston, KPI ke-4 = `pistonPos*100%` dan massa di CV. |
| `jet` (Momentum Flow: `plate` / `elbow`) | `jetSubMode` (`plate`/`elbow`), `mIn`, `vJet`, `jetAngle` (0..180°), `elbowVIn` (1..20), `elbowVOut` (1..20), `elbowAngle` (45/90/135°) | **`plate` (default):** aliran tunak simetris (`mOut = mIn`, terbagi `mIn/2` ke `±θ`); `P_in,x = mIn*vJet`, `P_out,x = mIn*vJet*cos θ`, `F_pelat = mIn*vJet*(1 - cos θ)`, `m_ekuiv = F_pelat/9.81`. **`elbow`:** `computeElbowMomentum` dipakai bersama oleh `derive.js`, `physics.js`, `scenes.js`, `useSimulation.js`. Sumbu `+x` kanan, `+y` atas; tekanan & berat diabaikan. `F_fluida = ṁ(v_out - v_in)`, komponen `Fx`, `Fy`, resultan `|F|`, sudut `α = atan2(Fy, Fx)`, dan aksi-reaksi `F_dinding = -F_fluida`. Chart menampilkan `Fx`, `Fy`, dan `|F|` (Newton). |
| `rocket` (Moving CV) | `rocketM0` (`> m_dry`..150), `rocketMDry` (5..`m0 - 1`), `rocketMdot` (0..15), `rocketVe` (5..80), `rocketFrame` (`rocket`/`ground`), `rocketMass`, `rocketVel`, `rocketBurnout` | Model 1D vertikal ideal (tanpa drag & gravitasi, arah atas `+`). `F_thrust = mDotEff * ve` hanya selama `m > m_dry && mDot > 0.05`. Massa berkurang hingga `m_dry` (integrasi eksak `Δv = ve * ln(m / mNext)`). Saat propelan habis (`m = m_dry`): `mDotEff = 0`, `F_thrust = 0`, `a = 0`, partikel berhenti, roket meluncur konstan. `v_gas,tanah = v_roket - ve` (positif = naik relatif tanah saat `v_roket > ve`). Default `m0=50`, `m_dry=12`, `ṁ=3`, `ve=40`. Preset: `Roket ringan` (`35/8/4/35`), `Roket berat` (`120/40/6/30`). Chart memakai sumbu Y ganda (`y`: `F_thrust` N; `y1`: `v_roket` m/s & `m(t)` kg). `FluidPicker` disembunyikan di mode roket. |
| `pump` (Power Balance: `ex1` / `ex2` / `ex3`) | `pumpSubMode`, `pumpTorque`, `pumpOmegaRpm`, `pumpDp`, `pumpDm`, `pumpP1`..`pumpP5`, `pumpArea`, `pumpLossPct`, `pumpShaftAngle`, `pumpMotorAngle`, `pumpPistonPos` | Contoh I–III MIT PSDAM Lab (2002) memakai `computePumpPower`, `computePumpMotorPower`, dan `computePumpGaugesPower`. **`ex1`:** `T_p=10`, `ω_p=1000/(2π)`, `p_3=1014`, `p_4=14`, `A_cyl=10`, `P_loss=0%` → `F_cyl=10.000 lbf`, `P_in=P_out=166,7 in·lbf/s`, `v_cyl=0,0167 in/s`. **`ex2`:** pompa + motor + silinder (`D_p=0,5`, `D_m=1,0`, `T_p=7,16`, `p_3=44`, `p_4=33,2`, `A_cyl=5`) → `ω_m=500/(2π) rpm`, `v_cyl=0,2653 in/s`, `T_m=12,60 in·lbf` dari neraca global (preset `p₄ = 10 psi` memberi `8,91 in·lbf` seperti catatan slide). **`ex3`:** gauge `p₁–p₅` (`10/100/44/44/33,2 psi`) + CS lokal pompa → `T_p=7,16`, `T_m=8,91`, `F_cyl=54,0`, `P_sisa=30,8 in·lbf/s` (`p₅ − p₁ = 23,2 psi`). |
| `planetary` (Planetary Gear) | `planetNs` (12..40, genap), `planetNr` (`≥ N_s+16`..100, genap), `planetOmegaIn` (-200..200 rpm), `planetTorqueIn` (1..50 N·m), `planetLock` (`arm`/`ring`/`sun`), `planetFrame` (`ground`/`arm`) | Persamaan Patrick Petri `-N_s/N_r = (ω_r − ω_a)/(ω_s − ω_a)` lewat `computePlanetary`; `N_p = (N_r − N_s)/2`. Default `N_s=20, N_r=60, ω_in=+100 rpm, τ_in=10 N·m`: `ring` diam → `ω_a=+25 rpm, τ_out=40 N·m` (4×); `arm` diam → `ω_r=−33,3 rpm, τ_out=30 N·m` (3× reverse); `sun` diam → `ω_r=+133,3 rpm` (overdrive). Toggle `Duduk di arm` membekukan carrier untuk memperlihatkan `ω'`. `FluidPicker` disembunyikan. |
| `screw` (Lead Screw) | `screwLeadMm` (1..20 mm), `screwTorque` (0.5..30 N·m), `screwOmega` (0..25 rad/s), `screwLossPct` (0..85%), `screwStretchPct` (0..30%) | `computeScrewPower`: `v = (ω/2π)l`, `P_applied = T·ω = P_exert + P_loss + dE_stretch/dt`, `F_exert = P_exert / v` (default `l=4 mm, T=5 N·m, ω=2π rad/s, rugi=60%` → `v=4 mm/s, P=31,4 W, F_ideal=7.854 N, F_exert=3.142 N ≈ 320 kgf`, `selfLocking` saat rugi ≥ 50%). Bar daya di bawah kanvas & grafik `P_applied`/`P_exert`/`P_loss` (W). `FluidPicker` disembunyikan. |

- **Fluida** (air 1000, oli 870, udara 1.2 kg/m³) saat ini hanya memengaruhi tint/warna dan teks ρ. Jangan menulis klaim bahwa fluida mengubah angka sebelum item ROADMAP 2.1 dikerjakan.
- Jika mengubah model fisika, perbarui **semua** titik terkait: `physics.js`, `derive.js`, `chart.js` (seed/label/skala), `KpiStrip.jsx`, `EquationPanel.jsx`, `concepts.js`/`texFallback.js` bila rumus berubah, test, dan ROADMAP.
- Isi materi mengacu pada kontrol volume & permukaan kontrol: CS berpori tempat fluida melintas, dinding padat tanpa aliran massa, dan momentum flow konvektif. Jaga istilah Indonesia konsisten dengan materi yang ada.

## 6. Cara verifikasi (wajib sebelum push)

Saat ini belum ada test suite di repo. Minimal lakukan:

1. `npm run build` sukses tanpa error.
2. Jalankan `npm run preview` lalu verifikasi di browser/headless Edge + CDP:
   - 4 skenario bisa dipilih; `h1` sesuai; tidak ada `.katex-error`.
   - Canvas beranimasi (mis. `canvas.toDataURL()` berubah antar waktu), chart ter-render.
   - Pause/Lanjut, Ulang, `Space`, `R` bekerja; slider mengubah KPI; preset (Isi/Tunak/Kuras, Selang/Cuci jet/Pelton), fluida, toggle, fokus inspeksi bekerja.
   - Hover area CV, tepi CS, dan label/tag/bagian skema lain (mis. Master, Kaliper, dinding padat, pelat/mangkuk Pelton, penyangga, dinding penahan, `m_in`, `v_p`, `P_in,x`, `F_pelat`) memunculkan tooltip sesuai target; hilang saat pointer keluar atau di area kosong; label bertumpuk tidak saling menutupi.
   - Lebar 390px: `document.documentElement.scrollWidth <= window.innerWidth`; di mobile 390×844 kanvas terlihat penuh di layar awal, panel kontrol inline & tab skenario berfungsi, ketuk label/skema & CV/CS memunculkan tooltip, ketuk area kosong/di luar kanvas menutupnya; cek juga 320/360px tanpa overflow.
   - Desktop (>=1024px): sidebar tampil, tidak ada bar atas/panel kontrol mobile ganda; hover mouse semua label/anotasi & CV/CS berfungsi.
   - 0 console error, 0 uncaught exception, 0 request gagal (termasuk favicon).
3. Setelah push ke `main`, workflow **Deploy to GitHub Pages** harus hijau dan situs live memuat aset baru. Verifikasi https://for1inrange5.github.io/VirtMech-Lab/ dengan cache diabaikan.

Skrip CDP ad-hoc sebelumnya **tidak** ikut repo (ada di folder temp). Menjadikannya skrip permanen adalah item ROADMAP 0.3.

## 7. Peta jalan singkat

Detail, kriteria penerimaan, dan urutan ada di [ROADMAP.md](./ROADMAP.md).

- **Fase 0 — Safety net & kerapian:** lint + Vitest, registri skenario & satu sumber default, smoke/e2e masuk repo, perbaikan shortcut `Space`, aksesibilitas dasar, `prefers-reduced-motion`.
- **Fase 1 — Pengalaman belajar:** URL hash/deep-link + localStorage, judul & meta per skenario, panel asumsi model, chart lebih informatif, error boundary, mobile lebih ringkas.
- **Fase 2 — Kedalaman fisika & pedagogi:** massa jenis dan geometri benar-benar dihitung, luapan tangki realistis, Moving CV volumetrik, mode "Prediksi lalu buktikan", tantangan.
- **Fase 3 — Konten & jangkauan:** skenario ke-5, dwibahasa ID/EN, PWA offline, ekspor ringkasan, visual regression.

## 8. Gaya kerja yang diharapkan dari agen

- Pilih tugas terkecil yang memberi dampak; **jangan refactor besar tanpa diminta**. Jaga perubahan tetap fokus dan mudah direview.
- Tetap **JavaScript + JSDoc**. Jangan migrasi ke TypeScript, Redux/Zustand, Next.js, atau Tailwind v4 tanpa persetujuan eksplisit.
- Jangan mengubah perilaku visual, teks Indonesia, atau angka default yang ada tanpa alasan jelas dan tanpa memperbarui dokumentasi/test.
- Jika menemukan bug di luar lingkup tugas, catat di ROADMAP atau laporan akhir; jangan menyelundupkannya diam-diam ke perubahan besar.
- Perbarui `AGENTS.md` / `ROADMAP.md` / `README.md` bila arsitektur, status, atau rencana berubah (centang item ROADMAP yang selesai).
- Commit kecil dengan pesan jelas berbahasa Inggris (mengikuti konvensi repo: `Convert ...`, `Add ...`, `Fix ...`); push biasa ke `main` tanpa force push.
- Jika mengubah dependency: jalankan `npm install` agar `package-lock.json` ikut, dan pastikan `npm ci` di CI tetap jalan (Node 24 di workflow; Vite 7 mensyaratkan Node ≥20.19 atau ≥22.12).
