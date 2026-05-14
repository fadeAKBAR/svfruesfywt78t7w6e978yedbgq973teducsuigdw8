import { Question, RiasecKey, TalentKey } from './types';

export const RIASEC_CATEGORIES: Record<RiasecKey, { title: string; description: string; color: string }> = {
  R: {
    title: 'Realistic',
    description: 'Menyukai aktivitas praktis, mekanis, dan bekerja dengan benda-benda nyata seperti mesin, peralatan, atau tanaman.',
    color: '#3B82F6', // Blue
  },
  I: {
    title: 'Investigative',
    description: 'Menyukai aktivitas observasi, pembelajaran, penyelidikan, dan analisis masalah untuk menemukan fakta.',
    color: '#10B981', // Green
  },
  A: {
    title: 'Artistic',
    description: 'Menyukai aktivitas ekspresif, kreatif, bebas, dan tidak terstruktur seperti seni, musik, dan menulis.',
    color: '#F59E0B', // Amber
  },
  S: {
    title: 'Social',
    description: 'Menyukai aktivitas membantu, mengajar, menyembuhkan, dan berkomunikasi dengan orang lain.',
    color: '#EF4444', // Red
  },
  E: {
    title: 'Enterprising',
    description: 'Menyukai aktivitas mempengaruhi, memimpin, dan mengelola orang lain untuk mencapai tujuan ekonomi atau organisasi.',
    color: '#8B5CF6', // Purple
  },
  C: {
    title: 'Conventional',
    description: 'Menyukai aktivitas terstruktur, teratur, pengolahan data, dan mengikuti prosedur yang jelas.',
    color: '#6B7280', // Gray
  },
};

export const TALENT_CATEGORIES: Record<TalentKey, { title: string; description: string }> = {
  'Linguistik': { title: 'Linguistik', description: 'Kemampuan menggunakan kata-kata secara efektif, baik lisan maupun tulisan.' },
  'Logika-Matematis': { title: 'Logika-Matematis', description: 'Kemampuan dalam penalaran, logika, dan bekerja dengan angka atau pola.' },
  'Spasial-Visual': { title: 'Spasial-Visual', description: 'Kemampuan membayangkan dan memahami objek dalam ruang secara visual.' },
  'Kinestetik': { title: 'Kinestetik', description: 'Kemampuan menggunakan seluruh tubuh atau anggota tubuh untuk mengekspresikan ide dan perasaan.' },
  'Musikal': { title: 'Musikal', description: 'Kemampuan memahami, menciptakan, dan mengekspresikan bentuk-bentuk musik.' },
  'Interpersonal': { title: 'Interpersonal', description: 'Kemampuan memahami dan berinteraksi dengan orang lain secara efektif.' },
  'Intrapersonal': { title: 'Intrapersonal', description: 'Kemampuan memahami diri sendiri, keinginan, dan tujuan hidup.' },
  'Naturalis': { title: 'Naturalis', description: 'Kemampuan mengenali, membedakan, dan mengkategorikan fitur-fitur di alam.' },
};

export const QUESTIONS: Question[] = [
  // Realistic (R) - 10 questions
  { id: 'r1', text: 'Saya suka memperbaiki alat-alat listrik di rumah.', category: 'R', talent: 'Kinestetik' },
  { id: 'r2', text: 'Saya tertarik dengan bagaimana mesin mobil bekerja.', category: 'R', talent: 'Logika-Matematis' },
  { id: 'r3', text: 'Saya senang membuat benda-benda dari kayu atau logam.', category: 'R', talent: 'Kinestetik' },
  { id: 'r4', text: 'Saya suka melakukan pekerjaan yang melibatkan kekuatan fisik.', category: 'R', talent: 'Kinestetik' },
  { id: 'r5', text: 'Saya senang berkebun atau membudidayakan tanaman.', category: 'R', talent: 'Naturalis' },
  { id: 'r6', text: 'Saya lebih suka bekerja dengan alat daripada dengan orang.', category: 'R', talent: 'Intrapersonal' },
  { id: 'r7', text: 'Saya senang memasang instalasi listrik atau perangkat keras komputer.', category: 'R', talent: 'Kinestetik' },
  { id: 'r8', text: 'Saya suka merakit peralatan elektronik atau komponen mesin.', category: 'R', talent: 'Kinestetik' },
  { id: 'r9', text: 'Saya tertarik belajar mengoperasikan alat berat atau mesin industri.', category: 'R', talent: 'Kinestetik' },
  { id: 'r10', text: 'Saya senang melakukan pemeliharaan rutin pada perangkat teknologi.', category: 'R', talent: 'Logika-Matematis' },
  
  // Investigative (I) - 10 questions
  { id: 'i1', text: 'Saya senang membaca artikel atau buku tentang sains.', category: 'I', talent: 'Linguistik' },
  { id: 'i2', text: 'Saya suka melakukan percobaan di laboratorium.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i3', text: 'Saya senang menyelesaikan masalah matematika yang rumit.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i4', text: 'Saya suka mempelajari teori-teori tentang alam semesta.', category: 'I', talent: 'Intrapersonal' },
  { id: 'i5', text: 'Saya senang menganalisis data untuk menemukan pola.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i6', text: 'Saya suka mencari tahu mengapa sesuatu terjadi secara ilmiah.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i7', text: 'Saya tertarik belajar bahasa pemrograman untuk memecahkan logika.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i8', text: 'Saya senang menyelidiki kerusakan sistem untuk mencari solusinya.', category: 'I', talent: 'Logika-Matematis' },
  { id: 'i9', text: 'Saya suka mengobservasi fenomena alam dan mendokumentasikannya.', category: 'I', talent: 'Naturalis' },
  { id: 'i10', text: 'Saya senang melakukan riset mendalam tentang suatu topik baru.', category: 'I', talent: 'Linguistik' },

  // Artistic (A) - 10 questions
  { id: 'a1', text: 'Saya senang membuat lukisan atau sketsa gambar.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a2', text: 'Saya suka menulis cerita pendek, puisi, atau essai.', category: 'A', talent: 'Linguistik' },
  { id: 'a3', text: 'Saya senang bermain alat musik atau bernyanyi.', category: 'A', talent: 'Musikal' },
  { id: 'a4', text: 'Saya suka merancang dekorasi ruangan atau pakaian.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a5', text: 'Saya senang mengekspresikan ide melalui seni kreatif.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a6', text: 'Saya suka menonton pertunjukan teater atau drama.', category: 'A', talent: 'Interpersonal' },
  { id: 'a7', text: 'Saya tertarik membuat desain grafis menggunakan aplikasi komputer.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a8', text: 'Saya senang membuat konten video kreatif untuk media sosial.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a9', text: 'Saya suka mencoba teknik fotografi yang berbeda-beda.', category: 'A', talent: 'Spasial-Visual' },
  { id: 'a10', text: 'Saya senang bereksperimen dengan kombinasi warna dan bentuk.', category: 'A', talent: 'Spasial-Visual' },

  // Social (S) - 10 questions
  { id: 's1', text: 'Saya senang membantu teman yang sedang dalam kesulitan.', category: 'S', talent: 'Interpersonal' },
  { id: 's2', text: 'Saya suka menjelaskan sesuatu kepada orang lain agar mereka mengerti.', category: 'S', talent: 'Interpersonal' },
  { id: 's3', text: 'Saya senang menjadi relawan dalam kegiatan sosial.', category: 'S', talent: 'Interpersonal' },
  { id: 's4', text: 'Saya suka mendengarkan curhatan atau masalah orang lain.', category: 'S', talent: 'Interpersonal' },
  { id: 's5', text: 'Saya senang bekerja dalam tim untuk membantu masyarakat.', category: 'S', talent: 'Interpersonal' },
  { id: 's6', text: 'Saya merasa puas jika bisa mengajar keterampilan baru pada orang lain.', category: 'S', talent: 'Interpersonal' },
  { id: 's7', text: 'Saya senang mengatur kegiatan silaturahmi atau pertemuan sosial.', category: 'S', talent: 'Interpersonal' },
  { id: 's8', text: 'Saya suka bekerja dengan anak-anak atau lansia.', category: 'S', talent: 'Interpersonal' },
  { id: 's9', text: 'Saya senang memberikan saran karir kepada teman seumur saya.', category: 'S', talent: 'Interpersonal' },
  { id: 's10', text: 'Saya tertarik mempelajari psikologi perilaku manusia.', category: 'S', talent: 'Intrapersonal' },

  // Enterprising (E) - 10 questions
  { id: 'e1', text: 'Saya senang meyakinkan orang lain untuk mengikuti ide saya.', category: 'E', talent: 'Interpersonal' },
  { id: 'e2', text: 'Saya suka memimpin sebuah kelompok atau organisasi.', category: 'E', talent: 'Interpersonal' },
  { id: 'e3', text: 'Saya tertarik untuk memulai bisnis sendiri.', category: 'E', talent: 'Intrapersonal' },
  { id: 'e4', text: 'Saya senang bernegosiasi untuk mendapatkan hasil terbaik.', category: 'E', talent: 'Interpersonal' },
  { id: 'e5', text: 'Saya suka berbicara di depan umum untuk memotivasi orang.', category: 'E', talent: 'Linguistik' },
  { id: 'e6', text: 'Saya senang mengambil risiko untuk mencapai target besar.', category: 'E', talent: 'Intrapersonal' },
  { id: 'e7', text: 'Saya senang mempromosikan produk atau jasa kepada orang lain.', category: 'E', talent: 'Interpersonal' },
  { id: 'e8', text: 'Saya suka merencanakan strategi untuk memenangkan kompetisi.', category: 'E', talent: 'Logika-Matematis' },
  { id: 'e9', text: 'Saya senang berinteraksi dengan banyak orang baru untuk berjejaring.', category: 'E', talent: 'Interpersonal' },
  { id: 'e10', text: 'Saya tertarik belajar manajemen bisnis dan ekonomi.', category: 'E', talent: 'Logika-Matematis' },

  // Conventional (C) - 10 questions
  { id: 'c1', text: 'Saya senang merapikan data atau dokumen secara teratur.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c2', text: 'Saya suka mengikuti aturan dan prosedur yang sudah ditetapkan.', category: 'C', talent: 'Intrapersonal' },
  { id: 'c3', text: 'Saya senang bekerja dengan angka dan laporan keuangan.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c4', text: 'Saya suka merencanakan jadwal kegiatan secara mendetail.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c5', text: 'Saya senang melakukan tugas administrasi yang teliti.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c6', text: 'Saya lebih suka bekerja dalam lingkungan yang terstruktur.', category: 'C', talent: 'Intrapersonal' },
  { id: 'c7', text: 'Saya senang merekapitulasi inventaris atau stok barang.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c8', text: 'Saya suka mengarsipkan surat-surat atau dokumen penting.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c9', text: 'Saya senang memastikan data yang saya input 100% akurat.', category: 'C', talent: 'Logika-Matematis' },
  { id: 'c10', text: 'Saya merasa nyaman mengikuti instruksi kerja yang spesifik.', category: 'C', talent: 'Intrapersonal' },
];

export const EKSKUL_OPTIONS = [
  'PRAMUKA', 'PMR', 'PKS', 'PASKIB', 'KORPAL', 'ROHIS', 
  'ENGLISH CORNER', 'PIK-R', 'OLAH RAGA', 'SENI', 'KIR', 'PANDU DIGITAL'
];

export const MAJORS = [
  { 
    id: 'TJKT', 
    name: 'Teknik Jaringan Komputer dan Telekomunikasi (TJKT)', 
    riasec: ['R', 'I', 'C'],
    description: 'Sangat cocok bagi Anda yang suka memecahkan masalah teknis jaringan dan sistem digital.'
  },
  { 
    id: 'TITL', 
    name: 'Teknik Instalasi Tenaga Listrik (TITL)', 
    riasec: ['R', 'C', 'I'],
    description: 'Cocok bagi Anda yang menyukai ketelitian dalam merancang dan memasang sistem kelistrikan.'
  },
  { 
    id: 'TPTUP', 
    name: 'Teknik Pendingin Tata Udara dan Pemanasan (TPTUP)', 
    riasec: ['R', 'I', 'C'],
    description: 'Pilihan tepat bagi yang mahir dalam mengoperasikan dan merawat mesin tata udara industri.'
  },
  { 
    id: 'DKV', 
    name: 'Desain Komunikasi Visual (DKV)', 
    riasec: ['A', 'E', 'I'],
    description: 'Wadah bagi Anda yang kreatif dalam menyampaikan pesan melalui media visual dan digital.'
  },
];

export const ACCESS_TOKEN = 'SKAGA';
export const ADMIN_PASSWORD = 'Liliriaja';

export const APP_CONFIG = {
  schoolName: 'SMKN 3 SOPPENG',
  schoolLogo: 'https://smkn3soppeng.sch.id/media_library/images/355dfdca525613f8b5e873ec18c6a658.png',
  teachers: [
    { name: 'Satriani, S.Pd.', nip: '197604102006042034' },
    { name: 'Suria, S.Pd.', nip: '197203282000122002' }
  ],
  title: 'Tes Bakat dan Minat',
  footer: 'Develop by @aafadea',
};
