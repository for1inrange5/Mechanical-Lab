// Materi inti (kartu konsep) untuk setiap skenario.
export const CONCEPTS = {
  tank: {
    heading: 'Materi inti: Tangki statis (Fixed Control Volume)',
    intro: 'Pada Control Volume tetap, batas imajiner (CS) tidak bergerak sehingga perubahan massa hanya ditentukan oleh selisih aliran masuk dan keluar.',
    badge: 'Topik 1 / 4 · Mass Balance',
    cards: [
      {
        title: '1. Control Volume (CV)',
        tex: 'm_{\\text{CV}}(t) = \\int_{\\text{CV}} \\rho\\, dV',
        color: 'text-accent',
        body: 'Wilayah ruang 3D yang kita pilih untuk diamati. Pada tangki statis, bentuk ruangnya tetap namun isi massanya bisa naik atau turun.',
      },
      {
        title: '2. Control Surface (CS)',
        tex: '\\dot{m} = \\rho A v',
        color: 'text-pos',
        body: 'Permukaan tertutup imajiner yang membungkus CV. Massa fluida hanya melintas pada bagian CS berpori (pipa), sedangkan dinding tangki padat menahannya.',
      },
      {
        title: '3. Keadaan tunak vs tak tunak',
        tex: '\\sum \\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{out}} = \\frac{dm_{\\text{CV}}}{dt}',
        color: 'text-inkPrimary',
        body: 'Jika laju masuk sama dengan laju keluar, tinggi fluida diam (keadaan tunak). Jika berbeda, terjadi akumulasi atau pengurasan.',
      },
    ],
  },
  hydraulic: {
    heading: 'Materi inti: Pipa rem hidrolik (Incompressible CV)',
    intro: 'Pemilihan batas CS yang tepat membuat analisis sistem hidrolik jauh lebih sederhana.',
    badge: 'Topik 2 / 4 · Boundary Choice',
    cards: [
      {
        title: '1. Fluida tak termampatkan',
        tex: '\\rho = \\text{konstan},\\; V_{\\text{CV}} = \\text{konstan}',
        color: 'text-accent',
        body: 'Oli rem tidak bisa dimampatkan dan dinding pipa kaku tidak mengembang, sehingga tidak ada massa yang bisa menumpuk di dalam pipa.',
      },
      {
        title: '2. Keseimbangan seketika',
        tex: '\\dot{m}_{\\text{in}} = \\dot{m}_{\\text{out}} \\;\\Rightarrow\\; \\frac{dm_{\\text{CV}}}{dt} = 0',
        color: 'text-pos',
        body: 'Begitu pedal ditekan di master silinder, debit massa yang masuk di ujung kiri langsung keluar dengan nilai identik di ujung kaliper.',
      },
      {
        title: '3. Strategi memilih batas CS',
        tex: 'F_1 / A_1 = F_2 / A_2 = P',
        color: 'text-amberTone',
        body: 'Potong batas CS melintang di jalur pipa kaku yang alirannya jelas, bukan menempel pada piston yang bergerak, agar perhitungannya ringkas.',
      },
    ],
  },
  moving: {
    heading: 'Materi inti: Piston bergerak (Moving Control Volume)',
    intro: 'Ketika salah satu batas CS menempel pada benda bergerak, volume CV berubah terhadap waktu.',
    badge: 'Topik 3 / 4 · Moving CV',
    cards: [
      {
        title: '1. Volume berubah terhadap waktu',
        tex: '\\frac{dV_{\\text{CV}}}{dt} = A_p \\cdot v_p',
        color: 'text-accent',
        body: 'Batas CS atas ikut naik-turun mengikuti kepala piston. Perubahan tinggi ruang mengubah kapasitas volume CV setiap detik.',
      },
      {
        title: '2. Kecepatan relatif batas',
        tex: '\\vec{v}_{\\text{rel}} = \\vec{v} - \\vec{v}_{\\text{CS}}',
        color: 'text-amberTone',
        body: 'Untuk menghitung fluida yang benar-benar melintas CS bergerak, selalu pakai kecepatan fluida relatif terhadap batas CS tersebut.',
      },
      {
        title: '3. Dinding padat bergerak',
        tex: '\\sum \\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{out}} = \\frac{dm_{\\text{CV}}}{dt}',
        color: 'text-pos',
        body: 'Meski kepala piston bergerak, ia tetap batas padat sehingga massa hanya melintas lewat katup masuk dan katup buang di bawah.',
      },
    ],
  },
  nozzle: {
    heading: 'Materi inti: Nosel dan Momentum Flow',
    intro: 'Fluida yang dipercepat melewati penyempitan nosel membawa laju momentum keluar yang lebih besar, menghasilkan gaya reaksi berlawanan arah.',
    badge: 'Topik 4 / 4 · Momentum Flow',
    cards: [
      {
        title: '1. Aliran momentum konvektif',
        tex: '\\dot{\\vec{P}} = \\dot{m}\\vec{v} = \\rho A v^2\\,\\hat{n}',
        color: 'text-amberTone',
        body: 'Aliran massa yang bergerak membawa momentum per detik bersatuan Newton (kg·m/s²). Makin cepat jet keluar, makin besar dorongannya.',
      },
      {
        title: '2. Neraca gaya pada nosel',
        tex: '\\sum \\vec{F}_{\\text{eks}} = \\dot{\\vec{P}}_{\\text{out}} - \\dot{\\vec{P}}_{\\text{in}} + \\frac{d\\vec{P}_{\\text{CV}}}{dt}',
        color: 'text-accent',
        body: 'Pada aliran tunak, gaya penahan yang harus diberikan dudukan nosel sama dengan selisih momentum keluar dikurangi momentum masuk.',
      },
      {
        title: '3. Syarat kerangka inersia',
        tex: '\\vec{a}_{\\text{ref}} = \\vec{0} \\;\\Rightarrow\\; \\vec{v}_{\\text{rel}} = \\vec{v} - \\vec{v}_{\\text{CS}}',
        color: 'text-pos',
        body: 'Hukum II Newton pada CV berlaku di kerangka tak berakselerasi (inersia). Untuk roket yang berakselerasi, tambahkan suku percepatan kerangka.',
      },
    ],
  },
};
