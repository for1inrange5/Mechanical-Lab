# ROADMAP.md — Rencana Pengembangan Mechanical-Lab

> Dokumen hidup. Kerjakan dari atas, satu item per commit/PR bila memungkinkan.
> Tandai `[x]` hanya jika **kriteria penerimaan** terpenuhi dan sudah diverifikasi di preview/live.
> Baca [AGENTS.md](./AGENTS.md) dulu untuk konteks arsitektur, kontrak fisika, dan aturan desain.

## Ringkasan prioritas

| Fase | Tema | Alasan | Perkiraan |
| --- | --- | --- | --- |
| **0** | Safety net & kerapian arsitektur | Mencegah regresi sebelum menambah fitur; memangkas biaya menambah skenario | 1–2 hari |
| **1** | Pengalaman belajar, aksesibilitas, persistensi | Nilai yang langsung terasa pengguna; kualitas produk naik signifikan | 2–4 hari |
| **2** | Kedalaman fisika & pedagogi | Membedakan produk dari sekadar animasi interaktif | ~1 minggu |
| **3** | Konten & jangkauan | Skala produk setelah fondasi stabil | setelah Fase 1–2 |

Prinsip pemilihan: **benar dulu, jelas kedua, kaya ketiga.** Jangan mengerjakan Fase 2/3 sambil meninggalkan utang Fase 0.

---

## Fase 0 — Safety net & kerapian arsitektur

- [ ] **0.1 Lint + format**
  - Tambah ESLint flat config (`eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) dan Prettier.
  - Script: `npm run lint`, `npm run format`.
  - *Kriteria:* `npm run lint` bersih tanpa memaksa rewrite besar; aturan `react-hooks/*` aktif; CI (atau minimal pre-push) menjalankan lint.

- [ ] **0.2 Unit test inti (Vitest)**
  - Uji `physics.js` (tank: akumulasi, clamp 100, kosong, luapan; moving: clamp massa, pantulan piston & pembalikan kecepatan; nozzle: aliran tunak), `derive.js` (`mOutEff`, `rateEff`, `fReak`, label rezim), `format.js` (koma desimal, signed, nilai non-finite), dan konsistensi seed history.
  - *Kriteria:* `npm test` hijau; cakupan baris ≥ 90% untuk `src/simulation/physics.js`, `src/simulation/derive.js`, `src/lib/format.js`; tidak butuh browser.

- [ ] **0.3 E2E/smoke test permanen di repo**
  - Pindahkan skrip verifikasi CDP/Playwright ke repo sebagai `npm run test:e2e` (atau `test:smoke`), termasuk cek 4 skenario, animasi canvas, chart, KaTeX tanpa error, preset, hover CV/CS, shortcut, mobile 390px, nol console error/request gagal.
  - *Kriteria:* bisa dijalankan lokal dengan satu perintah; opsional dijadikan job CI; tidak flaky.

- [ ] **0.4 Registri skenario & satu sumber default**
  - Pindahkan nilai default, preset (Isi/Tunak/Kuras, Selang/Nosel jet/Roket), dan metadata per skenario ke satu modul (mis. `src/simulation/scenarioConfig.js` atau `src/data/scenarios.js` diperluas).
  - `createSimState()`, `switchScenario()`, `handleReset()`, `INITIAL_TELEMETRY`, dan `seedHistory()` membaca sumber yang sama.
  - Kurangi percabangan `mode === ...` di `derive.js`/`chart.js`/`physics.js` sejauh masuk akal tanpa over-abstraksi.
  - *Kriteria:* tidak ada angka default/preset yang terduplikasi di beberapa file; menambah skenario dummy hanya butuh config + scene/physics; semua test & smoke lama tetap lulus.

- [ ] **0.5 Perbaiki shortcut keyboard**
  - Handler global `Space`/`R` hanya aktif bila target bukan elemen interaktif (`button`, `input`, `select`, `textarea`, `[role="switch"]`, `[role="tab"]`, `contenteditable`).
  - *Catatan:* perbaikan runtime sudah diterapkan (Space/R tidak membajak kontrol interaktif dan mengabaikan modifier Ctrl/Meta/Alt); tinggal test/e2e permanen dari 0.3 untuk dicentang.
  - *Kriteria:* saat fokus di switch/tombol, `Space` mengaktifkan kontrol tersebut (bukan pause); saat fokus di body/canvas, `Space` pause/lanjut; `R` mereset hanya saat tidak berada di kontrol input; ada test/e2e untuk keduanya.

- [ ] **0.6 Aksesibilitas dasar**
  - Tab skenario: roving `tabIndex`, navigasi panah kiri/kanan/Home/End, `aria-controls`, panel `role="tabpanel"`.
  - Switch: `aria-label` deskriptif + `aria-checked`; tombol preset/segmen punya state aktif yang terbaca (`aria-pressed`).
  - Canvas: `role="img"` + `aria-label` dinamis yang merangkum skenario dan parameter kunci; tooltip CV/CS punya jalur keyboard atau penjelasan statis yang selalu tersedia.
  - *Kriteria:* navigasi keyboard dapat memilih skenario tanpa mouse; Lighthouse Accessibility ≥ 95 di 1440px dan 390px.

- [ ] **0.7 Hormati `prefers-reduced-motion`**
  - Matikan/redam transisi CSS dan kurangi animasi partikel berkelanjutan saat preferensi aktif (mis. mulai dalam keadaan visual tenang atau laju partikel sangat rendah, dengan kontrol manual tetap berfungsi).
  - *Kriteria:* dengan emulasi reduced-motion, tidak ada gerakan partikel berkelanjutan yang mengganggu; perilaku normal pengguna lain tidak berubah.

- [ ] **0.8 Script & metadata proyek**
  - Tambah `engines` di `package.json` (Node sesuai kebutuhan Vite 7), script `test`, `lint`; pastikan README dan workflow konsisten.
  - *Kriteria:* `npm ci && npm run build` jalan di Node 24 (CI) dan sesuai `engines`.

---

## Fase 1 — Pengalaman belajar, aksesibilitas, persistensi

- [ ] **1.1 Deep link & persistensi state**
  - Sinkronkan skenario, parameter utama, fluida, toggle, dan status jeda ke URL hash (mis. `#tank?in=6&out=4&fluid=water`) dengan debounce; dukung tombol back/forward dan tombol "Bagikan"/"Salin tautan".
  - Simpan preferensi terakhir di `localStorage` (opsional dengan tombol "Kembalikan default").
  - *Kriteria:* refresh mempertahankan state; tautan yang dibuka di tab baru menghasilkan kondisi sama; tidak membanjiri history browser; state tidak valid jatuh aman ke default.

- [ ] **1.2 Judul & meta per skenario**
  - `document.title` mengikuti `pageTitle`; meta description dinamis; tambah Open Graph/Twitter card, `theme-color`, canonical.
  - *Kriteria:* judul tab berubah saat skenario berganti; tag OG terverifikasi (jika butuh prerender/static per skenario, catat keputusan teknisnya di AGENTS.md).

- [ ] **1.3 Panel "Asumsi model" per skenario**
  - Komponen ringkas yang menyatakan batas model: fluida inkompresibel/tak-termampatkan, aliran 1D tunak, luas pipa tetap, serta status massa jenis yang belum memengaruhi angka (sampai 2.1 selesai).
  - *Kriteria:* keempat skenario punya asumsi eksplisit; tidak ada klaim yang menyesatkan; teks singkat dan tidak mengganggu tata letak.

- [ ] **1.4 Chart lebih informatif**
  - Seed label sumbu X yang benar sejak awal (mis. `−20s … 0s`), label sumbu/unit, garis nol, tooltip dengan presisi konsisten, indikator saat simulasi dijeda/direset.
  - Pastikan sumbu Y tidak terpotong pada nilai besar (mis. preset Roket 175 N) dan mode hidrolik tetap bermakna.
  - *Kriteria:* tidak ada label kosong; tooltip menampilkan unit benar; test unit untuk perhitungan seed/skala.

- [ ] **1.5 Error boundary & fallback**
  - Bungkus aplikasi dengan ErrorBoundary berbahasa Indonesia (pesan + tombol muat ulang).
  - Pastikan fallback `Tex` aman dan teruji; jangan pernah menyisipkan input pengguna ke `dangerouslySetInnerHTML`.
  - *Kriteria:* error yang dilempar komponen anak tertangkap dan UI fallback tampil; ada test untuk fallback `Tex`.

- [x] **1.6 Mobile lebih ringkas**
  - *Selesai:* pada <1024px sidebar diganti bar atas sticky (brand, Jeda/Ulang, 4 tab skenario) dan panel kontrol inline di bawah kanvas; kanvas sticky selama panel kontrol digulir. Target sentuh diperbesar (slider 36px/thumb 22px, switch 42×24 dengan baris 40px, tombol 40px), inspeksi label/anotasi via hover (mouse) atau ketuk (sentuh).
  - *Kriteria:* pada 390×844, canvas terlihat tanpa harus melewati seluruh sidebar; tetap tanpa overflow horizontal; perilaku desktop tidak berubah.

- [x] **1.7 Inspeksi semua anotasi kanvas**
  - *Selesai:* label, tag besaran, dan bagian skema pada keempat skenario (CV/CS, Master, Kaliper, kepala piston, dinding silinder, flensa nosel, batas bergerak, dinding padat, `m_in`/`m_out`, `v_p`, `P_in`/`P_out`, `F_reaksi`, dll.) punya hotspot, sorotan visual saat diinspeksi, dan teks penjelasan; desktop via hover, mobile via ketuk; tooltip otomatis diperbarui bila batas CS/toggle berubah saat kursor diam; ketuk area kosong atau di luar kanvas menutup tooltip. Penempatan label dirapikan di desktop dan kanvas sempit (320/360/390px) agar tidak bertumpuk atau terpotong.
  - *Kriteria:* semua target dapat diinspeksi tanpa mengubah perilaku CV/CS lama; teks sesuai konsep fisika; 0 console error.

---

## Fase 2 — Kedalaman fisika & pedagogi

- [ ] **2.1 Massa jenis & geometri benar-benar dihitung**
  - *Catatan progres:* mode `hydraulic` sudah memiliki model gangguan **Gelembung udara (kompresibel)** sehingga suku `d(ρV)/dt` aktif secara dinamis pada manifold 4 roda (`FL`, `FR`, `BL`, `BR`). Perhitungan massa jenis & luas penampang lintas seluruh skenario masih terbuka.
  - Tambah luas penampang (atau diameter) pipa masuk/nosel keluar sebagai parameter/konstanta eksplisit; gunakan kontinuitas \(A_{\text{in}} v_{\text{in}} = A_{\text{out}} v_{\text{out}}\) dan \(\dot m = \rho A v\).
  - Fluida pilihan harus memengaruhi hasil (mis. udara butuh kecepatan/debit berbeda untuk \(\dot m\) yang sama) dan/atau tampilan vektor; tampilkan nilai ρ yang benar di persamaan.
  - *Kriteria:* unit test untuk tiap fluida; KPI, EquationPanel, chart, dan ConceptCards konsisten; asumsi dan keterbatasan ditulis.

- [ ] **2.2 Luapan & kekosongan tangki yang realistis**
  - Saat penuh dan `mIn > mOut`, hitung debit luap sehingga \(dm/dt = 0\) dan massa keluar efektif = `mIn`; tampilkan panah/label luapan di canvas. Definisikan perilaku saat kosong secara konsisten.
  - *Kriteria:* neraca massa selalu balance (in = out + akumulasi); unit test untuk skenario luapan dan pengosongan; chart & KPI sinkron.

- [ ] **2.3 Moving CV lebih kaya**
  - Hubungkan posisi piston dengan volume dan massa (tampilkan volume dalam liter/percent dan massa), serta kecepatan relatif fluida terhadap CS bergerak.
  - *Kriteria:* KPI/EquationPanel menampilkan besaran baru dengan nilai benar; unit test untuk hubungan posisi–volume–massa.

- [ ] **2.4 "Prediksi lalu buktikan"**
  - Satu pertanyaan pilihan singkat per skenario sebelum eksperimen (mis. "Jika katup keluar ditutup, apa yang terjadi pada massa di CV?"), lalu umpan balik setelah pengguna mencoba.
  - *Kriteria:* dapat dilewati; tidak mengganggu loop 60fps; jawaban tersimpan di localStorage; teks Indonesia benar.

- [ ] **2.5 Tantangan/kuis terapan**
  - Tiga tantangan per skenario dengan target terukur (mis. "Setel agar massa di CV turun 20 kg dalam 5 detik") dan validasi otomatis.
  - *Kriteria:* tantangan dapat diselesaikan dengan kontrol yang ada; tidak ada render loop tambahan; status tersimpan.

---

## Fase 3 — Konten & jangkauan

- [ ] **3.1 Skenario ke-5**
  - *Progres:* skenario ke-5 **Roket (Moving CV)** sudah ditambahkan (fisika 1D vertikal ideal, toggle Acuan roket vs tanah, chart 2 sumbu, preset Roket ringan/berat, inspeksi hover/tap semua label & komponen), skenario 4 memiliki sub-mode **Belokan pipa (elbow)** 2D (`F = ṁ(v_out − v_in)` untuk 45°/90°/135° dengan `v_in`/`v_out` terpisah) di samping **Jet ke pelat**, dan skenario ke-6 **Pompa & silinder (Power Balance)** kini memiliki tiga sub-mode Contoh I–III MIT PSDAM Lab (**Ex I** pompa & silinder, **Ex II** pompa, motor, & silinder dengan kontinuitas debit `Q`, dan **Ex III** gauge `p₁–p₅` + CS lokal pompa & audit `P_sisa`). Refaktor registri skenario dari 0.4 dan e2e permanen dari 0.3 masih terbuka.
  - Usulan awal: "Turbin/energi aliran" atau "Cabang pipa (junction)". Manfaatkan registri skenario dari 0.4.
  - *Kriteria:* ikon, konsep, persamaan, preset, dan e2e diperluas; tidak merusak 4 skenario lama.

- [ ] **3.2 Dwibahasa ID/EN**
  - Kamus ringan per komponen/data, tombol bahasa, locale di URL; default Indonesia.
  - *Kriteria:* tidak ada string UI hard-coded baru; semua test/e2e berjalan untuk locale ID; minimal halaman utama & 4 skenario tercakup EN.

- [ ] **3.3 PWA / offline**
  - Manifest + service worker (mis. `vite-plugin-pwa`) untuk app shell dan aset; cache font Google Fonts saat runtime.
  - *Kriteria:* dapat di-install; setelah kunjungan pertama, aplikasi tetap terbuka saat offline; deploy Pages tidak rusak.

- [ ] **3.4 Ekspor ringkasan**
  - Tombol unduh PNG (canvas + parameter/persamaan saat ini) atau salin ringkasan Markdown untuk laporan praktikum.
  - *Kriteria:* nama file dan isi benar di semua skenario; berfungsi di mobile dan desktop.

- [ ] **3.5 Visual regression ringan**
  - Screenshot baseline per skenario pada 1440px dan 390px di CI untuk mendeteksi pergeseran layout.
  - *Kriteria:* kegagalan visual memberi diff yang bisa dibaca; ambang toleransi masuk akal.

---

## Ide yang ditunda / tidak dianjurkan sekarang

- Migrasi penuh ke TypeScript, Next.js, atau state library (Redux/Zustand): belum perlu untuk ukuran dan kebutuhan saat ini.
- Backend, akun, atau sinkronisasi cloud: tidak ada kebutuhan autentikasi.
- Tailwind v4 / React 19: tunggu kebutuhan nyata; jangan menambah risiko migrasi.
- WebGL/3D, audio berlebih, gamifikasi ramai, atau landing page marketing: bertentangan dengan karakter "instrumen tenang" dan fokus belajar.

## Definisi selesai (untuk setiap item)

1. `npm run build` hijau; `npm run lint` dan `npm test` hijau setelah Fase 0 tersedia; smoke/e2e diperbarui bila relevan.
2. Checklist verifikasi di [AGENTS.md](./AGENTS.md) §6 lulus (termasuk nol console error & mobile 390px).
3. Teks Indonesia, tema graphite, dan perilaku skenario lain tidak rusak.
4. Dokumentasi (`AGENTS.md`, `ROADMAP.md`, `README.md`) diperbarui: centang item, catat keputusan teknis penting.
5. Terverifikasi di situs live setelah workflow GitHub Pages hijau.
