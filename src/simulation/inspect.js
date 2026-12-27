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

const calculus = {
  curve: {
    title: 'Kurva massa m(t)',
    body: 'Menunjukkan isi massa di dalam tangki setiap detik (kg). Semakin curam kurva naik, semakin besar laju isi ṁ; saat datar di puncak/lembah, ṁ = 0.',
  },
  tangentLine: {
    title: 'Garis singgung · turunan dm/dt',
    body: 'Gradien tepat di titik t (limit saat Δt → 0). Inilah arti fisik laju sesaat ṁ = dm/dt dalam satuan kg/s.',
  },
  secantLine: {
    title: 'Garis sekan · laju rata-rata Δm/Δt',
    body: 'Garis yang menghubungkan dua titik terpisah sejauh Δt. Perkecil slider Δt mendekati 0 untuk melihatnya menyatu dengan garis singgung.',
  },
  dtRun: {
    title: 'Lebar langkah waktu (Δt)',
    body: 'Jarak horizontal antara titik t dan t + Δt (s). Saat Δt → 0, aproksimasi rata-rata berubah menjadi turunan sesaat.',
  },
  dmRise: {
    title: 'Perubahan massa (Δm)',
    body: 'Selisih vertikal m(t + Δt) − m(t) dalam kg. Bernilai + saat naik (mengisi) dan − saat turun (menguras).',
  },
  pointA: {
    title: 'Titik evaluasi t',
    body: 'Waktu saat ini tempat turunan sesaat dm/dt dihitung. Geser slider Waktu t untuk menelusuri seluruh kurva.',
  },
  pointB: {
    title: 'Titik pembanding t + Δt',
    body: 'Titik kedua pembentuk garis sekan. Makin kecil Δt, makin dekat titik ini ke titik t sehingga galat mendekati nol.',
  },
  secantTag: {
    title: 'Laju rata-rata (Δm / Δt)',
    body: 'Kemiringan garis sekan antara t dan t + Δt. Sama dengan dm/dt jika kurva lurus atau saat Δt → 0.',
  },
  tangentTag: {
    title: 'Laju sesaat (dm/dt = ṁ)',
    body: 'Kemiringan garis singgung tepat di titik t. Nilainya menentukan arah dan cepat gerak level fluida di tangki.',
  },
  rateCurve: {
    title: 'Kurva laju ṁ(t)',
    body: 'Laju aliran bersih ke dalam tangki (kg/s). Di atas nol tangki mengisi (+); di bawah nol tangki menguras (−).',
  },
  zeroLine: {
    title: 'Garis nol (ṁ = 0)',
    body: 'Batas tanda integral: luas di atas garis nol menambah massa (+Δm), sedangkan luas di bawah garis nol mengurangi massa (−Δm).',
  },
  exactArea: {
    title: 'Luas eksak (∫ ṁ dt)',
    body: 'Perubahan massa total m(t) − m₀ dari t = 0 sampai batas aktif t. Ini hasil limit ketika jumlah potongan N → ∞.',
  },
  riemannBars: {
    title: 'Potongan Riemann kiri (N balok)',
    body: 'Aproksimasi luas dengan N persegi panjang selebar Δt = t/N. Naikkan slider N untuk melihat galat mengecil mendekati nol.',
  },
  limitLine: {
    title: 'Batas atas integral (t)',
    body: 'Waktu akhir penjumlahan luas ∫₀ᵗ ṁ(τ) dτ. Saat t bergerak maju, akumulasi total ikut diperbarui.',
  },
  riemannTag: {
    title: 'Jumlah Riemann (Σ ṁ Δt)',
    body: 'Total luas dari N persegi panjang selebar Δt = t/N (aturan titik kiri). Makin besar N, makin dekat ke nilai eksak.',
  },
  areaTag: {
    title: 'Integral eksak (∫₀ᵗ ṁ dτ)',
    body: 'Akumulasi bersih yang eksak dari t = 0 hingga t. Bernilai negatif bila luas di bawah nol lebih besar daripada di atas nol.',
  },
  miniTank: (s) => s.calcSubMode === 'integral'
    ? {
      title: 'Tangki akumulasi m(t) = m₀ + ∫ ṁ dτ',
      body: 'Menunjukkan massa aktual tangki (0–100 kg) hasil menjumlahkan seluruh laju sejak t = 0. Garis putus-putus menandai massa awal m₀.',
    }
    : {
      title: 'Tangki langsung m(t)',
      body: 'Level fluida saat ini tepat di titik t. Saat dm/dt > 0 level naik, saat dm/dt = 0 diam sesaat, saat dm/dt < 0 turun.',
    },
};

const INFO = { calculus, tank, hydraulic, moving, jet, elbow, rocket };

function infoBucket(s) {
  if (s.mode === 'calculus') return 'calculus';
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

// Daftarkan polyline (kurva atau garis miring) agar hover akurat mengikuti bentuk garis.
export function markPolyline(s, id, points, tol = 9, kind = 'part') {
  if (!points || points.length < 2 || !INFO[infoBucket(s)]?.[id]) return;
  s.hotspots.push({ kind, shape: 'line', id, points, tol });
}

function pointToSegmentDistSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return (px - cx) * (px - cx) + (py - cy) * (py - cy);
}

// Sorotan tipis pada komponen atau label yang sedang diinspeksi (tanpa efek glow berlebih).
export function drawHoverHighlight(ctx, s) {
  const id = s.hoverId;
  if (!id || id === 'cv' || id === 'cs') return;
  const matches = s.hotspots.filter((h) => h.id === id);
  if (!matches.length) return;
  const first = matches[0];
  if (first.shape === 'line') {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const h of matches) {
      if (h.points.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(h.points[0].x, h.points[0].y);
      for (let i = 1; i < h.points.length; i++) ctx.lineTo(h.points[i].x, h.points[i].y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  const isLabel = first.kind === 'label';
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
    if (h.shape === 'line') {
      const tolSq = h.tol * h.tol;
      for (let j = 0; j < h.points.length - 1; j++) {
        const a = h.points[j];
        const b = h.points[j + 1];
        if (pointToSegmentDistSq(x, y, a.x, a.y, b.x, b.y) <= tolSq) return h.id;
      }
      continue;
    }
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
