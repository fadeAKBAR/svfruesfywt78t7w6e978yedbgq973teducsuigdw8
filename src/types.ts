export type RiasecKey = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export type TalentKey = 'Linguistik' | 'Logika-Matematis' | 'Spasial-Visual' | 'Kinestetik' | 'Musikal' | 'Interpersonal' | 'Intrapersonal' | 'Naturalis';

export interface Question {
  id: string;
  text: string;
  category: RiasecKey;
  talent?: TalentKey; // Optional mapping to talent types
}

export interface StudentData {
  nama: string;
  nisn: string;
  asalSekolah: string;
  alamat: string;
  ekskul: string[];
  results: Record<RiasecKey, number>;
  talents: Record<TalentKey, number>;
  recommendations: string[];
  topTalents: TalentKey[];
  timestamp: string;
}

export interface AppState {
  step: 'landing' | 'token' | 'biodata' | 'test' | 'results' | 'admin';
  studentData: Omit<StudentData, 'results' | 'talents' | 'recommendations' | 'topTalents' | 'timestamp'>;
  answers: Record<string, boolean>;
  adminAuthenticated: boolean;
}
