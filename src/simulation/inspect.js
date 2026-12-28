// Teks keterangan (tooltip) dan hit-testing anotasi kanvas tiap skenario.
// Hotspot didaftarkan saat drawScene agar posisinya selalu sinkron dengan
// layout dan animasi; pencarian dilakukan saat pointer event (bukan di loop 60fps).
import { drawMathTag, drawTag } from './draw.js';

const EDGE_PAD = 12;   // toleransi tepi CS (px logis), sama seperti perilaku lama
const LABEL_PAD_X = 2; // kotak tag sudah punya padding internal; tambahan kecil agar tepi CS tetap mudah ditunjuk
const LABEL_PAD_Y = 5;

const tank = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Wilayah ruang tempat kita menghitung massa tersimpan dan laju perubahannya.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS)',
    body: 'Permukaan tertutup imajiner yang membungkus CV untuk memantau aliran massa.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV)',
    body: 'Ruang di dalam tangki yang diamati; massa tersimpan berubah mengikuti selisih aliran masuk dan keluar.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) tetap',
    body: 'Batas imajiner di sekeliling tangki tidak ikut bergerak bersama fluida; hanya pipa berpori yang dilalui massa.',
    highlight: 'cs',
  },
  massTag: {
    title: 'Massa tersimpan (m_CV)',
    body: 'Massa fluida di dalam CV saat ini. Nilainya naik saat m_in > m_out dan turun saat m_out > m_in.',
    highlight: 'cv',
  },
  csInLabel: {
    title: 'CS berpori · pipa masuk',
    body: 'Bagian CS di mulut pipa kiri yang dapat dilalui fluida; massa masuk melintasi batas ini dengan laju m_in.',
    highlight: 'cs',
  },
  csOutLabel: {
    title: 'CS berpori · pipa keluar',
    body: 'Bagian CS di mulut pipa kanan yang dapat dilalui fluida; massa keluar melintasi batas ini dengan laju m_out.',
    highlight: 'cs',
  },
  solidWallLabel: {
    title: 'Dinding padat',
    body: 'Bagian CS yang kedap dan tidak dilalui massa; hanya pipa berpori yang menyumbang aliran masuk dan keluar.',
    highlight: 'cs',
  },
  mInTag: {
    title: 'Laju massa masuk (m_in)',
    body: 'Debit massa yang masuk ke CV melalui pipa kiri tiap detik; atur dengan slider Masuk atau preset kondisi cepat.',
  },
  mOutTag: {
    title: 'Laju massa keluar (m_out)',
    body: 'Debit massa yang keluar dari CV melalui pipa kanan tiap detik; atur dengan slider Keluar atau preset kondisi cepat.',
  },
  overflowTag: {
    title: 'Meluap (overflow)',
    body: 'Tangki mencapai kapasitas 100 kg; kelebihan massa keluar dari tangki sehingga laju simpan efektif menjadi nol.',
  },
  inletPipe: {
    title: 'Pipa masuk',
    body: 'Fluida memasuki tangki dari kiri melalui pipa; debitnya mengatur laju massa masuk ke CV.',
  },
  outletPipe: {
    title: 'Pipa keluar',
    body: 'Fluida meninggalkan tangki ke kanan melalui pipa; debitnya mengatur laju massa keluar dari CV.',
  },
};

const hydraulic = {
  cv: (s) => (s.hydLeak || s.hydAirBubble)
    ? {
      title: 'Control Volume (CV) · kondisi gangguan',
      body: s.hydLeak && s.hydAirBubble
        ? 'Manifold mengalami kebocoran sekaligus gelembung udara kompresibel sehingga aliran 4 roda turun dan d(ρV)/dt ≠ 0.'
        : s.hydLeak
          ? 'Ada kebocoran keluar dari manifold sehingga total aliran ke 4 roda lebih kecil daripada aliran master (Σṁ_roda < ṁ_in).'
          : 'Gelembung udara bersifat kompresibel: saat ditekan ia menyimpan massa sementara di dalam CV sehingga d(ρV)/dt ≠ 0.',
      highlight: 'cv',
    }
    : {
      title: 'Control Volume (CV) · normal',
      body: 'Ruang di dalam pipa utama, manifold, dan 4 cabang roda. Pada kondisi normal (inkompresibel & rapat), d(ρV)/dt = 0 dan Σṁ_roda = ṁ_in.',
      highlight: 'cv',
    },
  cs: (s) => s.hydBoundary === 'piston'
    ? {
      title: 'Control Surface (CS) · ujung piston',
      body: 'Batas CS menempel pada piston master dan empat kaliper roda yang bergerak. Untuk sistem rem, memotong pipa/manifold kaku jauh lebih ringkas.',
      highlight: 'cs',
    }
    : {
      title: 'Control Surface (CS) · pipa/manifold kaku',
      body: 'Batas CS memotong jalur pipa kaku (1 masuk, 4 keluar ke roda). Pada kondisi normal, ṁ_in = Σṁ_roda dan d(ρV)/dt = 0.',
      highlight: 'cs',
    },
  csLabel: (s) => s.hydBoundary === 'piston'
    ? {
      title: 'CS menempel piston (bergerak)',
      body: 'CS ikut bergerak bersama piston master dan 4 piston kaliper sehingga analisis memerlukan kecepatan relatif batas.',
      highlight: 'cs',
    }
    : {
      title: 'CS di pipa/manifold kaku (disarankan)',
      body: 'CS dipilih melintang di pipa utama dan empat cabang kaku sehingga aliran masuk serta 4 aliran keluar mudah dijumlahkan.',
      highlight: 'cs',
    },
  movingBoundary: {
    title: 'Batas bergerak (padat)',
    body: 'Sisi CS ini menempel pada piston yang bergerak; dindingnya padat sehingga tidak dilalui massa fluida.',
    highlight: 'cs',
  },
  masterLabel: {
    title: 'Master silinder',
    body: 'Silinder utama yang digerakkan pedal rem; mendorong debit massa ṁ_in menuju manifold pembagi 4 roda.',
  },
  master: {
    title: 'Master silinder',
    body: 'Silinder utama yang digerakkan pedal rem; mendorong debit massa ṁ_in menuju manifold pembagi 4 roda.',
  },
  mainPipe: {
    title: 'Saluran utama',
    body: 'Pipa rem utama dari master silinder menuju blok manifold pembagi depan-belakang.',
  },
  manifold: {
    title: 'Blok manifold 4 roda',
    body: 'Membagi aliran master menjadi empat cabang: depan kiri (FL), depan kanan (FR), belakang kiri (BL), dan belakang kanan (BR).',
  },
  branchFL: { title: 'Cabang FL (Depan Kiri)', body: 'Jalur hidrolik menuju kaliper roda depan kiri sesuai porsi bias depan (setengah dari persentase depan).' },
  branchFR: { title: 'Cabang FR (Depan Kanan)', body: 'Jalur hidrolik menuju kaliper roda depan kanan; simetris dengan FL agar pengereman lurus stabil.' },
  branchBL: { title: 'Cabang BL (Belakang Kiri)', body: 'Jalur hidrolik menuju kaliper roda belakang kiri sesuai porsi bias belakang (setengah dari 100% − bias depan).' },
  branchBR: { title: 'Cabang BR (Belakang Kanan)', body: 'Jalur hidrolik menuju kaliper roda belakang kanan; simetris dengan BL.' },
  caliperFL: { title: 'Kaliper roda FL', body: 'Menerima aliran ṁ_FL dari manifold untuk menekan kampas rem roda depan kiri.' },
  caliperFR: { title: 'Kaliper roda FR', body: 'Menerima aliran ṁ_FR dari manifold untuk menekan kampas rem roda depan kanan.' },
  caliperBL: { title: 'Kaliper roda BL', body: 'Menerima aliran ṁ_BL dari manifold untuk menekan kampas rem roda belakang kiri.' },
  caliperBR: { title: 'Kaliper roda BR', body: 'Menerima aliran ṁ_BR dari manifold untuk menekan kampas rem roda belakang kanan.' },
  wheelTagFL: { title: 'Aliran massa FL (Depan Kiri)', body: 'Debit massa aktual yang mencapai kaliper depan kiri. Berkurang saat ada kebocoran atau kompresi gelembung udara.' },
  wheelTagFR: { title: 'Aliran massa FR (Depan Kanan)', body: 'Debit massa aktual yang mencapai kaliper depan kanan. Simetris dengan FL.' },
  wheelTagBL: { title: 'Aliran massa BL (Belakang Kiri)', body: 'Debit massa aktual yang mencapai kaliper belakang kiri. Lebih kecil dari depan pada setelan 60/40.' },
  wheelTagBR: { title: 'Aliran massa BR (Belakang Kanan)', body: 'Debit massa aktual yang mencapai kaliper belakang kanan. Simetris dengan BL.' },
  leakCrack: {
    title: 'Titik kebocoran manifold',
    body: 'Retak atau sambungan longgar yang membuang 25% debit master keluar batas CV (ṁ_bocor) sehingga aliran 4 roda turun.',
  },
  leakTag: {
    title: 'Laju kebocoran (ṁ_bocor)',
    body: 'Massa fluida yang hilang keluar sistem tiap detik. Akibatnya neraca 4 roda (ṁ_in − Σṁ_roda) tidak lagi nol.',
  },
  airBubble: {
    title: 'Gelembung udara (kompresibel)',
    body: 'Udara terperangkap di jalur rem mengubah ρ efektif fluida. Saat ditekan, gelembung menyusut dan menyimpan massa sementara (d(ρV)/dt ≠ 0).',
  },
  airBubbleTag: {
    title: 'Efek kompresibilitas udara',
    body: 'Gelembung udara membuat suku d(ρV)/dt aktif (tidak nol) dan menunda aliran fluida ke keempat roda (rasa pedal empuk).',
  },
  mInTag: {
    title: 'Debit master (ṁ_in)',
    body: 'Total laju massa yang masuk dari master silinder ke jalur utama; diatur melalui slider Debit.',
  },
  flowTag: (s) => (s.hydLeak || s.hydAirBubble)
    ? {
      title: 'Neraca massa terganggu (≠ 0)',
      body: 'Selisih antara debit masuk master dan total aliran 4 roda tidak lagi nol akibat kebocoran dan/atau penyimpanan kompresibel di gelembung udara.',
    }
    : {
      title: 'Neraca manifold normal (= 0)',
      body: 'Kondisi ideal: oli inkompresibel dan rapat sehingga ṁ_in = ṁ_FL + ṁ_FR + ṁ_BL + ṁ_BR dan d(ρV)/dt = 0,0 kg/s.',
    },
};

const moving = {
  cv: {
    title: 'Control Volume (CV)',
    body: 'Ruang silinder di bawah kepala piston; massa dan volumenya dapat berubah terhadap waktu.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS)',
    body: 'Permukaan tertutup imajiner yang membungkus CV; sisi atasnya menempel pada kepala piston dan ikut bergerak.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV) · V(t) berubah',
    body: 'Volume CV berubah terhadap waktu karena batas atasnya bergerak mengikuti kepala piston: dV/dt = A_p · v_p.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) bergerak',
    body: 'Batas atas CS menempel pada kepala piston dan bergerak naik-turun; sisi samping dan bawah tetap di dinding silinder.',
    highlight: 'cs',
  },
  movingBoundary: {
    title: 'Batas bergerak (padat)',
    body: 'Kepala piston adalah batas padat yang bergerak: tidak dilalui massa, tetapi mengubah volume CV saat naik atau turun.',
    highlight: 'cs',
  },
  vPistonTag: {
    title: 'Kecepatan piston (v_p)',
    body: 'Kecepatan kepala piston; positif saat ekspansi (volume CV membesar) dan negatif saat kompresi. Atur lewat slider Kecepatan piston.',
  },
  mInTag: {
    title: 'Laju massa masuk (m_in)',
    body: 'Debit massa yang masuk lewat saluran bawah kiri silinder tiap detik; atur dengan slider Masuk.',
  },
  mOutTag: {
    title: 'Laju massa keluar (m_out)',
    body: 'Debit massa yang keluar lewat saluran bawah kanan silinder tiap detik; atur dengan slider Keluar.',
  },
  rod: {
    title: 'Batang piston',
    body: 'Batang yang menghubungkan kepala piston ke luar silinder; bergerak naik-turun mengikuti kecepatan piston.',
  },
  pistonHead: {
    title: 'Kepala piston (batas padat)',
    body: 'Dinding padat yang bergerak naik-turun di dalam silinder; tidak dilalui massa fluida, tetapi mengubah volume CV.',
    highlight: 'cs',
  },
  cylinder: {
    title: 'Dinding silinder',
    body: 'Dinding kedap yang menampung piston; bagian di atas kepala piston berada di luar Control Volume yang diamati.',
  },
  inPort: {
    title: 'Saluran masuk',
    body: 'Fluida masuk ke CV melalui saluran di dinding bawah kiri silinder; kepala piston yang bergerak tetap batas padat.',
  },
  outPort: {
    title: 'Saluran keluar',
    body: 'Fluida keluar dari CV melalui saluran di dinding bawah kanan silinder; aliran hanya melintas lewat saluran masuk dan keluar.',
  },
};

const jet = {
  cv: {
    title: 'Control Volume (CV) · tumbukan jet',
    body: 'Ruang di sekitar titik tumbuk fluida pada pelat/sudu. Karena aliran tunak, dP_CV/dt = 0 dan gaya murni muncul dari perubahan laju momentum.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS) tetap (inersia)',
    body: 'Batas imajiner dalam kerangka diam (inersia) yang membungkus titik tumbuk tempat jet masuk (+x) dan keluar terbagi dua (±θ).',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV) · zona tumbuk',
    body: 'Wilayah fluida yang mengalami pembelokan arah kecepatan sebesar sudut θ; momentum total di dalamnya konstan saat tunak.',
    highlight: 'cv',
  },
  csLabel: {
    title: 'Control Surface (CS) · kerangka inersia',
    body: 'Dipilih dalam kerangka diam agar hukum II Newton untuk CV berlaku tanpa suku percepatan kerangka.',
    highlight: 'cs',
  },
  nozzleMouth: {
    title: 'Nosel penyemprot',
    body: 'Sumber semburan fluida dengan debit massa ṁ dan kecepatan konstan v menuju pelat atau sudu deflektor.',
  },
  incomingJet: {
    title: 'Semburan jet masuk',
    body: 'Aliran masuk sepanjang arah +x membawa laju momentum P_in,x = ṁ · v ke dalam Control Volume.',
  },
  plate: (s) => {
    if (s.jetAngle === 0) {
      return {
        title: 'Pelat deflektor (θ = 0°)',
        body: 'Bilah sejajar aliran sehingga fluida lolos lurus tanpa dibelokkan; P_out,x = P_in,x dan gaya dorong F = 0 N.',
      };
    }
    if (s.jetAngle === 90) {
      return {
        title: 'Pelat datar vertikal (θ = 90°)',
        body: 'Seluruh momentum arah-x berhenti dan aliran dibelokkan ke atas/bawah (±90°), sehingga F_pelat = ṁ · v.',
      };
    }
    if (s.jetAngle === 180) {
      return {
        title: 'Mangkuk turbin Pelton (θ = 180°)',
        body: 'Air dibelokkan membalik arah 180° sehingga perubahan momentum menjadi 2× lipat: F_pelat = 2 · ṁ · v.',
      };
    }
    return {
      title: `Sudu deflektor simetris (θ = ${s.jetAngle}°)`,
      body: 'Membagi aliran sama besar ke sudut +θ dan −θ sehingga gaya vertikal saling meniadakan (F_y = 0) dan F_pelat = ṁ · v · (1 − cos θ).',
    };
  },
  upperStream: {
    title: 'Aliran keluar atas (ṁ/2)',
    body: 'Setengah debit massa keluar pada sudut +θ; menyumbang momentum arah-x sebesar (ṁ/2)v cos θ dan arah-y +(ṁ/2)v sin θ.',
  },
  lowerStream: {
    title: 'Aliran keluar bawah (ṁ/2)',
    body: 'Setengah debit massa keluar pada sudut −θ; komponen arah-y meniadakan aliran atas sehingga gaya bersih vertikal nol.',
  },
  strut: {
    title: 'Batang penyangga pelat',
    body: 'Meneruskan gaya dorong fluida F_pelat ke dinding penahan agar posisi pelat tetap diam (kerangka inersia).',
  },
  wall: {
    title: 'Dinding penahan tetap',
    body: 'Memberi gaya reaksi penahan sebesar −F_pelat sehingga pelat tidak bergeser akibat tumbukan semburan air.',
  },
  pInTag: {
    title: 'Momentum masuk (P_in,x)',
    body: 'Laju aliran momentum konvektif arah +x yang masuk ke CV: P_in,x = ṁ · v (Newton).',
  },
  vJetTag: {
    title: 'Kecepatan jet (v)',
    body: 'Laju semburan fluida masuk (dan laju keluar dengan asumsi tanpa gesekan); atur lewat slider Kecepatan jet.',
  },
  thetaTag: {
    title: 'Sudut belok (θ)',
    body: 'Sudut defleksi aliran terhadap arah +x: 0° lolos lurus, 90° pelat datar, 180° membalik penuh (turbin Pelton).',
  },
  pOutTag: {
    title: 'Momentum keluar (P_out,x)',
    body: 'Total komponen arah-x dari dua aliran keluar: P_out,x = ṁ · v · cos θ. Bernilai negatif saat θ > 90° karena air membalik.',
  },
  fPlateTag: {
    title: 'Gaya dorong pada pelat (F_pelat)',
    body: 'Gaya horizontal yang mendorong pelat ke kanan: F_pelat = ṁ · v · (1 − cos θ), ditampilkan juga kesetaraannya dengan massa beban (F / 9,81).',
  },
  splitTag: {
    title: 'Pembagian massa simetris (ṁ/2)',
    body: 'Aliran terbagi sama rata ke atas dan ke bawah sehingga neraca massa tetap tunak dan F_y = 0.',
  },
};

const rocket = {
  cv: {
    title: 'Control Volume (CV) · roket',
    body: 'Ruang yang membungkus badan roket dan sisa propelan di dalamnya. Karena gas terus keluar lewat nosel, massa di dalam CV menyusut hingga m_dry.',
    highlight: 'cv',
  },
  cs: (s) => s.rocketFrame === 'rocket'
    ? {
      title: 'Control Surface (CS) bergerak (acuan roket)',
      body: 'CS ikut bergerak dan berakselerasi bersama roket (kerangka non-inersia). Gas buang selalu melintasi sisi bawah CS dengan kecepatan relatif v_e.',
      highlight: 'cs',
    }
    : {
      title: 'Control Surface (CS) diamati dari tanah',
      body: 'CS membungkus roket yang sedang bergerak naik relatif terhadap tanah. Kecepatan gas buang yang melewati bidang bawah tampak sebagai v_gas,tanah = v_roket − v_e.',
      highlight: 'cs',
    },
  cvLabel: {
    title: 'Control Volume (CV)',
    body: 'Isi roket yang kita amati (struktur kering m_dry ditambah sisa propelan). Massa CV berubah mengikuti m(t) = m_0 − ṁ·t.',
    highlight: 'cv',
  },
  csLabel: (s) => s.rocketFrame === 'rocket'
    ? {
      title: 'Moving CS · acuan roket',
      body: 'Batas imajiner menempel pada roket sehingga roket tampak diam relatif dirinya, sementara massa m(t) berkurang dan kerangka bersifat non-inersia.',
      highlight: 'cs',
    }
    : {
      title: 'Moving CS · acuan tanah',
      body: 'Dalam acuan tanah, roket dan batas CS-nya sama-sama bergerak naik dengan kecepatan v_roket; gas buang bergerak sebesar v_roket − v_e terhadap tanah.',
      highlight: 'cs',
    },
  csExitLabel: {
    title: 'CS berpori · bidang nosel',
    body: 'Satu-satunya bagian CS yang dilalui massa: gas buang meninggalkan CV melalui bidang keluar nosel dengan laju ṁ_eff.',
    highlight: 'cs',
  },
  frameTag: (s) => s.rocketFrame === 'rocket'
    ? {
      title: 'Acuan roket (non-inersia)',
      body: 'Pengamat ikut menaiki roket: roket diam relatif dirinya, gas selalu keluar ke bawah sebesar v_e, dan m(t) terus berkurang selama propelan ada.',
    }
    : {
      title: 'Acuan tanah (inersia)',
      body: 'Pengamat diam di tanah (arah atas +): roket melaju naik sebesar v_roket, sedangkan gas bergerak v_gas,tanah = v_roket − v_e (bisa ikut naik saat v_roket > v_e).',
    },
  noseCone: {
    title: 'Kerucut hidung roket',
    body: 'Bagian atas badan roket yang memotong arah gerak vertikal (+y); model 1D ideal ini mengabaikan hambatan udara (drag) dan gravitasi.',
  },
  propellantTank: {
    title: 'Tangki propelan',
    body: 'Menyimpan bahan bakar yang dikonsumsi dengan laju ṁ. Tinggi isi hijau menyusut sampai nol saat m(t) mencapai massa kering m_dry.',
  },
  dryBase: {
    title: 'Massa kering (m_dry)',
    body: 'Massa struktur, mesin, dan muatan roket yang tidak terbakar. Massa total m(t) tidak pernah turun di bawah m_dry.',
  },
  nozzleBell: {
    title: 'Nosel buang',
    body: 'Mengarahkan semburan gas pembakaran ke bawah dengan kecepatan relatif v_e sehingga menghasilkan gaya dorong ke atas F_thrust = ṁ_eff · v_e.',
  },
  plume: (s) => s.rocketFrame === 'rocket'
    ? {
      title: 'Semburan gas buang (acuan roket)',
      body: 'Gas selalu mengalir keluar ke bawah meninggalkan nosel dengan kecepatan konstan v_e selama propelan masih tersedia.',
    }
    : {
      title: 'Semburan gas buang (acuan tanah)',
      body: 'Garis kecepatan partikel mengikuti tanda v_gas,tanah = v_roket − v_e: merah ke bawah saat turun (< 0), titik saat diam (≈ 0), kuning ke atas saat tampak ikut naik (> 0).',
    },
  fThrustTag: {
    title: 'Gaya dorong (F_thrust)',
    body: 'Gaya reaksi akibat laju momentum gas keluar: F_thrust = ṁ_eff · v_e (N). Menjadi nol saat propelan habis atau ṁ = 0.',
  },
  accelTag: {
    title: 'Percepatan roket (a)',
    body: 'Hukum II Newton pada massa sesaat: a = F_thrust / m(t). Saat propelan terbakar habis, m(t) = m_dry dan a = 0 m/s².',
  },
  mTag: {
    title: 'Massa total roket m(t)',
    body: 'Jumlah massa kering dan propelan tersisa: m(t) = max(m_dry, m_0 − ṁ·t). Makin ringan roket saat membakar propelan, makin besar percepatannya.',
  },
  mDryTag: {
    title: 'Batas massa kering (m_dry)',
    body: 'Massa minimum roket ketika seluruh propelan habis terbakar. Setelah m = m_dry, ṁ_eff = 0 dan roket meluncur konstan.',
  },
  vRocketTag: {
    title: 'Kecepatan roket (v_roket)',
    body: 'Kecepatan roket relatif terhadap tanah (arah atas +). Terus naik selama F_thrust > 0, lalu tetap konstan setelah propelan habis.',
  },
  vGasTag: (s) => s.rocketFrame === 'rocket'
    ? {
      title: 'Kecepatan gas relatif roket (v_e)',
      body: 'Dalam acuan roket, gas buang selalu bergerak lurus ke bawah menembus CS sebesar v_e.',
    }
    : {
      title: 'Kecepatan gas relatif tanah (v_gas,tanah)',
      body: 'Dihitung dari v_gas,tanah = v_roket − v_e (arah atas +). Saat v_roket > v_e, nilai positif artinya gas tampak ikut naik terhadap tanah.',
    },
  burnoutTag: {
    title: 'Propelan habis — meluncur',
    body: 'Massa roket sudah menyentuh m_dry: tidak ada lagi gas buang (ṁ_eff = 0, F_thrust = 0, a = 0) dan roket meluncur dengan kecepatan terakhir.',
  },
  groundRuler: {
    title: 'Garis acuan ketinggian (tanah)',
    body: 'Penanda diam terhadap tanah yang bergeser ke bawah saat roket naik; dipakai untuk membandingkan arah gerak gas buang terhadap tanah.',
  },
};

const elbow = {
  cv: {
    title: 'Control Volume (CV) · belokan pipa',
    body: 'Ruang fluida di dalam belokan pipa (elbow) dari flensa masuk hingga flensa keluar. Aliran tunak membuat perubahan momentum murni menghasilkan gaya 2D.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS) · kerangka inersia',
    body: 'Batas imajiner diam yang memotong pipa masuk (horizontal) dan pipa keluar (sudut θ) untuk melacak vektor momentum masuk dan keluar.',
    highlight: 'cs',
  },
  csLabel: {
    title: 'Control Surface (CS) elbow',
    body: 'CS membungkus bagian belokan; hanya dua bidang flensa berpori yang dilalui aliran massa ṁ.',
    highlight: 'cs',
  },
  cvLabel: {
    title: 'Control Volume (CV)',
    body: 'Fluida di dalam elbow mengalami perubahan arah (dan besar kecepatan bila v_out ≠ v_in) sehingga momentum berubah.',
    highlight: 'cv',
  },
  elbowWall: {
    title: 'Dinding belokan pipa (elbow)',
    body: 'Menerima gaya dorong dari fluida F_dinding = −F_fluida ke arah luar tikungan; pada saat yang sama memberi gaya F_fluida untuk membelokkan aliran.',
  },
  inletFlange: {
    title: 'CS berpori · flensa masuk',
    body: 'Bidang masuk horizontal (+x) tempat fluida masuk dengan debit ṁ dan kecepatan v_in.',
    highlight: 'cs',
  },
  outletFlange: {
    title: 'CS berpori · flensa keluar',
    body: 'Bidang keluar pada sudut θ tempat fluida keluar dengan debit ṁ yang sama dan kecepatan v_out.',
    highlight: 'cs',
  },
  supportBracket: {
    title: 'Tumpuan / angkur elbow',
    body: 'Menahan belokan pipa agar tetap diam dengan memberikan gaya reaksi sebesar F = ṁ(v_out − v_in).',
  },
  pInTag: {
    title: 'Momentum masuk (P_in)',
    body: 'Vektor laju momentum masuk arah +x: P_in = (ṁ·v_in, 0) N.',
  },
  pOutTag: {
    title: 'Momentum keluar (P_out)',
    body: 'Vektor laju momentum keluar pada sudut θ: P_out = (ṁ·v_out cos θ, ṁ·v_out sin θ) N.',
  },
  thetaTag: {
    title: 'Sudut belok (θ)',
    body: 'Sudut keluaran pipa terhadap arah +x (45° belok landai, 90° siku, 135° belok balik).',
  },
  fForceTag: {
    title: 'Gaya reaksi F = ṁ(v_out − v_in)',
    body: 'Gaya yang harus diberikan dinding/tumpuan pada fluida untuk membelokkan aliran (komponen Fx, Fy dan sudut α terhadap +x).',
  },
  fWallTag: {
    title: 'Gaya fluida pada dinding (F_dinding)',
    body: 'Pasangan aksi-reaksi (hukum III Newton): F_dinding = −F_fluida = ṁ(v_in − v_out), cenderung mendorong elbow ke luar tikungan.',
  },
};

const pump = {
  cv: {
    title: 'Control Volume (CV) · sistem hidrolik',
    body: 'Ruang yang membungkus reservoir, pompa, katup, saluran balik, dan silinder. Energi di dalamnya dianggap tunak (dE_stored/dt ≈ 0).',
    highlight: 'cv',
  },
  cs: {
    title: 'Batas sistem / Control Surface (CS)',
    body: 'Permukaan tertutup imajiner yang mengelilingi sistem hidrolik. Daya hanya melintas pada dua titik: poros pompa (masuk) dan batang piston (keluar).',
    highlight: 'cs',
  },
  csLabel: {
    title: 'Batas sistem (CS tetap)',
    body: 'Reservoir, katup, dan saluran balik semuanya berada di dalam batas sistem sehingga hanya perlu melacak daya masuk dan keluar yang memotong batas ini.',
    highlight: 'cs',
  },
  powerInMarker: {
    title: 'Titik Power in (melintasi batas)',
    body: 'Satu-satunya titik masuk daya ke dalam sistem: daya mekanik poros putar P_in = T_p · ω_p menembus batas atas Control Surface.',
    highlight: 'cs',
  },
  powerOutMarker: {
    title: 'Titik Power out (melintasi batas)',
    body: 'Satu-satunya titik keluar daya dari sistem: daya mekanik translasi P_out = F_cyl · v_cyl menembus batas kanan melalui batang piston.',
    highlight: 'cs',
  },
  powerInTag: {
    title: 'Power in = T_p · ω_p',
    body: 'Daya poros yang masuk ke pompa (in·lbf/s). Jangan lupa mengonversi ω_p dari rpm ke rad/s dengan faktor (2π / 60).',
  },
  powerOutTag: {
    title: 'Power out = F_cyl · v_cyl',
    body: 'Daya mekanik keluar di batang piston (in·lbf/s). Pada kondisi ideal (P_loss ≈ 0), P_out ≈ P_in.',
  },
  torqueTag: {
    title: 'Torsi pompa (T_p)',
    body: 'Torsi yang menggerakkan poros pompa dalam satuan in·lbf. Contoh MIT: T_p = 10 in·lbf.',
  },
  omegaTag: {
    title: 'Kecepatan sudut pompa (ω_p)',
    body: 'Putaran poros pompa (rpm). Dikonversi menjadi ω_p = rpm × (2π / 60) rad/s. Pada contoh MIT: 1000/(2π) rpm = 16,67 rad/s.',
  },
  shaft: {
    title: 'Poros penggerak pompa',
    body: 'Menyalurkan daya rotasi T_p · ω_p dari motor penggerak di luar batas sistem masuk ke pompa hidrolik.',
  },
  pump: {
    title: 'Pompa hidrolik',
    body: 'Mengubah daya mekanik poros (T_p · ω_p) menjadi daya fluida (tekanan dan debit) yang dipompa menuju katup dan silinder.',
  },
  reservoir: {
    title: 'Reservoir (tangki oli)',
    body: 'Sumber dan penampung kembali fluida hidrolik; berada sepenuhnya di dalam batas sistem.',
  },
  valve: {
    title: 'Katup pengatur (Valve)',
    body: 'Mengarahkan aliran bertekanan menuju silinder. Bila ada rugi daya / bypass, sebagian aliran kembali ke reservoir melalui saluran putus-putus.',
  },
  returnLine: (s) => s.pumpLossPct > 0
    ? {
      title: 'Saluran balik / bypass (aktif)',
      body: `Rugi daya ${s.pumpLossPct}% aktif: sebagian aliran dan daya (P_loss) terbuang kembali ke reservoir sehingga daya keluar P_out dan kecepatan v_cyl turun.`,
    }
    : {
      title: 'Saluran balik / bypass (idle)',
      body: 'Terhubung kembali ke reservoir di dalam batas sistem. Pada asumsi ideal (P_loss = 0%), tidak ada rugi daya melewati jalur ini.',
    },
  gauge: {
    title: 'Pengukur tekanan (p_3)',
    body: 'Membaca tekanan fluida di ruang kiri (cap-end) silinder dalam satuan psi (lbf/in²). Contoh MIT: p_3 = 1014 psi.',
  },
  cylinder: {
    title: 'Silinder hidrolik (A_cyl)',
    body: 'Mengubah selisih tekanan Δp = p_3 − p_4 pada luas penampang A_cyl menjadi gaya dorong linear F_cyl = A_cyl · Δp.',
  },
  p3Chamber: {
    title: 'Ruang bertekanan tinggi (p_3)',
    body: 'Fluida di kiri piston mendorong permukaan piston ke kanan dengan gaya p_3 · A_cyl.',
  },
  p4Chamber: {
    title: 'Ruang sisi batang (p_4)',
    body: 'Tekanan balik di kanan piston (contoh MIT: 14 psi ≈ atmosfer) menahan piston ke kiri dengan gaya p_4 · A_cyl.',
  },
  pistonHead: {
    title: 'Kepala piston',
    body: 'Memisahkan ruang tekanan p_3 dan p_4. Gaya bersih F_cyl = A_cyl(p_3 − p_4) mendorong kepala piston dan batangnya.',
  },
  rod: {
    title: 'Batang piston & engsel',
    body: 'Meneruskan gaya F_cyl dan kecepatan translasi v_cyl keluar melintasi batas kanan sistem (Power out).',
  },
  xAxisLabel: {
    title: 'Koordinat perpindahan (x)',
    body: 'Arah positif perpindahan dan kecepatan batang piston (v_cyl = dx/dt).',
  },
  fCylTag: {
    title: 'Gaya piston (F_cyl)',
    body: 'F_cyl = A_cyl · (p_3 − p_4) dalam satuan lbf. Bernilai negatif jika tekanan balik p_4 lebih besar dari p_3.',
  },
  motor: {
    title: 'Motor hidrolik (D_m)',
    body: 'Mengubah daya fluida kembali menjadi daya mekanik rotasi pada poros keluar (T_m · ω_m). Karena fluida inkompresibel, Q_m = Q_p sehingga ω_m = ω_p · (D_p / D_m).',
  },
  motorShaft: {
    title: 'Poros keluar motor',
    body: 'Menyalurkan daya rotasi keluar melintasi batas atas sistem (Power out 1 = T_m · ω_m).',
  },
  motorOutMarker: {
    title: 'Titik Power out motor (melintasi batas)',
    body: 'Daya mekanik poros motor T_m · ω_m keluar menembus batas atas Control Surface.',
    highlight: 'cs',
  },
  motorTag: {
    title: 'Keluaran motor (D_m, T_m, ω_m)',
    body: 'D_m adalah perpindahan motor (in³/rev). Kecepatan ω_m didapat dari kontinuitas debit Q_p = Q_m; torsi T_m dari neraca daya.',
  },
  pumpCsBox: {
    title: 'Control Surface lokal: Pompa',
    body: 'Pada Contoh III, memilih CS tepat di sekeliling pompa memungkinkan kita langsung menghitung T_p = (p_2 − p_1) D_p / (2π) tanpa menunggu sisa rangkaian.',
  },
  gaugeP1: {
    title: 'Pengukur tekanan masuk pompa (p_1)',
    body: 'Tekanan sisi isap pompa (contoh MIT: p_1 = 10 psi). Selisih Δp_p = p_2 − p_1 menentukan torsi pompa T_p.',
  },
  gaugeP2: {
    title: 'Pengukur tekanan antara pompa & motor (p_2)',
    body: 'Tekanan buang pompa sekaligus tekanan masuk motor (contoh MIT: p_2 = 100 psi).',
  },
  gaugeP3: {
    title: 'Pengukur tekanan setelah motor / masuk katup (p_3)',
    body: 'Selisih p_2 − p_3 menentukan torsi motor T_m = (p_2 − p_3) D_m / (2π).',
  },
  gaugeP4: {
    title: 'Pengukur tekanan masuk silinder (p_4)',
    body: 'Tekanan di ruang kiri silinder (contoh MIT: 44 psi). Selisih p_3 − p_4 adalah rugi pencekikan katup (di slide MIT dial ini tertulis p_3 secara keliru).',
  },
  p5Chamber: {
    title: 'Tekanan sisi batang silinder (p_5)',
    body: 'Tekanan balik di kanan piston (contoh MIT: 33,2 psi). Perbedaan p_5 − p_1 = 23,2 psi menyimpan daya sisa yang belum kembali ke tekanan reservoir.',
  },
  valveThrottle: (s) => (s.pumpP3 - s.pumpP4) > 0.05
    ? {
      title: 'Katup pengatur (rugi pencekikan aktif)',
      body: `Terjadi penurunan tekanan Δp_v = p_3 − p_4 = ${(s.pumpP3 - s.pumpP4).toFixed(1).replace('.', ',')} psi di katup sehingga sebagian daya fluida berubah menjadi panas.`,
    }
    : {
      title: 'Katup pengatur (p_3 = p_4)',
      body: 'Pada contoh MIT, tekanan sebelum dan sesudah katup sama (44 psi) sehingga rugi katup nol.',
    },
};

const planetary = {
  sun: (s) => ({
    title: `Sun gear ($N_s = ${s.planetNs}$)`,
    body: s.planetLock === 'sun'
      ? 'Roda gigi pusat sedang dikunci diam ($\\omega_s = 0$) untuk mode overdrive.'
      : 'Roda gigi pusat di tengah. Pada kondisi arm diam, sun mendorong planet berlawanan arah.',
  }),
  planet: (s) => ({
    title: `Planet gear ($N_p = ${(s.planetNr - s.planetNs) / 2}$)`,
    body: 'Roda gigi perantara (idler) yang mengait sun di dalam dan ring di luar. Saat arm diam, planet hanya berputar di tempat; saat arm berputar, planet ikut mengorbit.',
  }),
  ring: (s) => ({
    title: `Ring gear ($N_r = ${s.planetNr}$)`,
    body: s.planetLock === 'ring'
      ? 'Cincin luar bergigi dalam sedang dikunci diam ($\\omega_r = 0$) untuk mode reduksi (gigi 1).'
      : 'Cincin luar dengan gigi di sisi dalam. Karena mengait sisi luar planet, arah putarnya berlawanan dengan sun saat arm diam.',
  }),
  arm: (s) => ({
    title: 'Arm / carrier',
    body: s.planetLock === 'arm'
      ? 'Rangka segitiga pemegang poros planet sedang dikunci diam ($\\omega_a = 0$) untuk mode reverse.'
      : s.planetFrame === 'arm'
        ? 'Dalam kerangka “Duduk di arm”, carrier tampak diam ($\\omega\'_a = 0$) sehingga rasio relatif kembali sederhana: $\\omega\'_r / \\omega\'_s = -N_s / N_r$.'
        : 'Rangka segitiga pemegang poros planet; berputar pada kecepatan $\\omega_a$ dan menjadi output reduksi pada Kasus B.',
  }),
  groundLock: {
    title: 'Pengunci rangka (grounded)',
    body: 'Simbol komponen yang dibaut diam ke bodi mesin ($\\omega$ absolut $= 0$). Ganti komponen terkunci lewat panel kontrol.',
  },
  framePill: (s) => s.planetFrame === 'arm'
    ? {
      title: 'Kerangka relatif: Duduk di arm',
      body: 'Trik Patrick Petri: kurangi semua kecepatan sudut sebesar $\\omega_a$ agar carrier diam dan planetary gear mudah dianalisis seperti roda gigi tetap.',
    }
    : {
      title: 'Kerangka absolut: Acuan tanah',
      body: 'Semua kecepatan sudut ($\\omega_s, \\omega_p, \\omega_r, \\omega_a$) diamati terhadap tanah/rangka mesin yang diam.',
    },
};

const screw = {
  cv: {
    title: 'Control Volume (CV) · screw + nut',
    body: 'Batas sistem membungkus poros berulir dan mur diam; seluruh daya torsi masuk terbagi ke gaya dorong keluar, gesekan, dan regangan elastis.',
    highlight: 'cv',
  },
  cs: {
    title: 'Control Surface (CS) · mekanisme ulir',
    body: 'Permukaan imajiner tempat daya rotasi ($P_{\\text{applied}}$) masuk dari kanan dan daya dorong lurus ($P_{\\text{exert}}$) keluar di kiri.',
    highlight: 'cs',
  },
  nut: {
    title: 'Nut berulir dalam (grounded)',
    body: 'Mur ditahan diam pada rangka mesin sehingga ketika poros berulir diputar, poros ikut bergeser maju-mundur.',
  },
  shaft: {
    title: 'Shaft berulir luar (screw)',
    body: 'Poros berulir yang berputar dengan kecepatan sudut $\\omega$ dan bergeser lurus dengan kecepatan $v = (\\omega / 2\\pi)l$.',
  },
  leadDim: (s) => ({
    title: `Lead ($l = ${s.screwLeadMm.toFixed(1).replace('.', '{,}')}\\;\\text{mm}$)`,
    body: 'Jarak gerak lurus poros dalam satu putaran penuh ($2\\pi\\;\\text{rad}$). Pada ulir tunggal, nilai lead sama dengan pitch antar puncak ulir.',
  }),
  torqueIn: {
    title: 'Daya masuk ($P_{\\text{applied}} = T_{\\text{applied}}\\cdot\\omega$)',
    body: 'Torsi dan kecepatan putar yang diberikan motor atau tangan ke ujung kanan poros ulir.',
  },
  forceOut: {
    title: 'Gaya dorong keluar ($F_{\\text{exert}}$)',
    body: 'Gaya aksial berguna di ujung poros: $F_{\\text{exert}} = P_{\\text{exert}} / v$. Makin kecil lead, makin besar keuntungan mekanisnya.',
  },
  vArrow: {
    title: 'Kecepatan maju poros ($v$)',
    body: 'Hubungan kinematik langsung dari ulir: $v = (\\omega / 2\\pi)l$.',
  },
  powerBar: {
    title: 'Alokasi neraca daya ulir',
    body: 'Perbandingan real-time porsi daya masuk ($P_{\\text{applied}}$) yang menjadi kerja berguna ($P_{\\text{exert}}$), rugi gesekan ($P_{\\text{loss}}$), dan energi regangan poros ($dE_{\\text{stretch}}/dt$).',
  },
};

const INFO = { tank, hydraulic, moving, jet, elbow, rocket, pump, planetary, screw };

function infoBucket(s) {
  return (s.mode === 'jet' && s.jetSubMode === 'elbow') ? 'elbow' : s.mode;
}

export function resetInspect(s) {
  if (!s.hotspots) s.hotspots = [];
  s.hotspots.length = 0;
}

function pushRect(s, kind, id, rect, padX, padY, visualRect = rect) {
  if (!rect || !INFO[infoBucket(s)]?.[id]) return;
  s.hotspots.push({
    kind, id,
    x: rect.x - padX, y: rect.y - padY,
    w: rect.w + padX * 2, h: rect.h + padY * 2,
    vx: visualRect.x, vy: visualRect.y,
    vw: visualRect.w, vh: visualRect.h,
  });
}

export function markLabel(s, id, rect, padX = LABEL_PAD_X, padY = LABEL_PAD_Y) {
  pushRect(s, 'label', id, rect, padX, padY, rect);
}

export function markPart(s, id, rect, visualRect = rect, kind = 'part') {
  pushRect(s, kind, id, rect, 0, 0, visualRect);
}

// Sorotan tipis pada komponen atau label yang sedang diinspeksi (tanpa efek glow berlebih).
export function drawHoverHighlight(ctx, s) {
  const id = s.hoverId;
  if (!id || id === 'cv' || id === 'cs') return;
  const matches = s.hotspots.filter((h) => h.id === id);
  if (!matches.length) return;
  const isLabel = matches[0].kind === 'label';
  ctx.save();
  ctx.strokeStyle = isLabel ? 'rgba(56, 189, 248, 0.8)' : 'rgba(56, 189, 248, 0.65)';
  ctx.fillStyle = isLabel ? 'rgba(56, 189, 248, 0.08)' : 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = isLabel ? 1.25 : 1.75;
  for (const h of matches) {
    const pad = isLabel ? 2 : 1;
    const rx = h.vx - pad, ry = h.vy - pad, rw = h.vw + pad * 2, rh = h.vh + pad * 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, 4);
    else ctx.rect(rx, ry, rw, rh);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Label teks langsung di kanvas (bukan drawTag): catat kotak teks saat digambar.
export function markTextLabel(s, id, ctx, text, x, baselineY, size = 12, align = 'center') {
  if (!s.showLabels) return;
  const w = ctx.measureText(text).width;
  const rx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  markLabel(s, id, { x: rx, y: baselineY - size, w, h: size + 2 }, 5, 5);
}

export function tagWithInspect(ctx, s, id, x, y, text, color, align = 'left') {
  const rect = drawTag(ctx, s.showLabels, x, y, text, color, align);
  markLabel(s, id, rect);
  return rect;
}

export function mathTagWithInspect(ctx, s, id, x, y, sym, sub, dot, rest, color, align = 'center') {
  const rect = drawMathTag(ctx, s.showLabels, x, y, sym, sub, dot, rest, color, align);
  markLabel(s, id, rect);
  return rect;
}

function pickHotspot(s, kind, x, y) {
  for (let i = s.hotspots.length - 1; i >= 0; i--) {
    const h = s.hotspots[i];
    if (h.kind !== kind) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

function resolveInfo(s, id) {
  const entry = INFO[infoBucket(s)]?.[id];
  if (!entry) return null;
  const info = typeof entry === 'function' ? entry(s) : entry;
  return { id, highlight: info.highlight || null, title: info.title, body: info.body };
}

// Urutan prioritas: label > tepi CS > komponen fokus (fg) > dalam CV > komponen skema > kosong.
export function resolveInspect(s, x, y) {
  const labelId = pickHotspot(s, 'label', x, y);
  if (labelId) return resolveInfo(s, labelId);

  const b = s.csRect;
  if (b.w > 0 && b.h > 0 && s.showCS) {
    const nearEdge =
      ((Math.abs(x - b.x) < EDGE_PAD || Math.abs(x - (b.x + b.w)) < EDGE_PAD) && y >= b.y - EDGE_PAD && y <= b.y + b.h + EDGE_PAD) ||
      ((Math.abs(y - b.y) < EDGE_PAD || Math.abs(y - (b.y + b.h)) < EDGE_PAD) && x >= b.x - EDGE_PAD && x <= b.x + b.w + EDGE_PAD);
    if (nearEdge) return resolveInfo(s, 'cs');
  }

  const fgId = pickHotspot(s, 'fg', x, y);
  if (fgId) return resolveInfo(s, fgId);

  if (b.w > 0 && b.h > 0) {
    const inside = x > b.x + EDGE_PAD && x < b.x + b.w - EDGE_PAD && y > b.y + EDGE_PAD && y < b.y + b.h - EDGE_PAD;
    if (inside) return resolveInfo(s, 'cv');
  }

  const partId = pickHotspot(s, 'part', x, y);
  if (partId) return resolveInfo(s, partId);
  return null;
}
