import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardCheck, 
  Send, 
  LayoutDashboard, 
  User, 
  ArrowRight, 
  ShieldCheck,
  CheckCircle2,
  XCircle,
  BarChart3,
  Download,
  LogOut,
  ChevronRight,
  School,
  MapPin,
  IdCard,
  Target
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { 
  RIASEC_CATEGORIES, 
  TALENT_CATEGORIES,
  QUESTIONS, 
  EKSKUL_OPTIONS, 
  MAJORS, 
  ACCESS_TOKEN, 
  ADMIN_PASSWORD,
  APP_CONFIG
} from './constants';
import { AppState, RiasecKey, StudentData, TalentKey } from './types';

// Simple utility for joining class names
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// Google Sheets Web App URL
const SPREADSHEET_URL = 'https://script.google.com/macros/s/AKfycbwPN8JAkQTFTSLZSy-d6iNSQvm16Cr9DT_gdLWGy0zt7taaeJ_JrFoOZWfbyHuI8FId/exec';

export default function App() {
  const [state, setState] = React.useState<AppState>({
    step: 'landing',
    studentData: {
      nama: '',
      nisn: '',
      asalSekolah: '',
      alamat: '',
      ekskul: []
    },
    answers: {},
    adminAuthenticated: false
  });

  const [tokenInput, setTokenInput] = React.useState('');
  const [tokenError, setTokenError] = React.useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [adminPasswordInput, setAdminPasswordInput] = React.useState('');
  const [adminError, setAdminError] = React.useState('');
  const [allSubmissions, setAllSubmissions] = React.useState<StudentData[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  // --- Handlers ---

  const handleStart = () => setState(prev => ({ ...prev, step: 'token' }));

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.toUpperCase() === ACCESS_TOKEN) {
      setState(prev => ({ ...prev, step: 'biodata' }));
    } else {
      setTokenError('Token tidak valid. Silakan coba lagi.');
    }
  };

  const handleBiodataSubmit = (data: typeof state.studentData) => {
    setState(prev => ({ ...prev, studentData: data, step: 'test' }));
  };

  const [customSpreadsheetUrl, setCustomSpreadsheetUrl] = React.useState(() => localStorage.getItem('skaga_spreadsheet_url') || SPREADSHEET_URL);

  const handleAnswer = (questionId: string, answer: boolean) => {
    const newAnswers = { ...state.answers, [questionId]: answer };
    setState(prev => ({ ...prev, answers: newAnswers }));

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finalizeResults(newAnswers);
    }
  };

  const finalizeResults = async (finalAnswers: Record<string, boolean>) => {
    setIsLoading(true);
    
    // Calculate RIASEC results
    const results: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    // Calculate Talent results
    const talents: Record<TalentKey, number> = {
      'Linguistik': 0, 'Logika-Matematis': 0, 'Spasial-Visual': 0, 'Kinestetik': 0,
      'Musikal': 0, 'Interpersonal': 0, 'Intrapersonal': 0, 'Naturalis': 0
    };

    QUESTIONS.forEach(q => {
      if (finalAnswers[q.id] === true) {
        results[q.category]++;
        if (q.talent) {
          talents[q.talent]++;
        }
      }
    });

    // Top 3 Talents
    const topTalents = (Object.entries(talents) as [TalentKey, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key]) => key);

    // Calculate Recommendation Score
    const recommendations = MAJORS.map(major => {
      const score = major.riasec.reduce((sum, r, index) => {
        const weight = 3 - index; 
        return sum + (results[r as RiasecKey] || 0) * weight;
      }, 0);
      return { ...major, matchScore: score };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4)
    .map(m => m.name);

    const studentData: StudentData = {
      ...state.studentData,
      results,
      talents,
      topTalents,
      recommendations,
      timestamp: new Date().toLocaleString('id-ID')
    };

    // Send to Google Sheets
    const targetUrl = localStorage.getItem('skaga_spreadsheet_url') || SPREADSHEET_URL;
    if (targetUrl) {
      try {
        await fetch(targetUrl, {
          method: 'POST',
          mode: 'no-cors', // Common for Apps Script
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData)
        });
      } catch (err) {
        console.error('Failed to send data to Spreadsheet:', err);
      }
    } else {
      console.warn('Spreadsheet URL not set. Data saved locally only.');
      // Persist locally for demo
    }
    
    // Always persist locally as well for admin view
    const saved = localStorage.getItem('skaga_submissions');
    const current = saved ? JSON.parse(saved) : [];
    localStorage.setItem('skaga_submissions', JSON.stringify([...current, studentData]));

    setState(prev => ({ ...prev, step: 'results' }));
    setIsLoading(false);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === ADMIN_PASSWORD) {
      setState(prev => ({ ...prev, adminAuthenticated: true, step: 'admin' }));
      // Load from localStorage for demo if no backend
      const saved = localStorage.getItem('skaga_submissions');
      if (saved) {
        setAllSubmissions(JSON.parse(saved));
      } else {
        setAllSubmissions(mockSubmissions());
      }
    } else {
      setAdminError('Password salah.');
    }
  };

  const mockSubmissions = (): StudentData[] => [
    {
      nama: 'Budi Santoso',
      nisn: '1234567890',
      asalSekolah: 'SMPN 1 Soppeng',
      alamat: 'Jl. Raya No. 1',
      ekskul: ['PRAMUKA', 'PKS'],
      results: { R: 4, I: 2, A: 1, S: 0, E: 3, C: 5 },
      talents: {
        'Linguistik': 2, 'Logika-Matematis': 5, 'Spasial-Visual': 3, 'Kinestetik': 4,
        'Musikal': 1, 'Interpersonal': 2, 'Intrapersonal': 3, 'Naturalis': 2
      },
      topTalents: ['Logika-Matematis', 'Kinestetik', 'Spasial-Visual'],
      recommendations: ['Teknik Jaringan Komputer dan Telekomunikasi (TJKT)', 'Teknik Instalasi Tenaga Listrik (TITL)'],
      timestamp: '2024-05-14 10:00'
    },
    {
      nama: 'Siti Aminah',
      nisn: '0987654321',
      asalSekolah: 'SMPN 2 Soppeng',
      alamat: 'Jl. Melati No. 5',
      ekskul: ['ROHIS', 'SENI'],
      results: { R: 1, I: 5, A: 4, S: 3, E: 2, C: 0 },
      talents: {
        'Linguistik': 5, 'Logika-Matematis': 4, 'Spasial-Visual': 5, 'Kinestetik': 2,
        'Musikal': 4, 'Interpersonal': 3, 'Intrapersonal': 4, 'Naturalis': 3
      },
      topTalents: ['Linguistik', 'Spasial-Visual', 'Musikal'],
      recommendations: ['Desain Komunikasi Visual (DKV)', 'Teknik Jaringan Komputer dan Telekomunikasi (TJKT)'],
      timestamp: '2024-05-14 11:30'
    }
  ];

  // --- Render Helpers ---

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-blue-100 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {APP_CONFIG.schoolLogo ? (
              <img src={APP_CONFIG.schoolLogo} alt="Logo" className="w-10 h-10 object-contain" />
            ) : (
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <School size={24} />
              </div>
            )}
            <div>
              <h1 className="font-bold text-lg text-blue-900 leading-tight">{APP_CONFIG.schoolName}</h1>
              <p className="text-xs text-blue-500 font-medium tracking-wide uppercase">{APP_CONFIG.title}</p>
            </div>
          </div>
          <button 
            onClick={() => setState(prev => ({ ...prev, step: 'admin' }))}
            className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
          >
            <LayoutDashboard size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 md:py-16">
        <AnimatePresence mode="wait">
          {state.step === 'landing' && (
            <LandingView onStart={handleStart} />
          )}

          {state.step === 'token' && (
            <TokenEntry 
              value={tokenInput} 
              onChange={setTokenInput} 
              onSubmit={handleTokenSubmit}
              error={tokenError}
            />
          )}

          {state.step === 'biodata' && (
            <BiodataForm onSubmit={handleBiodataSubmit} />
          )}

          {state.step === 'test' && (
            <TestWizard 
              currentIndex={currentQuestionIndex}
              onAnswer={handleAnswer}
              total={QUESTIONS.length}
            />
          )}

          {state.step === 'results' && (
            <ResultsView 
              data={(() => {
                const results: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
                const talents: Record<TalentKey, number> = {
                  'Linguistik': 0, 'Logika-Matematis': 0, 'Spasial-Visual': 0, 'Kinestetik': 0,
                  'Musikal': 0, 'Interpersonal': 0, 'Intrapersonal': 0, 'Naturalis': 0
                };
                Object.entries(state.answers).forEach(([id, ans]) => {
                  if (ans) {
                    const q = QUESTIONS.find(q => q.id === id);
                    if (q) {
                      results[q.category]++;
                      if (q.talent) talents[q.talent]++;
                    }
                  }
                });
                const topTalents = (Object.entries(talents) as [TalentKey, number][])
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([key]) => key);
                
                const recs = MAJORS.map(major => {
                  const score = major.riasec.reduce((sum, r, index) => {
                    const weight = 3 - index; 
                    return sum + (results[r as RiasecKey] || 0) * weight;
                  }, 0);
                  return { ...major, matchScore: score };
                })
                .sort((a, b) => b.matchScore - a.matchScore)
                .slice(0, 4)
                .map(m => m.name);

                return {
                  ...state.studentData,
                  results,
                  talents,
                  topTalents,
                  recommendations: recs,
                  timestamp: new Date().toLocaleString()
                };
              })()}
              onReset={() => window.location.reload()}
            />
          )}

          {state.step === 'admin' && !state.adminAuthenticated && (
            <AdminLogin 
              value={adminPasswordInput}
              onChange={setAdminPasswordInput}
              onSubmit={handleAdminLogin}
              error={adminError}
            />
          )}

          {state.step === 'admin' && state.adminAuthenticated && (
            <AdminDashboard 
              submissions={allSubmissions}
              onLogout={() => setState(prev => ({ ...prev, adminAuthenticated: false, step: 'landing' }))}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 px-4 text-center border-t border-slate-200 text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} {APP_CONFIG.schoolName}</p>
        <p className="mt-1 font-medium">{APP_CONFIG.footer}</p>
      </footer>
    </div>
  );
}

// --- View Components ---

function LandingView({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="text-center space-y-8"
    >
      <div className="space-y-4">
        {APP_CONFIG.schoolLogo && (
          <motion.img 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            src={APP_CONFIG.schoolLogo} 
            alt="Logo Sekolah" 
            className="w-24 h-24 mx-auto object-contain mb-4"
          />
        )}
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-sm font-semibold border border-blue-100">
          <Target size={16} className="mr-2" />
          Bimbingan Konseling (BK)
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          Ketahui <span className="text-blue-600">Bakat dan Minatmu</span>
        </h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Analisis kecerdasan majemuk dan tipe kepribadian Anda untuk mendapatkan rekomendasi jurusan yang paling sesuai dengan bakat alami dan minat karir Anda.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {APP_CONFIG.teachers.map((teacher) => (
            <span key={teacher.name} className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-200">
              BK: {teacher.name}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button 
          onClick={onStart}
          className="group w-full sm:w-auto px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 hover:scale-105"
        >
          Mulai Tes Sekarang
          <ArrowRight className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-8 border-t border-slate-100">
        {[
          { label: 'Cepat & Akurat', icon: <ClipboardCheck className="text-blue-500" /> },
          { label: 'Metode RIASEC', icon: <Target className="text-emerald-500" /> },
          { label: 'Rekomendasi Jurusan', icon: <Send className="text-amber-500" /> },
        ].map((item, idx) => (
          <div key={idx} className="flex flex-col items-center p-4 rounded-2xl bg-white border border-slate-100">
            <div className="mb-2">{item.icon}</div>
            <span className="text-sm font-semibold text-slate-700">{item.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function TokenEntry({ value, onChange, onSubmit, error }: { value: string, onChange: (v: string) => void, onSubmit: (e: React.FormEvent) => void, error: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mx-auto">
            <ShieldCheck size={32} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">Masukkan Token</h3>
          <p className="text-slate-500">Silakan masukkan kode akses untuk melanjutkan.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1">
            <input 
              autoFocus
              type="text" 
              placeholder="TOKEN PIN"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className={cn(
                "w-full px-5 py-4 bg-slate-50 border-2 rounded-2xl text-center text-xl font-bold tracking-widest focus:ring-4 focus:ring-blue-50 outline-none transition-all",
                error ? "border-red-200 text-red-600" : "border-slate-100 focus:border-blue-200"
              )}
            />
            {error && <p className="text-xs text-red-500 font-medium text-center">{error}</p>}
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
          >
            Lanjutkan
            <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function BiodataForm({ onSubmit }: { onSubmit: (data: AppState['studentData']) => void }) {
  const [data, setData] = React.useState<AppState['studentData']>({
    nama: '',
    nisn: '',
    asalSekolah: '',
    alamat: '',
    ekskul: []
  });

  const toggleEkskul = (name: string) => {
    setData(prev => ({
      ...prev,
      ekskul: prev.ekskul.includes(name) 
        ? prev.ekskul.filter(n => n !== name)
        : [...prev.ekskul, name]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (data.ekskul.length === 0) {
      alert('Silakan pilih minimal satu ekstrakurikuler.');
      return;
    }
    onSubmit(data);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">Biodata Calon Siswa</h3>
        <p className="text-slate-500">Lengkapi data diri Anda dengan benar untuk keperluan pendaftaran.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
              <User size={16} className="text-blue-500" /> Nama Lengkap
            </label>
            <input 
              required
              type="text" 
              placeholder="Masukkan nama sesuai ijazah"
              value={data.nama}
              onChange={(e) => setData({ ...data, nama: e.target.value })}
              className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
              <IdCard size={16} className="text-blue-500" /> NISN
            </label>
            <input 
              required
              type="text" 
              placeholder="10 digit NISN"
              value={data.nisn}
              onChange={(e) => setData({ ...data, nisn: e.target.value })}
              className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
              <School size={16} className="text-blue-500" /> Asal Sekolah
            </label>
            <input 
              required
              type="text" 
              placeholder="Contoh: SMPN 1 Liliriaja"
              value={data.asalSekolah}
              onChange={(e) => setData({ ...data, asalSekolah: e.target.value })}
              className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
              <MapPin size={16} className="text-blue-500" /> Alamat Lengkap
            </label>
            <textarea 
              required
              placeholder="Alamat tempat tinggal sekarang"
              value={data.alamat}
              onChange={(e) => setData({ ...data, alamat: e.target.value })}
              className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all min-h-[120px]"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center justify-between uppercase tracking-wider">
              Pilihan Ekstrakurikuler
              <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">Min. 1</span>
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {EKSKUL_OPTIONS.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleEkskul(opt)}
                  className={cn(
                    "p-3 rounded-xl text-left text-xs font-bold transition-all border outline-none",
                    data.ekskul.includes(opt)
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100"
                      : "bg-white border-slate-200 text-slate-600 hover:border-blue-200"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 mt-8 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 uppercase tracking-widest"
          >
            Mulai Tes RIASEC
            <ChevronRight size={20} />
          </button>
        </div>
      </form>
    </motion.div>
  );
}

function TestWizard({ currentIndex, onAnswer, total }: { currentIndex: number, onAnswer: (id: string, ans: boolean) => void, total: number }) {
  const current = QUESTIONS[currentIndex];
  const progress = ((currentIndex) / total) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-12"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm font-bold text-slate-400 uppercase tracking-widest">
          <span>Pertanyaan {currentIndex + 1} / {total}</span>
          <span className="text-blue-600">{Math.round(progress)}% Selesai</span>
        </div>
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-100">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-blue-600 rounded-full shadow-sm"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={current.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white p-12 rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-slate-100 text-center space-y-12 min-h-[400px] flex flex-col justify-center"
        >
          <div className="space-y-4">
            <span className="inline-block px-4 py-1 bg-slate-50 text-slate-400 rounded-full text-xs font-bold uppercase tracking-widest border border-slate-100">
              Minat & Karir
            </span>
            <h4 className="text-2xl md:text-3xl font-bold text-slate-800 leading-relaxed max-w-2xl mx-auto">
              "{current.text}"
            </h4>
          </div>

          <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto w-full">
            <button 
              onClick={() => onAnswer(current.id, true)}
              className="group py-6 rounded-3xl bg-emerald-50 border-2 border-emerald-100 flex flex-col items-center justify-center gap-2 hover:bg-emerald-600 hover:border-emerald-600 transition-all hover:scale-105 shadow-xl shadow-emerald-50 active:scale-95"
            >
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-emerald-500 group-hover:text-emerald-600 transition-colors shadow-sm">
                <CheckCircle2 size={32} />
              </div>
              <span className="font-extrabold text-emerald-800 group-hover:text-white transition-colors uppercase tracking-widest">YA</span>
            </button>

            <button 
              onClick={() => onAnswer(current.id, false)}
              className="group py-6 rounded-3xl bg-rose-50 border-2 border-rose-100 flex flex-col items-center justify-center gap-2 hover:bg-rose-600 hover:border-rose-600 transition-all hover:scale-105 shadow-xl shadow-rose-50 active:scale-95"
            >
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-rose-500 group-hover:text-rose-600 transition-colors shadow-sm">
                <XCircle size={32} />
              </div>
              <span className="font-extrabold text-rose-800 group-hover:text-white transition-colors uppercase tracking-widest">TIDAK</span>
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

function ResultsView({ data, onReset }: { data: StudentData, onReset: () => void }) {
  const chartData = Object.entries(data.results).map(([key, value]) => ({
    subject: RIASEC_CATEGORIES[key as RiasecKey].title,
    A: value,
    fullMark: 10,
    key: key as RiasecKey
  }));

  const dominantTypes = Object.entries(data.results)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key]) => key as RiasecKey);

  const recommendations = MAJORS.map(major => {
    const score = major.riasec.reduce((sum, r, index) => {
      // Weight the primary RIASEC codes more heavily
      const weight = 3 - index; 
      return sum + (data.results[r as RiasecKey] || 0) * weight;
    }, 0);
    return { ...major, matchScore: score };
  })
  .sort((a, b) => b.matchScore - a.matchScore)
  .slice(0, 4);

  const [isExporting, setIsExporting] = React.useState(false);

  const downloadPDF = async () => {
    try {
      setIsExporting(true);
      const content = document.getElementById('result-content');
      if (!content) throw new Error('Elemen konten tidak ditemukan');

      const canvas = await html2canvas(content, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const doc = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        doc.addPage();
        doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      doc.save(`Hasil_Tes_SMK3_SOPPENG_${data.nama}.pdf`);
    } catch (err) {
      console.error('PDF Error:', err);
      alert('Gagal membuat PDF. Silakan coba lagi atau gunakan fitur screenshot.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.05 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-8 pb-20"
    >
      <div id="result-content" className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-2xl border border-blue-50 space-y-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-start gap-4">
            {APP_CONFIG.schoolLogo && (
              <img src={APP_CONFIG.schoolLogo} alt="Logo" className="w-16 h-16 object-contain" />
            )}
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-blue-900 tracking-tight leading-none uppercase">Hasil Analisis Minat & Bakat</h2>
              <p className="text-slate-500 font-medium">Layanan Bimbingan Konseling SMKN 3 SOPPENG</p>
            </div>
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded-xl text-right">
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Waktu Selesai</p>
            <p className="text-sm font-bold text-blue-800">{data.timestamp}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* RIASEC Profile */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="text-blue-500" /> Profil Minat RIASEC
            </h4>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                  <Radar
                    name="Skor"
                    dataKey="A"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {chartData.map((item) => (
                <div key={item.key} className="bg-slate-50 p-3 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{item.subject}</p>
                  <p className="text-xl font-black text-blue-900">{item.A}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Talents / Bakat Profile */}
          <div className="space-y-6">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Target className="text-emerald-500" /> 3 Jenis Bakat Terkuat
            </h4>
            <div className="space-y-4">
              {data.topTalents.map((talent, idx) => (
                <div key={talent} className="p-5 rounded-[2rem] bg-emerald-50 border border-emerald-100 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <CheckCircle2 size={64} className="text-emerald-600" />
                  </div>
                  <div className="relative z-10 flex gap-4 items-center">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-white font-black shadow-lg",
                      idx === 0 ? "bg-emerald-600" : "bg-emerald-400"
                    )}>
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="font-extrabold text-emerald-900 uppercase tracking-tight">{TALENT_CATEGORIES[talent].title}</h5>
                      <p className="text-[11px] text-emerald-700 font-medium leading-tight mt-1">
                        {TALENT_CATEGORIES[talent].description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-slate-800">Tipe Dominan</h4>
              <div className="space-y-3">
                {dominantTypes.map((type, idx) => (
                  <div key={type} className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-white shadow-sm">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl font-black shadow-lg", 
                      idx === 0 ? "bg-blue-600 scale-110" : "bg-slate-400")}>
                      {type}
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-800 uppercase leading-none">{RIASEC_CATEGORIES[type].title}</h5>
                      <p className="text-xs text-slate-500 mt-1">{RIASEC_CATEGORIES[type].description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-bold text-slate-800">Rekomendasi Jurusan SMKN 3 SOPPENG</h4>
              <div className="grid grid-cols-1 gap-3">
                {recommendations.map((major, idx) => (
                  <div key={major.id} className="group p-5 rounded-3xl bg-blue-50 border border-blue-100 space-y-2 hover:bg-blue-600 hover:border-blue-600 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black",
                          idx === 0 ? "bg-amber-400 text-amber-900" : "bg-blue-200 text-blue-800 group-hover:bg-white/20 group-hover:text-white"
                        )}>
                          #{idx + 1}
                        </span>
                        <span className="font-bold text-blue-900 group-hover:text-white transition-colors">{major.name}</span>
                      </div>
                      <div className="flex gap-1">
                        {major.riasec.map(r => (
                          <span key={r} className="text-[10px] font-black bg-white/30 px-1.5 py-0.5 rounded text-blue-800 group-hover:text-white">{r}</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 group-hover:text-blue-100 leading-relaxed font-medium">
                      {major.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div><p className="font-bold text-slate-400 uppercase">Nama</p><p className="font-bold text-slate-800 uppercase">{data.nama}</p></div>
          <div><p className="font-bold text-slate-400 uppercase">NISN</p><p className="font-bold text-slate-800 underline">{data.nisn}</p></div>
          <div><p className="font-bold text-slate-400 uppercase">Sekolah</p><p className="font-bold text-slate-800">{data.asalSekolah}</p></div>
          <div><p className="font-bold text-slate-400 uppercase">Ekskul</p><p className="font-bold text-slate-800 truncate">{data.ekskul.join(', ')}</p></div>
        </div>

        {/* Signature Section */}
        <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
          <div className="space-y-16">
            <p className="font-bold text-slate-500 uppercase tracking-widest">Siswa / Peserta</p>
            <div className="space-y-1">
              <p className="font-black text-slate-900 border-b border-slate-400 pb-1 inline-block min-w-[150px] uppercase">{data.nama}</p>
              <p className="text-slate-400">NISN: {data.nisn}</p>
            </div>
          </div>
          <div className="space-y-16">
            <p className="font-bold text-slate-500 uppercase tracking-widest">Guru Pembimbing BK</p>
            <div className="flex flex-col gap-4 items-center">
              {APP_CONFIG.teachers?.map((teacher, tIdx) => (
                <div key={tIdx} className="space-y-1">
                  <p className="font-black text-slate-900 border-b border-slate-400 pb-1 inline-block min-w-[150px]">{teacher.name}</p>
                  <p className="text-slate-400">NIP. {teacher.nip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={downloadPDF}
          disabled={isExporting}
          className={cn(
            "flex-1 py-4 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl active:scale-95",
            isExporting ? "bg-slate-400 cursor-not-allowed" : "bg-slate-900 hover:bg-slate-800 shadow-slate-200"
          )}
        >
          {isExporting ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
              <Target size={20} />
            </motion.div>
          ) : (
            <Download size={20} />
          )}
          {isExporting ? 'Memproses...' : 'Cetak Hasil (PDF)'}
        </button>
        <button 
          onClick={onReset}
          className="flex-1 py-4 bg-white text-blue-600 border-2 border-blue-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all shadow-xl shadow-slate-100 active:scale-95"
        >
          Tes Ulang
          <ArrowRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}

function AdminLogin({ value, onChange, onSubmit, error }: { value: string, onChange: (v: string) => void, onSubmit: (e: React.FormEvent) => void, error: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white mx-auto shadow-xl rotate-3">
            <LayoutDashboard size={32} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">Admin Dashboard</h3>
          <p className="text-slate-500">Khusus otoritas Bimbingan Konseling.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1 text-center">
            <input 
              autoFocus
              type="password" 
              placeholder="PASSWORD"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className={cn(
                "w-full px-5 py-4 bg-slate-50 border-2 rounded-2xl text-center text-xl font-bold tracking-widest focus:ring-4 focus:ring-slate-100 outline-none transition-all",
                error ? "border-red-200 text-red-600" : "border-slate-100 focus:border-slate-300"
              )}
            />
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg active:scale-[0.98]"
          >
            Login Admin
            <ShieldCheck size={20} />
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function AdminDashboard({ submissions, onLogout }: { submissions: StudentData[], onLogout: () => void }) {
  const [urlInput, setUrlInput] = React.useState(() => localStorage.getItem('skaga_spreadsheet_url') || SPREADSHEET_URL);
  const [saveStatus, setSaveStatus] = React.useState('');

  const saveUrl = () => {
    localStorage.setItem('skaga_spreadsheet_url', urlInput);
    setSaveStatus('Berhasil disimpan!');
    setTimeout(() => setSaveStatus(''), 2000);
  };

  const avgData = [
    { name: 'R', total: submissions.reduce((acc, s) => acc + s.results.R, 0) / (submissions.length || 1) },
    { name: 'I', total: submissions.reduce((acc, s) => acc + s.results.I, 0) / (submissions.length || 1) },
    { name: 'A', total: submissions.reduce((acc, s) => acc + s.results.A, 0) / (submissions.length || 1) },
    { name: 'S', total: submissions.reduce((acc, s) => acc + s.results.S, 0) / (submissions.length || 1) },
    { name: 'E', total: submissions.reduce((acc, s) => acc + s.results.E, 0) / (submissions.length || 1) },
    { name: 'C', total: submissions.reduce((acc, s) => acc + s.results.C, 0) / (submissions.length || 1) },
  ];

  const exportExcel = () => {
    import('xlsx').then(XLSX => {
      const worksheet = XLSX.utils.json_to_sheet(submissions.map(s => ({
        Nama: s.nama,
        NISN: s.nisn,
        Sekolah: s.asalSekolah,
        Alamat: s.alamat,
        Ekskul: s.ekskul.join(', '),
        R: s.results.R,
        I: s.results.I,
        A: s.results.A,
        S: s.results.S,
        E: s.results.E,
        C: s.results.C,
        'Top 1 Bakat': s.topTalents?.[0] || '',
        'Top 2 Bakat': s.topTalents?.[1] || '',
        'Top 3 Bakat': s.topTalents?.[2] || '',
        'Rekomendasi Jabatan 1': s.recommendations?.[0] || '',
        'Rekomendasi Jabatan 2': s.recommendations?.[1] || '',
        Waktu: s.timestamp
      })));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Submissions");
      XLSX.writeFile(workbook, "RIASEC_Submissions.xlsx");
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Executive Dashboard</h2>
          <p className="text-slate-500 font-medium">Total: {submissions.length} Partisipan</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={exportExcel}
            className="flex-1 md:flex-none px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
          >
            <Download size={20} />
            Export Excel
          </button>
          <button 
            onClick={onLogout}
            className="flex-1 md:flex-none px-6 py-3 bg-red-50 text-red-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-all"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-100 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 space-y-2 w-full">
          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Google Sheets Web App URL</label>
          <input 
            type="text" 
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-400 transition-colors"
          />
        </div>
        <button 
          onClick={saveUrl}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100 whitespace-nowrap"
        >
          {saveStatus || 'Simpan URL'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart3 className="text-blue-600" /> Analisis Rata-rata Minat
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="total" radius={[8, 8, 8, 8]}>
                  {avgData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={RIASEC_CATEGORIES[entry.name as RiasecKey].color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <ClipboardCheck className="text-blue-400" /> Quick Stats
          </h3>
          <div className="space-y-6">
            <div className="p-4 bg-white/10 rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Partisipan Baru</p>
              <h4 className="text-3xl font-black">{submissions.length}</h4>
            </div>
            <div className="p-4 bg-white/10 rounded-2xl">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Tipe Terfavorit</p>
              <h4 className="text-2xl font-black">
                {avgData.sort((a,b) => b.total - a.total)[0].name} ({RIASEC_CATEGORIES[avgData[0].name as RiasecKey].title})
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 uppercase tracking-wider">Daftar Hasil Siswa</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-6 py-4">Nama / NISN</th>
                <th className="px-6 py-4">Asal Sekolah</th>
                <th className="px-6 py-4">Hasil RIASEC</th>
                <th className="px-6 py-4">Top Bakat</th>
                <th className="px-6 py-4">Rekomendasi Jurusan</th>
                <th className="px-6 py-4">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{s.nama}</p>
                    <p className="text-xs text-slate-400">{s.nisn}</p>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">{s.asalSekolah}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {Object.entries(s.results || {})
                        .sort((a, b) => (b[1] as number) - (a[1] as number))
                        .slice(0, 3)
                        .map(([key, val]) => (
                          <div key={key} className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-600">
                            {key}: {val}
                          </div>
                        ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {s.topTalents?.map(talent => (
                        <span key={talent} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[9px] font-bold">
                          {talent}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {s.recommendations?.slice(0, 2).map((major, mIdx) => (
                        <span key={major} className={cn(
                          "px-2 py-1 rounded text-[9px] font-bold truncate max-w-[200px]",
                          mIdx === 0 ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                        )}>
                          {major}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-400 whitespace-nowrap">{s.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
