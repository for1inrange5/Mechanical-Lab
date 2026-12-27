// Materi inti (kartu konsep) untuk setiap skenario.
export const CONCEPTS = {
  calculusDeriv: {
    heading: 'Materi inti: Turunan dari nol (Laju perubahan sesaat)',
    intro: 'Sebelum membaca rumus dm/dt, dV/dt, atau ṁ di skenario 1–5, pahami satu ide sederhana: turunan adalah seberapa cepat sesuatu berubah tepat pada satu titik waktu.',
    badge: 'Prasyarat 0 / 5 · Turunan',
    cards: [
      {
        title: '1. Dari rata-rata ke sesaat',
        tex: '\\frac{dm}{dt} = \\lim_{\\Delta t \\to 0} \\frac{m(t + \\Delta t) - m(t)}{\\Delta t}',
        color: 'text-accent',
        body: 'Jika Δt masih lebar, kamu hanya mengukur laju rata-rata (garis sekan). Perkecil Δt mendekati nol sampai garis sekan menempel pada kurva menjadi garis singgung — itulah turunan.',
      },
      {
        title: '2. Notasi titik (dot) & arti tanda',
        tex: '\\dot{m} \\equiv \\frac{dm}{dt}, \\quad \\dot{P} \\equiv \\frac{dP}{dt}',
        color: 'text-amberTone',
        body: 'Di teknik mesin, titik di atas huruf artinya "turunan terhadap waktu". Tanda + berarti bertambah (mengisi), 0 berarti datar (tunak/puncak), dan − berarti berkurang (menguras).',
      },
      {
        title: '3. Dipakai di skenario 1–5',
        tex: 'v_p = \\frac{dx}{dt}, \\quad a = \\frac{dv}{dt}, \\quad F = \\frac{dP}{dt}',
        color: 'text-pos',
        body: 'Tangki memakai dm/dt (laju simpan massa), hidrolik memakai d(ρV)/dt, piston memakai dV/dt = A_p·v_p, sedangkan jet dan roket memakai perubahan momentum dP/dt sebagai gaya.',
      },
    ],
  },
  calculusInt: {
    heading: 'Materi inti: Integral dari nol (Akumulasi total)',
    intro: 'Jika laju aliran ṁ(t) berubah setiap saat, kita tidak cukup mengalikan laju × waktu. Integral menjumlahkan potongan-potongan tipis menjadi perubahan total.',
    badge: 'Prasyarat 0 / 5 · Integral',
    cards: [
      {
        title: '1. Potongan tipis (Riemann) → luas',
        tex: '\\int_0^t \\dot{m}(\\tau)\\,d\\tau = \\lim_{N \\to \\infty} \\sum_{i=0}^{N-1} \\dot{m}(t_i)\\,\\Delta t',
        color: 'text-amberTone',
        body: 'Bagi waktu menjadi N persegi panjang selebar Δt = t/N. Makin besar N, tangga balok makin rapat mengikuti kurva dan jumlah luasnya mendekati nilai eksak.',
      },
      {
        title: '2. Luas bertanda & potongan volume',
        tex: 'm_{\\text{CV}} = \\int_{\\text{CV}} \\rho\\,dV',
        color: 'text-accent',
        body: 'Luas di atas sumbu nol bernilai + (menambah isi tangki), di bawah nol bernilai − (menguras isi tangki). Ide yang sama dipakai untuk menjumlahkan massa dari potongan volume kecil dV.',
      },
      {
        title: '3. Turunan ↔ Integral saling balik',
        tex: 'm(t) = m_0 + \\int_0^t \\dot{m}(\\tau)\\,d\\tau \\iff \\frac{dm}{dt} = \\dot{m}(t)',
        color: 'text-pos',
        body: 'Teorema Dasar Kalkulus menghubungkan keduanya: turunan mengubah grafik massa menjadi laju, integral mengubah grafik laju kembali menjadi total perubahan massa — persis seperti loop simulasi ini.',
      },
    ],
  },
  tank: {
    heading: 'Materi inti: Tangki statis (Fixed Control Volume)',
    intro: 'Pada Control Volume tetap, batas imajiner (CS) tidak bergerak sehingga perubahan massa hanya ditentukan oleh selisih aliran masuk dan keluar.',
    badge: 'Topik 1 / 5 · Mass Balance',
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
    heading: 'Materi inti: Sistem rem hidrolik 4 roda (Automotive Braking CV)',
    intro: 'Pada kondisi normal, manifold bercabang ke empat roda (FL, FR, BL, BR) menjaga jumlah aliran keluar sama dengan aliran masuk. Kebocoran atau gelembung udara langsung merusak keseimbangan tersebut.',
    badge: 'Topik 2 / 5 · Boundary & Faults',
    cards: [
      {
        title: '1. Manifold 4 roda (normal)',
        tex: '\\dot{m}_{\\text{in}} = \\dot{m}_{\\text{FL}} + \\dot{m}_{\\text{FR}} + \\dot{m}_{\\text{BL}} + \\dot{m}_{\\text{BR}}',
        color: 'text-accent',
        body: 'Dengan oli tak termampatkan dan pipa kaku yang rapat, d(ρV)/dt = 0. Pembagian depan-belakang (mis. 60/40 atau 50/50) tetap menjaga Σṁ_roda = ṁ_in setiap saat.',
      },
      {
        title: '2. Kebocoran & gelembung udara',
        tex: '\\dot{m}_{\\text{in}} - \\sum \\dot{m}_{\\text{roda}} - \\dot{m}_{\\text{bocor}} = \\frac{d(\\rho V)}{dt}',
        color: 'text-neg',
        body: 'Kebocoran membuang massa keluar dari manifold sehingga aliran ke empat roda turun. Gelembung udara bersifat kompresibel: saat ditekan ia menyimpan massa sementara (d(ρV)/dt ≠ 0) dan membuat rem terasa empuk.',
      },
      {
        title: '3. Strategi memilih batas CS',
        tex: 'F_1 / A_1 = F_2 / A_2 = P',
        color: 'text-amberTone',
        body: 'Memotong batas CS melintang di pipa/manifold kaku (diam) jauh lebih sederhana daripada menempelkan CS pada piston master dan empat kaliper yang bergerak.',
      },
    ],
  },
  moving: {
    heading: 'Materi inti: Piston bergerak (Moving Control Volume)',
    intro: 'Ketika salah satu batas CS menempel pada benda bergerak, volume CV berubah terhadap waktu.',
    badge: 'Topik 3 / 5 · Moving CV',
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
  jet: {
    heading: 'Materi inti: Semburan jet ke pelat/sudu (Momentum Flow)',
    intro: 'Ketika semburan air menumbuk pelat datar atau mangkuk turbin Pelton, perubahan laju momentum fluida arah-x menghasilkan gaya dorong nyata yang bisa dirasakan langsung seperti menahan beban.',
    badge: 'Topik 4 / 5 · Momentum Flow',
    cards: [
      {
        title: '1. Neraca momentum lengkap (CV tunak)',
        tex: '\\sum F_{\\text{fluida},x} = \\underbrace{\\frac{dP_{\\text{CV},x}}{dt}}_{=\\,0} + \\dot{P}_{\\text{out},x} - \\dot{P}_{\\text{in},x}',
        color: 'text-accent',
        body: 'Pada aliran tunak, momentum di dalam Control Volume tidak berubah terhadap waktu sehingga gaya total pada fluida murni berasal dari selisih momentum konvektif keluar dan masuk.',
      },
      {
        title: '2. Pengaruh sudut belok & simetri arah-y',
        tex: '\\begin{aligned} F_{\\text{pelat},x} &= \\dot{m}v(1 - \\cos\\theta) \\\\ \\dot{P}_{\\text{out},y} &= \\tfrac{\\dot{m}}{2}v\\sin\\theta - \\tfrac{\\dot{m}}{2}v\\sin\\theta = 0 \\end{aligned}',
        color: 'text-amberTone',
        body: 'Deflektor simetris membagi aliran sama besar ke atas dan ke bawah (ṁ/2) sehingga gaya vertikal saling meniadakan. Makin besar sudut belok θ, makin besar perubahan momentum arah-x.',
      },
      {
        title: '3. Pelat datar vs mangkuk Pelton',
        tex: '\\begin{aligned} F_{90^\\circ} &= \\dot{m}v, \\quad F_{180^\\circ} = 2\\dot{m}v \\\\ m_{\\text{ekuiv}} &= \\frac{F_{\\text{pelat},x}}{g} \\end{aligned}',
        color: 'text-pos',
        body: 'Pada pelat datar (90°), momentum arah-x hilang menjadi nol. Pada mangkuk turbin Pelton (180°), arah air dibalik sehingga gaya dorong menjadi 2× lipat. Bagi dengan g = 9,81 m/s² untuk membandingkannya dengan massa beban nyata.',
      },
    ],
  },
  elbow: {
    heading: 'Materi inti: Belokan pipa / Elbow (Momentum Flow 2D)',
    intro: 'Pada belokan pipa (elbow), fluida berbelok dari arah horizontal (+x) ke sudut θ sehingga vektor momentum berubah dalam dua sumbu sekaligus. Tumpuan pipa harus memberi gaya reaksi 2D untuk menahan aliran tersebut.',
    badge: 'Topik 4 / 5 · Elbow 2D',
    cards: [
      {
        title: '1. Hukum II Newton bentuk vektor',
        tex: '\\vec{F}_{\\text{fluida}} = \\dot{m}(\\vec{v}_{\\text{out}} - \\vec{v}_{\\text{in}})',
        color: 'text-accent',
        body: 'Untuk aliran tunak di dalam CV (mengabaikan tekanan dan berat fluida), gaya bersih yang dikerjakan dinding pipa pada fluida sama dengan selisih vektor momentum keluar dan masuk.',
      },
      {
        title: '2. Komponen Fx, Fy & resultan',
        tex: '|\\vec{F}| = \\sqrt{F_x^2 + F_y^2}, \\quad \\alpha = \\operatorname{atan2}(F_y, F_x)',
        color: 'text-amberTone',
        body: 'Uraikan kecepatan keluar menjadi v_out cos θ dan v_out sin θ. Mengubah v_out (pipa mengecil/melebar) atau sudut 45°/90°/135° langsung mengubah besar serta arah resultan.',
      },
      {
        title: '3. Gaya reaksi vs gaya pada dinding',
        tex: '\\vec{F}_{\\text{dinding}} = -\\vec{F}_{\\text{fluida}} = \\dot{m}(\\vec{v}_{\\text{in}} - \\vec{v}_{\\text{out}})',
        color: 'text-pos',
        body: 'Berdasarkan hukum III Newton, fluida mendorong dinding belokan ke arah luar tikungan sebesar −F_fluida. Tumpuan harus menahan gaya itu dengan arah berlawanan (F_fluida).',
      },
    ],
  },
  rocket: {
    heading: 'Materi inti: Roket (Moving Control Volume)',
    intro: 'Pada roket, gas buang terus meninggalkan Control Volume bergerak dengan kecepatan relatif v_e. Model 1D vertikal ideal ini (tanpa drag dan tanpa gravitasi) memperlihatkan gaya dorong, berkurangnya massa, dan perbedaan kerangka acuan.',
    badge: 'Topik 5 / 5 · Rocket CV',
    cards: [
      {
        title: '1. Gaya dorong dari laju momentum',
        tex: 'F_{\\text{thrust}} = \\dot{m}\\,v_e',
        color: 'text-amberTone',
        body: 'Selama propelan masih tersisa, semburan gas ke bawah membawa momentum keluar dari nosel dan menghasilkan gaya dorong ke atas sebesar ṁ · v_e. Saat massa m(t) menyusut, percepatan a = F / m(t) ikut membesar.',
      },
      {
        title: '2. Moving CV & kerangka non-inersia',
        tex: 'm(t) = m_0 - \\dot{m}t \\;\\ge\\; m_{\\text{dry}}',
        color: 'text-accent',
        body: 'Batas CS mengikuti badan roket yang berakselerasi (kerangka non-inersia). Massa di dalam CV berkurang sampai batas massa kering m_dry; setelah habis, ṁ_eff = 0, F = 0, dan a = 0 sehingga roket meluncur konstan.',
      },
      {
        title: '3. Acuan roket vs acuan tanah',
        tex: 'v_{\\text{gas,tanah}} = v_{\\text{roket}} - v_e',
        color: 'text-pos',
        body: 'Dengan arah atas positif (+): dalam acuan roket, gas selalu keluar ke bawah sebesar v_e. Dalam acuan tanah, saat v_roket < v_e gas bergerak turun, namun saat v_roket > v_e gas tampak ikut naik terhadap tanah.',
      },
    ],
  },
};
