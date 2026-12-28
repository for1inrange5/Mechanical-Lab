// Materi inti (kartu konsep) untuk setiap skenario.
export const CONCEPTS = {
  tank: {
    heading: 'Materi inti: Tangki statis (Fixed Control Volume)',
    intro: 'Pada Control Volume tetap, batas imajiner (CS) tidak bergerak sehingga perubahan massa hanya ditentukan oleh selisih aliran masuk dan keluar.',
    badge: 'Topik 1 / 8 · Mass Balance',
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
    badge: 'Topik 2 / 8 · Boundary & Faults',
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
    badge: 'Topik 3 / 8 · Moving CV',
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
    badge: 'Topik 4 / 8 · Momentum Flow',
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
    badge: 'Topik 4 / 8 · Elbow 2D',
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
    badge: 'Topik 5 / 8 · Rocket CV',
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
  pump: {
    heading: 'Materi inti: Pompa & silinder hidrolik (Power Balance)',
    intro: 'Contoh MIT PSDAM Lab: amati titik daya masuk (poros pompa) dan daya keluar (batang piston) yang melintasi batas sistem, lalu hubungkan selisih tekanan, gaya piston, dan kecepatannya.',
    badge: 'Topik 6 / 8 · Power Balance',
    cards: [
      {
        title: '1. Gaya piston dari selisih tekanan',
        tex: 'F_{\\text{cyl}} = A_{\\text{cyl}}\\,(p_3 - p_4)',
        color: 'text-amberTone',
        body: 'Gaya bersih pada piston sama dengan luas penampang kali beda tekanan di kedua sisi ruang silinder. Pada contoh MIT: 10 in² × (1014 − 14) lbf/in² = 10.000 lbf.',
      },
      {
        title: '2. Neraca daya di batas sistem',
        tex: '\\sum P_{\\text{in}} = \\sum P_{\\text{out}} + \\sum P_{\\text{loss}} + \\frac{dE_{\\text{stored}}}{dt}',
        color: 'text-accent',
        body: 'Reservoir, pompa, katup, dan saluran balik berada di dalam batas sistem. Hanya poros pompa (daya masuk) dan batang piston (daya keluar) yang melintasi batas. Bila rugi dan simpanan energi kecil, T_p·ω_p ≈ F_cyl·v_cyl.',
      },
      {
        title: '3. Kecepatan piston & cek satuan',
        tex: 'v_{\\text{cyl}} \\approx \\frac{T_p\\,\\omega_p}{F_{\\text{cyl}}}',
        color: 'text-pos',
        body: 'Selalu konversi ω_p dari rpm ke rad/s dengan mengalikan (2π rad/rev)(1/60 min/s). Satuan (in·lbf)(rad/s) dibagi lbf langsung menghasilkan in/s (0,0167 in/s pada contoh MIT).',
      },
    ],
  },
  pumpEx2: {
    heading: 'Materi inti: Pompa, motor, & silinder (Contoh II MIT)',
    intro: 'Ketika sistem memiliki dua keluaran daya (poros motor dan batang piston), kontinuitas debit volumetrik dipakai bersama neraca daya untuk mencari ω_m, v_cyl, dan T_m.',
    badge: 'Topik 6 / 8 · Example II',
    cards: [
      {
        title: '1. Kontinuitas debit volumetrik',
        tex: 'Q_p = \\omega_p D_p = Q_m = \\omega_m D_m = A_{\\text{cyl}} v_{\\text{cyl}}',
        color: 'text-accent',
        body: 'Karena fluida dianggap tak termampatkan dan tanpa kebocoran, debit volumetrik sama di pompa, motor, dan silinder.',
      },
      {
        title: '2. Kecepatan sudut motor (ω_m)',
        tex: '\\omega_m = \\omega_p \\frac{D_p}{D_m}',
        color: 'text-pos',
        body: 'Rasio perpindahan pompa terhadap motor menentukan rasio putaran. Saat D_m = 2 D_p, putaran motor turun setengahnya menjadi 500/(2π) rpm.',
      },
      {
        title: '3. Neraca daya dua keluaran (T_m)',
        tex: 'T_p \\omega_p \\approx T_m \\omega_m + (\\Delta p_{\\text{cyl}} A_{\\text{cyl}}) v_{\\text{cyl}}',
        color: 'text-amberTone',
        body: 'Dengan v_cyl = ω_p D_p / A_cyl, torsi motor didapat dari sisa daya pompa. Catatan: nilai 8,91 in·lbf di slide MIT memakai selisih tekanan motor langsung (atau p₄ = p₁ = 10 psi).',
      },
    ],
  },
  pumpEx3: {
    heading: 'Materi inti: Neraca daya lokal dengan gauge p₁–p₅ (Contoh III MIT)',
    intro: 'Dengan memasang pengukur tekanan di setiap cabang, kita dapat memilih batas CS kecil di sekitar pompa, motor, katup, atau silinder untuk menghitung tiap besaran tanpa menebak.',
    badge: 'Topik 6 / 8 · Example III',
    cards: [
      {
        title: '1. CS lokal pada pompa',
        tex: 'T_p = \\frac{\\Delta p_p \\, Q_p}{\\omega_p} = \\frac{(p_2 - p_1) D_p}{2\\pi}',
        color: 'text-pos',
        body: 'Pilih batas CS mengelilingi pompa saja: daya mekanik poros T_p·ω_p seimbang dengan daya fluida Δp_p·Q_p. Dengan Δp_p = 90 psi dan D_p = 0,5 in³/rev diperoleh T_p = 7,16 in·lbf.',
      },
      {
        title: '2. CS lokal pada motor & katup',
        tex: 'T_m = \\frac{(p_2 - p_3) D_m}{2\\pi}, \\quad P_{\\text{katup}} = (p_3 - p_4) Q',
        color: 'text-amberTone',
        body: 'Selisih p₂ − p₃ = 56 psi menghasilkan T_m = 8,91 in·lbf. Bila p₃ > p₄, selisihnya menjadi rugi pencekikan daya di katup.',
      },
      {
        title: '3. Tutup siklus tekanan (p₅ − p₁)',
        tex: 'P_{\\text{in}} = P_m + P_{\\text{katup}} + P_{\\text{cyl}} + (p_5 - p_1)Q',
        color: 'text-accent',
        body: 'Karena p₅ = 33,2 psi masih lebih tinggi daripada p₁ = 10 psi, terdapat daya sisa 23,2 psi × Q ≈ 30,8 in·lbf/s yang menjelaskan selisih antara T_m = 8,91 dan 12,60 in·lbf pada Contoh II.',
      },
    ],
  },
  planetary: {
    heading: 'Materi inti: Hubungan roda gigi planet (Planetary Gear)',
    intro: 'Dengan satu persamaan umum Patrick Petri, kecepatan sudut dan rasio torsi dapat dihitung untuk kombinasi input, output, dan komponen penahan mana pun.',
    badge: 'Topik 7 / 8 · Planetary Gear',
    cards: [
      {
        title: '1. Trik tahan arm diam',
        tex: '\\frac{\\omega\'_r}{\\omega\'_s} = -\\frac{N_s}{N_r}',
        color: 'text-pos',
        body: 'Saat arm dikunci, planet gear hanya berperan sebagai idler. Tanda minus muncul karena gigi dalam ring ikut terdorong searah planet, berlawanan dengan putaran sun.',
      },
      {
        title: '2. Duduk di atas arm (relatif)',
        tex: '-\\frac{N_s}{N_r} = \\frac{\\omega_r - \\omega_a}{\\omega_s - \\omega_a}',
        color: 'text-accent',
        body: 'Coba ubah kerangka ke “Duduk di arm”: carrier tampak diam dan kecepatan sun serta ring berkurang sebesar $\\omega_a$. Cukup ganti $\\omega$ komponen yang dikunci menjadi 0 untuk memecahkan semua kasus.',
      },
      {
        title: '3. Reverse, reduksi, & torsi',
        tex: '\\tau_{\\text{in}}\\,\\omega_{\\text{in}} = \\tau_{\\text{out}}\\,\\omega_{\\text{out}}',
        color: 'text-amberTone',
        body: 'Arm ditahan membalik arah putar (reverse, 3× torsi). Ring ditahan menurunkan kecepatan 4× (gigi 1, 4× torsi). Sun ditahan menaikkan putaran (overdrive).',
      },
    ],
  },
  screw: {
    heading: 'Materi inti: Mekanisme ulir (Threaded Mechanisms)',
    intro: 'Baut dan lead screw mengubah daya putar (torsi) menjadi gaya dorong/jepit lurus dengan keuntungan mekanis sangat besar berkat lead yang kecil.',
    badge: 'Topik 8 / 8 · Lead Screw',
    cards: [
      {
        title: '1. Arti Lead ($l$) & laju maju',
        tex: 'v = \\left(\\frac{\\omega}{2\\pi}\\right) l',
        color: 'text-accent',
        body: 'Lead ($l$) adalah jarak gerak lurus poros dalam 1 putaran penuh ($2\\pi\\;\\text{rad}$). Pada ulir tunggal (single-start), lead sama dengan pitch antar puncak ulir.',
      },
      {
        title: '2. Neraca daya pada CV ulir',
        tex: 'P_{\\text{applied}} = P_{\\text{exert}} + P_{\\text{loss}} + \\frac{dE_{\\text{stretch}}}{dt}',
        color: 'text-pos',
        body: 'Daya torsi masuk $T\\cdot\\omega$ terbagi menjadi kerja dorong berguna $F\\cdot v$, panas gesekan ulir $T_{\\text{friction}}\\cdot\\omega$, dan regangan elastis poros (0 saat kondisi tunak).',
      },
      {
        title: '3. Gaya besar & self-locking',
        tex: 'F_{\\text{exert}} = \\frac{P_{\\text{exert}}}{v} = \\eta\\,\\frac{2\\pi T_{\\text{applied}}}{l}',
        color: 'text-amberTone',
        body: 'Walau gesekan sering membuang ≥ 50% daya, lead kecil membuat torsi 5 N·m sanggup mendorong ratusan kgf—sekaligus mencegah beban melorot sendiri (self-locking).',
      },
    ],
  },
};
