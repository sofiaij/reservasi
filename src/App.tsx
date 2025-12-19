import { useMemo, useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { doctors } from "./data/doctors";
import type { Doctor, Poli } from "./data/doctors";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { Logo } from "./components/Logo";

type PoliFilter = Poli;

interface SearchFormState {
  complaint: string;
  doctorName: string;
  poli: "" | Poli;
}

// Tab di section "Dokter Tersedia Hari Ini"
const poliTabs: PoliFilter[] = [
  "Kebidanan & Kandungan",
  "Anak Alergi Imunologi",
  "Anak",
  "Bedah Umum",
  "Penyakit Dalam",
  "Gigi Spesialis",
  "Gigi Umum",
];

const poliOptions: ("" | Poli)[] = [
  "",
  "Kebidanan & Kandungan",
  "Anak Alergi Imunologi",
  "Anak",
  "Bedah Umum",
  "Penyakit Dalam",
  "Gigi Spesialis",
  "Gigi Umum",
];

// Prioritas poli kalau skor sama
const poliPriority: Poli[] = [
  "Anak",
  "Kebidanan & Kandungan",
  "Penyakit Dalam",
  "Anak Alergi Imunologi",
  "Bedah Umum",
  "Gigi Umum",
  "Gigi Spesialis",
];

const poliSymptoms: Record<Poli, string[]> = {
  'Kebidanan & Kandungan': [
    // kehamilan & antenatal
    'kehamilan',
    'hamil',
    'hamil muda',
    'hamil 1 bulan',
    'hamil 2 bulan',
    'hamil 3 bulan',
    'kontrol kehamilan',
    'cek kehamilan',
    'ceguk janin',
    'gerakan janin berkurang',
    'mual muntah kehamilan',
    'mual hamil',
    'muntah terus saat hamil',
    'pusing saat hamil',
    'sakit kepala saat hamil',
    'perdarahan saat hamil',
    'keluar bercak saat hamil',
    'nyeri perut saat hamil',
    'kram perut saat hamil',

    // persalinan & pasca
    'kontraksi',
    'nyeri kontraksi',
    'kandungan turun',
    'ketuban pecah',
    'persalinan',
    'melahirkan',
    'kontrol setelah melahirkan',
    'nyeri jahitan setelah melahirkan',
    'nifas',
    'perdarahan nifas',

    // haid & gangguan hormonal
    'nyeri haid',
    'haid sakit',
    'haid tidak teratur',
    'telat haid',
    'tidak haid',
    'haid berlebihan',
    'perdarahan haid banyak',
    'haid sedikit',

    // keluhan organ reproduksi
    'kandungan',
    'myoma',
    'mioma',
    'kista',
    'kista ovarium',
    'nyeri panggul',
    'kanker serviks',
    'leher rahim',
    'nyeri saat berhubungan',
    'nyeri saat hubungan intim',
    'perdarahan setelah berhubungan',
    'keputihan',
    'keputihan bau',
    'keputihan gatal',
    'infeksi vagina',

    // KB & fertilitas
    'kb',
    'kontrasepsi',
    'pasang spiral',
    'lepas spiral',
    'program hamil',
    'sulit hamil',
    'gangguan kesuburan',
  ],

  'Anak Alergi Imunologi': [
    // alergi makanan & kulit
    'alergi',
    'alergi makanan',
    'alergi susu',
    'alergi telur',
    'alergi udang',
    'ruam merah',
    'ruam di kulit',
    'bentol bentol',
    'biduran',
    'gatal seluruh badan',
    'gatal setelah makan',
    'dermatitis atopik',
    'eksim',
    'kulit kering dan gatal',

    // alergi napas / asma
    'asma',
    'sesak nafas',
    'sesak napas',
    'nafas bunyi',
    'napas bunyi',
    'bengek',
    'nafas berbunyi',
    'batuk alergi',
    'batuk kalau dingin',
    'batuk kalau kena debu',
    'sesak kalau lari',
    'pilek alergi',
    'hidung meler terus',

    // reaksi alergi akut
    'bibir bengkak setelah makan',
    'mata bengkak setelah makan',
    'lidah bengkak',
    'syok alergi',
    'reaksi alergi berat',
    'anafilaksis',

    // imunologi
    'infeksi berulang',
    'sering sakit',
    'imun lemah',
    'sering demam tanpa sebab jelas',
  ],

  Anak: [
    // usia & umum
    'anak',
    'bayi',
    'balita',
    'anak kecil',
    'anak umur 1 tahun',
    'anak umur 2 tahun',
    'anak umur 3 tahun',
    'anak umur 4 tahun',
    'anak umur 5 tahun',

    // demam & kejang
    'demam',
    'demam tinggi',
    'panas tinggi',
    'demam 3 hari',
    'demam turun naik',
    'anak demam',
    'bayi demam',
    'kejang demam',
    'step',
    'kejang',
    'mata melotot saat demam',

    // batuk pilek & ISPA
    'batuk pilek',
    'batuk',
    'pilek',
    'flu',
    'hidung tersumbat',
    'batuk tidak sembuh',
    'batuk lama',
    'batuk berdahak pada anak',

    // pencernaan
    'muntah',
    'muntah terus',
    'muntah setelah makan',
    'diare',
    'mencret',
    'bab cair',
    'bab hijau',
    'bab berdarah pada anak',
    'perut kembung anak',

    // tumbuh kembang & nutrisi
    'berat badan tidak naik',
    'berat badan turun pada anak',
    'tumbuh kembang',
    'terlambat bicara',
    'terlambat jalan',
    'nafsu makan turun',
    'anak susah makan',

    // keluhan lain
    'ruam bayi',
    'bintik merah di bayi',
    'infeksi telinga anak',
    'telinga anak keluar cairan',
    'anak pusing',
    'anak sakit kepala',
    'sakit kepala pada anak',
  ],

  'Bedah Umum': [
    // luka & infeksi
    'luka',
    'luka terbuka',
    'luka robek',
    'luka harus dijahit',
    'jahit luka',
    'luka bernanah',
    'nanah',
    'abses',
    'bisul besar',
    'bisul pecah',
    'infeksi kulit parah',

    // benjolan & tumor
    'benjolan di leher',
    'benjolan di ketiak',
    'benjolan di selangkangan',
    'benjolan di payudara',
    'lipoma',
    'tumor',
    'tumor jinak',
    'tumor ganas',
    'kista kulit',

    // nyeri perut akut
    'nyeri perut kanan bawah',
    'takut usus buntu',
    'appendix',
    'usus buntu',
    'perut sangat sakit',
    'nyeri perut hebat mendadak',

    // hernia & dinding perut
    'hernia',
    'turun berok',
    'benjolan di selangkangan',
    'benjolan timbul saat mengejan',

    // operasi & tindakan bedah
    'kontrol setelah operasi',
    'jahitan operasi bermasalah',
    'luka operasi bengkak',
    'luka operasi bernanah',
    'operasi kecil',
    'bedah minor',

    // trauma & cedera
    'kepala terbentur',
    'cedera kepala',
    'kepala kena benturan',
    'kepala berdarah karena jatuh',
    'jatuh dari motor',
    'luka jatuh',
    'luka kena benda tajam',
  ],

  'Penyakit Dalam': [
    // jantung & pembuluh
    'jantung',
    'nyeri dada',
    'dada terasa berat',
    'sesak nafas',
    'sesak napas',
    'sesak saat jalan jauh',
    'jantung berdebar',
    'denyut jantung cepat',
    'berdebar-debar',
    'kaki bengkak',
    'bengkak di pergelangan kaki',

    // hipertensi
    'hipertensi',
    'darah tinggi',
    'tekanan darah tinggi',
    'tekanan darah 170',
    'darah 170 per 100',
    'pusing darah tinggi',
    'sakit kepala darah tinggi',

    // diabetes
    'diabetes',
    'kencing manis',
    'gula darah tinggi',
    'gula darah tidak terkontrol',
    'sering haus dan sering kencing',
    'luka sulit sembuh pada kaki',
    'baal di kaki',

    // kolesterol & metabolik
    'kolesterol',
    'kolesterol tinggi',
    'asam urat',
    'asam urat tinggi',
    'nyeri sendi karena asam urat',

    // ginjal & urin
    'ginjal',
    'nyeri pinggang',
    'nyeri pinggang kiri',
    'nyeri pinggang kanan',
    'kencing sedikit',
    'kencing berbusa',
    'bengkak di wajah pagi hari',

    // lambung & pencernaan
    'maag',
    'mag',
    'lambung',
    'nyeri ulu hati',
    'perut perih setelah makan',
    'perut perih saat kosong',
    'mual setelah makan',
    'sering sendawa',

    // gejala umum dewasa
    'sakit kepala',
    'pusing',
    'kepala terasa berat',
    'pusing berputar',
    'vertigo',
    'lemas',
    'tidak bertenaga',
    'sering capek',

    // kombinasi klasik
    'pusing darah tinggi',
    'sakit kepala darah tinggi',
  ],

  'Gigi Spesialis': [
    // ortodonti (behel)
    'kawat gigi',
    'behel',
    'pasang behel',
    'gigi berjejal',
    'gigi maju',
    'gigi tonggos',
    'gigi miring',
    'susunan gigi tidak rapi',
    'gigi tidak rata',

    // periodonsia (gusi & jaringan penyangga)
    'gusi bengkak kronis',
    'gusi sering bengkak',
    'gusi turun',
    'gusi menurun',
    'gusi berdarah terus',
    'gigi goyang pada orang dewasa',
    'tulang penyangga gigi bermasalah',
    'periodontitis',
    'penyakit gusi',

    // endodonti (akar gigi)
    'perawatan akar',
    'saraf gigi',
    'sakit gigi hebat saat malam',
    'sakit gigi lama',
    'pulpitis',
    'infeksi akar gigi',
    'kantong nanah di gusi',

    // bedah mulut
    'gigi impaksi',
    'gigi geraham tumbuh miring',
    'cabut gigi geraham bungsu',
    'gigi tertanam',
    'kista rahang',

    // lain-lain spesialis
    'gigi sensitif berat',
    'cedera gigi karena benturan',
  ],

  'Gigi Umum': [
    // keluhan gigi umum
    'gigi berlubang',
    'gigi bolong',
    'sakit gigi',
    'nyeri gigi',
    'gigi ngilu',
    'gigi nyeri saat makan manis',
    'gigi nyeri saat makan dingin',
    'gigi nyeri saat makan panas',
    'gigi goyang pada anak',
    'gigi anak mau lepas',

    // karang gigi & kebersihan
    'karang gigi',
    'plak gigi',
    'gigi kuning',
    'scaling',
    'membersihkan karang gigi',
    'nafas bau',
    'bau mulut',
    'mulut bau',

    // gusi
    'gusi berdarah saat sikat gigi',
    'gusi sakit',
    'gusi bengkak ringan',
    'sariawan di gusi',

    // tindakan dasar
    'tambal gigi',
    'cabut gigi',
    'cabut gigi anak',
    'kontrol gigi rutin',

    // sakit kepala terkait gigi
    'sakit gigi sampai kepala ikut sakit',
    'sakit gigi menjalar ke kepala',
  ],
};

function App() {
  const [searchForm, setSearchForm] = useState<SearchFormState>({
    complaint: "",
    doctorName: "",
    poli: "",
  });

  const [appliedSearch, setAppliedSearch] = useState<SearchFormState>({
    complaint: "",
    doctorName: "",
    poli: "",
  });

  const [activeTab, setActiveTab] = useState<PoliFilter>("Kebidanan & Kandungan");
  const [showResultsPage, setShowResultsPage] = useState(false);
  const [resultsTab, setResultsTab] = useState<"today" | "all">("today");
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showReservation, setShowReservation] = useState(false);
  const [reservationDoctorId, setReservationDoctorId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState<"home" | "booking" | "search-doctor">("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [showDoctorSearchModal, setShowDoctorSearchModal] = useState(false);
  const [selectedPoliForDetail, setSelectedPoliForDetail] = useState<PoliFilter | null>(null);
  const [showPoliDoctors, setShowPoliDoctors] = useState(false);
  const [selectedPoliForDoctors, setSelectedPoliForDoctors] = useState<PoliFilter | null>(null);
  const [poliDoctorsTab, setPoliDoctorsTab] = useState<"today" | "weekly">("today");

  // Handle scroll untuk mengubah navbar
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      // Saat di atas (scroll kecil): transparan
      // Saat di-scroll ke bawah: background putih
      setIsScrolled(scrollPosition > 100);
    };

    window.addEventListener("scroll", handleScroll);
    // Set initial state
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleChange = (field: keyof SearchFormState, value: string) => {
    setSearchForm((prev) => ({ ...prev, [field]: value }));
  };

  // QUICK search: hanya keluhan (hero button)
  const handleQuickComplaintSearch = () => {
    setAppliedSearch({
      complaint: searchForm.complaint,
      doctorName: "",
      poli: "",
    });
    setActiveTab("Kebidanan & Kandungan");
    setShowResultsPage(true);
    setResultsTab("today");
    // Scroll ke hasil pencarian
    setTimeout(() => {
      const el = document.getElementById("doctor-results");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Pencarian lanjutan di section dokter (nama dokter + poli)
  const handleApplySearch = () => {
    setAppliedSearch(searchForm);
    setActiveTab("Kebidanan & Kandungan");
  };

  // ====== LOGIKA REKOMENDASI DOKTER BERDASARKAN KELUHAN =======
  const { filteredDoctors, recommendedPoli } = useMemo<{
    filteredDoctors: Doctor[];
    recommendedPoli: Poli | null;
  }>(() => {
    const complaintRaw = appliedSearch.complaint.trim().toLowerCase();
    const nameFilter = appliedSearch.doctorName.trim().toLowerCase();
    const poliFilter = appliedSearch.poli;

    let baseList = doctors.filter((doctor) => {
      const matchName = nameFilter
        ? doctor.name.toLowerCase().includes(nameFilter)
        : true;

      const matchPoli = poliFilter ? doctor.poli === poliFilter : true;

      return matchName && matchPoli;
    });

    // Jika tidak ada keluhan, kembalikan semua dokter yang sesuai filter
    if (!complaintRaw) {
      return { filteredDoctors: baseList, recommendedPoli: null };
    }

    // Analisis keluhan untuk menentukan poli yang sesuai
    const complaintTokens = complaintRaw
      .replace(/[^a-z0-9\u00C0-\u024f\s]/gi, " ")
      .split(/\s+/)
      .filter(Boolean);

    const poliScores: { poli: Poli; score: number }[] = [];

    (Object.entries(poliSymptoms) as [Poli, string[]][]).forEach(
      ([poli, keywords]) => {
        let score = 0;
        const kwsLower = keywords.map((k) => k.toLowerCase());

        // Skor untuk keyword yang cocok penuh
        kwsLower.forEach((kw) => {
          if (complaintRaw.includes(kw)) {
            score += 3;
          }
        });

        // Skor untuk token yang cocok sebagian
        complaintTokens.forEach((token) => {
          kwsLower.forEach((kw) => {
            if (kw.includes(token) || token.includes(kw)) {
              score += 1;
            }
          });
        });

        // Bonus jika nama poli disebutkan langsung
        if (complaintRaw.includes(poli.toLowerCase())) {
          score += 2;
        }

        poliScores.push({ poli, score });
      }
    );

    const maxScore = poliScores.reduce(
      (max, item) => (item.score > max ? item.score : max),
      0
    );

    // Jika tidak ada skor yang cukup, kembalikan semua dokter
    if (maxScore <= 0) {
      return { filteredDoctors: baseList, recommendedPoli: null };
    }

    // Pilih poli dengan skor tertinggi
    const candidates = poliScores.filter((p) => p.score === maxScore);

    let chosenPoli: Poli;
    if (candidates.length === 1) {
      chosenPoli = candidates[0].poli;
    } else {
      // Jika ada beberapa dengan skor sama, gunakan prioritas
      chosenPoli =
        poliPriority.find((p) => candidates.some((c) => c.poli === p)) ??
        candidates[0].poli;
    }

    // Filter dokter berdasarkan poli yang direkomendasikan
    const filtered = baseList.filter((doctor) => doctor.poli === chosenPoli);

    return { filteredDoctors: filtered, recommendedPoli: chosenPoli };
  }, [appliedSearch]);

  const doctorsForToday = useMemo<Doctor[]>(() => {
    return filteredDoctors.filter((d) => d.poli === activeTab);
  }, [filteredDoctors, activeTab]);

  // Filter dokter berdasarkan poli yang dipilih dari modal
  const poliDoctors = useMemo<Doctor[]>(() => {
    if (!selectedPoliForDoctors) return [];
    return doctors.filter((d) => d.poli === selectedPoliForDoctors);
  }, [selectedPoliForDoctors]);

  // Filter dokter untuk "Tersedia Hari Ini"
  const poliDoctorsToday = useMemo<Doctor[]>(() => {
    return poliDoctors.filter((d) => d.todaySlots && d.todaySlots.length > 0);
  }, [poliDoctors]);

  const highlightComplaints = [
    "Sakit Kepala",
    "Haid",
    "Hamil",
    "Anak Demam",
    "Ibu Hamil Nyeri Dada",
  ];

  const steps = [
  {
    title: "Cari Dokter",
      desc: "Masukkan keluhan, nama dokter, atau pilih poli yang Anda butuhkan",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
  },
  {
    title: "Pilih Jadwal",
      desc: "Lihat jadwal praktek dokter dan pilih waktu yang sesuai dengan Anda",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
  },
  {
    title: "Konfirmasi",
      desc: "Terima konfirmasi booking dan datang sesuai jadwal yang dipilih",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
  },
];

  // Deskripsi untuk setiap poli
  const poliDescriptions: Record<PoliFilter, { title: string; description: string; services: string[] }> = {
    "Kebidanan & Kandungan": {
      title: "Poli Kebidanan & Kandungan",
      description: "Layanan kesehatan ibu dan kandungan yang komprehensif dengan dokter spesialis berpengalaman. Kami menyediakan perawatan mulai dari kehamilan, persalinan, hingga pasca persalinan dengan standar internasional.",
      services: [
        "Kontrol Kehamilan (Antenatal Care)",
        "USG 2D, 3D, dan 4D",
        "Persalinan Normal dan Caesar",
        "Konsultasi KB dan Fertilitas",
        "Perawatan Pasca Persalinan"
      ]
    },
    "Anak Alergi Imunologi": {
      title: "Poli Anak Alergi Imunologi",
      description: "Layanan spesialis untuk menangani masalah alergi dan gangguan sistem imun pada anak. Tim dokter kami berpengalaman dalam mendiagnosis dan mengobati berbagai jenis alergi dengan pendekatan yang tepat.",
      services: [
        "Tes Alergi (Skin Prick Test)",
        "Konsultasi Alergi Makanan",
        "Konsultasi Alergi Lingkungan",
        "Imunoterapi",
        "Manajemen Asma pada Anak"
      ]
    },
    "Anak": {
      title: "Poli Anak",
      description: "Layanan kesehatan anak yang menyeluruh dengan dokter spesialis anak berpengalaman. Kami memberikan perawatan medis untuk bayi, balita, dan remaja dengan pendekatan yang ramah dan profesional.",
      services: [
        "Imunisasi",
        "Konsultasi Tumbuh Kembang",
        "Pengobatan Penyakit Anak",
        "Konsultasi Gizi Anak",
        "Perawatan Bayi Baru Lahir"
      ]
    },
    "Bedah Umum": {
      title: "Poli Bedah Umum",
      description: "Layanan bedah umum dengan teknologi terkini dan tim dokter bedah berpengalaman. Kami menyediakan berbagai prosedur bedah dengan standar keamanan dan kualitas tinggi.",
      services: [
        "Konsultasi Bedah",
        "Operasi Bedah Minor",
        "Operasi Bedah Mayor",
        "Perawatan Luka",
        "Konsultasi Pasca Operasi"
      ]
    },
    "Penyakit Dalam": {
      title: "Poli Penyakit Dalam",
      description: "Layanan kesehatan untuk penyakit dalam dengan dokter spesialis penyakit dalam yang berpengalaman. Kami memberikan diagnosis dan pengobatan untuk berbagai penyakit sistemik dengan pendekatan holistik.",
      services: [
        "Konsultasi Penyakit Dalam",
        "Medical Check-up",
        "Pengobatan Hipertensi & Diabetes",
        "Konsultasi Gizi & Diet",
        "Manajemen Penyakit Kronis"
      ]
    },
    "Gigi Spesialis": {
      title: "Poli Gigi Spesialis",
      description: "Layanan kesehatan gigi dan mulut dengan dokter gigi spesialis berpengalaman. Kami menyediakan perawatan gigi komprehensif dengan teknologi modern dan peralatan terkini.",
      services: [
        "Konsultasi Gigi Spesialis",
        "Perawatan Ortodonti",
        "Perawatan Endodonti",
        "Perawatan Periodonti",
        "Bedah Mulut"
      ]
    },
    "Gigi Umum": {
      title: "Poli Gigi Umum",
      description: "Layanan kesehatan gigi dan mulut untuk perawatan rutin dan umum. Tim dokter gigi kami siap membantu menjaga kesehatan gigi dan mulut Anda dengan pelayanan yang ramah dan profesional.",
      services: [
        "Pembersihan Gigi (Scaling)",
        "Tambal Gigi",
        "Cabut Gigi",
        "Konsultasi Gigi",
        "Perawatan Pencegahan"
      ]
    }
  };

  const poliCards = [
    {
      name: "Kehamilan & Kebidanan",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      name: "Anak Alergi Imunologi",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 10-3 0v-6a1.5 1.5 0 113 0m6-3v6a1.5 1.5 0 101.5 1.5m-1.5-1.5h-3m-3 0H9m1.5 0V14m0-2.5h3m-3 0v-6a1.5 1.5 0 113 0v6" />
        </svg>
      ),
    },
    {
      name: "Anak",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      name: "Bedah Umum",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      name: "Penyakit Dalam",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      ),
    },
    {
      name: "Gigi Spesialis",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      name: "Gigi Umum",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ];

  const featuredServices = [
    {
      title: "Homecare Pasca Persalinan",
      desc: "Homecare pasca persalinan Rumah Sakit Galeri Candra mendukung pemulihan ibu dan bayi secara nyaman di rumah.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      title: "Persalinan Metode ERACS",
      desc: "Metode ERACS di Rumah Sakit Galeri Candra memudahkan persalinan caesar lebih cepat pulih dan minim nyeri.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: "USG 4 Dimensi",
      desc: "USG 4D di Rumah Sakit Galeri Candra memudahkan orang tua melihat janin dengan lebih jelas dan detail.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: "Medical Check-up",
      desc: "Medical Check-up Candra hadir untuk deteksi dini dan pencegahan penyakit dengan teknologi terkini.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
    },
    {
      title: "Tes Alergi",
      desc: "Tes Alergi di Rumah Sakit Galeri Candra bertujuan untuk mengetahui jenis alergen yang memicu reaksi alergi pada pasien dengan akurat dan aman.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: "Bank Darah",
      desc: "Bank Darah Rumah Sakit Galeri Candra menyediakan layanan penyediaan darah yang aman, teruji, dan siap digunakan untuk kebutuhan medis.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
  ];

  // Cari dokter yang dipilih
  const selectedDoctor = selectedDoctorId
    ? doctors.find((d) => d.id === selectedDoctorId)
    : null;

  // Jika showRegister true, tampilkan halaman register
  if (showRegister) {
  return (
      <RegisterPage
        onBack={() => setShowRegister(false)}
        onSwitchToLogin={() => {
          setShowRegister(false);
          setShowLogin(true);
        }}
      />
    );
  }

  // Jika showLogin true, tampilkan halaman login
  if (showLogin) {
    return (
      <LoginPage
        onBack={() => setShowLogin(false)}
        onSwitchToRegister={() => {
          setShowLogin(false);
          setShowRegister(true);
        }}
      />
    );
  }

  // Jika showReservation true, tampilkan halaman reservasi
  if (showReservation && reservationDoctorId) {
    const reservationDoctor = doctors.find((d) => d.id === reservationDoctorId);
    if (reservationDoctor) {
      return (
        <ReservationPage
          doctor={reservationDoctor}
          onBack={() => {
            setShowReservation(false);
            setReservationDoctorId(null);
          }}
        />
      );
    }
  }

  // HOMEPAGE - Tampilan utama rumah sakit
  if (currentPage === "home") {
    return (
      <div className="min-h-screen bg-white">
      {/* HEADER */}
        <header className="w-full sticky top-0 z-50 transition-all duration-300 bg-transparent">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Logo */}
          <div className="flex items-center gap-3">
                <Logo />
            </div>

              {/* Navigation */}
              <nav className="hidden md:flex items-center gap-8">
                <a href="#" className={`font-semibold text-sm transition ${
                  isScrolled 
                    ? "text-slate-900 hover:text-[#2F67D6]" 
                    : "text-white hover:text-blue-200 drop-shadow-lg"
                }`}>
                  Beranda
                </a>
                <a href="#" className={`text-sm transition ${
                  isScrolled 
                    ? "text-slate-600 hover:text-[#2F67D6]" 
                    : "text-white/90 hover:text-blue-200 drop-shadow-lg"
                }`}>
                  Layanan
                </a>
                <a href="#" className={`text-sm transition ${
                  isScrolled 
                    ? "text-slate-600 hover:text-[#2F67D6]" 
                    : "text-white/90 hover:text-blue-200 drop-shadow-lg"
                }`}>
                  Tentang Kami
                </a>
                <a href="#" className={`text-sm transition ${
                  isScrolled 
                    ? "text-slate-600 hover:text-[#2F67D6]" 
                    : "text-white/90 hover:text-blue-200 drop-shadow-lg"
                }`}>
                  Kontak
                </a>
              </nav>

              {/* Contact & Actions */}
              <div className="flex items-center gap-4">
                <div className={`hidden lg:flex items-center gap-2 text-sm transition ${
                  isScrolled 
                    ? "text-slate-700" 
                    : "text-white/90 drop-shadow-lg"
                }`}>
                  <svg className={`w-5 h-5 ${isScrolled ? "text-[#2F67D6]" : "text-white"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="font-medium">Hubungi Kami</span>
                </div>
                <button
                  onClick={() => setShowDoctorSearchModal(true)}
                  className="px-6 py-2.5 bg-[#2F67D6] text-white text-sm font-semibold rounded-lg hover:bg-[#2653ad] transition shadow-lg"
                >
                  Pesan Dokter
                </button>
                <button className={`lg:hidden p-2 transition ${
                  isScrolled ? "text-slate-600" : "text-white"
                }`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* HERO SECTION */}
        <section className="relative w-full">
          <img
            src="/hero3.png"
            alt="RSIA Galeri Candra"
            className="w-full h-auto"
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              if (img.src.includes('hero3.png')) {
                img.src = '/herooo.png';
              } else if (img.src.includes('herooo.png')) {
                img.src = '/heroo.png';
              } else if (img.src.includes('heroo.png')) {
                img.src = '/herofix.png';
              } else if (img.src.includes('herofix.png')) {
                img.src = '/hero1.png';
              } else if (img.src.includes('hero1.png')) {
                img.src = '/herobanner.png';
              } else if (img.src.includes('herobanner.png')) {
                img.src = '/hero.png';
              } else {
                img.style.display = 'none';
              }
            }}
          />
        </section>

        {/* CALL TO ACTION BANNER */}
        <section className="w-full bg-[#2F67D6] py-8 md:py-10 relative z-10">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Text Content - Left */}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  Butuh Konsultasi dengan Dokter?
                </h2>
                <p className="text-base md:text-lg text-white/90">
                  Dapatkan pelayanan kesehatan terbaik dari dokter spesialis berpengalaman sesuai dengan keluhan Anda. Pesan janji temu dokter Anda sekarang dengan mudah!
                </p>
              </div>

              {/* Button - Right */}
              <div className="flex-shrink-0">
                <button
                  onClick={() => setShowDoctorSearchModal(true)}
                  className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-[#2F67D6] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Pesan Dokter Sekarang
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* MODAL CARI DOKTER */}
        {showDoctorSearchModal && (
          <div 
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" 
            onClick={() => setShowDoctorSearchModal(false)}
          >
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden" 
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Putih dengan Teks Hitam */}
              <div className="bg-white px-8 py-6 relative border-b border-slate-200">
                <button
                  onClick={() => setShowDoctorSearchModal(false)}
                  className="absolute top-4 right-4 text-slate-900 hover:text-slate-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-2 pr-8">
                  Cari Dokter Berdasarkan Kebutuhan Anda
                </h2>
                <p className="text-slate-600 text-base">
                  Pilih salah satu untuk memulai pencarian
              </p>
            </div>

              {/* Content - Dua Opsi */}
              <div className="p-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Opsi 1: Ceritakan Keluhan */}
                  <button
                    onClick={() => {
                      setShowDoctorSearchModal(false);
                      setCurrentPage("booking");
                    }}
                    className="group flex flex-col items-center hover:scale-105 transition-transform"
                  >
                    <div className="w-32 h-32 bg-pink-100 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-pink-200 transition">
                      {/* Icon Image */}
                      <img src="/ikon1.png" alt="Ceritakan Keluhan" className="w-16 h-16 object-contain" />
          </div>
                    <span className="text-slate-900 font-semibold text-base">Ceritakan Keluhan Anda</span>
                  </button>

                  {/* Opsi 2: Cari Nama Dokter */}
                  <button
                    onClick={() => {
                      setShowDoctorSearchModal(false);
                      setCurrentPage("search-doctor");
                    }}
                    className="group flex flex-col items-center hover:scale-105 transition-transform"
                  >
                    <div className="w-32 h-32 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
                      {/* Icon Image */}
                      <img src="/ikon2.png" alt="Cari Nama Dokter" className="w-16 h-16 object-contain" />
                    </div>
                    <span className="text-slate-900 font-semibold text-base">Cari Nama Dokter</span>
            </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STATISTIK UTAMA */}
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
              <div className="text-center p-6 border-r border-pink-200">
                <div className="text-4xl md:text-5xl font-bold mb-2 text-slate-900">25+</div>
                <div className="text-sm md:text-base text-slate-600">Jumlah Dokter</div>
              </div>
              <div className="text-center p-6 border-r border-pink-200">
                <div className="text-4xl md:text-5xl font-bold mb-2 text-slate-900">14+</div>
                <div className="text-sm md:text-base text-slate-600">Jumlah Poli</div>
              </div>
              <div className="text-center p-6 border-r border-pink-200">
                <div className="text-4xl md:text-5xl font-bold mb-2 text-slate-900">100+</div>
                <div className="text-sm md:text-base text-slate-600">Tenaga Medis</div>
              </div>
              <div className="text-center p-6">
                <div className="text-4xl md:text-5xl font-bold mb-2 text-slate-900">1000+</div>
                <div className="text-sm md:text-base text-slate-600">Ulasan Positif</div>
              </div>
            </div>
          </div>
        </section>

        {/* VISI, MISI, MOTTO */}
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Visi */}
              <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-slate-100">
                <div className="w-16 h-16 rounded-full bg-[#E5EEFF] flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Visi</h3>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  Menjadi rumah sakit ibu dan anak terdepan yang memberikan pelayanan kesehatan berkualitas tinggi dengan teknologi terkini.
                </p>
                <button
                  onClick={() => setCurrentPage("booking")}
                  className="text-[#2F67D6] font-semibold hover:text-[#2653ad] transition"
                >
                  Pelajari Lebih Lanjut →
            </button>
          </div>

              {/* Misi */}
              <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-slate-100">
                <div className="w-16 h-16 rounded-full bg-[#E5EEFF] flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
        </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Misi</h3>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  Memberikan pelayanan kesehatan yang komprehensif, profesional, dan berorientasi pada kepuasan pasien dengan standar internasional.
                </p>
                <button
                  onClick={() => setCurrentPage("booking")}
                  className="text-[#2F67D6] font-semibold hover:text-[#2653ad] transition"
                >
                  Pelajari Lebih Lanjut →
                </button>
              </div>

              {/* Motto */}
              <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-slate-100">
                <div className="w-16 h-16 rounded-full bg-[#E5EEFF] flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">Motto</h3>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  "Melayani dengan hati, merawat dengan dedikasi" - Komitmen kami untuk memberikan perawatan terbaik bagi setiap pasien.
                </p>
                <button
                  onClick={() => setCurrentPage("booking")}
                  className="text-[#2F67D6] font-semibold hover:text-[#2653ad] transition"
                >
                  Pelajari Lebih Lanjut →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* LAYANAN */}
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                Layanan Kami
              </h2>
              <p className="text-slate-600 max-w-2xl mx-auto">
                Berbagai layanan kesehatan terbaik untuk Anda dan keluarga
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredServices.map((service, index) => (
                <article
                  key={index}
                  className="group relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative h-64 md:h-72 overflow-hidden">
                    <img
                      src={`/layanan${index + 1}.jpg`}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        // Fallback ke rsia.jpg jika gambar tidak ditemukan
                        const img = e.target as HTMLImageElement;
                        img.src = '/rsia.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="text-xl font-bold mb-3">
                        {service.title}
                      </h3>
                      <p className="text-sm text-white/90 mb-4 line-clamp-2 leading-relaxed">
                        {service.desc}
                      </p>
                      <button
                        onClick={() => setCurrentPage("booking")}
                        className="bg-[#2F67D6] hover:bg-[#2653ad] text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
                      >
                        Pelajari Lebih Lanjut
                      </button>
        </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MENGAPA MEMILIH KAMI */}
        <section className="py-16 md:py-20 bg-[#F4F6FB]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Kolom Kiri */}
              <div>
                <div className="text-sm font-semibold text-[#2F67D6] mb-3 uppercase tracking-wide">
                  MENGAPA PILIH KAMI
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                  Karena kesehatan Anda adalah prioritas kami
                </h2>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  RSIA Galeri Candra berkomitmen memberikan pelayanan kesehatan terbaik dengan tim medis profesional dan teknologi terkini untuk merawat kesehatan Anda dan keluarga.
                </p>
                <div className="space-y-4">
                  {[
                    "Dokter Profesional & Berpengalaman",
                    "Harga Terjangkau & Transparan",
                    "Perawatan Lengkap & Komprehensif",
                    "Dokter Bersertifikat",
                    "Layanan 24/7"
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-[#2F67D6] flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-slate-700 font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kolom Kanan - Proses */}
              <div className="space-y-6">
                {[
                  {
                    icon: (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    ),
                    title: "Konsultasi",
                    desc: "Konsultasikan keluhan kesehatan Anda dengan dokter profesional kami"
                  },
                  {
                    icon: (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    ),
                    title: "Pilih Paket",
                    desc: "Pilih paket layanan yang sesuai dengan kebutuhan Anda"
                  },
                  {
                    icon: (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    ),
                    title: "Pilih Tanggal",
                    desc: "Tentukan tanggal dan waktu kunjungan yang sesuai dengan jadwal Anda"
                  },
                  {
                    icon: (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    ),
                    title: "Dapatkan Layanan",
                    desc: "Terima layanan kesehatan terbaik dari tim medis profesional kami"
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-md flex gap-4 items-start hover:shadow-lg transition">
                    <div className="w-12 h-12 rounded-lg bg-[#E5EEFF] flex items-center justify-center text-[#2F67D6] flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 mb-2">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SERVICE HIGHLIGHTS */}
        <section className="py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Service 1 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#E5EEFF] mb-6">
                  <svg className="w-10 h-10 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Pasien Utama</h3>
                <p className="text-slate-600 leading-relaxed">
                  Kami mengutamakan kenyamanan dan keselamatan pasien dalam setiap layanan yang kami berikan.
                </p>
              </div>

              {/* Service 2 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#E5EEFF] mb-6">
                  <svg className="w-10 h-10 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Perawatan Berkualitas</h3>
                <p className="text-slate-600 leading-relaxed">
                  Layanan medis dengan standar tinggi dan teknologi terkini untuk perawatan optimal.
                </p>
              </div>

              {/* Service 3 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#E5EEFF] mb-6">
                  <svg className="w-10 h-10 text-[#2F67D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Layanan Terbaik</h3>
                <p className="text-slate-600 leading-relaxed">
                  Tim medis profesional siap melayani Anda dengan penuh dedikasi dan perhatian.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-slate-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <Logo />
                <p className="mt-4 text-slate-400 text-sm">
                  RSIA Galeri Candra - Layanan kesehatan terpercaya untuk Anda dan keluarga.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Kontak</h4>
                <p className="text-slate-400 text-sm mb-2">Alamat: Jl. Contoh No. 123</p>
                <p className="text-slate-400 text-sm mb-2">Telepon: (0341) 123456</p>
                <p className="text-slate-400 text-sm">Email: info@rsia-galericandra.com</p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Layanan</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><a href="#" className="hover:text-white transition">Kebidanan & Kandungan</a></li>
                  <li><a href="#" className="hover:text-white transition">Anak</a></li>
                  <li><a href="#" className="hover:text-white transition">Penyakit Dalam</a></li>
                  <li><a href="#" className="hover:text-white transition">Bedah Umum</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
              <p>&copy; 2024 RSIA Galeri Candra. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Jika ada dokter yang dipilih, tampilkan halaman detail
  if (selectedDoctor) {
    return (
      <DoctorDetailPage
        doctor={selectedDoctor}
        onBack={() => setSelectedDoctorId(null)}
        onLoginClick={() => setShowLogin(true)}
        onRegisterClick={() => setShowRegister(true)}
        onReservationClick={(doctorId) => {
          setReservationDoctorId(doctorId);
          setShowReservation(true);
        }}
      />
    );
  }

  // Jika showResultsPage true, tampilkan hanya halaman hasil pencarian
  if (showResultsPage && appliedSearch.complaint) {
    return (
      <DoctorResultsPage
        complaint={appliedSearch.complaint}
        recommendedPoli={recommendedPoli}
        doctors={filteredDoctors}
        resultsTab={resultsTab}
        setResultsTab={setResultsTab}
        onBack={() => setShowResultsPage(false)}
        onSearchAgain={(newComplaint: string) => {
          setSearchForm((prev) => ({ ...prev, complaint: newComplaint }));
          setAppliedSearch({
            complaint: newComplaint,
            doctorName: "",
            poli: "",
          });
          setActiveTab("Kebidanan & Kandungan");
          setResultsTab("today");
        }}
        onDoctorClick={(doctorId: number) => setSelectedDoctorId(doctorId)}
        onLoginClick={() => setShowLogin(true)}
        onRegisterClick={() => setShowRegister(true)}
        onReservationClick={(doctorId: number) => {
          setReservationDoctorId(doctorId);
          setShowReservation(true);
        }}
      />
    );
  }

  // Halaman Booking (Janji Temu Dokter)
  if (currentPage === "booking") {
    return (
      <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
        {/* HEADER */}
        <header className="w-full bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCurrentPage("home")}
                className="text-slate-600 hover:text-slate-900 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <Logo />
          </div>

        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center py-12 md:py-16">
        {/* Content */}
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6">
          {/* Header Text - Centered */}
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
              Cari Dokter Berdasarkan Keluhan Anda
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              Temukan dokter yang tepat untuk mengatasi keluhan kesehatan Anda dengan mudah dan cepat
            </p>
          </div>

          {/* Hero Card - White Card */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl px-6 py-8 md:px-10 md:py-10">
              {/* Icon */}
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
              </div>

              {/* Question */}
              <div className="text-center mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                  Apa yang Anda rasakan saat ini?
                </h2>
              </div>

              {/* Input Field */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Keluhan atau Gejala
                </label>
                <textarea
                  value={searchForm.complaint}
                  onChange={(e) => handleChange("complaint", e.target.value)}
                  placeholder="Contoh: Saya sedang hamil dan sering muntah 9 kali selama 1 minggu"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={4}
                />
              </div>

              {/* Suggested Searches */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-600 mb-3">
                  Keluhan yang sering dicari:
                </label>
                <div className="flex flex-wrap gap-2">
                    <button
                    onClick={() => handleChange("complaint", "Sakit Kepala")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Sakit Kepala
                    </button>
                <button
                    onClick={() => handleChange("complaint", "Haid")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Haid
                  </button>
                  <button
                    onClick={() => handleChange("complaint", "Hamil")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Hamil
                  </button>
                  <button
                    onClick={() => handleChange("complaint", "Anak Demam")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Anak Demam
                </button>
              </div>
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  onClick={handleQuickComplaintSearch}
                  className="px-8 py-3 bg-[#2F67D6] text-white font-semibold rounded-lg hover:bg-[#2653ad] transition shadow-lg w-full md:w-auto"
                >
                  Cari Dokter
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

    {/* CARA PESAN JANJI TEMU */}
<section className="py-12 md:py-16 bg-[#F4F6FB]">
  <div className="max-w-5xl mx-auto px-6">

    {/* Judul */}
    <div className="text-center mb-10">
      <h2 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900">
        Cara Pesan Janji Temu Dokter
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        3 langkah mudah untuk menemukan dokter yang tepat
      </p>
    </div>

    {/* Kartu langkah */}
    <div className="grid md:grid-cols-3 gap-6">
      {steps.map((step, idx) => (
        <div
          key={step.title}
          className="relative bg-white rounded-xl shadow-lg px-6 py-8 flex flex-col items-center text-center h-full min-h-[280px]"
        >
          {/* Badge angka di kiri atas */}
          <div className="absolute -top-4 left-6 w-10 h-10 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-semibold shadow-md">
            {idx + 1}
          </div>

          {/* Icon di dalam kotak biru muda */}
          <div className="mt-4 mb-6 flex items-center justify-center">
            <div className="w-16 h-16 rounded-xl bg-[#E5EEFF] flex items-center justify-center text-[#2563EB]">
              {step.icon}
            </div>
          </div>

          {/* Judul */}
          <h3 className="text-base font-semibold text-slate-900 mb-3">
            {step.title}
          </h3>

          {/* Deskripsi */}
          <p className="text-sm leading-relaxed text-slate-500">
            {step.desc}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>
       
      {/* DOKTER TERSEDIA HARI INI */}
      <section className="py-10 md:py-12 bg-white" id="advanced-search">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-6">
            <h2 className="text-[20px] md:text-[24px] leading-[30px] font-semibold">
              Dokter Tersedia Hari Ini
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Anda dapat memelakukan janji temu dokter pada hari ini.
            </p>
            {/* Indikator Poli yang Direkomendasikan */}
            {appliedSearch.complaint && recommendedPoli && (
              <div className="mt-4 flex items-center justify-center gap-2">
                <svg className="w-4 h-4 text-[#2563EB]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
                  <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
                </svg>
                <span className="text-xs text-slate-600">
                  Hasil yang sesuai dengan keluhan Anda:
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E5EEFF] text-[#2563EB] text-xs font-semibold">
                  {recommendedPoli}
                </span>
              </div>
            )}
          </div>

          {/* Filter lanjutan: nama dokter + poli - HIDDEN untuk tampilan seperti gambar */}
          <div className="mb-5 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 md:px-5 md:py-4 hidden">
            <div className="grid gap-3 md:grid-cols-[2fr,2fr,auto] items-end">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nama Dokter
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                <input
                  type="text"
                  value={searchForm.doctorName}
                  onChange={(e) =>
                    handleChange("doctorName", e.target.value)
                  }
                    placeholder="Nama dokter..."
                    className="w-full border border-slate-200 rounded-md pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F67D6]"
                />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Poli
                </label>
                <div className="relative">
                <select
                  value={searchForm.poli}
                  onChange={(e) => handleChange("poli", e.target.value)}
                    className="w-full border border-slate-200 rounded-md px-3 py-2 pr-8 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2F67D6] appearance-none"
                >
                  {poliOptions.map((p, idx) => (
                    <option key={idx} value={p}>
                      {p === "" ? "Pilih Poli" : p}
                    </option>
                  ))}
                </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="flex md:justify-end">
                <button
                  type="button"
                  onClick={handleApplySearch}
                  className="w-full md:w-auto bg-[#2F67D6] hover:bg-[#2653ad] text-white text-sm font-semibold px-6 py-2.5 rounded-md shadow-md transition"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          </div>

          {/* Tabs Poli */}
          <div className="flex flex-wrap justify-center gap-4 text-sm mb-6 border-b border-slate-200 pb-2">
            {poliTabs.map((tab) => {
              const isRecommended =
                recommendedPoli && tab === recommendedPoli && appliedSearch.complaint;
              return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                  className={`pb-1 relative ${
                  activeTab === tab
                    ? "text-[#2F67D6] font-semibold border-b-2 border-[#2F67D6]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
                  {isRecommended && activeTab !== tab && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#2F67D6] rounded-full" />
                  )}
              </button>
              );
            })}
          </div>

          {/* Preview dokter - hanya tampilkan 4 dokter pertama */}
          {doctorsForToday.length === 0 ? (
            <div className="text-center text-sm text-slate-500 bg-slate-50 rounded-xl py-10 border border-slate-200">
                {appliedSearch.complaint ? (
                  <>
                    <p className="mb-2">
                      Tidak ada dokter yang tersedia untuk keluhan Anda saat ini.
                    </p>
                    {recommendedPoli && (
                      <p className="text-xs text-slate-400">
                        Rekomendasi: {recommendedPoli}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-slate-400">
                      Coba cari dengan kata kunci lain atau pilih poli secara manual.
                    </p>
                  </>
                ) : (
                  <p>Tidak ada dokter yang sesuai dengan kata kunci pencarian.</p>
                )}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {doctorsForToday.map((doctor) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    onDetailClick={() => setSelectedDoctorId(doctor.id)}
                    onReservationClick={(doctorId) => {
                      setReservationDoctorId(doctorId);
                      setShowReservation(true);
                    }}
                  />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* PILIHAN POLI & JADWAL */}
      <section className="py-10 md:py-12 bg-[#F4F6FB]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-7">
            <h2 className="text-[20px] md:text-[24px] leading-[30px] font-semibold">
              Pilihan Poli dan Jadwal Dokter
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Temukan dokter berdasarkan keluhan umum.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {poliCards.map((poli, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const poliName = poli.name === "Kehamilan & Kebidanan" 
                    ? "Kebidanan & Kandungan" 
                    : poli.name;
                  setSelectedPoliForDetail(poliName as PoliFilter);
                }}
                className={`rounded-xl border shadow-sm px-4 py-6 text-center hover:shadow-md transition flex flex-col items-center gap-3 ${
                  selectedPoliForDetail === (poli.name === "Kehamilan & Kebidanan" ? "Kebidanan & Kandungan" : poli.name)
                    ? "bg-[#2F67D6] border-[#2F67D6]"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className={selectedPoliForDetail === (poli.name === "Kehamilan & Kebidanan" ? "Kebidanan & Kandungan" : poli.name) ? "text-white" : "text-[#2563EB]"}>
                  {poli.icon}
                </div>
                <p className={`text-xs md:text-sm font-medium ${
                  selectedPoliForDetail === (poli.name === "Kehamilan & Kebidanan" ? "Kebidanan & Kandungan" : poli.name)
                    ? "text-white"
                    : "text-slate-900"
                }`}>
                  {poli.name}
                </p>
              </button>
            ))}
              </div>
        </div>
      </section>

      {/* DAFTAR DOKTER PER POLI */}
      {showPoliDoctors && selectedPoliForDoctors && (
        <section id="poli-doctors-section" className="py-10 md:py-12 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-6">
              <h2 className="text-[20px] md:text-[24px] leading-[30px] font-semibold text-slate-900 mb-2">
                Daftar Dokter - {poliDescriptions[selectedPoliForDoctors]?.title || selectedPoliForDoctors}
              </h2>
              <p className="text-sm text-slate-500">
                {poliDescriptions[selectedPoliForDoctors]?.description || "Layanan kesehatan profesional dengan dokter spesialis berpengalaman."}
              </p>
            </div>

            {/* Tab Tersedia Hari Ini / Jadwal Mingguan */}
            <div className="flex items-center gap-6 text-sm mb-6 border-b border-slate-200 pb-2">
              <button
                type="button"
                onClick={() => setPoliDoctorsTab("today")}
                className={`pb-1 ${
                  poliDoctorsTab === "today"
                    ? "text-[#2F67D6] font-semibold border-b-2 border-[#2F67D6]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Tersedia Hari Ini
              </button>
              <button
                type="button"
                onClick={() => setPoliDoctorsTab("weekly")}
                className={`pb-1 ${
                  poliDoctorsTab === "weekly"
                    ? "text-[#2F67D6] font-semibold border-b-2 border-[#2F67D6]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Jadwal Mingguan
              </button>
            </div>

            {/* List Dokter */}
            {poliDoctorsTab === "today" ? (
              poliDoctorsToday.length === 0 ? (
                <div className="border border-slate-200 rounded-2xl px-6 py-10 text-sm text-slate-500 text-center">
                  Tidak ada dokter yang tersedia hari ini untuk poli ini.
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {poliDoctorsToday.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      onDetailClick={() => setSelectedDoctorId(doctor.id)}
                      onReservationClick={(doctorId) => {
                        setReservationDoctorId(doctorId);
                        setShowReservation(true);
                      }}
                    />
            ))}
          </div>
              )
            ) : (
              poliDoctors.length === 0 ? (
                <div className="border border-slate-200 rounded-2xl px-6 py-10 text-sm text-slate-500 text-center">
                  Tidak ada dokter untuk poli ini.
                </div>
              ) : (
                <div className="grid gap-5">
                  {poliDoctors.map((doctor) => (
                    <DoctorWeeklyScheduleCard
                      key={doctor.id}
                      doctor={doctor}
                      onDetailClick={() => setSelectedDoctorId(doctor.id)}
                      onReservationClick={() => {
                        setReservationDoctorId(doctor.id);
                        setShowReservation(true);
                      }}
                    />
                  ))}
                </div>
              )
            )}
        </div>
      </section>
      )}

      {/* MODAL DETAIL POLI */}
      {selectedPoliForDetail && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" 
          onClick={() => setSelectedPoliForDetail(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden max-h-[90vh] overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header dengan Tombol X */}
            <div className="relative p-6">
              <button
                onClick={() => setSelectedPoliForDetail(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="grid md:grid-cols-2 gap-0 items-stretch">
              {/* Gambar di Kiri */}
              <div className="relative h-64 md:h-full overflow-hidden flex-shrink-0 pt-0 pb-6 px-6 md:pt-0 md:pb-8 md:px-8 flex">
                {(() => {
                  // Mapping poli ke nomor gambar sesuai urutan poliCards
                  // poli1 -> Kehamilan & Kebidanan, poli2 -> Anak Alergi Imunologi, dst
                  const poliImageMap: Record<PoliFilter, number> = {
                    "Kebidanan & Kandungan": 1, // Kehamilan & Kebidanan
                    "Anak Alergi Imunologi": 2,
                    "Anak": 3,
                    "Bedah Umum": 4,
                    "Penyakit Dalam": 5,
                    "Gigi Spesialis": 6,
                    "Gigi Umum": 7, // Menggunakan poli7 untuk Gigi Umum
                  };
                  const imageNumber = poliImageMap[selectedPoliForDetail] || 1;
                  return (
                    <img
                      src={`/poli${imageNumber}.jpg`}
                      alt={poliDescriptions[selectedPoliForDetail]?.title || selectedPoliForDetail}
                      className="w-full h-full object-cover rounded-xl border border-slate-200"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        if (img.src.includes('.jpg')) {
                          img.src = `/poli${imageNumber}.png`;
                        } else {
                          img.style.display = 'none';
                        }
                      }}
                    />
                  );
                })()}
              </div>

              {/* Konten di Kanan */}
              <div className="pt-0 pb-6 px-6 md:pt-0 md:pb-8 md:px-8 flex flex-col h-full">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
                  {poliDescriptions[selectedPoliForDetail]?.title || `Poli ${selectedPoliForDetail}`}
                </h2>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  {poliDescriptions[selectedPoliForDetail]?.description || "Layanan kesehatan profesional dengan dokter spesialis berpengalaman."}
                </p>

                {/* Daftar Layanan */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Layanan yang Tersedia:</h3>
                  <ul className="space-y-2">
                    {poliDescriptions[selectedPoliForDetail]?.services.map((service, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#2F67D6] mt-2 flex-shrink-0"></div>
                        <span className="text-slate-700">{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tombol Action */}
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const poliName = selectedPoliForDetail;
                      if (poliName) {
                        setSelectedPoliForDoctors(poliName);
                        setShowPoliDoctors(true);
                        setPoliDoctorsTab("today");
                        setSelectedPoliForDetail(null);
                        // Scroll ke section dokter
                        setTimeout(() => {
                          const el = document.getElementById("poli-doctors-section");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }, 100);
                      }
                    }}
                    className="px-6 py-3 bg-[#2F67D6] text-white font-semibold rounded-lg hover:bg-[#2653ad] transition shadow-lg"
                  >
                    Lihat Daftar Dokter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYANAN UNGGULAN */}
<section className="py-14 md:py-16 bg-white">
  <div className="max-w-6xl mx-auto px-6">
    {/* Judul */}
    <div className="text-center mb-10">
      <h2 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900">
        Layanan Unggulan
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        Sistem pencarian dokter yang inovatif dan mudah digunakan
      </p>
    </div>

    {/* Kartu layanan */}
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {featuredServices.map((svc) => (
        <div
          key={svc.title}
          className="bg-[#EFF4FF] rounded-xl shadow-sm px-6 py-7 flex flex-col"
        >
          {/* Icon dalam kotak biru gelap */}
          <div className="mb-5">
            <div className="w-12 h-12 rounded-lg bg-[#2563EB] flex items-center justify-center text-white">
              {svc.icon}
            </div>
          </div>

          {/* Judul layanan */}
          <h3 className="text-base font-semibold text-slate-900 mb-3">
            {svc.title}
          </h3>

          {/* Deskripsi */}
          <p className="text-sm leading-relaxed text-slate-600">
            {svc.desc}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>


      {/* FOOTER */}
<footer className="bg-[#0B1120] text-slate-300 text-xs pt-10 pb-6 mt-0">
  <div className="max-w-6xl mx-auto px-6 space-y-8">
    {/* Bagian atas: 4 kolom */}
    <div className="grid gap-8 md:grid-cols-4">
      {/* Kolom 1: RS Galeri Candra */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-white">
          RS Galeri Candra
        </h3>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Platform reservasi dokter terdepan untuk kemudahan akses layanan
          kesehatan.
        </p>
      </div>

      {/* Kolom 2: Layanan */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-white">Layanan</h3>
        <ul className="space-y-1.5 text-[11px] text-slate-400">
          <li>Reservasi Dokter</li>
          <li>Konsultasi Online</li>
          <li>Medical Check-up</li>
          <li>Farmasi Online</li>
        </ul>
      </div>

      {/* Kolom 3: Kontak */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-white">Kontak</h3>
        <ul className="space-y-2 text-[11px] text-slate-400">
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            (021) 123-4567
          </li>
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            info@medicare.id
          </li>
          <li className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Jakarta, Indonesia
          </li>
        </ul>
      </div>

      {/* Kolom 4: Ikuti Kami */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-white">Ikuti Kami</h3>
        <div className="flex items-center gap-2">
          <button className="w-10 h-10 rounded-full border-2 border-slate-600 bg-transparent flex items-center justify-center text-white hover:border-slate-400 transition">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
          </button>
          <button className="w-10 h-10 rounded-full border-2 border-slate-600 bg-transparent flex items-center justify-center text-white hover:border-slate-400 transition">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
          </button>
          <button className="w-10 h-10 rounded-full border-2 border-slate-600 bg-transparent flex items-center justify-center text-white hover:border-slate-400 transition">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    {/* Garis pemisah */}
    <div className="border-t border-slate-800 pt-6 mt-6">
      <p className="text-[11px] text-slate-500 text-center">
        © 2024 MediCare. Semua hak dilindungi.
      </p>
    </div>
  </div>
</footer>

    </div>
  );
}

// ============= HALAMAN DETAIL DOKTER =============

interface DoctorDetailPageProps {
  doctor: Doctor;
  onBack: () => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onReservationClick: (doctorId: number) => void;
}

function DoctorDetailPage({
  doctor,
  onBack,
  onLoginClick,
  onRegisterClick,
  onReservationClick,
}: DoctorDetailPageProps) {
  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  // Get all unique time slots from all days
  const getAllSlots = () => {
    const allSlots = new Set<string>();
    days.forEach((day) => {
      const slots = doctor.weeklySchedule[day as keyof typeof doctor.weeklySchedule];
      if (slots) {
        slots.forEach((slot) => allSlots.add(slot));
      }
    });
    return Array.from(allSlots).sort();
  };

  const timeSlots = getAllSlots();

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
      {/* HEADER */}
      <header className="w-full bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-slate-600 hover:text-slate-900 mr-2"
            >
              ← Kembali
            </button>
            <Logo />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="text-[11px] text-slate-400 mb-6">
          <button
            onClick={() => {
              onBack();
              // Scroll ke atas halaman
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-slate-600 transition cursor-pointer"
          >
            Beranda
          </button>
          <span className="mx-1">/</span>
          <button
            onClick={() => {
              onBack();
              // Scroll ke section dokter
              setTimeout(() => {
                const el = document.getElementById("doctor-results");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            className="text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            Jadwal Dokter
          </button>
          <span className="mx-1">/</span>
          <span className="text-slate-600 font-medium">Detail Dokter</span>
        </div>

        {/* Card Detail Dokter */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8">
            {/* Header Card - Foto dan Info Dasar */}
            <div className="flex flex-col md:flex-row gap-6 mb-8">
              {/* Foto Dokter */}
              <div className="flex-shrink-0">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden bg-slate-100">
                  <img
                    src={doctor.photoUrl}
                    alt={doctor.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Info Dokter */}
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 mb-2">
                      {doctor.name}
                    </h1>
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E5EEFF] text-[#2563EB] text-sm font-semibold">
                        {doctor.poli}
                      </div>
                      {doctor.yearsOfExperience && (
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold">
                          <span>📅</span>
                          Pengalaman {doctor.yearsOfExperience} tahun
                        </div>
                      )}
                      {doctor.yearsOfExperience && doctor.yearsOfExperience > 5 && (
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold">
                          ⭐ Senior
                        </div>
                      )}
                      {doctor.rating && (
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                className={`text-lg ${
                                  i < Math.floor(doctor.rating!)
                                    ? "text-yellow-400"
                                    : "text-slate-300"
                                }`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-sm font-semibold text-slate-700">
                            {doctor.rating}
                          </span>
                          {doctor.totalReviews && (
                            <span className="text-xs text-slate-500">
                              ({doctor.totalReviews} ulasan)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Biografi */}
                {doctor.bio && (
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {doctor.bio}
                  </p>
                )}

                {/* Jadwal Hari Ini */}
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Jadwal Hari Ini
                  </p>
                  <div className="space-y-1">
                    {doctor.todaySlots.map((slot, idx) => (
                      <p key={idx} className="text-sm text-slate-600">
                        {slot}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="flex flex-col gap-3 md:items-end">
                {doctor.consultationFee && (
                  <div className="text-right mb-2">
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      Biaya Konsultasi
                    </p>
                    <p className="text-lg text-slate-900 font-semibold">
                      {doctor.consultationFee}
                    </p>
                  </div>
                )}
                <button 
                  onClick={() => onReservationClick(doctor.id)}
                  className="w-full md:w-auto bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-6 py-3 rounded-lg shadow-md transition"
                >
                  Buat Janji Temu
                </button>
              </div>
            </div>

            {/* Jadwal Mingguan */}
            <div className="border-t border-slate-200 pt-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Jadwal Praktik Mingguan
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      {days.map((day) => (
                        <th
                          key={day}
                          className="bg-[#E5EEFF] text-slate-900 text-xs font-semibold py-2.5 px-3 text-center border border-slate-200"
                        >
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeSlots.map((timeSlot, rowIdx) => (
                      <tr key={rowIdx}>
                        {days.map((day) => {
                          const slots = doctor.weeklySchedule[day as keyof typeof doctor.weeklySchedule];
                          const hasSlot = slots && slots.includes(timeSlot);
                          return (
                            <td
                              key={day}
                              className="py-3 px-3 text-xs text-slate-700 text-center border border-slate-200"
                            >
                              {hasSlot ? timeSlot : "-"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Informasi Kontak & Lokasi */}
            {(doctor.practiceLocation || doctor.phone || doctor.email) && (
              <div className="border-t border-slate-200 pt-8 mt-8">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Informasi Kontak & Lokasi
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {doctor.practiceLocation && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
                        <span>📍</span> Lokasi Praktek
                      </p>
                      <p className="text-sm text-slate-900">{doctor.practiceLocation}</p>
                    </div>
                  )}
                  {doctor.phone && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
                        <span>📞</span> Telepon
                      </p>
                      <a
                        href={`tel:${doctor.phone}`}
                        className="text-sm text-[#2563EB] hover:underline"
                      >
                        {doctor.phone}
                      </a>
                    </div>
                  )}
                  {doctor.email && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-2">
                        <span>✉️</span> Email
                      </p>
                      <a
                        href={`mailto:${doctor.email}`}
                        className="text-sm text-[#2563EB] hover:underline"
                      >
                        {doctor.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Riwayat Pendidikan */}
            {doctor.education && doctor.education.length > 0 && (
              <div className="border-t border-slate-200 pt-8 mt-8">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Riwayat Pendidikan
                </h2>
                <div className="space-y-3">
                  {doctor.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-slate-700 flex-1">{edu}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pengalaman Kerja */}
            {doctor.experience && doctor.experience.length > 0 && (
              <div className="border-t border-slate-200 pt-8 mt-8">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Pengalaman Kerja
                </h2>
                <div className="space-y-3">
                  {doctor.experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg"
                    >
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-slate-700 flex-1">{exp}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sertifikasi */}
            {doctor.certifications && doctor.certifications.length > 0 && (
              <div className="border-t border-slate-200 pt-8 mt-8">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  Sertifikasi & Lisensi
                </h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {doctor.certifications.map((cert, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100"
                    >
                      <span className="text-blue-600">✓</span>
                      <p className="text-sm text-slate-700">{cert}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Informasi Tambahan */}
            <div className="border-t border-slate-200 pt-8 mt-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Informasi Lainnya
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    Spesialisasi
                  </p>
                  <p className="text-sm text-slate-900">{doctor.specialtyLabel}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    Poli
                  </p>
                  <p className="text-sm text-slate-900">{doctor.poli}</p>
                </div>
                {doctor.languages && doctor.languages.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      Bahasa yang Dikuasai
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {doctor.languages.map((lang, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-purple-50 text-purple-700 text-xs rounded-full border border-purple-200"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="md:col-span-2">
                  <p className="text-xs font-semibold text-slate-500 mb-1">
                    Keahlian
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {doctor.keywords.map((keyword, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-full"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
  }

  // Halaman Cari Nama Dokter
  if (currentPage === "search-doctor") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-slate-900">
        {/* HEADER */}
        <header className="w-full bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setCurrentPage("home")}
                className="text-slate-600 hover:text-slate-900 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <Logo />
            </div>

          </div>
        </header>

      {/* HERO */}
      <section className="relative min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center py-12 md:py-16">
        {/* Content */}
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6">
          {/* Header Text - Centered */}
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
              Cari Nama Dokter
            </h1>
            <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto">
              Temukan dokter yang Anda cari untuk konsultasi terpercaya Anda
            </p>
          </div>

          {/* Hero Card - White Card */}
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl px-6 py-8 md:px-10 md:py-10">
              {/* Icon */}
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <img src="/ikon2.png" alt="Cari Nama Dokter" className="w-10 h-10 object-contain" />
                </div>
              </div>

              {/* Question */}
              <div className="text-center mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                  Anda Dapat Mengetik Nama Dokter
                </h2>
              </div>

              {/* Input Field */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nama Dokter
                </label>
                <input
                  type="text"
                  value={searchForm.doctorName}
                  onChange={(e) => handleChange("doctorName", e.target.value)}
                  placeholder="Masukkan nama dokter..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setAppliedSearch({
                        complaint: "",
                        doctorName: searchForm.doctorName,
                        poli: "",
                      });
                      setActiveTab("Kebidanan & Kandungan");
                      setShowResultsPage(true);
                      setResultsTab("today");
                      setTimeout(() => {
                        const el = document.getElementById("doctor-results");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }
                  }}
                />
              </div>

              {/* Suggested Searches */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-600 mb-3">
                  Dokter yang sering dicari:
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleChange("doctorName", "Fitra")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Fitra
                  </button>
                  <button
                    onClick={() => handleChange("doctorName", "Diva")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Diva
                  </button>
                  <button
                    onClick={() => handleChange("doctorName", "Putra")}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 transition"
                  >
                    Putra
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  onClick={() => {
                    setAppliedSearch({
                      complaint: "",
                      doctorName: searchForm.doctorName,
                      poli: "",
                    });
                    setActiveTab("Kebidanan & Kandungan");
                    setShowResultsPage(true);
                    setResultsTab("today");
                    setTimeout(() => {
                      const el = document.getElementById("doctor-results");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                  }}
                  className="px-8 py-3 bg-[#2F67D6] text-white font-semibold rounded-lg hover:bg-[#2653ad] transition shadow-lg w-full md:w-auto"
                >
                  Cari Dokter
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CARA PESAN JANJI TEMU */}
      <section className="py-12 md:py-16 bg-[#F4F6FB]">
        <div className="max-w-5xl mx-auto px-6">
          {/* Judul */}
          <div className="text-center mb-10">
            <h2 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900">
              Cara Pesan Janji Temu Dokter
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              3 langkah mudah untuk menemukan dokter yang tepat
            </p>
          </div>

          {/* Kartu langkah */}
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step, idx) => (
              <div
                key={step.title}
                className="relative bg-white rounded-xl shadow-lg px-6 py-8 flex flex-col items-center text-center h-full min-h-[280px]"
              >
                {/* Badge angka di kiri atas */}
                <div className="absolute -top-4 left-6 w-10 h-10 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-semibold shadow-md">
                  {idx + 1}
                </div>

                {/* Icon di dalam kotak biru muda */}
                <div className="mt-4 mb-6 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-xl bg-[#E5EEFF] flex items-center justify-center text-[#2563EB]">
                    {step.icon}
                  </div>
                </div>

                {/* Judul */}
                <h3 className="text-base font-semibold text-slate-900 mb-3">
                  {step.title}
                </h3>

                {/* Deskripsi */}
                <p className="text-sm leading-relaxed text-slate-500">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

        {/* CARA PESAN JANJI TEMU */}
        <section className="py-12 md:py-16 bg-[#F4F6FB]">
          <div className="max-w-5xl mx-auto px-6">
            {/* Judul */}
            <div className="text-center mb-10">
              <h2 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900">
                Cara Pesan Janji Temu Dokter
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                3 langkah mudah untuk menemukan dokter yang tepat
              </p>
            </div>

            {/* Kartu langkah */}
            <div className="grid md:grid-cols-3 gap-6">
              {steps.map((step, idx) => (
                <div
                  key={step.title}
                  className="relative bg-white rounded-xl shadow-lg px-6 py-8 flex flex-col items-center text-center h-full min-h-[280px]"
                >
                  {/* Badge angka di kiri atas */}
                  <div className="absolute -top-4 left-6 w-10 h-10 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-semibold shadow-md">
                    {idx + 1}
                  </div>

                  {/* Icon di dalam kotak biru muda */}
                  <div className="mt-4 mb-6 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-xl bg-[#E5EEFF] flex items-center justify-center text-[#2563EB]">
                      {step.icon}
                    </div>
                  </div>

                  {/* Judul */}
                  <h3 className="text-base font-semibold text-slate-900 mb-3">
                    {step.title}
                  </h3>

                  {/* Deskripsi */}
                  <p className="text-sm leading-relaxed text-slate-500">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

// ============= HALAMAN RESERVASI/JANJI TEMU =============

interface ReservationPageProps {
  doctor: Doctor;
  onBack: () => void;
}

function ReservationPage({ doctor, onBack }: ReservationPageProps) {
  const [formData, setFormData] = useState({
    // Data Reservasi (Jenis Pasien dipindah ke awal)
    patientType: "", // Bayi, Anak, Ibu Hamil, Dewasa, Lansia
    // Data Pasien
    patientName: "",
    dateOfBirth: "",
    gender: "",
    nik: "",
    phone: "",
    address: "",
    bpjsNumber: "",
    // Data Wali (jika Bayi atau Lansia)
    guardianName: "",
    guardianRelationship: "", // Wali, dll
    guardianNik: "",
    guardianPhone: "",
    guardianAddress: "",
    // Data Reservasi
    examinationType: "", // BPJS atau Umum
    consultationDate: "",
    consultationTime: "",
    complaint: "",
  });


  // Load bookingCode dari localStorage saat komponen mount (jika ada)
  const [bookingCode, setBookingCode] = useState<string | null>(() => {
    // Coba load dari localStorage saat pertama kali komponen mount
    try {
      const savedCode = localStorage.getItem(`lastBookingCode_${doctor.id}`);
      return savedCode || null;
    } catch {
      return null;
    }
  });
  
  // useEffect untuk memastikan bookingCode tidak hilang
  useEffect(() => {
    if (bookingCode) {
      // Simpan ke localStorage setiap kali bookingCode berubah
      localStorage.setItem(`lastBookingCode_${doctor.id}`, bookingCode);
    }
  }, [bookingCode, doctor.id]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // State untuk menyimpan booking yang sudah ada
  const [bookings, setBookings] = useState<Array<{ doctorId: number; date: string; time: string }>>(() => {
    // Load dari localStorage saat komponen mount
    try {
      const stored = localStorage.getItem(`bookings_${doctor.id}`);
      if (stored) {
        return JSON.parse(stored);
      }
      
      // Jika belum ada data, buat beberapa booking dummy untuk demo
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const dayAfterTomorrow = new Date(today);
      dayAfterTomorrow.setDate(today.getDate() + 2);
      
      // Dummy bookings untuk demo - menggunakan slot individual
      // Booking di pagi (08.00-11.00) akan disable kelompok pagi
      // Booking di siang (13.00-17.00) akan disable kelompok siang
      // Dummy bookings untuk demo - beberapa jam sudah dibooking (warna abu-abu)
      const dummyBookings = [
        // Hari ini - BANYAK jam pagi dan siang sudah dibooking (SOLD)
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "08.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "08.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "09.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "09.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "10.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "10.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "11.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "13.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "13.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "14.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "14.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "15.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "15.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "16.00",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "16.30",
        },
        {
          doctorId: doctor.id,
          date: today.toISOString().split("T")[0],
          time: "17.00",
        },
        // Besok - beberapa jam sudah dibooking
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "08.30",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "10.00",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "11.00",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "13.30",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "15.00",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "15.30",
        },
        {
          doctorId: doctor.id,
          date: tomorrow.toISOString().split("T")[0],
          time: "17.00",
        },
        // Lusa - beberapa jam sudah dibooking
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "08.00",
        },
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "09.00",
        },
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "10.30",
        },
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "14.00",
        },
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "15.30",
        },
        {
          doctorId: doctor.id,
          date: dayAfterTomorrow.toISOString().split("T")[0],
          time: "16.30",
        },
      ];
      
      // Simpan dummy bookings ke localStorage
      localStorage.setItem(`bookings_${doctor.id}`, JSON.stringify(dummyBookings));
      return dummyBookings;
    } catch {
      return [];
    }
  });

  // Fungsi untuk mengecek apakah waktu sudah dibooking
  const isTimeBooked = (date: string, time: string): boolean => {
    if (!date || !time) return false;
    return bookings.some(
      (booking) => 
        booking.doctorId === doctor.id && 
        booking.date === date && 
        booking.time === time
    );
  };

  // Generate booking code (format pendek tanpa RSIA)
  const generateBookingCode = () => {
    // Format: 6 digit nomor antrian (contoh: 123456)
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, "0");
    return `${timestamp}${random}`;
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      
      // Jika jenis pasien berubah ke Bayi atau Anak, clear phone dan address
      if (field === "patientType") {
        if (value === "Bayi" || value === "Anak") {
          newData.phone = "";
          newData.address = "";
        }
      }
      
      // Jika tanggal konsultasi berubah, reset jam
      if (field === "consultationDate") {
        newData.consultationTime = "";
      }
      
      return newData;
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Fungsi untuk mendapatkan hari dalam bahasa Indonesia dari tanggal
  const getDayName = (date: Date): string => {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    return days[date.getDay()];
  };

  // Fungsi untuk mendapatkan tanggal yang tersedia (7 hari ke depan)
  const getAvailableDates = (): { date: string; dayName: string; dayNumber: number }[] => {
    const availableDates: { date: string; dayName: string; dayNumber: number }[] = [];
    const today = new Date();
    const maxDays = 7; // Seminggu ke depan

    for (let i = 0; i < maxDays; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayName = getDayName(date);
      const dayNumber = date.getDate();
      const dateString = date.toISOString().split("T")[0];
      availableDates.push({ date: dateString, dayName, dayNumber });
    }

    return availableDates;
  };

  // Fungsi untuk mendapatkan jam sesi pagi (08.00 - 11.00)
  const getMorningSlots = (): string[] => {
    const slots: string[] = [];
    for (let hour = 8; hour <= 11; hour++) {
      slots.push(`${hour.toString().padStart(2, "0")}.00`);
      if (hour < 11) {
        slots.push(`${hour.toString().padStart(2, "0")}.30`);
      }
    }
    return slots;
  };

  // Fungsi untuk mendapatkan jam sesi siang (13.00 - 17.00)
  const getAfternoonSlots = (): string[] => {
    const slots: string[] = [];
    for (let hour = 13; hour <= 17; hour++) {
      slots.push(`${hour.toString().padStart(2, "0")}.00`);
      if (hour < 17) {
        slots.push(`${hour.toString().padStart(2, "0")}.30`);
      }
    }
    return slots;
  };

  const availableDates = getAvailableDates();
  const morningSlots = getMorningSlots();
  const afternoonSlots = getAfternoonSlots();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validasi waktu konsultasi - pastikan tidak sudah dibooking
    if (formData.consultationDate && formData.consultationTime) {
      if (isTimeBooked(formData.consultationDate, formData.consultationTime)) {
        newErrors.consultationTime = "Waktu ini sudah dibooking oleh orang lain";
      }
    }

    // Validasi hanya untuk field yang diisi (jika diisi, harus valid)
    // NIK: jika diisi, harus 16 digit
    if (formData.nik.trim() && formData.nik.length !== 16) {
      newErrors.nik = "NIK harus 16 digit";
    }

    // Nomor telepon: jika diisi, harus valid format
    if (formData.phone.trim() && !/^\d{10,13}$/.test(formData.phone)) {
      newErrors.phone = "Nomor telepon tidak valid (10-13 digit)";
    }

    // NIK Wali: jika diisi, harus 16 digit
    if (formData.guardianNik.trim() && formData.guardianNik.length !== 16) {
      newErrors.guardianNik = "NIK harus 16 digit";
    }

    // Nomor telepon wali: jika diisi, harus valid format
    if (formData.guardianPhone.trim() && !/^\d{10,13}$/.test(formData.guardianPhone)) {
      newErrors.guardianPhone = "Nomor telepon tidak valid (10-13 digit)";
    }

    // Nomor BPJS: jika BPJS dipilih dan diisi, harus 13 digit
    if (formData.examinationType === "BPJS" && formData.bpjsNumber.trim() && formData.bpjsNumber.length !== 13) {
      newErrors.bpjsNumber = "Nomor BPJS harus 13 digit";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Fungsi untuk format nomor telepon ke format WhatsApp (62...)
  const formatPhoneForWhatsApp = (phone: string): string => {
    // Hapus semua karakter non-digit
    const cleaned = phone.replace(/\D/g, '');
    // Jika dimulai dengan 0, ganti dengan 62
    if (cleaned.startsWith('0')) {
      return '62' + cleaned.substring(1);
    }
    // Jika sudah dimulai dengan 62, return as is
    if (cleaned.startsWith('62')) {
      return cleaned;
    }
    // Jika tidak, tambahkan 62
    return '62' + cleaned;
  };

  // Fungsi untuk membuat pesan WhatsApp
  const createWhatsAppMessage = (): string => {
    const formatDate = (dateString: string): string => {
      const date = new Date(dateString + "T00:00:00");
      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    const formatDateShort = (dateString: string): string => {
      const date = new Date(dateString + "T00:00:00");
      const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    };

    const dateFormatted = formatDate(formData.consultationDate);

    let message = `*Konfirmasi Reservasi RSIA Galeri Candra*\n\n`;
    const currentCode = bookingCode || localStorage.getItem(`lastBookingCode_${doctor.id}`) || '';
    message += `*Kode Booking:* ${currentCode}\n\n`;
    message += `*Detail Dokter:*\n`;
    message += `👨‍⚕️ ${doctor.name}\n`;
    message += `🏥 ${doctor.poli}\n\n`;
    message += `*Detail Pasien:*\n`;
    message += `👤 Nama: ${formData.patientName}\n`;
    if (formData.dateOfBirth) {
      message += `📅 Tanggal Lahir: ${formatDateShort(formData.dateOfBirth)}\n`;
    }
    message += `⚧️ Jenis Kelamin: ${formData.gender}\n`;
    message += `🆔 NIK: ${formData.nik}\n`;
    // No. Telepon dan Alamat - Hidden untuk Bayi dan Anak
    if (formData.patientType !== "Bayi" && formData.patientType !== "Anak") {
      if (formData.phone) {
        message += `📱 No. Telepon: ${formData.phone}\n`;
      }
      message += `📍 Alamat: ${formData.address}\n`;
    }
    message += `\n`;

    if (formData.patientType === "Bayi" || formData.patientType === "Lansia") {
      message += `*Data Wali:*\n`;
      message += `👤 Nama: ${formData.guardianName}\n`;
      message += `🔗 Hubungan: ${formData.guardianRelationship}\n`;
      message += `🆔 NIK: ${formData.guardianNik}\n`;
      message += `📱 No. Telepon: ${formData.guardianPhone}\n`;
      message += `📍 Alamat: ${formData.guardianAddress}\n\n`;
    }

    message += `*Detail Reservasi:*\n`;
    message += `🏥 Jenis Pemeriksaan: ${formData.examinationType}\n`;
    if (formData.examinationType === "BPJS" && formData.bpjsNumber) {
      message += `💳 Nomor BPJS: ${formData.bpjsNumber}\n`;
    }
    message += `👶 Jenis Pasien: ${formData.patientType}\n`;
    message += `📅 Tanggal: ${dateFormatted}\n`;
    message += `⏰ Waktu: ${formData.consultationTime}\n`;
    message += `💬 Keluhan: ${formData.complaint}\n\n`;
    message += `*Catatan:*\n`;
    message += `• Harap datang 15 menit sebelum waktu konsultasi\n`;
    message += `• Bawa KTP dan kartu BPJS (jika menggunakan BPJS)\n`;
    message += `• Simpan kode booking untuk verifikasi\n\n`;
    message += `Terima kasih telah mempercayakan kesehatan Anda kepada RSIA Galeri Candra. 🙏`;

    return encodeURIComponent(message);
  };

  // Fungsi untuk mengirim ke WhatsApp
  const sendToWhatsApp = (phoneNumber: string) => {
    const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
    const message = createWhatsAppMessage();
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  // Fungsi untuk handle submit setelah konfirmasi
  const handleConfirmSubmit = () => {
    // Tutup modal konfirmasi terlebih dahulu
    setShowConfirmModal(false);
    
    // Reset state sebelumnya untuk memastikan clean state
    setShowSuccess(false);
    setIsProcessing(false);
    
    // Generate booking code langsung tanpa delay
    const code = generateBookingCode();
    console.log('Generated booking code:', code); // Debug
    
    // Simpan booking ke localStorage - simpan jam individual yang dipilih
    const newBooking = {
      doctorId: doctor.id,
      date: formData.consultationDate,
      time: formData.consultationTime, // Jam individual yang dipilih (contoh: "09.00")
    };
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem(`bookings_${doctor.id}`, JSON.stringify(updatedBookings));
    
    // Simpan bookingCode ke localStorage sebagai backup
    localStorage.setItem(`lastBookingCode_${doctor.id}`, code);
    
    // Set bookingCode langsung - halaman booking code akan langsung muncul
    setBookingCode(code);
    console.log('Booking code set to:', code); // Debug
    
    // Scroll ke atas untuk memastikan halaman booking code terlihat
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  // Fungsi untuk handle form submit (menampilkan popup konfirmasi)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Tampilkan popup konfirmasi
      setShowConfirmModal(true);
    }
  };

  // Tampilkan halaman booking code jika sudah ada (prioritas tertinggi - dicek pertama)
  // Cek juga dari localStorage jika bookingCode di state null (untuk handle re-render)
  const savedBookingCode = localStorage.getItem(`lastBookingCode_${doctor.id}`);
  const currentBookingCode = bookingCode || savedBookingCode;
  
  if (currentBookingCode) {
    // Pastikan bookingCode di state juga ter-update jika ada di localStorage
    if (!bookingCode && savedBookingCode) {
      setBookingCode(savedBookingCode);
    }
    return (
      <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
        {/* HEADER */}
        <header className="w-full bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  // Reset bookingCode dan kembali ke form, bukan keluar dari halaman reservasi
                  setBookingCode(null);
                  setFormData({
                    patientType: "",
                    patientName: "",
                    dateOfBirth: "",
                    gender: "",
                    nik: "",
                    phone: "",
                    address: "",
                    bpjsNumber: "",
                    guardianName: "",
                    guardianRelationship: "",
                    guardianNik: "",
                    guardianPhone: "",
                    guardianAddress: "",
                    examinationType: "",
                    consultationDate: "",
                    consultationTime: "",
                    complaint: "",
                  });
                }}
                className="text-slate-600 hover:text-slate-900 mr-2"
              >
                ← Kembali
              </button>
              <Logo />
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-6 py-12">
          {/* Success Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center">
            <div className="mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Reservasi Berhasil!
              </h1>
              <p className="text-slate-600">
                Janji temu Anda telah berhasil dibuat
              </p>
            </div>

            {/* Booking Code */}
            <div className="bg-[#E5EEFF] rounded-xl p-6 mb-6">
              <p className="text-sm text-slate-600 mb-2">Kode Booking</p>
              <div className="flex items-center justify-center gap-3 mb-4">
                <p className="text-3xl font-bold text-[#2563EB] tracking-wider">
                  {currentBookingCode}
                </p>
                <button
                  onClick={() => {
                    if (currentBookingCode) {
                      navigator.clipboard.writeText(currentBookingCode);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }
                  }}
                  className="p-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition"
                  title="Salin kode booking"
                >
                  {copied ? (
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
              </div>
              
              {/* QR Code */}
              <div className="flex flex-col items-center mb-4">
                <div className="bg-white p-4 rounded-lg mb-3" id="qr-code-container">
                  <QRCodeSVG 
                    value={currentBookingCode || ''} 
                    size={150}
                    level="M"
                    includeMargin={true}
                  />
                </div>
                <button
                  onClick={() => {
                    const container = document.getElementById('qr-code-container');
                    if (container) {
                      const svg = container.querySelector('svg');
                      if (svg) {
                        const svgData = new XMLSerializer().serializeToString(svg);
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        const img = new Image();
                        
                        img.onload = () => {
                          canvas.width = img.width;
                          canvas.height = img.height;
                          ctx?.drawImage(img, 0, 0);
                          canvas.toBlob((blob) => {
                            if (blob) {
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `QR-Booking-${currentBookingCode}.png`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }
                          });
                        };
                        
                        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
                      }
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition text-slate-700 text-sm font-medium"
                  title="Simpan QR Code"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Simpan QR Code
                </button>
              </div>
              
              <p className="text-xs text-slate-500">
                Simpan kode booking ini untuk keperluan verifikasi
              </p>
            </div>

            {/* Reservation Details */}
            <div className="text-left bg-slate-50 rounded-xl p-6 mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Detail Reservasi
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">Dokter</span>
                  <span className="font-semibold text-slate-900">{doctor.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Poli</span>
                  <span className="font-semibold text-slate-900">{doctor.poli}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jenis Pemeriksaan</span>
                  <span className="font-semibold text-slate-900">{formData.examinationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jenis Pasien</span>
                  <span className="font-semibold text-slate-900">{formData.patientType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tanggal</span>
                  <span className="font-semibold text-slate-900">
                    {(() => {
                      const date = new Date(formData.consultationDate + "T00:00:00");
                      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
                      const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
                      return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Waktu</span>
                  <span className="font-semibold text-slate-900">{formData.consultationTime}</span>
                </div>
                {(formData.patientType === "Bayi" || formData.patientType === "Lansia") && (
                  <>
                    <div className="mt-4 pt-4 border-t border-slate-200">
                      <h3 className="text-sm font-semibold text-slate-700 mb-3">Data Wali</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Nama</span>
                          <span className="font-semibold text-slate-900">{formData.guardianName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Hubungan</span>
                          <span className="font-semibold text-slate-900">{formData.guardianRelationship}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">NIK</span>
                          <span className="font-semibold text-slate-900">{formData.guardianNik}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">No. Telepon</span>
                          <span className="font-semibold text-slate-900">{formData.guardianPhone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Alamat</span>
                          <span className="font-semibold text-slate-900 text-right max-w-[60%]">{formData.guardianAddress}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* WhatsApp Buttons */}
            <div className="mb-6 space-y-3">
              {formData.phone && (
                <button
                  onClick={() => sendToWhatsApp(formData.phone)}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  Kirim ke WhatsApp Pasien
                </button>
              )}
              {(formData.patientType === "Bayi" || formData.patientType === "Lansia") && formData.guardianPhone && (
                <button
                  onClick={() => sendToWhatsApp(formData.guardianPhone)}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  Kirim ke WhatsApp Wali
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setBookingCode(null);
                  setFormData({
                    patientType: "",
                    patientName: "",
                    dateOfBirth: "",
                    gender: "",
                    nik: "",
                    phone: "",
                    address: "",
                    bpjsNumber: "",
                    guardianName: "",
                    guardianRelationship: "",
                    guardianNik: "",
                    guardianPhone: "",
                    guardianAddress: "",
                    examinationType: "",
                    consultationDate: "",
                    consultationTime: "",
                    complaint: "",
                  });
                }}
                className="flex-1 border border-[#2563EB] text-[#2563EB] font-semibold py-3 px-6 rounded-lg hover:bg-blue-50 transition"
              >
                Buat Reservasi Baru
              </button>
              <button
                onClick={() => {
                  // Reset bookingCode dulu, baru panggil onBack
                  setBookingCode(null);
                  // Beri delay kecil untuk memastikan state ter-update
                  setTimeout(() => {
                    onBack();
                  }, 100);
                }}
                className="flex-1 bg-[#2563EB] text-white font-semibold py-3 px-6 rounded-lg hover:bg-[#1d4ed8] transition"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900">
      {/* HEADER */}
      <header className="w-full bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-slate-600 hover:text-slate-900 mr-2"
            >
              ← Kembali
            </button>
            <Logo />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="text-[11px] text-slate-400 mb-6">
          <button
            onClick={onBack}
            className="hover:text-slate-600 transition cursor-pointer"
          >
            Beranda
          </button>
          <span className="mx-1">/</span>
          <button
            onClick={onBack}
            className="text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            Jadwal Dokter
          </button>
          <span className="mx-1">/</span>
          <span className="text-slate-600 font-medium">Reservasi</span>
        </div>

        {/* Doctor Info Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
          <div className="flex gap-4">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
              <img
                src={doctor.photoUrl}
                alt={doctor.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-1">
                {doctor.name}
              </h2>
              <p className="text-sm text-slate-600 mb-2">{doctor.poli}</p>
              {doctor.consultationFee && (
                <p className="text-sm font-semibold text-slate-900">
                  {doctor.consultationFee}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Reservation Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 md:p-8">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">
            Form Reservasi
          </h1>

          <div className="space-y-8">
            {/* Jenis Pasien (Dipindah ke awal) */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
                Jenis Pasien
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Jenis Pasien
                  </label>
                  <select
                    value={formData.patientType}
                    onChange={(e) => {
                      handleChange("patientType", e.target.value);
                      // Clear data wali jika jenis pasien berubah
                      if (e.target.value !== "Bayi" && e.target.value !== "Lansia") {
                        handleChange("guardianName", "");
                        handleChange("guardianRelationship", "");
                        handleChange("guardianNik", "");
                        handleChange("guardianPhone", "");
                        handleChange("guardianAddress", "");
                      }
                    }}
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.patientType ? "border-red-300" : "border-slate-200"
                    } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                  >
                    <option value="">Pilih Jenis Pasien</option>
                    <option value="Bayi">Bayi</option>
                    <option value="Anak">Anak</option>
                    <option value="Ibu Hamil">Ibu Hamil</option>
                    <option value="Dewasa">Dewasa</option>
                    <option value="Lansia">Lansia</option>
                  </select>
                  {errors.patientType && (
                    <p className="text-xs text-red-500 mt-1">{errors.patientType}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Data Pasien */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
                Data Pasien
              </h2>
              <div className="space-y-4">
                {/* Nama Pasien */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Nama Lengkap Pasien
                  </label>
                  <input
                    type="text"
                    value={formData.patientName}
                    onChange={(e) => handleChange("patientName", e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.patientName ? "border-red-300" : "border-slate-200"
                    } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                  />
                  {errors.patientName && (
                    <p className="text-xs text-red-500 mt-1">{errors.patientName}</p>
                  )}
                </div>

                {/* Tanggal Lahir dan Jenis Kelamin */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                      max={new Date().toISOString().split("T")[0]}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.dateOfBirth ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    />
                    {errors.dateOfBirth && (
                      <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Jenis Kelamin
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleChange("gender", e.target.value)}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.gender ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    >
                      <option value="">Pilih Jenis Kelamin</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                    {errors.gender && (
                      <p className="text-xs text-red-500 mt-1">{errors.gender}</p>
                    )}
                  </div>
                </div>

                {/* NIK dan No. Telepon */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      NIK (Nomor Induk Kependudukan)
                    </label>
                    <input
                      type="text"
                      value={formData.nik}
                      onChange={(e) => handleChange("nik", e.target.value.replace(/\D/g, ""))}
                      placeholder="16 digit NIK"
                      maxLength={16}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.nik ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    />
                    {errors.nik && (
                      <p className="text-xs text-red-500 mt-1">{errors.nik}</p>
                    )}
                  </div>
                  {/* No. Telepon - Hidden untuk Bayi dan Anak */}
                  {formData.patientType !== "Bayi" && formData.patientType !== "Anak" && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        No. Telepon {formData.patientType !== "Lansia" && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
                        placeholder="08xxxxxxxxxx"
                        className={`w-full px-4 py-3 rounded-lg border-2 ${
                          errors.phone ? "border-red-300" : "border-slate-200"
                        } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Alamat - Hidden untuk Bayi dan Anak */}
                {formData.patientType !== "Bayi" && formData.patientType !== "Anak" && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Alamat {formData.patientType !== "Lansia" && <span className="text-red-500">*</span>}
                    </label>
                    <textarea
                      value={formData.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      rows={3}
                      placeholder="Masukkan alamat lengkap"
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.address ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-none`}
                    />
                    {errors.address && (
                      <p className="text-xs text-red-500 mt-1">{errors.address}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Data Wali (jika Bayi atau Lansia) */}
            {(formData.patientType === "Bayi" || formData.patientType === "Lansia") && (
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
                  Data Wali
                </h2>
                <div className="space-y-4">
                  {/* Nama Wali */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Nama Lengkap Wali
                    </label>
                    <input
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => handleChange("guardianName", e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.guardianName ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    />
                    {errors.guardianName && (
                      <p className="text-xs text-red-500 mt-1">{errors.guardianName}</p>
                    )}
                  </div>

                  {/* Hubungan dan NIK */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Hubungan
                      </label>
                      <select
                        value={formData.guardianRelationship}
                        onChange={(e) => handleChange("guardianRelationship", e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border-2 ${
                          errors.guardianRelationship ? "border-red-300" : "border-slate-200"
                        } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                      >
                        <option value="">Pilih Hubungan</option>
                        <option value="Ayah">Ayah</option>
                        <option value="Ibu">Ibu</option>
                        <option value="Wali">Wali</option>
                        <option value="Anak">Anak</option>
                        <option value="Keluarga">Keluarga</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                      {errors.guardianRelationship && (
                        <p className="text-xs text-red-500 mt-1">{errors.guardianRelationship}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        NIK Wali
                      </label>
                      <input
                        type="text"
                        value={formData.guardianNik}
                        onChange={(e) => handleChange("guardianNik", e.target.value.replace(/\D/g, ""))}
                        placeholder="16 digit NIK"
                        maxLength={16}
                        className={`w-full px-4 py-3 rounded-lg border-2 ${
                          errors.guardianNik ? "border-red-300" : "border-slate-200"
                        } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                      />
                      {errors.guardianNik && (
                        <p className="text-xs text-red-500 mt-1">{errors.guardianNik}</p>
                      )}
                    </div>
                  </div>

                  {/* No. Telepon dan Alamat */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      No. Telepon Wali
                    </label>
                    <input
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => handleChange("guardianPhone", e.target.value.replace(/\D/g, ""))}
                      placeholder="08xxxxxxxxxx"
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.guardianPhone ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    />
                    {errors.guardianPhone && (
                      <p className="text-xs text-red-500 mt-1">{errors.guardianPhone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Alamat Wali
                    </label>
                    <textarea
                      value={formData.guardianAddress}
                      onChange={(e) => handleChange("guardianAddress", e.target.value)}
                      rows={3}
                      placeholder="Masukkan alamat lengkap"
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.guardianAddress ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-none`}
                    />
                    {errors.guardianAddress && (
                      <p className="text-xs text-red-500 mt-1">{errors.guardianAddress}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Data Reservasi */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
                Data Reservasi
              </h2>
              <div className="space-y-4">
                {/* Jenis Pemeriksaan */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Jenis Pemeriksaan
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        handleChange("examinationType", "BPJS");
                      }}
                      className={`px-4 py-3 rounded-lg border-2 transition ${
                        formData.examinationType === "BPJS"
                          ? "border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      BPJS
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleChange("examinationType", "Umum");
                        handleChange("bpjsNumber", ""); // Clear BPJS number if switching to Umum
                      }}
                      className={`px-4 py-3 rounded-lg border-2 transition ${
                        formData.examinationType === "Umum"
                          ? "border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      Umum
                    </button>
                  </div>
                  {errors.examinationType && (
                    <p className="text-xs text-red-500 mt-1">{errors.examinationType}</p>
                  )}
                </div>

                {/* Nomor BPJS (jika BPJS dipilih) */}
                {formData.examinationType === "BPJS" && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Nomor BPJS
                    </label>
                    <input
                      type="text"
                      value={formData.bpjsNumber}
                      onChange={(e) => handleChange("bpjsNumber", e.target.value.replace(/\D/g, ""))}
                      placeholder="13 digit nomor BPJS"
                      maxLength={13}
                      className={`w-full px-4 py-3 rounded-lg border-2 ${
                        errors.bpjsNumber ? "border-red-300" : "border-slate-200"
                      } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
                    />
                    {errors.bpjsNumber && (
                      <p className="text-xs text-red-500 mt-1">{errors.bpjsNumber}</p>
                    )}
                  </div>
                )}

                {/* Tanggal Konsultasi */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Tanggal Konsultasi
                  </label>
                    <div className="grid grid-cols-7 gap-2">
                      {availableDates.map(({ date, dayName, dayNumber }) => {
                        const isSelected = formData.consultationDate === date;
                        const isToday = date === new Date().toISOString().split("T")[0];
                        return (
                          <button
                            key={date}
                            type="button"
                            onClick={() => {
                              handleChange("consultationDate", date);
                              handleChange("consultationTime", ""); // Reset time when date changes
                            }}
                            className={`p-3 rounded-lg border-2 transition ${
                              isSelected
                                ? "border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                            } ${errors.consultationDate ? "border-red-300" : ""}`}
                          >
                            <div className="text-xs text-slate-500 mb-1">{dayName.substring(0, 3)}</div>
                            <div className={`text-base font-semibold ${isToday ? "text-[#2563EB]" : ""}`}>
                              {dayNumber}
                            </div>
                            {isToday && (
                              <div className="text-[10px] text-[#2563EB] font-medium mt-1">
                                Hari Ini
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  {errors.consultationDate && (
                    <p className="text-xs text-red-500 mt-2">{errors.consultationDate}</p>
                  )}
                </div>

                {/* Waktu Konsultasi */}
                {formData.consultationDate && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Waktu Konsultasi
                    </label>
                    
                    {/* Sesi 1 - Pagi */}
                    <div className="mb-6">
                      <div className="mb-3">
                        <h3 className="text-sm font-semibold text-slate-700">Sesi 1 (Pagi)</h3>
                        <p className="text-xs text-slate-500">08.00 - 11.00</p>
                      </div>
                      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                        {morningSlots.map((time: string) => {
                          const isSelected = formData.consultationTime === time;
                          const isBooked = isTimeBooked(formData.consultationDate, time);
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => {
                                if (!isBooked) {
                                  handleChange("consultationTime", time);
                                }
                              }}
                              disabled={isBooked}
                              className={`px-3 py-2.5 rounded-lg border-2 transition text-center ${
                                isBooked
                                  ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                                  : isSelected
                                  ? "border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                              } ${errors.consultationTime ? "border-red-300" : ""}`}
                            >
                              <span className="text-sm font-medium">{time}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sesi 2 - Siang */}
                    <div>
                      <div className="mb-3">
                        <h3 className="text-sm font-semibold text-slate-700">Sesi 2 (Siang)</h3>
                        <p className="text-xs text-slate-500">13.00 - 17.00</p>
                      </div>
                      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                        {afternoonSlots.map((time: string) => {
                          const isSelected = formData.consultationTime === time;
                          const isBooked = isTimeBooked(formData.consultationDate, time);
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => {
                                if (!isBooked) {
                                  handleChange("consultationTime", time);
                                }
                              }}
                              disabled={isBooked}
                              className={`px-3 py-2.5 rounded-lg border-2 transition text-center ${
                                isBooked
                                  ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
                                  : isSelected
                                  ? "border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                              } ${errors.consultationTime ? "border-red-300" : ""}`}
                            >
                              <span className="text-sm font-medium">{time}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {errors.consultationTime && (
                      <p className="text-xs text-red-500 mt-2">{errors.consultationTime}</p>
                    )}
                  </div>
                )}

                {/* Keluhan */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Keluhan
                  </label>
                  <textarea
                    value={formData.complaint}
                    onChange={(e) => handleChange("complaint", e.target.value)}
                    rows={4}
                    placeholder="Jelaskan keluhan atau gejala yang dialami..."
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.complaint ? "border-red-300" : "border-slate-200"
                    } focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-none`}
                  />
                  {errors.complaint && (
                    <p className="text-xs text-red-500 mt-1">{errors.complaint}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 border border-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-lg hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#2563EB] text-white font-semibold py-3 px-6 rounded-lg hover:bg-[#1d4ed8] transition"
            >
              Buat Reservasi
            </button>
          </div>
        </form>

        {/* Modal Konfirmasi */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  Konfirmasi Reservasi
                </h3>
                <p className="text-sm text-slate-600">
                  Apakah Anda yakin ingin membuat reservasi dengan detail berikut?
                </p>
              </div>

              {/* Detail Reservasi */}
              <div className="bg-slate-50 rounded-lg p-4 mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Dokter:</span>
                  <span className="font-semibold text-slate-900">{doctor.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Poli:</span>
                  <span className="font-semibold text-slate-900">{doctor.poli}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tanggal:</span>
                  <span className="font-semibold text-slate-900">
                    {(() => {
                      const date = new Date(formData.consultationDate + "T00:00:00");
                      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
                      const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
                      return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Waktu:</span>
                  <span className="font-semibold text-slate-900">{formData.consultationTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pasien:</span>
                  <span className="font-semibold text-slate-900">{formData.patientName || '-'}</span>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 px-4 py-2.5 border-2 border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="flex-1 px-4 py-2.5 bg-[#2563EB] text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                >
                  Konfirmasi
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ============= HALAMAN HASIL PENCARIAN =============

interface DoctorResultsPageProps {
  complaint: string;
  recommendedPoli: Poli | null;
  doctors: Doctor[];
  resultsTab: "today" | "all";
  setResultsTab: (tab: "today" | "all") => void;
  onBack: () => void;
  onSearchAgain: (newComplaint: string) => void;
  onDoctorClick: (doctorId: number) => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onReservationClick: (doctorId: number) => void;
}

function DoctorResultsPage({
  complaint,
  recommendedPoli,
  doctors,
  resultsTab,
  setResultsTab,
  onBack,
  onSearchAgain,
  onDoctorClick,
  onLoginClick,
  onRegisterClick,
  onReservationClick,
}: DoctorResultsPageProps) {
  const [searchInput, setSearchInput] = useState(complaint);

  const handleSearch = () => {
    onSearchAgain(searchInput);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* HEADER */}
      <header className="w-full bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-slate-600 hover:text-slate-900 mr-2"
            >
              ← Kembali
            </button>
            <Logo />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center mb-6">
          <div className="flex-1">
            <input
              type="text"
              className="w-full border border-slate-200 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
            />
          </div>
          <button
            onClick={handleSearch}
            className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-sm font-semibold px-6 py-2.5 rounded-md shadow-[0_10px_30px_rgba(37,99,235,0.35)] transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Cari Dokter
          </button>
        </div>

        {/* Indikator Hasil yang Sesuai */}
        {recommendedPoli && (
          <div className="flex items-center gap-2 text-xs text-slate-600 mb-4">
            <svg className="w-4 h-4 text-[#2563EB]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
              <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
            </svg>
            <span>Hasil yang sesuai</span>
            <span className="text-[#2563EB] font-medium">
              '{recommendedPoli}'
            </span>
          </div>
        )}

        {/* Breadcrumb */}
        <div className="text-[11px] text-slate-400 mb-3">
          <button
            onClick={onBack}
            className="hover:text-slate-600 transition cursor-pointer"
          >
            Beranda
          </button>
          <span className="mx-1">/</span>
          <span className="text-slate-500">Jadwal Dokter</span>
        </div>

        {/* Tab Tersedia Hari Ini / Semua Jadwal */}
        <div className="flex items-center gap-6 text-sm mb-4 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setResultsTab("today")}
            className={`pb-1 ${
              resultsTab === "today"
                ? "text-[#2563EB] font-semibold border-b-2 border-[#2563EB]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Tersedia Hari Ini
          </button>
          <button
            type="button"
            onClick={() => setResultsTab("all")}
            className={`pb-1 ${
              resultsTab === "all"
                ? "text-[#2563EB] font-semibold border-b-2 border-[#2563EB]"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Semua Jadwal
          </button>
        </div>

        {/* Judul Section */}
        <h1 className="text-[24px] md:text-[28px] leading-[32px] font-semibold text-slate-900 mb-5">
          {resultsTab === "today"
            ? "Dokter Tersedia Hari Ini"
            : "Jadwal Mingguan Dokter"}
        </h1>

        {/* List Dokter */}
        {doctors.length === 0 ? (
          <div className="border border-slate-200 rounded-2xl px-6 py-10 text-sm text-slate-500 text-center">
            Tidak ada dokter yang sesuai dengan keluhan Anda.
          </div>
        ) : resultsTab === "today" ? (
          <div className="grid gap-5 md:grid-cols-2">
            {doctors.map((doctor) => (
              <DoctorResultCard
                key={doctor.id}
                doctor={doctor}
                onDetailClick={() => onDoctorClick(doctor.id)}
                onReservationClick={() => onReservationClick(doctor.id)}
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-5">
            {doctors.map((doctor) => (
              <DoctorWeeklyScheduleCard
                key={doctor.id}
                doctor={doctor}
                onDetailClick={() => onDoctorClick(doctor.id)}
                onReservationClick={() => onReservationClick(doctor.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
    );
  }

  // Default return (seharusnya tidak pernah tercapai karena semua kondisi sudah di-handle)
  return null;
}

export default App;

// ============= KOMPONEN CARD DOKTER =============

interface DoctorCardProps {
  doctor: Doctor;
  onDetailClick?: () => void;
  onReservationClick?: (doctorId: number) => void;
}

function DoctorCard({ doctor, onDetailClick, onReservationClick }: DoctorCardProps) {
  // Tentukan label "Senior" berdasarkan pengalaman (> 5 tahun)
  const isSenior = doctor.yearsOfExperience && doctor.yearsOfExperience > 5;
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-5 flex gap-4">
      <div className="flex-shrink-0">
        <div className="w-24 h-24 rounded-lg overflow-hidden bg-slate-100">
          <img
            src={doctor.photoUrl}
            alt={doctor.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between">
          <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-base font-semibold text-slate-900">
              {doctor.name}
            </h3>
            {isSenior && (
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full whitespace-nowrap">
                Senior
              </span>
            )}
          </div>
          <div className="mb-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
              {doctor.poli}
            </span>
          </div>
          {doctor.yearsOfExperience && (
            <p className="text-xs text-slate-500 mb-3">
              Pengalaman {doctor.yearsOfExperience} tahun
            </p>
          )}
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-700 mb-1">
              Jadwal Hari Ini
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {doctor.todaySlots[0]}
              {doctor.todaySlots[1] && (
                <>
              <br />
                  {doctor.todaySlots[1]}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onDetailClick}
            className="flex-1 border border-[#2563EB] text-[#2563EB] text-xs font-medium rounded-md px-4 py-2 hover:bg-blue-50 transition"
          >
            Detail
          </button>
          <button 
            onClick={() => {
              if (onReservationClick) {
                onReservationClick(doctor.id);
              }
            }}
            className="flex-1 bg-[#2563EB] text-white text-xs font-medium rounded-md px-4 py-2 hover:bg-[#1d4ed8] transition flex items-center justify-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Janji Temu
          </button>
        </div>
      </div>
    </div>
  );
}

// ============= KOMPONEN CARD HASIL PENCARIAN =============

interface DoctorResultCardProps {
  doctor: Doctor;
  onDetailClick?: () => void;
  onReservationClick?: () => void;
}

function DoctorResultCard({ doctor, onDetailClick, onReservationClick }: DoctorResultCardProps) {
  // Tentukan label "Senior" berdasarkan pengalaman (> 5 tahun)
  const isSenior = doctor.yearsOfExperience && doctor.yearsOfExperience > 5;
  
  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-5 flex gap-4">
      {/* FOTO */}
      <div className="flex-shrink-0">
        <div className="w-24 h-24 rounded-lg overflow-hidden bg-slate-100">
          <img
            src={doctor.photoUrl}
            alt={doctor.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* INFO */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h2 className="text-base font-semibold text-slate-900">
              {doctor.name}
            </h2>
            {isSenior && (
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full whitespace-nowrap">
                Senior
              </span>
            )}
          </div>
          <div className="mb-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
              {doctor.poli}
            </span>
          </div>
          {doctor.yearsOfExperience && (
            <p className="text-xs text-slate-500 mb-3">
              Pengalaman {doctor.yearsOfExperience} tahun
            </p>
          )}
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-700 mb-1">
              Jadwal Hari Ini
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {doctor.todaySlots[0]}
              {doctor.todaySlots[1] && (
                <>
              <br />
              {doctor.todaySlots[1]}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onDetailClick}
            className="flex-1 border border-[#2563EB] text-[#2563EB] text-xs font-medium rounded-md px-4 py-2 bg-white hover:bg-blue-50 transition"
          >
            Detail
          </button>
          <button 
            onClick={() => {
              if (onReservationClick) {
                onReservationClick();
              }
            }}
            className="flex-1 bg-[#2563EB] text-white text-xs font-medium rounded-md px-4 py-2 hover:bg-[#1d4ed8] transition"
          >
            Janji Temu
          </button>
        </div>
      </div>
    </article>
  );
}

// ============= KOMPONEN CARD JADWAL MINGGUAN =============

interface DoctorWeeklyScheduleCardProps {
  doctor: Doctor;
  onDetailClick?: () => void;
  onReservationClick?: () => void;
}

function DoctorWeeklyScheduleCard({
  doctor,
  onDetailClick,
  onReservationClick,
}: DoctorWeeklyScheduleCardProps) {
  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  // Tentukan label "Senior" berdasarkan pengalaman (> 5 tahun)
  const isSenior = doctor.yearsOfExperience && doctor.yearsOfExperience > 5;

  // Get maksimal 2 slot pertama untuk setiap hari
  const getLimitedSlots = () => {
    const maxRows = 2; // Maksimal 2 sesi per hari
    const rows: string[][] = [];
    
    // Inisialisasi 2 baris
    for (let i = 0; i < maxRows; i++) {
      rows.push(new Array(days.length).fill(""));
    }
    
    // Untuk setiap hari, ambil maksimal 2 slot pertama dan masukkan ke baris yang sesuai
    days.forEach((day, dayIdx) => {
      const slots = doctor.weeklySchedule[day as keyof typeof doctor.weeklySchedule];
      if (slots && slots.length > 0) {
        // Ambil maksimal 2 slot pertama
        const limitedSlots = slots.slice(0, maxRows);
        limitedSlots.forEach((slot, slotIdx) => {
          if (rows[slotIdx] && rows[slotIdx][dayIdx] !== undefined) {
            rows[slotIdx][dayIdx] = slot;
          }
        });
      }
    });
    
    return rows;
  };

  const scheduleRows = getLimitedSlots();

  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-sm px-6 py-6">
      <div className="flex gap-5 mb-5">
        {/* FOTO */}
        <div className="flex-shrink-0">
          <div className="w-28 h-28 rounded-lg overflow-hidden bg-slate-100">
            <img
              src={doctor.photoUrl}
              alt={doctor.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* INFO DOKTER */}
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h2 className="text-base font-semibold text-slate-900">
              {doctor.name}
            </h2>
            {isSenior && (
              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full whitespace-nowrap">
                Senior
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 mb-2">
            {doctor.poli}
          </p>
          {doctor.yearsOfExperience && (
            <p className="text-xs text-slate-500 mb-2">
              Pengalaman {doctor.yearsOfExperience} tahun
            </p>
          )}
          <p className="text-sm text-[#2563EB] font-semibold mb-4">
            Jadwal Praktik
          </p>

          {/* Tabel Jadwal Mingguan */}
          <div className="overflow-x-auto mb-5">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {days.map((day) => (
                    <th
                      key={day}
                      className="bg-[#E5EEFF] text-slate-900 text-xs font-semibold py-2.5 px-3 text-center border border-slate-200"
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scheduleRows.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    {row.map((slot, dayIdx) => (
                      <td
                        key={days[dayIdx]}
                        className="py-3 px-3 text-xs text-slate-700 text-center border border-slate-200 bg-white"
                      >
                        {slot || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
        </div>

          {/* Tombol Aksi */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={onDetailClick}
              className="border border-[#2563EB] text-[#2563EB] text-xs font-medium rounded-md px-5 py-2 bg-white hover:bg-blue-50 transition"
            >
            Detail
          </button>
            <button 
              onClick={() => {
                if (onReservationClick) {
                  onReservationClick();
                }
              }}
              className="bg-[#2563EB] text-white text-xs font-medium rounded-md px-5 py-2 hover:bg-[#1d4ed8] transition"
            >
            Janji Temu
          </button>
        </div>
      </div>
    </div>
    </article>
  );
}
