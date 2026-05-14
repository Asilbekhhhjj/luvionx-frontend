import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  Database,
  Eye,
  EyeOff,
  ArrowRight,
  Clock,
  Cloud,
  CloudRain,
  CheckSquare,
  GraduationCap,
  History,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  PenTool,
  Plus,
  Power,
  Search,
  Settings,
  Shield,
  Siren,
  Square,
  Sun,
  TrendingUp,
  Trash2,
  Unlock,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Bar as ChartBar } from 'react-chartjs-2';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip as ChartTooltip,
} from 'chart.js';
import { loadState, saveState, subscribeState } from './api/database';
import { createUniversitySource, disableUniversitySource, loadAcademicSource } from './api/academicSource';
import { fetchSecurityAlerts, blockIpAddress } from './api/securityAlerts';
import { fetchAdminDailyDesk, type AdminDailyDeskPayload } from './api/adminDailyDesk';
import { approveStudentApi, deleteStudentApi, fetchOwnerStudents, updatePercentageApi } from './api/ownerStudents';
import { isPhpApiConfigured, loadTeacherSnapshot, loginWithPhp, registerStudentWithPhp } from './api/phpApi';
import { useSync, type SyncPacket } from './hooks/useSync';
import { SecurityAlertsPanel, SecurityBridgeCard, type SecurityAlertViewModel } from './components/SecurityAlertsPanel';
import { uzbekUniversities } from './data/uzbekUniversities';

ChartJS.register(CategoryScale, LinearScale, BarElement, ChartTooltip, Legend);

type Role = 'owner' | 'admin' | 'teacher' | 'student';
type Status = 'active' | 'pending' | 'approved' | 'checked' | 'rejected' | 'blocked' | 'frozen';

interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  universityId?: number;
}

interface StudentTest {
  id: number;
  subject: string;
  topic: string;
  question: string;
  status: Status;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface ReviewTest extends StudentTest {
  student: string;
  answer?: string;
  correctAnswer?: string;
  score?: number;
  submittedAt?: string;
  gradedAt?: string;
}

interface AdminAccount {
  id: number;
  name: string;
  email: string;
  password: string;
  status: Status;
  universityId?: number;
}

interface AdminPermissions {
  operations: boolean;
  users: boolean;
  logs: boolean;
  security: boolean;
  teachers: boolean;
  students: boolean;
  settings: boolean;
}

interface SubjectRecord {
  id: number;
  name: string;
  teacher: string;
  topics: number;
  students: number;
  universityId?: number;
  courses?: number[];
  groupCodes?: string[];
  startDate?: string;
  endDate?: string;
  ownerUnlocked?: boolean;
  topicList?: SubjectTopic[];
}

interface SubjectTopic {
  id: number;
  title: string;
  course: number;
  slides?: string[];
}

interface StudentRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  faculty?: string;
  direction?: string;
  subjects: string[];
  tests: number;
  score: number;
  status: Status;
  universityId?: number;
  groupCode?: string;
  department?: string;
  lastActive?: string;
  grades?: Record<string, number>;
  history?: Array<{ date: string; subject: string; action: string; score: number }>;
}

interface PendingStudentApplication {
  id: number;
  name: string;
  email: string;
  password: string;
  faculty: string;
  direction: string;
  universityId: number;
  groupCode: string;
  createdAt: string;
}

interface TeacherRecord {
  id: number;
  name: string;
  surname?: string;
  sharif?: string;
  email: string;
  phone?: string;
  password: string;
  university?: string;
  faculty?: string;
  department?: string;
  targetGroups?: string[];
  subjects: string[];
  universityId?: number;
}

interface UniversityRecord {
  id: number;
  name: string;
  domain: string;
  region: string;
  faculties: Array<{ name: string; directions: string[] }>;
  groups: string[];
  status: number;
}

interface AccessControlRecord {
  email: string;
  status: 'active' | 'blocked' | 'frozen';
  frozenUntil?: string;
  failedAttempts: number;
  lastIp?: string;
  lastUserAgent?: string;
  snapshot?: string;
}

interface SecurityAlertRecord {
  id: string;
  title: string;
  source: string;
  severity: 'KRITIK' | 'HIGH' | 'MEDIUM' | 'LOW';
  adminTarget: string;
  delivery: string;
  time: string;
  ip?: string;
  snapshot?: string;
  universityId?: number;
}

interface AppSettings {
  systemName: string;
  maxUsers: number;
  notificationMode: string;
  backupInterval: string;
  scoringValue: number;
  pendingLimit: number;
}

const users: DemoUser[] = [
  { id: '1', name: 'LUVIONX Owner', email: 'owner@luvionx.uz', role: 'owner', title: 'System owner' },
  { id: '2', name: 'Admin Manager', email: 'admin@luvionx.uz', role: 'admin', title: 'Control center', universityId: 1 },
  { id: '3', name: 'Azizbek Karimov', email: 'teacher@luvionx.uz', role: 'teacher', title: "O'qituvchi", universityId: 1 },
  { id: '4', name: 'Madina Salimova', email: 'student@luvionx.uz', role: 'student', title: 'Talaba', universityId: 1 },
];

const groupPerformance = [
  { name: '472', attendance: 72, score: 68 },
  { name: '511', attendance: 91, score: 86 },
  { name: '602', attendance: 84, score: 79 },
  { name: '719', attendance: 95, score: 91 },
];

const studentGrowth = [
  { week: 'W1', score: 62, tests: 8 },
  { week: 'W2', score: 71, tests: 18 },
  { week: 'W3', score: 79, tests: 31 },
  { week: 'W4', score: 86, tests: 46 },
];

const defaultSecurityAlerts: SecurityAlertRecord[] = [
  {
    id: 'BR-4721',
    title: 'Shubhali login urinishlari',
    source: 'IP 185.220.101.42',
    severity: 'KRITIK',
    adminTarget: 'Admin Manager',
    delivery: 'Admin panelga yuborildi',
    time: '14:08',
    universityId: 4,
  },
  {
    id: 'BR-4722',
    title: '5 daqiqada 18 ta noto\'g\'ri parol',
    source: 'teacher@luvionx.uz',
    severity: 'HIGH',
    adminTarget: 'Admin Manager',
    delivery: 'Push + log queue',
    time: '14:12',
    universityId: 4,
  },
  {
    id: 'BR-4723',
    title: 'Noaniq user-agent orqali API so\'rovi',
    source: '/api/student-tests',
    severity: 'MEDIUM',
    adminTarget: 'Admin Manager',
    delivery: 'Tekshiruv navbatida',
    time: '14:19',
    universityId: 4,
  },
];

const defaultStudentTests: StudentTest[] = [
  { id: 1, subject: 'Axborot xavfsizligi', topic: 'Mavzu 1', question: 'CIA triad nima?', status: 'approved', difficulty: 'Easy' },
  { id: 2, subject: 'Matematika', topic: 'Mavzu 3', question: 'Limit tushunchasi?', status: 'pending', difficulty: 'Medium' },
];

function makeDomain(name: string) {
  return `${name
    .toLowerCase()
    .replace(/[''`".]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}.uz`;
}

function buildFaculties(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('tibbiyot') || lower.includes('stomatologiya') || lower.includes('farmatsevtika')) {
    return [
      { name: 'Tibbiyot fakulteti', directions: ['Davolash ishi', 'Pediatriya', 'Tibbiy profilaktika'] },
      { name: 'Farmatsiya va klinik fanlar', directions: ['Farmatsiya', 'Stomatologiya'] },
    ];
  }
  if (lower.includes('pedagog')) {
    return [
      { name: 'Pedagogika fakulteti', directions: ["Boshlang'ich ta'lim", "Matematika o'qitish metodikasi", 'Informatika'] },
      { name: 'Filologiya fakulteti', directions: ["O'zbek tili va adabiyoti", 'Xorijiy til'] },
    ];
  }
  if (lower.includes('texnika') || lower.includes('texnolog') || lower.includes('muhandis') || lower.includes('axborot')) {
    return [
      { name: 'Raqamli texnologiyalar fakulteti', directions: ['Axborot tizimlari', 'Kiberxavfsizlik', 'Dasturiy injiniring'] },
      { name: 'Muhandislik fakulteti', directions: ['Kompyuter injiniringi', 'Texnologik jarayonlar'] },
    ];
  }
  if (lower.includes('iqtisod') || lower.includes('moliya')) {
    return [
      { name: 'Iqtisodiyot fakulteti', directions: ['Iqtisodiyot', 'Moliya', 'Buxgalteriya hisobi'] },
      { name: 'Menejment fakulteti', directions: ['Menejment', 'Marketing'] },
    ];
  }
  return [
    { name: 'Umumiy fakultet', directions: ["Umumiy yo'nalish", 'Axborot tizimlari'] },
  ];
}

const defaultUniversities: UniversityRecord[] = uzbekUniversities.map((university, index) => ({
  id: index + 1,
  name: university.name,
  domain: makeDomain(university.name),
  region: university.region,
  status: 1,
  faculties: buildFaculties(university.name),
  groups: [],
}));

const regions = Array.from(new Set(defaultUniversities.map((university) => university.region)));

const defaultAdmins: AdminAccount[] = [
  { id: 1, name: 'Admin Manager', email: 'admin@luvionx.uz', password: 'password', status: 'active', universityId: 1 },
  { id: 2, name: 'Laylo Admin', email: 'laylo@luvionx.uz', password: 'laylo123', status: 'blocked', universityId: 2 },
  { id: 3, name: 'Asilbek', email: 'asilbek@jmu.uz', password: 'password', status: 'active', universityId: 4 },
];

const defaultAdminPermissions: AdminPermissions = {
  operations: true,
  users: true,
  logs: true,
  security: true,
  teachers: true,
  students: true,
  settings: false,
};

const defaultReviewQueue: ReviewTest[] = [
  {
    ...defaultStudentTests[0],
    student: 'Madina Salimova',
    status: 'pending',
    answer: 'Confidentiality, Integrity va Availability',
    correctAnswer: 'CIA triad: Confidentiality, Integrity, Availability',
    submittedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    ...defaultStudentTests[1],
    student: 'Ali Qodiriy',
    status: 'pending',
    question: 'pendingLimit tushunchasi?',
    answer: 'Funksiya qiymati yaqinlashadigan son',
    correctAnswer: 'pendingLimit - tekshirilmagan testlar limiti bo\'lib, limit oshsa yangi test yopiladi.',
    submittedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
];

const defaultAccessControls: AccessControlRecord[] = [];

const defaultBlockedIps: string[] = [];

function buildSubjectStats(subjects: SubjectRecord[], tests: StudentTest[], scoringValue: number) {
  return subjects.map((subject) => {
    const relatedTests = tests.filter((test) => test.subject === subject.name);
    const checkedCount = relatedTests.filter((test) => test.status === 'approved' || test.status === 'checked').length;

    return {
      name: subject.name,
      tests: relatedTests.length,
      points: Number((checkedCount * scoringValue).toFixed(1)),
      students: subject.students,
      average: relatedTests.length ? Math.round((checkedCount / relatedTests.length) * 100) : 0,
    };
  });
}

function getSubjectTopics(subject: SubjectRecord): SubjectTopic[] {
  if (subject.topicList?.length) return subject.topicList;

  const courses = subject.courses?.length ? subject.courses : [1];
  return Array.from({ length: subject.topics }, (_, index) => ({
    id: subject.id * 1000 + index + 1,
    title: `Mavzu ${index + 1}`,
    course: courses[index % courses.length],
  }));
}

function toSecurityViewModel(alert: SecurityAlertRecord): SecurityAlertViewModel {
  return {
    id: alert.id,
    riskCode: alert.id,
    time: alert.time,
    description: alert.title,
    source: alert.source,
    riskLevel: alert.severity === 'KRITIK' ? 'CRITICAL' : alert.severity,
    deliveryStatus: alert.delivery.includes('yuborildi') ? 'DELIVERED' : 'SENT',
    ip: alert.ip ?? (alert.source.startsWith('IP ') ? alert.source.replace('IP ', '') : undefined),
    snapshot: alert.snapshot,
  };
}

function fromSecurityDto(alert: Awaited<ReturnType<typeof fetchSecurityAlerts>>[number]): SecurityAlertRecord {
  return {
    id: alert.riskCode || alert.id,
    title: alert.description,
    source: alert.source,
    severity: alert.riskLevel === 'CRITICAL' ? 'KRITIK' : alert.riskLevel,
    adminTarget: 'Admin Manager',
    delivery: alert.deliveryStatus === 'DELIVERED' ? 'Admin panelga yuborildi' : 'SENT',
    time: alert.time,
    ip: alert.ip,
  };
}

void fromSecurityDto;

const defaultSubjects: SubjectRecord[] = [
  { id: 1, name: 'Axborot xavfsizligi', teacher: 'Azizbek Karimov', topics: 20, students: 124, universityId: 1, courses: [2, 3], groupCodes: ['472-22', '473-22'], startDate: todayISO(), endDate: daysFromNow(120) },
  { id: 2, name: 'Matematika', teacher: 'Gulnoza Teacher', topics: 20, students: 118, universityId: 1, courses: [1, 2], groupCodes: ['472-22'], startDate: todayISO(), endDate: daysFromNow(90) },
  { id: 3, name: 'Axborot tizimlari', teacher: 'Asilbek Teacher', topics: 18, students: 22, universityId: 4, courses: [2, 3], groupCodes: ['472-22'], startDate: todayISO(), endDate: daysFromNow(100) },
];

const defaultStudents: StudentRecord[] = [
  { id: 1, name: 'Madina Salimova', email: 'student@luvionx.uz', password: 'password', subjects: ['Axborot xavfsizligi', 'Matematika'], tests: 127, score: 86, status: 'active', universityId: 1, groupCode: '472-22', department: 'Kiberxavfsizlik', lastActive: 'Bugun 10:24', grades: { Math: 88, IT: 92, English: 78 }, history: [{ date: '2026-04-28', subject: 'Axborot xavfsizligi', action: 'Test topshirdi', score: 0.8 }] },
  { id: 2, name: 'Ali Qodiriy', email: 'ali@luvionx.uz', password: 'ali123', subjects: ['Matematika'], tests: 94, score: 91, status: 'active', universityId: 1, groupCode: '472-22', department: 'Kiberxavfsizlik', lastActive: 'Kecha 18:12', grades: { Math: 96, IT: 84, English: 70 }, history: [{ date: '2026-04-27', subject: 'Matematika', action: 'Quiz checked', score: 0.9 }] },
  { id: 3, name: 'Bobur Ismoilov', email: 'bobur@luvionx.uz', password: 'bobur123', subjects: ['Axborot xavfsizligi'], tests: 41, score: 68, status: 'blocked', universityId: 1, groupCode: '473-22', department: 'Axborot xavfsizligi', lastActive: '3 kun oldin', grades: { Security: 68, Math: 54 }, history: [{ date: '2026-04-25', subject: 'Security', action: 'Rejected', score: 0 }] },
  { id: 4, name: 'Javohir Narzullayev', email: 'javohir@jmu.uz', password: 'javohir123', subjects: ['Web Dev', 'Database', 'Security', 'Math', 'English'], tests: 18, score: 74, status: 'active', universityId: 4, groupCode: '472-22', department: 'Axborot tizimlari', lastActive: 'Bugun 09:10', grades: { Math: 80, IT: 90, English: 65, Database: 72, Security: 63 }, history: [{ date: '2026-04-28', subject: 'Database', action: 'Manual grade', score: 0.7 }] },
];

const defaultPendingApplications: PendingStudentApplication[] = [];

const defaultSettings: AppSettings = {
  systemName: 'LUVIONX 7+',
  maxUsers: 5000,
  notificationMode: 'Email + Dashboard',
  backupInterval: 'Har 24 soat',
  scoringValue: 0.1,
  pendingLimit: 3,
};

const defaultTeachers: TeacherRecord[] = [
  { id: 1, name: 'Azizbek Karimov', surname: 'Karimov', sharif: 'Akmal o\'g\'li', email: 'teacher@luvionx.uz', phone: '+998901112233', password: 'password', university: 'TATU', faculty: 'Kiberxavfsizlik fakulteti', subjects: ['Axborot xavfsizligi'], universityId: 1 },
  { id: 2, name: 'Gulnoza Teacher', surname: 'Teacher', sharif: 'Anvar qizi', email: 'gulnoza@luvionx.uz', phone: '+998902223344', password: 'gulnoza123', university: 'TATU', faculty: 'Matematika fakulteti', subjects: ['Matematika'], universityId: 1 },
  { id: 3, name: 'Asilbek Ahmedov', surname: 'Ahmedov', sharif: 'Adminovich', email: 'teacher@jmu.uz', phone: '+998903334455', password: 'jmu123', university: 'Jizzax Milliy Universiteti', faculty: 'Raqamli iqtisodiyot fakulteti', department: 'Axborot tizimlari', targetGroups: ['472-22'], subjects: ['Web Dev', 'Database', 'Security'], universityId: 4 },
];

function universityName(universities: UniversityRecord[], universityId?: number) {
  return universities.find((university) => university.id === universityId)?.name ?? 'Universitet biriktirilmagan';
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function isSubjectLocked(subject: SubjectRecord) {
  if (subject.ownerUnlocked) return false;
  if (!subject.endDate) return false;
  return new Date(subject.endDate).getTime() < Date.now();
}

const STORAGE_SCHEMA_VERSION = 'luvionx-production-teacher-v5';

function ensureStorageSchema() {
  if (localStorage.getItem('luvionx_schema_version') === STORAGE_SCHEMA_VERSION) return;

  Object.keys(localStorage)
    .filter((key) => key.startsWith('luvionx_'))
    .forEach((key) => localStorage.removeItem(key));
  localStorage.setItem('luvionx_schema_version', STORAGE_SCHEMA_VERSION);
}

const statusStyles: Record<Status, string> = {
  active: 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20',
  pending: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20',
  approved: 'bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/20',
  checked: 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20',
  rejected: 'bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20',
  blocked: 'bg-slate-500/10 text-slate-700 ring-1 ring-slate-500/20',
  frozen: 'bg-cyan-500/10 text-cyan-700 ring-1 ring-cyan-500/20',
};

function roleLabel(role: Role) {
  return {
    owner: 'Owner',
    admin: 'Admin',
    teacher: "O'qituvchi",
    student: 'Talaba',
  }[role];
}

function StatusBadge({ status, label }: { status: Status; label?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {label ?? status}
    </span>
  );
}

function MetricCard({
  label,
  value,
  helper,
  icon,
  onClick,
}: {
  label: string;
  value: string;
  helper: string;
  icon: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === 'Enter' || event.key === ' ')) onClick();
      }}
      className={`rounded-[16px] border border-blue-200/70 bg-white/86 p-5 text-slate-900 backdrop-blur-xl ${onClick ? 'cursor-pointer transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_18px_50px_rgba(37,99,235,0.16)]' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-slate-950">{value}</p>
          <p className="mt-2 text-sm font-medium text-slate-500">{helper}</p>
        </div>
        <div className="rounded-[14px] bg-slate-950 p-3 text-sky-400 shadow-[0_14px_34px_rgba(15,23,42,0.18)]">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

function Surface({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`luv-card rounded-[16px] border border-blue-200/70 bg-white/82 p-6 text-slate-800 backdrop-blur-xl ${className}`}
    >
      {children}
    </motion.section>
  );
}

function EmptyChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/60 bg-white/90 px-4 py-3 text-sm shadow-xl backdrop-blur-xl">
      <p className="font-semibold text-slate-950">{label}</p>
      {payload.map((item: any) => (
        <p key={item.dataKey} className="text-slate-600">
          {item.name}: <span className="font-semibold text-slate-950">{item.value}</span>
        </p>
      ))}
    </div>
  );
}

function useWeather() {
  const [weather, setWeather] = useState({ city: 'Toshkent', temp: 24, code: 1 });

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.31&longitude=69.24&current_weather=true');
        const payload = await response.json();
        if (!cancelled && payload?.current_weather) {
          setWeather({ city: 'Toshkent', temp: Math.round(payload.current_weather.temperature), code: payload.current_weather.weathercode ?? 1 });
        }
      } catch {
        // Offline fallback keeps the widget useful in local demos.
      }
    }

    void loadWeather();
    const id = window.setInterval(loadWeather, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return weather;
}

function WeatherIcon({ code }: { code: number }) {
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return <CloudRain size={18} />;
  if ([2, 3, 45, 48].includes(code)) return <Cloud size={18} />;
  return <Sun size={18} />;
}

function WeatherWidget() {
  const weather = useWeather();

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--luv-border)] bg-[var(--luv-surface)] px-4 py-3 text-[var(--luv-text)] backdrop-blur-xl">
      <div className="text-[var(--luv-accent)]">
        <WeatherIcon code={weather.code} />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-black">{weather.temp}°C</p>
        <p className="text-xs text-[var(--luv-muted)]">{weather.city}</p>
      </div>
    </div>
  );
}

function HeaderStatusWidget() {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => setOnline(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener('luvionx-sync-status', handler);
    return () => window.removeEventListener('luvionx-sync-status', handler);
  }, []);

  return (
    <div className="hidden items-center gap-3 rounded-2xl border border-blue-100 bg-white/85 px-4 py-3 text-xs font-black text-slate-700 shadow-sm backdrop-blur-xl md:flex">
      <span className={`h-2.5 w-2.5 rounded-full ${online ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'}`} />
      <div className="leading-tight">
        <p>{online ? 'Realtime ulangan' : 'Backend ulanmagan'}</p>
        <p className="text-[10px] font-semibold text-slate-400">PHP/MySQL status</p>
      </div>
    </div>
  );
}

function Sidebar({ user, nav, active, onSelect, onLogout, appName }: { user: DemoUser; nav: Array<{ key: string; label: string; icon: React.ReactNode }>; active: string; onSelect: (key: string) => void; onLogout: () => void; appName: string }) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 overflow-y-auto overflow-x-hidden border-r border-blue-100 bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-50 text-slate-800 lg:block xl:w-72">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(96,165,250,0.22),transparent_36%),radial-gradient(circle_at_80%_12%,rgba(255,255,255,0.72),transparent_28%)]" />
        <div className="relative flex min-h-full flex-col p-3 xl:p-5">
          <div className="rounded-[18px] border border-blue-100/80 bg-blue-100/60 p-4 backdrop-blur-xl xl:p-5">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">LMS Platform</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 xl:text-3xl">{appName}</h1>
          </div>

          <nav className="mt-6 space-y-2 xl:mt-8">
            {nav.map((item) => (
              <button
                key={item.key}
                onClick={() => onSelect(item.key)}
                className={`group flex w-full items-center gap-3 rounded-full px-4 py-3 text-left text-sm font-semibold transition ${
                  active === item.key
                    ? 'bg-white text-slate-900 shadow-[0_12px_34px_rgba(30,64,175,0.16)]'
                    : 'text-slate-700 hover:bg-white/60 hover:text-slate-950'
                }`}
              >
                <span className={`${active === item.key ? 'text-slate-900' : 'text-slate-600'}`}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-[18px] border border-blue-100/80 bg-white/60 p-3 text-slate-900 backdrop-blur-xl xl:p-4">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 font-bold">
                {user.name.slice(0, 1)}
              </div>
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-xs text-slate-400">{roleLabel(user.role)}</p>
              </div>
            </button>
            <button onClick={onLogout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 hover:text-blue-900">
              <LogOut size={17} /> Chiqish
            </button>
          </div>
        </div>
      </aside>

      {profileOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-xl rounded-[2rem] border border-white/70 bg-white p-6 text-slate-950 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 text-2xl font-black text-white">
                  {user.name.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-bold text-blue-600">Umumiy ma'lumotlar</p>
                  <h3 className="mt-1 text-2xl font-black">{user.name}</h3>
                  <p className="text-sm text-slate-500">{roleLabel(user.role)}</p>
                </div>
              </div>
              <button onClick={() => setProfileOpen(false)} className="rounded-2xl bg-slate-100 p-3 text-slate-600 transition hover:bg-slate-200">
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 grid gap-3">
              {[
                ['ID', user.id],
                ['Email', user.email],
                ['Rol', roleLabel(user.role)],
                ['Lavozim', user.title],
                ['Universitet ID', user.universityId ? String(user.universityId) : 'Global / biriktirilmagan'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
                  <p className="mt-1 font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => setProfileOpen(false)} className="flex-1 rounded-3xl bg-slate-950 px-5 py-3 font-bold text-white">
                Yopish
              </button>
              <button onClick={onLogout} className="flex-1 rounded-3xl bg-rose-50 px-5 py-3 font-bold text-rose-700">
                Chiqish
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

function DashboardShell({ user, title, subtitle, nav, active, onSelect, onLogout, children, appName = 'LUVIONX 7+' }: { user: DemoUser; title: string; subtitle: string; nav: Array<{ key: string; label: string; icon: React.ReactNode }>; active: string; onSelect: (key: string) => void; onLogout: () => void; children: React.ReactNode; appName?: string }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const searchResults = nav.filter((item) => item.label.toLowerCase().includes(searchTerm.toLowerCase()));
  const openSearchResult = (key: string) => {
    onSelect(key);
    setSearchTerm('');
  };

  return (
    <div className="luv-shell min-h-screen overflow-hidden bg-[var(--luv-bg)] text-[var(--luv-text)]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(37,99,235,0.38),transparent_34%),radial-gradient(circle_at_82%_10%,rgba(14,165,233,0.3),transparent_30%),linear-gradient(135deg,#dbeafe,#bfdbfe,#c7d2fe)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.24),transparent_40%,rgba(255,255,255,0.18))]" />
      <div className="pointer-events-none fixed inset-0 opacity-35">
        <div className="premium-aurora" />
      </div>
      <Sidebar user={user} nav={nav} active={active} onSelect={onSelect} onLogout={onLogout} appName={appName} />
      <main className="relative lg:pl-60 xl:pl-72">
        <header className="sticky top-0 z-20 border-b border-[var(--luv-border)] bg-[color-mix(in_srgb,var(--luv-bg)_88%,transparent)] px-5 py-4 backdrop-blur-xl lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#2563eb]">
                <span>{subtitle}</span>
                {title.includes('Owner') && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white/70 px-3 py-1 text-xs text-slate-600">
                    <span>🇺🇿</span><span>🏛️</span><span>📍</span><ArrowRight size={13} />
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-3xl font-black tracking-tight text-[var(--luv-text)] lg:text-4xl">{title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <HeaderStatusWidget />
              <WeatherWidget />
              <div className="relative hidden md:block">
                <div className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-white/85 px-5 py-3 shadow-[0_12px_30px_rgba(37,99,235,0.10)]">
                <Search size={21} className="text-blue-500" />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && searchResults[0]) openSearchResult(searchResults[0].key);
                    }}
                    placeholder="Qidiruv... Enter"
                    className="w-56 bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-500"
                  />
                </div>
                {searchTerm && (
                  <div className="absolute right-0 top-14 z-50 w-72 rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl">
                    {searchResults.length > 0 ? (
                      searchResults.map((item) => (
                        <button
                          key={item.key}
                          onClick={() => openSearchResult(item.key)}
                          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          {item.icon}
                          {item.label}
                        </button>
                      ))
                    ) : (
                      <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-500">Bunday bo'lim topilmadi</p>
                    )}
                  </div>
                )}
              </div>
              <div className="relative">
              <button onClick={() => setNotificationsOpen((value) => !value)} className="relative rounded-2xl border border-slate-200 bg-white/80 p-3 shadow-sm transition hover:-translate-y-0.5">
                <Bell size={18} />
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white">14</span>
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-14 z-50 w-80 rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl">
                  <p className="px-3 pb-2 text-sm font-black text-slate-950">Oxirgi bildirishnomalar</p>
                  {[
                    'Yangi talaba arizasi keldi',
                    'Teacher queue 2 ta pending',
                    'Security alert Admin panelga yuborildi',
                    'Fanlar bazasi yangilandi',
                    'Backup interval saqlandi',
                  ].map((item) => (
                    <button key={item} onClick={() => setNotificationsOpen(false)} className="block w-full rounded-2xl px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50">
                      {item}
                    </button>
                  ))}
                </div>
              )}
              </div>
              <button onClick={() => openSearchResult(active)} className="hidden h-11 w-11 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm md:block">
                <img src={`https://i.pravatar.cc/80?u=${encodeURIComponent(user.email)}`} alt={user.name} className="h-full w-full object-cover" />
              </button>
              <button onClick={onLogout} className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 lg:hidden">
                Chiqish
              </button>
            </div>
          </div>
        </header>
        <div className="p-5 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

function LoginScreen({
  onLogin,
  setPendingApplications,
  settings,
  currentStudentCount,
  universities,
}: {
  onLogin: (user: DemoUser) => void;
  setPendingApplications: React.Dispatch<React.SetStateAction<PendingStudentApplication[]>>;
  settings: AppSettings;
  currentStudentCount: number;
  universities: UniversityRecord[];
}) {
  const [mode, setMode] = useState<'login' | 'student-register'>('login');
  const [loginValue, setLoginValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const activeUniversities = universities.filter((university) => university.status !== 0);
  const activeRegions = Array.from(new Set(activeUniversities.map((university) => university.region)));
  const [registerRegion, setRegisterRegion] = useState(activeRegions[0] ?? regions[0] ?? 'Toshkent');
  const regionUniversities = activeUniversities.filter((university) => university.region === registerRegion);
  const [registerUniversityId, setRegisterUniversityId] = useState(regionUniversities[0]?.id ?? activeUniversities[0]?.id ?? defaultUniversities[0]?.id ?? 1);
  const [registerFaculty, setRegisterFaculty] = useState('');
  const [registerDirection, setRegisterDirection] = useState('');
  const [registerGroupCode, setRegisterGroupCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [forgotOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');

  const handleLogin = async () => {
    const normalizedLogin = loginValue.trim().toLowerCase();
    if (isPhpApiConfigured) {
      const user = await loginWithPhp(normalizedLogin, passwordValue);
      if (!user) {
        setAuthError('PHP/MySQL backend login qaytarmadi. Login/parol yoki serverni tekshiring.');
        return;
      }
      setAuthError('');
      onLogin({
        id: String(user.id),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.role,
        universityId: user.universityId ?? user.university_id ?? undefined,
      });
      return;
    }

    setAuthError('Production rejim uchun PHP/MySQL backend ulanmagan. VITE_PHP_API_BASE_URL kiriting.');
    return;

  };

  const sendRecoveryCode = () => {
    if (!recoveryEmail.trim()) {
      setAuthError('Tiklash kodi uchun email kiriting.');
      return;
    }

    setAuthError('');
    setRecoveryCode(String(Math.floor(100000 + Math.random() * 900000)));
  };

  const handleStudentRegister = async () => {
    if (currentStudentCount >= settings.maxUsers) {
      setAuthError(`Ro'yxatdan o'tish yopiq. Maksimal foydalanuvchi limiti (${settings.maxUsers}) to'lgan.`);
      return;
    }

    if (!registerName.trim() || !registerEmail.trim() || registerPassword.length < 4 || !registerFaculty.trim() || !registerGroupCode.trim() || !registerDirection.trim()) {
      setAuthError("Ro'yxatdan o'tish uchun barcha maydonlarni to'ldiring.");
      return;
    }

    if (!/^[A-Za-z0-9\-_/]{2,20}$/.test(registerGroupCode.trim())) {
      setAuthError("Guruh raqamini harf/raqam bilan kiriting. Masalan: 472, 472-22 yoki KX-1.");
      return;
    }

    if (isPhpApiConfigured) {
      const result = await registerStudentWithPhp({
        fullName: registerName.trim(),
        email: registerEmail.trim(),
        password: registerPassword,
        universityId: registerUniversityId,
        groupNumber: registerGroupCode.trim(),
      });
      if (!result) {
        setAuthError('Ariza PHP/MySQL bazaga yozilmadi. Backendni tekshiring.');
        return;
      }
      setAuthError(result.message || 'Ariza universitetingiz adminiga yuborildi.');
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterFaculty('');
      setRegisterDirection('');
      setRegisterGroupCode('');
      return;
    }

    setAuthError('Production rejim uchun PHP/MySQL backend ulanmagan. Ariza saqlanmadi.');
    return;

    setPendingApplications((items) => [
      {
        id: Date.now(),
        name: registerName.trim(),
        email: registerEmail.trim(),
        password: registerPassword,
        faculty: registerFaculty.trim(),
        direction: registerDirection.trim(),
        universityId: registerUniversityId,
        groupCode: registerGroupCode.trim(),
        createdAt: new Date().toISOString(),
      },
      ...items,
    ]);

    setAuthError('Ariza universitetingiz adminiga yuborildi.');
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
    setRegisterFaculty('');
    setRegisterDirection('');
    setRegisterGroupCode('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#e7f1ff_0%,#dbeafe_52%,#c7d2fe_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(37,99,235,0.22),transparent_32%),radial-gradient(circle_at_82%_12%,rgba(14,165,233,0.18),transparent_30%)]" />

      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-4 py-2 text-sm font-semibold text-blue-700 backdrop-blur-xl">
            <Shield size={16} /> LUVIONX LMS
          </div>
          <h1 className="mt-8 max-w-3xl text-5xl font-black leading-[0.98] tracking-tight text-slate-950 md:text-7xl">
            {settings.systemName}
            <span className="block text-blue-700">
              real ta'lim boshqaruvi.
            </span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-700">
            Universitet, o'qituvchi, guruh va talabalarni yagona tizimda boshqarish uchun ishlab chiqilgan platforma.
          </p>
          <div className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
            {[
              ['Universitet', 'tanlang'],
              ['Guruh', 'kiriting'],
              ['Ariza', 'admin tasdiqlaydi'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-3xl border border-blue-100 bg-white/70 p-5 text-slate-900 backdrop-blur-xl">
                <p className="text-2xl font-black">{value}</p>
                <p className="mt-1 text-sm text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, delay: 0.1 }} className="smooth-reveal rounded-[2rem] border border-blue-100 bg-white/70 p-4 backdrop-blur-2xl">
          <div className="rounded-[1.5rem] bg-white p-6 text-slate-950 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-600">Secure access</p>
                <h2 className="mt-1 text-3xl font-black tracking-tight">{mode === 'login' ? 'Kirish' : "Talaba ro'yxatdan o'tishi"}</h2>
              </div>
              <div className="rounded-2xl bg-slate-950 p-3 text-white">
                <Lock size={22} />
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2 rounded-3xl bg-slate-100 p-1">
              <button onClick={() => { setMode('login'); setAuthError(''); }} className={`rounded-[1.35rem] px-4 py-3 text-sm font-bold transition ${mode === 'login' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'}`}>Kirish</button>
              <button onClick={() => { setMode('student-register'); setAuthError(''); }} className={`rounded-[1.35rem] px-4 py-3 text-sm font-bold transition ${mode === 'student-register' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'}`}>Talaba ro'yxati</button>
            </div>

            {mode !== 'login' && (
              <div className="mt-5 rounded-3xl border border-blue-100 bg-blue-50 px-5 py-4 text-sm font-semibold text-blue-700">
                Faqat talaba ro'yxatdan o'tadi.
              </div>
            )}

            {mode === 'login' ? (
              <>
                <div className="mt-7 space-y-4">
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">Login yoki email</span>
                    <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500">
                      <Mail size={18} className="text-slate-400" />
                      <input className="w-full bg-transparent outline-none" value={loginValue} onChange={(event) => setLoginValue(event.target.value)} placeholder="Login yoki email kiriting" />
                    </div>
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">Parol</span>
                    <div className="mt-2 flex items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500">
                      <Lock size={18} className="text-slate-400" />
                      <input className="w-full bg-transparent outline-none" value={passwordValue} onChange={(event) => setPasswordValue(event.target.value)} type={showPassword ? 'text' : 'password'} placeholder="Parolni kiriting" />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} className="rounded-xl p-1 text-slate-500 transition hover:bg-white">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </label>
                </div>

                {forgotOpen && (
                  <div className="mt-4 rounded-3xl border border-blue-100 bg-blue-50 p-4">
                    <p className="text-sm font-semibold text-blue-700">Emailingizga tiklash kodi yuboriladi.</p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <input value={recoveryEmail} onChange={(event) => setRecoveryEmail(event.target.value)} placeholder="Email kiriting" className="flex-1 rounded-2xl border border-blue-100 bg-white px-4 py-3 text-slate-950 outline-none focus:ring-2 focus:ring-blue-500" />
                      <button onClick={sendRecoveryCode} className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white">Kod yuborish</button>
                    </div>
                    {recoveryCode && <p className="mt-3 text-sm font-bold text-emerald-700">Demo tiklash kodi: {recoveryCode}</p>}
                  </div>
                )}

                {authError && <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{authError}</p>}

                <button onClick={handleLogin} className="mt-7 flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-2xl">
                  Dashboardga kirish <Check size={18} />
                </button>
              </>
            ) : (
              <>
                <div className="mt-7 space-y-4">
                  <input value={registerName} onChange={(event) => setRegisterName(event.target.value)} placeholder="Talaba ism familiyasi" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={registerEmail} onChange={(event) => setRegisterEmail(event.target.value)} placeholder="Talaba emaili" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500" />
                  <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 focus-within:ring-2 focus-within:ring-blue-500">
                    <input value={registerPassword} onChange={(event) => setRegisterPassword(event.target.value)} type={showRegisterPassword ? 'text' : 'password'} placeholder="Parol" className="w-full bg-transparent outline-none" />
                    <button type="button" onClick={() => setShowRegisterPassword((value) => !value)} className="rounded-xl p-1 text-slate-500 transition hover:bg-white">
                      {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <select
                    value={registerRegion}
                    onChange={(event) => {
                      const nextRegion = event.target.value;
                      const nextUniversity = activeUniversities.find((university) => university.region === nextRegion) ?? activeUniversities[0];
                      setRegisterRegion(nextRegion);
                      setRegisterUniversityId(nextUniversity?.id ?? 1);
                      setRegisterFaculty('');
                      setRegisterDirection('');
                      setRegisterGroupCode('');
                    }}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {activeRegions.map((region) => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                  <select
                    value={registerUniversityId}
                    onChange={(event) => {
                      const nextId = Number(event.target.value);
                      setRegisterUniversityId(nextId);
                      setRegisterFaculty('');
                      setRegisterDirection('');
                      setRegisterGroupCode('');
                    }}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {regionUniversities.map((university) => (
                      <option key={university.id} value={university.id}>{university.name}</option>
                    ))}
                  </select>
                  <input value={registerFaculty} onChange={(event) => setRegisterFaculty(event.target.value)} placeholder="Fakultetni yozing (masalan: Kiberxavfsizlik fakulteti)" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={registerDirection} onChange={(event) => setRegisterDirection(event.target.value)} placeholder="Yo'nalishni yozing (masalan: Axborot xavfsizligi)" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500" />
                  <input value={registerGroupCode} onChange={(event) => setRegisterGroupCode(event.target.value)} placeholder="Guruh raqamini yozing" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                {authError && <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">{authError}</p>}
                <button onClick={handleStudentRegister} className="mt-7 flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-2xl">
                  Ariza yuborish <Check size={18} />
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function OwnerDashboard({
  user,
  onLogout,
  maintenanceMode,
  setMaintenanceMode,
  admins,
  setAdmins,
  adminPermissions,
  setAdminPermissions,
  reviewQueue,
  subjects,
  setSubjects,
  students,
  pendingApplications,
  setPendingApplications,
  teachers,
  studentTests,
  accessControls,
  setAccessControls,
  securityAlerts,
  blockedIps,
  setBlockedIps,
  setStudents,
  settings,
  setSettings,
  universities,
  setUniversities,
}: {
  user: DemoUser;
  onLogout: () => void;
  maintenanceMode: boolean;
  setMaintenanceMode: (value: boolean) => void;
  admins: AdminAccount[];
  setAdmins: React.Dispatch<React.SetStateAction<AdminAccount[]>>;
  adminPermissions: AdminPermissions;
  setAdminPermissions: React.Dispatch<React.SetStateAction<AdminPermissions>>;
  reviewQueue: ReviewTest[];
  subjects: SubjectRecord[];
  setSubjects: React.Dispatch<React.SetStateAction<SubjectRecord[]>>;
  students: StudentRecord[];
  pendingApplications: PendingStudentApplication[];
  setPendingApplications: React.Dispatch<React.SetStateAction<PendingStudentApplication[]>>;
  teachers: TeacherRecord[];
  studentTests: StudentTest[];
  accessControls: AccessControlRecord[];
  setAccessControls: React.Dispatch<React.SetStateAction<AccessControlRecord[]>>;
  securityAlerts: SecurityAlertRecord[];
  blockedIps: string[];
  setBlockedIps: React.Dispatch<React.SetStateAction<string[]>>;
  setStudents: React.Dispatch<React.SetStateAction<StudentRecord[]>>;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  universities: UniversityRecord[];
  setUniversities: React.Dispatch<React.SetStateAction<UniversityRecord[]>>;
}) {
  const [active, setActive] = useState(maintenanceMode ? 'vault' : 'command');
  const [chartFilter, setChartFilter] = useState<'weekly' | 'monthly' | 'groups'>('weekly');
  const subjectStats = buildSubjectStats(subjects, studentTests, settings.scoringValue);
  const gradedDurations = reviewQueue
    .filter((item) => item.submittedAt && item.gradedAt)
    .map((item) => Math.max(1, Math.round((new Date(item.gradedAt!).getTime() - new Date(item.submittedAt!).getTime()) / 60000)));
  const avgClearTime = gradedDurations.length
    ? Math.round(gradedDurations.reduce((sum, value) => sum + value, 0) / gradedDurations.length)
    : 0;
  const chartLabels = subjectStats.map((item) => item.name);
  const chartColors = ['#2563eb', '#16a34a', '#f97316', '#9333ea', '#0ea5e9'];
  const subjectChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: chartFilter === 'groups' ? 'Talabalar soni' : 'Test yechimlari',
        data: subjectStats.map((item) => (chartFilter === 'groups' ? item.students : item.tests)),
        backgroundColor: chartLabels.map((_, index) => chartColors[index % chartColors.length]),
        borderRadius: 14,
      },
      {
        label: 'Yig\'ilgan ball',
        data: subjectStats.map((item) => item.points),
        backgroundColor: '#8b5cf6',
        borderRadius: 14,
      },
    ],
  };
  const nav = [
    { key: 'command', label: 'Owner cockpit', icon: <Shield size={18} /> },
    { key: 'security', label: 'Buzib kirish alertlari', icon: <Siren size={18} /> },
    { key: 'data', label: "Barcha ma'lumotlar", icon: <Database size={18} /> },
    { key: 'subjects', label: 'Fanlar', icon: <BookOpen size={18} /> },
    { key: 'students', label: 'Talabalar', icon: <GraduationCap size={18} /> },
    { key: 'queue', label: 'Tekshiruv queue', icon: <PenTool size={18} /> },
    { key: 'analytics', label: 'Test avtomatizatsiyasi', icon: <BarChart3 size={18} /> },
    { key: 'admins', label: 'Admin governance', icon: <Users size={18} /> },
    { key: 'vault', label: 'Maxsus boshqaruv', icon: <Lock size={18} /> },
    { key: 'settings', label: 'Root settings', icon: <Settings size={18} /> },
  ];

  return (
    <DashboardShell user={user} title="Owner Executive Cockpit" subtitle={`Global boshqaruv: ${universities.length} ta universitet`} nav={nav} active={active} onSelect={setActive} onLogout={onLogout} appName={settings.systemName}>
      {active === 'command' && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-[2.5rem] border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-violet-50 p-7 text-slate-950 shadow-[0_28px_90px_rgba(37,99,235,0.14)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_15%,rgba(37,99,235,0.13),transparent_28%),radial-gradient(circle_at_82%_20%,rgba(147,51,234,0.12),transparent_32%)]" />
            <div className="relative grid gap-8 xl:grid-cols-[1.25fr_0.75fr] xl:items-center">
              <div>
                <div className="inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-xs font-black uppercase tracking-[0.28em] text-white">
                  Mustaqil ishni testga aylantirish tizimi
                </div>
                <h3 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight md:text-6xl">
                  Talaba mustaqil ish o'rniga test ishlab, avtomatik ball yig'adi.
                </h3>
                <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
                  O'qituvchi fan kiritadi. Talabaga faqat o'zi o'qiydigan fanlar chiqadi. Talaba shu fan bo'yicha test ishlaydi va har bir to'g'ri javob uchun 0.1 ball oladi.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">Fan biriktirish</span>
                  <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm">Test yechish</span>
                  <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">0.1 ball scoring</span>
                </div>
              </div>
              <div className="rounded-[2rem] border border-blue-100 bg-white/80 p-6 shadow-xl shadow-blue-500/10 backdrop-blur-xl">
                <p className="text-sm font-semibold text-blue-600">Avtomatik baholash</p>
                <div className="mt-5 flex items-end gap-3">
                  <span className="text-7xl font-black tracking-tight text-slate-950">0.1</span>
                  <span className="pb-3 text-2xl font-bold text-slate-500">ball</span>
                </div>
                <div className="mt-6 h-3 rounded-full bg-slate-100">
                  <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-blue-600 to-violet-600" />
                </div>
                <p className="mt-5 text-sm leading-6 text-slate-600">10 ta to'g'ri javob = 1.0 ball. O'qituvchi natijani panelda ko'radi.</p>
              </div>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Fanlar" value={`${subjects.length}`} helper="O'qituvchi kiritgan, bosib ko'ring" icon={<BookOpen size={22} />} onClick={() => setActive('subjects')} />
            <MetricCard label="Test yechimlari" value={`${studentTests.length}`} helper="Talabalar ishlagan, bosib ko'ring" icon={<PenTool size={22} />} onClick={() => setActive('analytics')} />
            <MetricCard label="Yig'ilgan ball" value={`${(studentTests.filter((test) => test.status === 'approved').length * 0.1).toFixed(1)}`} helper="0.1 ball model" icon={<TrendingUp size={22} />} onClick={() => setActive('analytics')} />
            <MetricCard label="Tekshiruv queue" value={`${reviewQueue.filter((test) => test.status === 'pending').length}`} helper="Teacher nazoratida real, bosib ko'ring" icon={<Users size={22} />} onClick={() => setActive('queue')} />
          </div>

          <Surface className="border-blue-200/70 bg-white/88 text-slate-900">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-sky-500">Teacher Performance</p>
                <h3 className="mt-2 text-3xl font-black text-slate-950">Pending Queue tozalash vaqti</h3>
                <p className="mt-2 text-sm font-medium text-slate-500">O'qituvchilar tekshirgan submissionlar bo'yicha o'rtacha clearing time.</p>
              </div>
              <div className="rounded-[24px] border border-cyan-200 bg-cyan-50 px-6 py-5 text-center shadow-[0_18px_45px_rgba(14,165,233,0.15)]">
                <p className="text-5xl font-black text-cyan-500">{avgClearTime || '-'}</p>
                <p className="mt-1 text-sm font-bold text-cyan-700">min avg</p>
              </div>
            </div>
          </Surface>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <Surface className="border-slate-900/10">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black">Test tizimi dinamikasi</h3>
                  <p className="text-sm text-slate-500">Haftalik test yechimlari va ball o'sishi</p>
                </div>
                <StatusBadge status="active" label="Owner live" />
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={studentGrowth}>
                    <defs><linearGradient id="health" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} /><stop offset="95%" stopColor="#2563eb" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<EmptyChartTooltip />} />
                    <Area dataKey="tests" name="Testlar" stroke="#2563eb" strokeWidth={3} fill="url(#health)" />
                    <Line dataKey="score" name="O'rtacha ball" stroke="#9333ea" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Surface>

            <Surface className="border-blue-100 bg-white/90">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-blue-50 p-3 text-blue-600"><Layers size={22} /></div>
                <div>
                  <p className="text-sm font-semibold text-blue-600">Loyiha workflow</p>
                  <h3 className="text-2xl font-black text-slate-950">Fan → Test → Ball</h3>
                </div>
              </div>
              <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-lg font-bold text-slate-950">Mustaqil ish avtomatlashtirildi</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">Talaba qo'lda mustaqil ish yozib topshirish o'rniga fan bo'yicha test ishlaydi. Tizim to'g'ri javoblarni avtomatik hisoblaydi.</p>
              </div>
              <div className="mt-5 space-y-3 text-sm text-slate-600">
                <p>1. O'qituvchi fan va mavzularni kiritadi.</p>
                <p>2. Talaba faqat o'z fanlarini ko'radi va test ishlaydi.</p>
                <p>3. Har to'g'ri javob 0.1 ball bo'lib yig'iladi.</p>
              </div>
            </Surface>
          </div>
        </div>
      )}

      {active === 'security' && <OwnerSecurityCenter alerts={securityAlerts} blockedIps={blockedIps} setBlockedIps={setBlockedIps} />}
      {active === 'data' && <OwnerAllDataCenter admins={admins} teachers={teachers} students={students} subjects={subjects} accessControls={accessControls} setAccessControls={setAccessControls} universities={universities} />}
      {active === 'subjects' && <OwnerSubjectsPanel subjects={subjects} setSubjects={setSubjects} teachers={teachers} students={students} universities={universities} setUniversities={setUniversities} />}
      {active === 'students' && <OwnerStudentsPanel students={students} setStudents={setStudents} pendingApplications={pendingApplications} setPendingApplications={setPendingApplications} />}
      {active === 'queue' && <OwnerQueuePanel reviewQueue={reviewQueue} />}
      {active === 'analytics' && (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Surface>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Scoring rules</p>
            <h3 className="mt-4 text-3xl font-black text-slate-950">Scoring qiymatini Owner boshqaradi</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">Talaba fani bo'yicha test ishlaydi. Har bir to'g'ri javob natijaga 0.1 ball qo'shadi. O'qituvchi mustaqil ishni qo'lda tekshirish o'rniga tayyor ballni ko'radi.</p>
            <div className="mt-5 rounded-3xl border border-blue-100 bg-blue-50 p-4">
              <label className="text-sm font-semibold text-blue-700">Har bir to'g'ri javob uchun ball</label>
              <input
                value={settings.scoringValue}
                onChange={(event) => setSettings((current) => ({ ...current, scoringValue: Number(event.target.value) || 0 }))}
                type="number"
                step="0.01"
                min="0"
                max="1"
                className="mt-2 w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-2xl font-black text-slate-950 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mt-6 space-y-0">
              {[
                ['Fan kiritish', 'O\'qituvchi fan va mavzularni kiritadi', 'subjects', 'active'],
                ['Talabaga fan chiqishi', 'Talabaga faqat o\'z fanlari chiqadi', 'students', 'active'],
                ['Ball yig\'ish', `To\'g\'ri javoblar ${settings.scoringValue} balldan yig\'iladi`, 'queue', settings.scoringValue > 0 ? 'active' : 'blocked'],
              ].map(([title, text, target, status], index, arr) => (
                <button key={title} onClick={() => setActive(target)} className="grid w-full grid-cols-[48px_1fr_auto] gap-4 text-left">
                  <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black text-white">0{index + 1}</div>
                    {index < arr.length - 1 && <div className="h-10 w-0.5 bg-blue-200" />}
                  </div>
                  <div className="pb-4">
                    <p className="font-black text-slate-950">{title}</p>
                    <p className="mt-1 text-sm text-slate-500">{text}</p>
                  </div>
                  <StatusBadge status={status as Status} label={status === 'active' ? 'Faol' : "O'chirilgan"} />
                </button>
              ))}
            </div>
          </Surface>
          <Surface>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h3 className="text-2xl font-black">Fanlar bo'yicha test va ball</h3>
              <div className="flex gap-2">
                {[
                  ['weekly', 'Haftalik'],
                  ['monthly', 'Oylik'],
                  ['groups', 'Guruhlar bo\'yicha'],
                ].map(([key, label]) => (
                  <button key={key} onClick={() => setChartFilter(key as 'weekly' | 'monthly' | 'groups')} className={`rounded-2xl px-4 py-2 text-sm font-bold ${chartFilter === key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 h-80">
              <ChartBar
                data={subjectChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom' },
                    tooltip: {
                      callbacks: {
                        afterBody: (items) => {
                          const index = items[0].dataIndex;
                          const item = subjectStats[index];
                          return [`Test topshirgan: ${item.students} talaba`, `O'rtacha ball: ${item.average}%`];
                        },
                      },
                    },
                  },
                  scales: { y: { beginAtZero: true }, x: { grid: { display: false } } },
                }}
              />
            </div>
          </Surface>
        </div>
      )}

      {active === 'admins' && (
        <AdminManagement
          admins={admins}
          setAdmins={setAdmins}
          permissions={adminPermissions}
          setPermissions={setAdminPermissions}
          universities={universities}
        />
      )}
      {active === 'vault' && <DarkVaultPanel maintenanceMode={maintenanceMode} setMaintenanceMode={setMaintenanceMode} />}
      {active === 'settings' && <SettingsPanel role="owner" settings={settings} setSettings={setSettings} currentUserCount={students.length} />}
    </DashboardShell>
  );
}

function OwnerSecurityCenter({
  alerts,
  blockedIps,
  setBlockedIps,
}: {
  alerts: SecurityAlertRecord[];
  blockedIps: string[];
  setBlockedIps: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const blockIp = (ip: string) => {
    setBlockedIps((items) => (items.includes(ip) ? items : [...items, ip]));
    void blockIpAddress(ip);
  };

  return (
    <div className="space-y-6">
      <SecurityBridgeCard />
      <SecurityAlertsPanel alerts={alerts.map(toSecurityViewModel)} blockedIps={blockedIps} onBlockIp={blockIp} />
    </div>
  );
}

function OwnerAllDataCenter({
  admins,
  teachers,
  students,
  subjects,
  accessControls,
  setAccessControls,
  universities,
}: {
  admins: AdminAccount[];
  teachers: TeacherRecord[];
  students: StudentRecord[];
  subjects: SubjectRecord[];
  accessControls: AccessControlRecord[];
  setAccessControls: React.Dispatch<React.SetStateAction<AccessControlRecord[]>>;
  universities: UniversityRecord[];
}) {
  const [selected, setSelected] = useState<{ title: string; lines: string[] } | null>(null);
  const [freezeMinutes, setFreezeMinutes] = useState('30');

  const controlFor = (email: string) => accessControls.find((item) => item.email === email.toLowerCase());
  const setUserAccess = (email: string, status: 'active' | 'blocked' | 'frozen') => {
    const normalizedEmail = email.toLowerCase();
    const minutes = Number(freezeMinutes) || 30;
    setAccessControls((items) => {
      const existing = items.find((item) => item.email === normalizedEmail);
      const next: AccessControlRecord = {
        email: normalizedEmail,
        status,
        failedAttempts: existing?.failedAttempts ?? 0,
        lastIp: existing?.lastIp,
        lastUserAgent: existing?.lastUserAgent,
        snapshot: existing?.snapshot,
        frozenUntil: status === 'frozen' ? new Date(Date.now() + minutes * 60 * 1000).toISOString() : undefined,
      };
      return existing ? items.map((item) => (item.email === normalizedEmail ? next : item)) : [...items, next];
    });
  };

  const rows = [
    ...admins.map((admin) => ({
      type: 'Admin',
      name: admin.name,
      email: admin.email,
      scope: `Status: ${admin.status}, parol: ${admin.password}`,
      status: admin.status,
      lines: [`Email: ${admin.email}`, `Parol: ${admin.password}`, `Status: ${admin.status}`, `Universitet: ${universityName(universities, admin.universityId)}`],
    })),
    ...teachers.map((teacher) => ({
      type: "O'qituvchi",
      name: teacher.name,
      email: teacher.email,
      scope: teacher.subjects.join(', '),
      status: 'active' as Status,
      lines: [`Fanlari: ${teacher.subjects.join(', ')}`, `Email: ${teacher.email}`, `Universitet: ${universityName(universities, teacher.universityId)}`],
    })),
    ...students.map((student) => ({
      type: 'Talaba',
      name: student.name,
      email: student.email,
      scope: `${universityName(universities, student.universityId)}, ${student.groupCode ?? 'guruh yoq'}, ${student.tests} test`,
      status: student.score >= 80 ? 'approved' as Status : 'pending' as Status,
      lines: [`Universitet: ${universityName(universities, student.universityId)}`, `Guruh: ${student.groupCode ?? 'yoq'}`, `Fanlari: ${student.subjects.join(', ')}`, `Testlari: ${student.tests}`, `Ball: ${student.score}%`],
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-3">
        <MetricCard label="Adminlar" value={`${admins.length}`} helper="Bosib batafsil ko'ring" icon={<Shield size={22} />} onClick={() => setSelected({ title: 'Adminlar', lines: admins.map((admin) => `${admin.name} | ${admin.email} | ${admin.status}`) })} />
        <MetricCard label="O'qituvchilar" value={`${teachers.length}`} helper={`${subjects.length} fan bilan bog'langan`} icon={<Users size={22} />} onClick={() => setSelected({ title: "O'qituvchilar", lines: teachers.map((teacher) => `${teacher.name} | ${teacher.subjects.join(', ')}`) })} />
        <MetricCard label="Talabalar" value={`${students.length}`} helper="Real ro'yxat soni" icon={<GraduationCap size={22} />} onClick={() => setSelected({ title: 'Talabalar', lines: students.map((student) => `${student.name} | ${student.tests} test | ${student.score}%`) })} />
      </div>
      <Surface>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-2xl font-black">Owner full data view</h3>
            <p className="text-sm text-slate-500">Admin + O'qituvchi + Talaba ma'lumotlari bitta joyda. Admin panelda bu to'liq ko'rinmaydi.</p>
          </div>
          <div className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">OWNER READ ALL</div>
        </div>
        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
          {rows.map((row) => (
            <div
              key={`${row.type}-${row.email}`}
              className="grid w-full gap-4 border-b border-slate-200 bg-white/75 p-4 text-left transition last:border-0 hover:bg-blue-50/60 xl:grid-cols-[120px_1fr_1fr_1.2fr_110px_270px] xl:items-center"
            >
              <button onClick={() => setSelected({ title: `${row.type}: ${row.name}`, lines: row.lines })} className="text-left font-black text-blue-600">{row.type}</button>
              <button onClick={() => setSelected({ title: `${row.type}: ${row.name}`, lines: row.lines })} className="text-left font-bold text-slate-950">{row.name}</button>
              <p className="text-sm text-slate-500">{row.email}</p>
              <p className="text-sm text-slate-600">{row.scope}</p>
              <StatusBadge status={(controlFor(row.email)?.status ?? row.status) as Status} />
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setUserAccess(row.email, 'blocked')} className="rounded-2xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">Bloklash</button>
                <button onClick={() => setUserAccess(row.email, 'frozen')} className="rounded-2xl bg-cyan-50 px-3 py-2 text-xs font-bold text-cyan-700">Muzlatish</button>
                <button onClick={() => setUserAccess(row.email, 'active')} className="rounded-2xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">Ochish</button>
              </div>
            </div>
          ))}
        </div>
      </Surface>
      <Surface>
        <h3 className="text-2xl font-black">Muzlatish va avtomatik bloklash</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-[220px_1fr] md:items-center">
          <label className="text-sm font-semibold text-slate-600">Muzlatish vaqti (minut)</label>
          <input value={freezeMinutes} onChange={(event) => setFreezeMinutes(event.target.value)} type="number" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="mt-5 space-y-3">
          {accessControls.length === 0 ? (
            <p className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-500">Hozircha bloklangan yoki xato urinish qilgan foydalanuvchi yo'q.</p>
          ) : (
            accessControls.map((item) => (
              <div key={item.email} className="rounded-3xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-black text-slate-950">{item.email}</p>
                    <p className="mt-1 text-sm text-slate-500">Xato urinishlar: {item.failedAttempts} | IP: {item.lastIp ?? 'hali yoq'} | Muzlatilgan: {item.frozenUntil ? new Date(item.frozenUntil).toLocaleString() : 'yoq'}</p>
                    {item.snapshot && <p className="mt-2 rounded-2xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">Snapshot: {item.snapshot}</p>}
                  </div>
                  <StatusBadge status={item.status as Status} />
                </div>
              </div>
            ))
          )}
        </div>
      </Surface>
      {selected && (
        <Surface className="border-blue-200 bg-blue-50/80">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black">{selected.title}</h3>
            <button onClick={() => setSelected(null)} className="rounded-2xl bg-white px-4 py-2 font-bold text-slate-700">Yopish</button>
          </div>
          <div className="mt-5 grid gap-3">
            {selected.lines.map((line) => (
              <div key={line} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
                {line}
              </div>
            ))}
          </div>
        </Surface>
      )}
    </div>
  );
}

function OwnerSubjectsPanel({
  subjects,
  setSubjects,
  teachers,
  students,
  universities,
  setUniversities,
}: {
  subjects: SubjectRecord[];
  setSubjects: React.Dispatch<React.SetStateAction<SubjectRecord[]>>;
  teachers: TeacherRecord[];
  students: StudentRecord[];
  universities: UniversityRecord[];
  setUniversities: React.Dispatch<React.SetStateAction<UniversityRecord[]>>;
}) {
  const [selected, setSelected] = useState<SubjectRecord | null>(null);
  const selectedSubject = selected ? subjects.find((subject) => subject.id === selected.id) ?? selected : null;
  const [detailMode, setDetailMode] = useState<'overview' | 'teacher' | 'topics' | 'courses' | 'students'>('overview');
  const [newUniversityName, setNewUniversityName] = useState('');
  const [newUniversityRegion, setNewUniversityRegion] = useState('Jizzax');
  const addUniversity = async () => {
    if (!newUniversityName.trim()) return;
    const inserted = await createUniversitySource(newUniversityName.trim(), newUniversityRegion.trim());
    setUniversities((items) => [
      ...items,
      {
        id: inserted?.id ?? Date.now(),
        name: newUniversityName.trim(),
        domain: inserted?.domain ?? '',
        region: newUniversityRegion.trim(),
        status: 1,
        faculties: [{ name: 'Umumiy fakultet', directions: ['Umumiy yo\'nalish'] }],
        groups: [],
      },
    ]);
    setNewUniversityName('');
  };
  const deleteUniversity = async (id: number) => {
    await disableUniversitySource(id);
    setUniversities((items) => items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <Surface>
        <h3 className="text-2xl font-black">Universitetlar bazasi</h3>
        <p className="mt-1 text-sm text-slate-500">Faqat Owner universitet qo'shadi yoki o'chiradi. Ro'yxatdan o'tishda talaba shu bazadan tanlaydi.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-[1fr_180px_auto]">
          <input value={newUniversityName} onChange={(event) => setNewUniversityName(event.target.value)} placeholder="Yangi universitet nomi" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <input value={newUniversityRegion} onChange={(event) => setNewUniversityRegion(event.target.value)} placeholder="Viloyat" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={addUniversity} className="rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 font-bold text-white">Add</button>
        </div>
        <div className="mt-6 space-y-3">
          {universities.map((university) => (
            <div key={university.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_160px_auto] md:items-center">
              <p className="font-black text-slate-950">{university.name}</p>
              <p className="text-sm text-slate-500">{university.region}</p>
              <button onClick={() => deleteUniversity(university.id)} className="rounded-2xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">O'chirish</button>
            </div>
          ))}
        </div>
      </Surface>
      <Surface>
        <h3 className="text-2xl font-black">Fanlar ro'yxati</h3>
        <p className="mt-1 text-sm text-slate-500">Fanlar soni real massivdan olinadi. Har bir qator bosiladi.</p>
        <div className="mt-6 grid gap-3">
          {subjects.map((subject) => (
            <div key={subject.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:bg-blue-50 md:grid-cols-[1fr_1fr_120px_120px] md:items-center">
              <button onClick={() => { setSelected(subject); setDetailMode('overview'); }} className="text-left font-black text-slate-950">{subject.name}</button>
              <button onClick={() => { setSelected(subject); setDetailMode('teacher'); }} className="text-left text-sm font-semibold text-blue-600 underline-offset-4 hover:underline">{subject.teacher}</button>
              <button onClick={() => { setSelected(subject); setDetailMode('topics'); }} className="text-left font-bold text-blue-600 underline-offset-4 hover:underline">{subject.topics} mavzu</button>
              <button onClick={() => { setSelected(subject); setDetailMode('students'); }} className="text-left font-bold text-violet-600 underline-offset-4 hover:underline">{subject.students} talaba</button>
            </div>
          ))}
        </div>
      </Surface>
      {selectedSubject && (
        <SubjectLinkedDetail
          subject={selectedSubject}
          mode={detailMode}
          setSubjects={setSubjects}
          teachers={teachers}
          students={students}
          onModeChange={setDetailMode}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function SubjectLinkedDetail({
  subject,
  mode,
  setSubjects,
  teachers,
  students,
  onModeChange,
  onClose,
}: {
  subject: SubjectRecord;
  mode: 'overview' | 'teacher' | 'topics' | 'courses' | 'students';
  setSubjects: React.Dispatch<React.SetStateAction<SubjectRecord[]>>;
  teachers: TeacherRecord[];
  students: StudentRecord[];
  onModeChange: (mode: 'overview' | 'teacher' | 'topics' | 'courses' | 'students') => void;
  onClose: () => void;
}) {
  const teacher = teachers.find((item) => item.name === subject.teacher);
  const relatedStudents = students.filter((student) => student.subjects.includes(subject.name));
  const topics = getSubjectTopics(subject);
  const [topicFilter, setTopicFilter] = useState<number | 'all'>('all');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicCourse, setNewTopicCourse] = useState(subject.courses?.[0] ?? 1);
  const [editingTopicId, setEditingTopicId] = useState<number | null>(null);
  const [editingTopicTitle, setEditingTopicTitle] = useState('');

  const updateSubject = (updater: (current: SubjectRecord) => SubjectRecord) => {
    setSubjects((items) => items.map((item) => (item.id === subject.id ? updater(item) : item)));
  };

  const addTopic = () => {
    if (!newTopicTitle.trim()) return;
    const nextTopic: SubjectTopic = { id: Date.now(), title: newTopicTitle.trim(), course: Number(newTopicCourse) || 1 };
    updateSubject((current) => {
      const topicList = [...getSubjectTopics(current), nextTopic];
      const courses = Array.from(new Set([...(current.courses ?? [1]), nextTopic.course])).sort((a, b) => a - b);
      return { ...current, topics: topicList.length, topicList, courses };
    });
    setNewTopicTitle('');
  };

  const deleteTopic = (topicId: number) => {
    updateSubject((current) => {
      const topicList = getSubjectTopics(current).filter((topic) => topic.id !== topicId);
      return { ...current, topics: topicList.length, topicList };
    });
  };

  const saveTopic = (topicId: number) => {
    updateSubject((current) => ({
      ...current,
      topicList: getSubjectTopics(current).map((topic) => (topic.id === topicId ? { ...topic, title: editingTopicTitle || topic.title } : topic)),
    }));
    setEditingTopicId(null);
    setEditingTopicTitle('');
  };

  const toggleCourse = (course: number) => {
    updateSubject((current) => {
      const exists = current.courses?.includes(course);
      const courses = exists ? (current.courses ?? []).filter((item) => item !== course) : [...(current.courses ?? []), course];
      return { ...current, courses: courses.length ? courses.sort((a, b) => a - b) : [course] };
    });
  };

  const filteredTopics = topicFilter === 'all' ? topics : topics.filter((topic) => topic.course === topicFilter);

  return (
    <Surface className="border-blue-200 bg-blue-50/80">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-2xl font-black">{subject.name}</h3>
          <p className="text-sm text-slate-500">Bog'langan ma'lumotlar</p>
        </div>
        <button onClick={onClose} className="rounded-2xl bg-white px-4 py-2 font-bold text-slate-700">Yopish</button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {[
          ['overview', 'Umumiy'],
          ['teacher', "O'qituvchi"],
          ['topics', 'Mavzular'],
          ['courses', 'Kurslar'],
          ['students', 'Talabalar'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => onModeChange(key as 'overview' | 'teacher' | 'topics' | 'courses' | 'students')} className={`rounded-2xl px-4 py-2 text-sm font-bold ${mode === key ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-3">
        {mode === 'overview' && [
          `O'qituvchi: ${subject.teacher}`,
          `Mavzular: ${subject.topics}`,
          `Kurslar: ${(subject.courses ?? [1]).map((course) => `${course}-kurs`).join(', ')}`,
          `Talabalar: ${subject.students}`,
        ].map((line) => <div key={line} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">{line}</div>)}

        {mode === 'teacher' && (
          <div className="rounded-2xl bg-white p-4 text-sm text-slate-700 shadow-sm">
            <p className="font-black text-slate-950">{teacher?.name ?? subject.teacher}</p>
            <p className="mt-2">Email: {teacher?.email ?? 'kiritilmagan'}</p>
            <p>Telefon: {teacher?.phone ?? 'kiritilmagan'}</p>
            <p>Fanlari: {teacher?.subjects.join(', ') ?? subject.name}</p>
          </div>
        )}

        {mode === 'topics' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setTopicFilter('all')} className={`rounded-2xl px-4 py-2 text-sm font-bold ${topicFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}>Hammasi</button>
              {(subject.courses ?? [1]).map((course) => (
                <button key={course} onClick={() => setTopicFilter(course)} className={`rounded-2xl px-4 py-2 text-sm font-bold ${topicFilter === course ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}>{course}-kurs</button>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_120px_auto]">
              <input value={newTopicTitle} onChange={(event) => setNewTopicTitle(event.target.value)} placeholder="Yangi mavzu nomi" className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none" />
              <select value={newTopicCourse} onChange={(event) => setNewTopicCourse(Number(event.target.value))} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none">
                {[1, 2, 3, 4].map((course) => <option key={course} value={course}>{course}-kurs</option>)}
              </select>
              <button onClick={addTopic} className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-black text-white">Mavzu qo'shish</button>
            </div>
            {filteredTopics.map((topic) => (
              <div key={topic.id} className="grid gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm md:grid-cols-[1fr_100px_auto] md:items-center">
                {editingTopicId === topic.id ? (
                  <input value={editingTopicTitle} onChange={(event) => setEditingTopicTitle(event.target.value)} className="rounded-xl bg-slate-50 px-3 py-2 outline-none" />
                ) : (
                  <span>{topic.title}</span>
                )}
                <span className="font-black text-blue-600">{topic.course}-kurs</span>
                <div className="flex gap-2">
                  {editingTopicId === topic.id ? (
                    <button onClick={() => saveTopic(topic.id)} className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700">Saqlash</button>
                  ) : (
                    <button onClick={() => { setEditingTopicId(topic.id); setEditingTopicTitle(topic.title); }} className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-black text-blue-700">Tahrirlash</button>
                  )}
                  <button onClick={() => deleteTopic(topic.id)} className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-700">O'chirish</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mode === 'courses' && (
          <div className="space-y-4">
            <p className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">Fan qaysi kurslarda o'tilishini tanlang.</p>
            <div className="grid gap-3 sm:grid-cols-4">
              {[1, 2, 3, 4].map((course) => {
                const active = (subject.courses ?? [1]).includes(course);
                return (
                  <button key={course} onClick={() => toggleCourse(course)} className={`rounded-2xl px-4 py-4 text-sm font-black ${active ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'}`}>
                    {course}-kurs {active ? 'Faol' : 'Yopiq'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'students' && (relatedStudents.length ? relatedStudents : []).map((student) => (
          <div key={student.id} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">
            {student.name} | {student.groupCode ?? 'guruh yoq'} | {student.score}%
          </div>
        ))}
        {mode === 'students' && relatedStudents.length === 0 && <div className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-500 shadow-sm">Bu fanga biriktirilgan talaba yo'q.</div>}
      </div>
    </Surface>
  );
}

function OwnerStudentsPanel({
  students,
  setStudents,
  pendingApplications,
  setPendingApplications,
}: {
  students: StudentRecord[];
  setStudents: React.Dispatch<React.SetStateAction<StudentRecord[]>>;
  pendingApplications: PendingStudentApplication[];
  setPendingApplications: React.Dispatch<React.SetStateAction<PendingStudentApplication[]>>;
}) {
  const [selected, setSelected] = useState<StudentRecord | null>(null);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [toast, setToast] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [scoreHistory, setScoreHistory] = useState<Array<{ id: number; name: string; delta: number; score: number; time: string }>>([]);
  const pendingStudents = pendingApplications;
  const previewStudents = pendingStudents.length
    ? pendingStudents.slice(0, 2)
    : students.slice(0, 2).map((student) => ({ ...student, status: 'pending' as Status }));
  const visibleStudents = students.filter((student) => {
    const query = studentSearch.trim().toLowerCase();
    if (!query) return true;
    return [student.name, student.email, student.groupCode, String(student.id)].some((value) => (value ?? '').toLowerCase().includes(query));
  });
  const progressClass = (score: number) => {
    if (score <= 40) return 'bg-gradient-to-r from-rose-500 to-red-400';
    if (score <= 75) return 'bg-gradient-to-r from-amber-400 to-yellow-300';
    return 'bg-gradient-to-r from-emerald-500 to-green-400';
  };
  const toggleStudent = (id: number) => setSelectedIds((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  const bulkBlock = () => {
    setStudents((items) => items.map((student) => (selectedIds.includes(student.id) ? { ...student, status: 'blocked' } : student)));
    setSelectedIds([]);
    showToast('Tanlangan talabalar bloklandi.');
  };
  const bulkDelete = () => {
    setStudents((items) => items.filter((student) => !selectedIds.includes(student.id)));
    setSelectedIds([]);
    showToast('Tanlangan talabalar o\'chirildi.');
  };
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoadingStudents(true);
      const rows = await fetchOwnerStudents();
      if (!cancelled && rows) setStudents((current) => {
    const merged = rows.map((row) => ({
          ...current.find((item) => item.id === row.id),
          id: row.id,
          name: row.name,
          email: row.email,
          password: current.find((item) => item.id === row.id)?.password ?? 'hidden',
          subjects: row.subjects,
          tests: row.tests,
          score: row.score,
          status: row.status,
          groupCode: row.groupCode,
          lastActive: row.lastActive,
        } as StudentRecord));
        return merged.length ? merged : current;
      });
      if (!cancelled) setLoadingStudents(false);
    };

    void load();
    const id = window.setInterval(load, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [setStudents]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const approveStudent = async (studentId: number) => {
    const application = pendingApplications.find((item) => item.id === studentId);
    const ok = await approveStudentApi(studentId);
    if (application) {
      setStudents((items) => [{
        id: application.id,
        name: application.name,
        email: application.email,
        password: application.password,
        faculty: application.faculty,
        direction: application.direction,
        subjects: [application.direction],
        tests: 0,
        score: 0,
        status: 'active',
        universityId: application.universityId,
        groupCode: application.groupCode,
        lastActive: 'just now',
        grades: {},
        history: [],
      }, ...items]);
      setPendingApplications((items) => items.filter((item) => item.id !== studentId));
    } else {
      setStudents((items) => items.map((item) => (item.id === studentId ? { ...item, status: 'active' } : item)));
      setSelected((current) => (current?.id === studentId ? { ...current, status: 'active' } : current));
    }
    if (!ok) showToast('Offline rejim: tasdiqlash lokal bazada saqlandi.');
  };
  const deleteStudent = async (studentId: number) => {
    const ok = await deleteStudentApi(studentId);
    setPendingApplications((items) => items.filter((item) => item.id !== studentId));
    setStudents((items) => items.filter((item) => item.id !== studentId));
    setSelected((current) => (current?.id === studentId ? null : current));
    if (!ok) showToast('Offline rejim: o\'chirish lokal bazada saqlandi.');
  };
  const changeScore = async (studentId: number, delta: number) => {
    const nextStudent = students.find((item) => item.id === studentId);
    const nextScore = Math.max(0, Math.min(100, (nextStudent?.score ?? 0) + delta));
    const ok = await updatePercentageApi(studentId, nextScore);
    if (nextStudent) {
      setScoreHistory((items) => [
        { id: Date.now(), name: nextStudent.name, delta, score: nextScore, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ...items,
      ].slice(0, 8));
    }
    setStudents((items) =>
      items.map((item) =>
        item.id === studentId ? { ...item, score: Math.max(0, Math.min(100, item.score + delta)) } : item,
      ),
    );
    setSelected((current) => (current?.id === studentId ? { ...current, score: Math.max(0, Math.min(100, current.score + delta)) } : current));
    if (!ok) showToast('Offline rejim: foiz lokal bazada yangilandi.');
  };

  return (
    <div className="space-y-6">
      <Surface className="border-amber-200 bg-amber-50/80">
        {loadingStudents && <Loader2 className="float-right animate-spin text-blue-500" size={20} />}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black">Yangi talabalar</h3>
            <p className="mt-1 text-sm text-slate-600">Ro'yxatdan o'tgan talabalar avval pending bo'ladi. Owner tasdiqlasa active bo'ladi.</p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-white px-4 py-2 text-sm font-black text-amber-700">
            <span className="absolute inset-y-0 -left-10 w-10 animate-[particles-float_2.8s_linear_infinite] bg-white/50 blur-md" />
            <span>{pendingStudents.length} pending</span>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          {previewStudents.map((student) => (
              <div key={student.id} className={`grid gap-3 rounded-3xl bg-white p-4 md:grid-cols-[1fr_1fr_auto] md:items-center ${pendingStudents.length === 0 ? 'opacity-55 grayscale' : ''}`}>
                <div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-slate-100" />
                    <div>
                      <p className="font-black text-slate-950">{student.name}</p>
                      <p className="flex items-center gap-1 text-sm text-slate-500"><Clock size={14} /> just now</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-500">{student.email} | {student.groupCode ?? ''}</p>
                <div className="flex gap-2">
                  <button disabled={pendingStudents.length === 0} onClick={() => approveStudent(student.id)} className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700 disabled:opacity-40">Tasdiqlash</button>
                  <button disabled={pendingStudents.length === 0} onClick={() => deleteStudent(student.id)} className="rounded-2xl bg-rose-50 px-4 py-2 text-sm font-black text-rose-700 disabled:opacity-40">O'chirish</button>
                </div>
              </div>
          ))}
        </div>
      </Surface>
      <Surface>
        {loadingStudents && <Loader2 className="float-right animate-spin text-blue-500" size={20} />}
        <h3 className="text-2xl font-black">Talabalar ro'yxati</h3>
        <div className="mt-3 rounded-3xl border border-blue-100 bg-blue-50 p-4 text-sm font-bold text-blue-700">
          Foizni faqat Owner oshiradi yoki kamaytiradi. O'zgarish bazaga saqlanadi.
        </div>
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm lg:w-[420px]">
            <Search size={18} className="text-blue-500" />
            <input value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} placeholder="Ism, email, guruh yoki ID bo'yicha qidirish" className="w-full bg-transparent text-sm outline-none" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button disabled={selectedIds.length === 0} onClick={bulkBlock} className="rounded-2xl bg-amber-50 px-4 py-2 text-sm font-black text-amber-700 disabled:opacity-40">Bulk block</button>
            <button disabled={selectedIds.length === 0} onClick={bulkDelete} className="rounded-2xl bg-rose-50 px-4 py-2 text-sm font-black text-rose-700 disabled:opacity-40">Bulk delete</button>
            <span className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">{selectedIds.length} selected</span>
          </div>
        </div>
        <div className="mt-6 grid gap-3">
          {loadingStudents && students.length === 0 && [1, 2, 3].map((item) => (
            <div key={item} className="h-20 animate-pulse rounded-3xl bg-slate-100" />
          ))}
          {visibleStudents.length === 0 && !loadingStudents && (
            <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50 p-6 text-center text-sm font-bold text-blue-700">Bunday talaba mavjud emas.</div>
          )}
          {visibleStudents.map((student) => (
            <div key={student.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:bg-blue-50 md:grid-cols-[1.3fr_1fr_150px_220px_160px] md:items-center">
              <div className="flex items-center gap-3">
                <button onClick={() => toggleStudent(student.id)} className="text-blue-600">
                  {selectedIds.includes(student.id) ? <CheckSquare size={20} /> : <Square size={20} />}
                </button>
                <button onClick={() => setSelected(student)} className="flex items-center gap-3 text-left font-black text-slate-950">
                <img src={`https://i.pravatar.cc/80?u=${student.email}`} alt={student.name} className="h-11 w-11 rounded-2xl object-cover" />
                <span>{student.name}</span>
                </button>
              </div>
              <p className="text-sm text-slate-500">{student.email}</p>
              <div>
                <p className="font-bold text-blue-600">{student.tests} test</p>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${progressClass(student.score)}`} style={{ width: `${Math.min(100, student.score)}%` }} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => changeScore(student.id, -1)} className="flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-50 font-black text-rose-600 transition hover:bg-rose-100 hover:scale-105">-</button>
                <span className="min-w-14 text-center font-black text-violet-600">{student.score}%</span>
                <button onClick={() => changeScore(student.id, 1)} className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 font-black text-emerald-600 transition hover:bg-emerald-100 hover:scale-105">+</button>
                <span className="inline-flex items-center gap-1"><StatusBadge status={student.status ?? 'active'} />{student.status === 'blocked' && <KeyRound size={15} className="text-slate-500" />}</span>
              </div>
              <p className="flex items-center gap-1 text-sm font-semibold text-slate-500"><Clock size={14} /> {student.lastActive ?? '2 daqiqa oldin'}</p>
            </div>
          ))}
        </div>
      </Surface>
      {selected && (
        <Surface className="border-blue-200 bg-blue-50/80">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-black">{selected.name}</h3>
            <button onClick={() => setSelected(null)} className="rounded-2xl bg-white px-4 py-2 font-bold text-slate-700">Yopish</button>
          </div>
          <div className="mt-5 grid gap-3">
            {[`Email: ${selected.email}`, `Fanlari: ${selected.subjects.join(', ')}`, `Testlari: ${selected.tests}`].map((line) => (
              <div key={line} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">{line}</div>
            ))}
            <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
              <span className="text-sm font-semibold text-slate-700">Ball: {selected.score}%</span>
              <div className="flex gap-2">
                <button onClick={() => changeScore(selected.id, -1)} className="rounded-2xl bg-rose-50 px-4 py-2 font-black text-rose-600">-1%</button>
                <button onClick={() => changeScore(selected.id, 1)} className="rounded-2xl bg-emerald-50 px-4 py-2 font-black text-emerald-600">+1%</button>
              </div>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-slate-700"><History size={16} /> O'zgarishlar tarixi</div>
              <div className="mt-3 space-y-2">
                {scoreHistory.filter((item) => item.name === selected.name).length === 0 ? (
                  <p className="text-sm text-slate-500">Hali o'zgarish yo'q.</p>
                ) : scoreHistory.filter((item) => item.name === selected.name).map((item) => (
                  <p key={item.id} className="text-sm text-slate-600">{item.time}: {item.delta > 0 ? '+' : ''}{item.delta}% → {item.score}%</p>
                ))}
              </div>
            </div>
          </div>
        </Surface>
      )}
      {toast && <div className="fixed bottom-6 right-6 z-50 rounded-3xl bg-slate-950 px-5 py-4 text-sm font-bold text-white shadow-2xl">{toast}</div>}
    </div>
  );
}

function OwnerQueuePanel({ reviewQueue }: { reviewQueue: ReviewTest[] }) {
  const [selected, setSelected] = useState<ReviewTest | null>(null);
  const pending = reviewQueue.filter((test) => test.status === 'pending');
  return (
    <div className="space-y-6">
      <Surface>
        <h3 className="text-2xl font-black">Teacher tekshiruv queue</h3>
        <p className="mt-1 text-sm text-slate-500">Pending testlar soni: {pending.length}. Qator bosilsa test tafsiloti ochiladi.</p>
        <div className="mt-6 grid gap-3">
          {reviewQueue.map((test) => (
            <button key={test.id} onClick={() => setSelected(test)} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:bg-blue-50 md:grid-cols-[1fr_1fr_120px] md:items-center">
              <div>
                <p className="font-black text-slate-950">{test.question}</p>
                <p className="text-sm text-slate-500">{test.student} | {test.subject}</p>
              </div>
              <p className="text-sm text-slate-500">{test.topic} | {test.difficulty}</p>
              <StatusBadge status={test.status} />
            </button>
          ))}
        </div>
      </Surface>
      {selected && <OwnerDetail title={selected.question} lines={[`Talaba: ${selected.student}`, `Fan: ${selected.subject}`, `Mavzu: ${selected.topic}`, `Status: ${selected.status}`]} onClose={() => setSelected(null)} />}
    </div>
  );
}

function OwnerDetail({ title, lines, onClose }: { title: string; lines: string[]; onClose: () => void }) {
  return (
    <Surface className="border-blue-200 bg-blue-50/80">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black">{title}</h3>
        <button onClick={onClose} className="rounded-2xl bg-white px-4 py-2 font-bold text-slate-700">Yopish</button>
      </div>
      <div className="mt-5 grid gap-3">
        {lines.map((line) => (
          <div key={line} className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm">{line}</div>
        ))}
      </div>
    </Surface>
  );
}

function DarkVaultPanel({ maintenanceMode, setMaintenanceMode }: { maintenanceMode: boolean; setMaintenanceMode: (value: boolean) => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [message, setMessage] = useState('');

  const unlock = () => {
    if (login === 'dark' && password === 'web') {
      setUnlocked(true);
      setMessage('Maxsus boshqaruv ochildi. Barcha harakatlar audit logga yoziladi.');
    } else {
      setMessage('Login yoki parol xato.');
    }
  };

  if (!unlocked) {
    return (
      <Surface className="border-blue-100 bg-white/95">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-blue-50 p-3 text-blue-600"><Lock size={22} /></div>
            <div>
              <p className="text-sm font-semibold text-blue-600">Alohida owner kirishi</p>
              <h3 className="text-3xl font-black text-slate-950">Maxsus boshqaruv login</h3>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">Demo login: dark, parol: web. Productionda buni hardcode qilmaslik kerak, alohida server-side RBAC va audit talab qilinadi.</p>
          <div className="mt-6 space-y-4">
            <input value={login} onChange={(event) => setLogin(event.target.value)} placeholder="login" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-950 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500" />
            <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="parol" type="password" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-950 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500" />
            <button onClick={unlock} className="flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 font-black text-white shadow-lg shadow-blue-600/20">
              <Unlock size={18} /> Maxsus qismga kirish
            </button>
          </div>
          {message && <p className="mt-4 text-sm text-blue-600">{message}</p>}
        </div>
      </Surface>
    );
  }

  return (
    <div className="space-y-6">
      <Surface className="border-blue-100 bg-gradient-to-br from-white via-blue-50 to-violet-50">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">MAXSUS BOSHQARUV OCHILDI</p>
            <h3 className="mt-3 text-3xl font-black text-slate-950">404 maintenance control</h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Saytni vaqtincha 404/maintenance rejimga tushirish yoki qayta ochish. Bu demo toggle, productionda server flag bilan qilinadi.</p>
          </div>
          <button onClick={() => setMaintenanceMode(!maintenanceMode)} className={`flex items-center gap-2 rounded-3xl px-6 py-4 font-black shadow-xl ${maintenanceMode ? 'bg-emerald-400 text-slate-950' : 'bg-rose-500 text-white'}`}>
            <Power size={19} /> {maintenanceMode ? 'Saytni qayta ochish' : 'Saytni 404 ga tushirish'}
          </button>
        </div>
      </Surface>

      <div className="grid gap-6 lg:grid-cols-2">
        <Surface>
          <h3 className="text-2xl font-black">Maxfiy tizim yozuvlari</h3>
          <div className="mt-5 space-y-3">
            {['SUPABASE_URL: ****.supabase.co', 'OWNER_RECOVERY_KEY: ****-****-91A', 'MAINTENANCE_FLAG: ' + (maintenanceMode ? 'ON' : 'OFF')].map((item) => (
              <div key={item} className="rounded-2xl bg-slate-100 px-4 py-3 font-mono text-sm text-slate-700">{item}</div>
            ))}
          </div>
        </Surface>
        <Surface>
          <h3 className="text-2xl font-black">Danger zone</h3>
          <p className="mt-2 text-sm text-slate-500">Real o'chirish xavfli. Demo uchun faqat audit yozuvi ko'rsatiladi.</p>
          <button className="mt-5 flex items-center gap-2 rounded-3xl bg-rose-50 px-5 py-4 font-black text-rose-700 ring-1 ring-rose-200">
            <Trash2 size={18} /> Delete request yaratish
          </button>
        </Surface>
      </div>
    </div>
  );
}

function AdminManagement({
  admins,
  setAdmins,
  permissions,
  setPermissions,
  universities,
}: {
  admins: AdminAccount[];
  setAdmins: React.Dispatch<React.SetStateAction<AdminAccount[]>>;
  permissions: AdminPermissions;
  setPermissions: React.Dispatch<React.SetStateAction<AdminPermissions>>;
  universities: UniversityRecord[];
}) {
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminRegion, setNewAdminRegion] = useState(regions[0] ?? 'Toshkent');
  const [newAdminUniversityId, setNewAdminUniversityId] = useState(universities[0]?.id ?? 1);
  const [notice, setNotice] = useState('');
  const adminRegionUniversities = universities.filter((university) => university.region === newAdminRegion);

  const addAdmin = () => {
    if (!newAdminName.trim() || !newAdminEmail.trim() || newAdminPassword.length < 4 || !newAdminUniversityId) {
      setNotice('Admin qo\'shish uchun ism, email, parol va universitet kiriting.');
      return;
    }

    setAdmins((items) => [
      ...items,
      { id: Date.now(), name: newAdminName.trim(), email: newAdminEmail.trim(), password: newAdminPassword, status: 'active', universityId: newAdminUniversityId },
    ]);
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPassword('');
    setNotice('Yangi admin qo\'shildi. Endi u faqat o\'z universiteti talaba va o\'qituvchilarini ko\'radi.');
  };

  return (
    <div className="space-y-6">
      <Surface>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-2xl font-black">Admin boshqaruvi</h3>
            <p className="text-sm text-slate-500">Qo'shish, o'chirish, bloklash va admin ko'radigan bo'limlarni belgilash.</p>
          </div>
          <button onClick={addAdmin} className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-950/10">
            <Plus size={18} /> Admin qo'shish
          </button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <input value={newAdminName} onChange={(event) => setNewAdminName(event.target.value)} placeholder="Admin ismi" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <input value={newAdminEmail} onChange={(event) => setNewAdminEmail(event.target.value)} placeholder="admin@email.uz" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <input value={newAdminPassword} onChange={(event) => setNewAdminPassword(event.target.value)} placeholder="Admin paroli" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <select
            value={newAdminRegion}
            onChange={(event) => {
              const nextRegion = event.target.value;
              const nextUniversity = universities.find((university) => university.region === nextRegion);
              setNewAdminRegion(nextRegion);
              setNewAdminUniversityId(nextUniversity?.id ?? universities[0]?.id ?? 1);
            }}
            className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Array.from(new Set(universities.map((university) => university.region))).map((region) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
          <select
            value={newAdminUniversityId}
            onChange={(event) => {
              const nextId = Number(event.target.value);
              setNewAdminUniversityId(nextId);
            }}
            className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {adminRegionUniversities.map((university) => (
              <option key={university.id} value={university.id}>{university.name}</option>
            ))}
          </select>
          <button onClick={addAdmin} className="rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 font-bold text-white">Saqlash</button>
        </div>
        {notice && <p className="mt-4 rounded-2xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">{notice}</p>}

        <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200">
          {admins.map((admin) => (
            <div key={admin.id} className="grid gap-4 border-b border-slate-200 bg-white/70 p-4 last:border-0 md:grid-cols-[1fr_1fr_150px_220px_auto_auto_auto] md:items-center">
              <p className="font-bold text-slate-950">{admin.name}</p>
              <p className="text-sm text-slate-500">{admin.email}</p>
              <p className="rounded-2xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">{admin.password}</p>
              <p className="rounded-2xl bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700">{universityName(universities, admin.universityId)}</p>
              <StatusBadge status={admin.status} />
              <button onClick={() => setAdmins((items) => items.map((item) => (item.id === admin.id ? { ...item, status: item.status === 'blocked' ? 'active' : 'blocked' } : item)))} className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold transition hover:bg-slate-200">
                {admin.status === 'blocked' ? 'Blokni ochish' : 'Bloklash'}
              </button>
              <button onClick={() => setAdmins((items) => items.filter((item) => item.id !== admin.id))} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100">
                <Trash2 size={16} /> O'chirish
              </button>
            </div>
          ))}
        </div>
      </Surface>

      <Surface>
        <h3 className="text-2xl font-black">Admin ko'radigan bo'limlar</h3>
        <p className="mt-1 text-sm text-slate-500">Ega admin panelida qaysi ma'lumotlar ko'rinishini shu yerdan belgilaydi. Shuning uchun Ega va Admin bazasi bir xil emas.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            ['operations', 'Operations dashboard'],
            ['users', 'Foydalanuvchilar CRUD'],
            ['logs', 'System loglar'],
            ['security', 'Security alertlar'],
            ['teachers', "O'qituvchi ro'yxati"],
            ['students', "Talaba ro'yxati"],
            ['settings', 'Admin sozlamalari'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setPermissions((current) => ({ ...current, [key]: !current[key as keyof AdminPermissions] }))}
              className={`rounded-3xl border px-5 py-4 text-left font-bold transition ${
                permissions[key as keyof AdminPermissions]
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              {permissions[key as keyof AdminPermissions] ? "Ko'rinadi: " : 'Yopiq: '}{label}
            </button>
          ))}
        </div>
      </Surface>
    </div>
  );
}

function AdminDashboard({
  user,
  onLogout,
  permissions,
  securityAlerts,
  blockedIps,
  setBlockedIps,
  students,
  setStudents,
  teachers,
  setTeachers,
  subjects,
  setSubjects,
  universities,
  admins,
}: {
  user: DemoUser;
  onLogout: () => void;
  permissions: AdminPermissions;
  securityAlerts: SecurityAlertRecord[];
  blockedIps: string[];
  setBlockedIps: React.Dispatch<React.SetStateAction<string[]>>;
  students: StudentRecord[];
  setStudents: React.Dispatch<React.SetStateAction<StudentRecord[]>>;
  teachers: TeacherRecord[];
  setTeachers: React.Dispatch<React.SetStateAction<TeacherRecord[]>>;
  subjects: SubjectRecord[];
  setSubjects: React.Dispatch<React.SetStateAction<SubjectRecord[]>>;
  universities: UniversityRecord[];
  admins: AdminAccount[];
}) {
  const [active, setActive] = useState('operations');
  const [newUserName, setNewUserName] = useState('');
  const [newUserSurname, setNewUserSurname] = useState('');
  const [newUserSharif, setNewUserSharif] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserFaculty, setNewUserFaculty] = useState('');
  const [newUserRole, setNewUserRole] = useState<'student' | 'teacher'>('teacher');
  const [newTeacherDepartment, setNewTeacherDepartment] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>([]);
  const [targetGroup, setTargetGroup] = useState('');
  const [courseInput, setCourseInput] = useState('2,3');
  const adminAccount = admins.find((admin) => admin.email === user.email);
  const adminUniversityId = user.universityId ?? adminAccount?.universityId ?? universities[0]?.id;
  const adminUniversity = universities.find((university) => university.id === adminUniversityId);
  const adminScopeText = universityName(universities, adminUniversityId);
  const adminDepartments = (adminUniversity?.faculties ?? []).flatMap((faculty) => faculty.directions);
  const [remoteDesk, setRemoteDesk] = useState<AdminDailyDeskPayload | null>(null);
  const scopedStudents = students.filter((student) => student.universityId === adminUniversityId);
  const scopedTeachers = teachers.filter((teacher) => teacher.universityId === adminUniversityId);
  const scopedSubjects = subjects.filter((subject) => subject.universityId === adminUniversityId);
  const remoteSecurityAlerts = (remoteDesk?.alerts ?? []).map((alert) => ({
    id: alert.riskCode || alert.id,
    title: alert.description,
    source: alert.source,
    severity: alert.riskLevel === 'CRITICAL' ? 'KRITIK' as const : alert.riskLevel,
    adminTarget: 'Admin Manager',
    delivery: alert.deliveryStatus === 'DELIVERED' ? 'Admin panelga yuborildi' : 'SENT',
    time: alert.time,
    ip: alert.ip,
    universityId: adminUniversityId,
  }));
  const scopedSecurityAlerts = remoteSecurityAlerts.length
    ? remoteSecurityAlerts
    : securityAlerts.filter((alert) => !alert.universityId || alert.universityId === adminUniversityId);
  const people = [
    ...scopedStudents.map((student) => ({ id: student.id, name: student.name, role: 'student' as const, email: student.email, meta: `${student.tests} test, ${student.score}%` })),
    ...scopedTeachers.map((teacher) => ({ id: teacher.id, name: teacher.name, role: 'teacher' as const, email: teacher.email, meta: teacher.subjects.join(', ') || 'Fan yoq' })),
  ];

  const addOperationalUser = () => {
    if (!newUserName.trim() || !newUserSurname.trim() || !newUserEmail.trim() || !newUserPhone.trim() || newUserPassword.length < 4) return;

    const subjectsForTeacher = teacherSubjects.length ? teacherSubjects : [newTeacherDepartment || scopedSubjects[0]?.name || 'Yangi fan'];
    const teacherName = `${newUserName.trim()} ${newUserSurname.trim()}`;
    setTeachers((items) => [
      {
        id: Date.now(),
        name: teacherName,
        surname: newUserSurname.trim(),
        sharif: newUserSharif.trim(),
        email: newUserEmail.trim(),
        phone: newUserPhone.trim(),
        password: newUserPassword,
        university: universityName(universities, adminUniversityId),
        faculty: newUserFaculty.trim() || 'Fakultet kiritilmagan',
        department: newTeacherDepartment,
        targetGroups: targetGroup.trim() ? [targetGroup.trim()] : [],
        subjects: subjectsForTeacher,
        universityId: adminUniversityId,
      },
      ...items,
    ]);
    setSubjects((items) => [
      ...items,
      ...subjectsForTeacher
        .filter((subject) => !items.some((item) => item.name === subject && item.universityId === adminUniversityId))
        .map((subject, index) => ({
          id: Date.now() + index + 1,
          name: subject,
          teacher: teacherName,
          topics: 20,
          students: 0,
          universityId: adminUniversityId,
          courses: courseInput.split(',').map((item) => Number(item.trim())).filter(Boolean),
          groupCodes: targetGroup.trim() ? [targetGroup.trim()] : [],
          startDate: todayISO(),
          endDate: daysFromNow(120),
        })),
    ]);

    setNewUserName('');
    setNewUserSurname('');
    setNewUserSharif('');
    setNewUserEmail('');
    setNewUserPhone('');
    setNewUserPassword('');
    setNewUserFaculty('');
    setNewTeacherDepartment('');
    setNewTeacherSubject('');
    setTeacherSubjects([]);
    setTargetGroup('');
    setCourseInput('2,3');
  };

  useEffect(() => {
    if (!adminUniversityId) return;
    let cancelled = false;

    const loadDesk = async () => {
      const payload = await fetchAdminDailyDesk(adminUniversityId);
      if (!cancelled && payload) setRemoteDesk(payload);
    };

    void loadDesk();
    const intervalId = window.setInterval(loadDesk, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [adminUniversityId]);

  const deleteOperationalUser = (person: { id: number; role: 'student' | 'teacher'; name: string }) => {
    if (person.role === 'student') {
      setStudents((items) => items.filter((student) => student.id !== person.id));
    } else {
      setTeachers((items) => items.filter((teacher) => teacher.id !== person.id));
      setSubjects((items) => items.filter((subject) => subject.teacher !== person.name));
    }
  };
  const nav = [
    { key: 'operations', label: 'Operations', icon: <Activity size={18} /> },
    { key: 'users', label: 'Foydalanuvchilar', icon: <Users size={18} /> },
    { key: 'logs', label: 'System logs', icon: <Database size={18} /> },
    { key: 'security', label: 'Security alertlar', icon: <Siren size={18} /> },
    { key: 'teachers', label: "O'qituvchilar", icon: <BookOpen size={18} /> },
    { key: 'students', label: 'Talabalar', icon: <GraduationCap size={18} /> },
    { key: 'settings', label: 'Sozlamalar', icon: <Settings size={18} /> },
  ].filter((item) => permissions[item.key as keyof AdminPermissions]);
  const visibleActive = permissions[active as keyof AdminPermissions] ? active : nav[0]?.key ?? 'operations';

  return (
    <DashboardShell user={user} title={`Boshqaruv markazi: ${adminScopeText}`} subtitle={`Admin faqat ${adminScopeText} ma'lumotlarini ko'radi`} nav={nav} active={visibleActive} onSelect={setActive} onLogout={onLogout}>
      {visibleActive === 'operations' && (
        <div className="space-y-6">
          <section className="rounded-[2.5rem] border border-blue-200/70 bg-gradient-to-br from-white via-blue-50 to-slate-100 p-7 shadow-[0_24px_70px_rgba(37,99,235,0.12)]">
            <div className="grid gap-6 xl:grid-cols-[1fr_360px] xl:items-center">
              <div>
                <div className="inline-flex rounded-full bg-blue-600 px-4 py-2 text-xs font-black uppercase tracking-[0.25em] text-white">
                  ADMIN DAILY DESK
                </div>
                <h3 className="mt-5 text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
                  Admin faqat o'z universiteti va yo'nalishini boshqaradi.
                </h3>
                <p className="mt-4 max-w-2xl text-slate-600">
                  Bu panelda boshqa universitet yoki boshqa yo'nalish talabalari ko'rinmaydi. O'qituvchi qo'shilsa ham faqat shu yo'nalishga bog'lanadi.
                </p>
              </div>
              <div className="rounded-[2rem] bg-white p-5 shadow-xl shadow-blue-500/10">
                <p className="text-sm font-semibold text-slate-500">Bugungi operatsion navbat</p>
                <div className="mt-4 space-y-3">
                  {[
                    [String(remoteDesk?.stats.pendingUserRequests ?? scopedStudents.filter((student) => student.status === 'pending').length), 'Pending user requests', 'students'],
                    [String(remoteDesk?.stats.failedLoginReview ?? scopedSecurityAlerts.length), 'Failed login review', 'security'],
                    [String(remoteDesk?.stats.teacherApprovals ?? scopedTeachers.length), 'Teacher approvals to audit', 'teachers'],
                  ].map(([count, label, target]) => (
                    <button key={label} onClick={() => setActive(target as string)} className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-left transition hover:bg-blue-50">
                      <span className="text-sm font-semibold text-slate-600">{label}</span>
                      <span className="text-2xl font-black text-blue-600">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-3">
            <MetricCard label="Users managed" value={`${remoteDesk?.stats.usersManaged ?? scopedStudents.length + scopedTeachers.length}`} helper="Universitet scope" icon={<Users size={22} />} onClick={() => setActive('users')} />
            <MetricCard label="Blocked users" value={`${remoteDesk?.stats.blockedUsers ?? scopedStudents.filter((student) => student.status === 'blocked').length}`} helper="Faqat shu universitet" icon={<Shield size={22} />} onClick={() => setActive('students')} />
            <MetricCard label="Audit logs" value={`${remoteDesk?.stats.auditLogs ?? scopedSecurityAlerts.length}`} helper="Security alertlar" icon={<Database size={22} />} onClick={() => setActive('security')} />
          </div>

          <Surface className="border-rose-200 bg-rose-50/80">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-white">
                  <Siren size={15} /> Owner security bridge
                </div>
                <h3 className="mt-4 text-2xl font-black text-slate-950">Buzib kirish alertlari Admin navbatiga tushdi</h3>
                <p className="mt-1 text-sm text-slate-600">Owner ko'rgan xavfsizlik signallari Admin operatsion panelida ham darhol chiqadi.</p>
              </div>
              <StatusBadge status="rejected" label="Immediate review" />
            </div>
            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              {scopedSecurityAlerts.map((alert) => (
                <div key={alert.id} className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="font-mono text-xs font-bold text-rose-500">{alert.id}</p>
                  <p className="mt-2 font-black text-slate-950">{alert.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{alert.source} | {alert.time}</p>
                </div>
              ))}
            </div>
          </Surface>

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <Surface>
              <h3 className="text-2xl font-black">Admin checklist</h3>
              <div className="mt-6 space-y-3">
                {['Yangi o\'qituvchi profilini tasdiqlash', 'Bloklangan talaba sababini tekshirish', 'IP loglar ichida 3 ta failed loginni review qilish'].map((task, index) => (
                  <div key={task} className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 font-black text-blue-600">{index + 1}</div>
                    <p className="font-semibold text-slate-800">{task}</p>
                  </div>
                ))}
              </div>
            </Surface>
            <Surface>
              <h3 className="text-2xl font-black">User activity trend</h3>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={groupPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<EmptyChartTooltip />} />
                    <Bar dataKey="attendance" name="Login activity" fill="#2563eb" radius={[14, 14, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Surface>
          </div>
        </div>
      )}

      {visibleActive === 'users' && (
        <Surface>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-2xl font-black">Foydalanuvchilar CRUD</h3>
              <p className="text-sm text-slate-500">Admin faqat o'z universitetiga o'qituvchi qo'sha oladi. Talabalar o'zlari ro'yxatdan o'tadi.</p>
            </div>
            <button onClick={addOperationalUser} className="rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20">
              Qo'shish
            </button>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr]">
            <input value={newUserName} onChange={(event) => setNewUserName(event.target.value)} placeholder="Ism" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={newUserSurname} onChange={(event) => setNewUserSurname(event.target.value)} placeholder="Familiya" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={newUserSharif} onChange={(event) => setNewUserSharif(event.target.value)} placeholder="Sharif" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} placeholder="email" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={newUserPhone} onChange={(event) => setNewUserPhone(event.target.value)} placeholder="Telefon" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={newUserPassword} onChange={(event) => setNewUserPassword(event.target.value)} placeholder="O'qituvchi paroli" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <select value={newUserRole} onChange={(event) => setNewUserRole(event.target.value as 'student' | 'teacher')} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
              <option value="teacher">O'qituvchi</option>
            </select>
            <input value={newUserFaculty} onChange={(event) => setNewUserFaculty(event.target.value)} placeholder="Fakultet" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <select value={newTeacherDepartment} onChange={(event) => setNewTeacherDepartment(event.target.value)} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Department tanlang</option>
              {adminDepartments.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
            <input value={targetGroup} onChange={(event) => setTargetGroup(event.target.value)} placeholder="Target guruh (472-22)" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={courseInput} onChange={(event) => setCourseInput(event.target.value)} placeholder="Kurslar: 2,3" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex gap-2">
                <input value={newTeacherSubject} onChange={(event) => setNewTeacherSubject(event.target.value)} placeholder="Fan qo'shish" className="min-w-0 flex-1 bg-transparent outline-none" />
                <button
                  onClick={() => {
                    if (!newTeacherSubject.trim() || teacherSubjects.length >= 5) return;
                    setTeacherSubjects((items) => [...items, newTeacherSubject.trim()]);
                    setNewTeacherSubject('');
                  }}
                  className="rounded-2xl bg-blue-600 px-3 py-2 text-xs font-bold text-white"
                >
                  Add
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {teacherSubjects.map((subject) => (
                  <button key={subject} onClick={() => setTeacherSubjects((items) => items.filter((item) => item !== subject))} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {subject} x
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={addOperationalUser} className="mt-3 rounded-3xl bg-slate-950 px-5 py-3 font-bold text-white">O'qituvchini saqlash</button>
          <div className="mt-6 space-y-3">
            {people.map((person) => (
              <div key={person.id} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_160px_120px_auto] md:items-center">
                <p className="font-bold text-slate-950">{person.name}</p>
                <p className="text-sm capitalize text-slate-500">{person.role}</p>
                <p className="text-sm text-slate-500">{person.meta}</p>
                <div className="flex gap-2">
                  <button onClick={() => deleteOperationalUser(person)} className="rounded-2xl bg-rose-50 px-3 py-2 text-rose-600"><X size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </Surface>
      )}
      {visibleActive === 'logs' && (
        <Surface className="bg-white/95 text-slate-950">
          <h3 className="text-2xl font-black text-slate-950">IP va login loglar</h3>
          <div className="mt-6 space-y-3">
            {(remoteDesk?.logs.length ? remoteDesk.logs.map((log) => `${log.actor} | ${log.ip} | ${log.action} ${log.status}`) : ['student@luvionx.uz | 192.168.1.20 | login success', 'teacher@luvionx.uz | 192.168.1.21 | approved test', 'admin@luvionx.uz | 192.168.1.22 | blocked user']).map((log, index) => (
              <button key={log} onClick={() => setActive('security')} className="block w-full rounded-3xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-lg">
                <p className="font-semibold text-slate-950 underline-offset-4 hover:underline">{log}</p>
                <p className="mt-1 font-mono text-xs text-slate-500">192.168.1.{20 + index} | 2026-04-25 14:{index}0</p>
              </button>
            ))}
          </div>
        </Surface>
      )}
      {visibleActive === 'security' && <AdminSecurityQueue alerts={scopedSecurityAlerts} blockedIps={blockedIps} setBlockedIps={setBlockedIps} />}
      {visibleActive === 'teachers' && <AdminSimpleList title="O'qituvchilar" rows={scopedTeachers.map((teacher) => [teacher.name, teacher.subjects.join(', ') || 'Fan yoq'])} />}
      {visibleActive === 'students' && <AdminStudentTable students={scopedStudents} />}
      {visibleActive === 'settings' && <SettingsPanel role="admin" />}
    </DashboardShell>
  );
}

function AdminSecurityQueue({
  alerts,
  blockedIps,
  setBlockedIps,
}: {
  alerts: SecurityAlertRecord[];
  blockedIps: string[];
  setBlockedIps: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const blockIp = (ip: string) => {
    setBlockedIps((items) => (items.includes(ip) ? items : [...items, ip]));
    void blockIpAddress(ip);
  };

  return (
    <div className="space-y-5">
      {alerts.some((alert) => alert.severity === 'KRITIK' || alert.severity === 'HIGH') && (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-5 shadow-xl">
          <p className="text-sm font-black uppercase tracking-[0.25em] text-rose-600">Action Required</p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">Yuqori xavfli alert admin navbatiga tushdi</h3>
        </div>
      )}
      <SecurityAlertsPanel alerts={alerts.map(toSecurityViewModel)} blockedIps={blockedIps} onBlockIp={blockIp} compact />
    </div>
  );
}

function AdminSimpleList({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <Surface className="bg-white/95 text-slate-950">
      <h3 className="text-2xl font-black">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">Owner ruxsat bergan operatsion ko'rinish.</p>
      <div className="mt-6 space-y-3">
        {rows.map(([name, meta]) => (
          <button key={name} className="flex w-full flex-col gap-2 rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-lg md:flex-row md:items-center md:justify-between">
            <p className="font-bold text-slate-950">{name}</p>
            <p className="text-sm text-slate-500">{meta}</p>
          </button>
        ))}
      </div>
    </Surface>
  );
}

function AdminStudentTable({ students }: { students: StudentRecord[] }) {
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);

  return (
    <div className="space-y-6">
      <Surface className="bg-[var(--luv-surface)] text-[var(--luv-text)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-[#58a6ff]">Academic Management</p>
            <h3 className="mt-2 text-3xl font-black">Talabalar</h3>
            <p className="mt-1 text-sm text-[var(--luv-muted)]">Jadval emas, oson skan qilinadigan student cardlar.</p>
          </div>
          <StatusBadge status="active" label={`${students.length} scoped`} />
        </div>

        {students.length === 0 ? (
          <div className="mt-6 rounded-[14px] border border-[var(--luv-border)] bg-[var(--luv-bg)] p-6 text-sm font-semibold text-[var(--luv-muted)]">Bu universitet bo'yicha talaba topilmadi.</div>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {students.map((student) => (
              <button
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className="rounded-2xl border border-[var(--luv-border)] bg-[var(--luv-bg)] p-5 text-left transition hover:-translate-y-1 hover:border-[#58a6ff] hover:shadow-[0_0_24px_rgba(88,166,255,0.16)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black text-[var(--luv-text)]">{student.name}</p>
                    <p className="mt-1 text-sm text-[var(--luv-muted)]">{student.email}</p>
                  </div>
                  <StatusBadge status={student.status} />
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <p className="text-xs font-bold">Guruh</p>
                    <p className="mt-1 font-black">{student.groupCode ?? 'N/A'}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                    <p className="text-xs font-bold">Fan</p>
                    <p className="mt-1 font-black">{student.subjects.length}</p>
                  </div>
                  <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                    <p className="text-xs font-bold">GPA</p>
                    <p className="mt-1 font-black">{student.score}%</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </Surface>

      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm">
          <motion.aside
            initial={{ x: 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-blue-600">Student Profile</p>
                <h3 className="mt-1 text-3xl font-black text-slate-950">{selectedStudent.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{selectedStudent.email} | {selectedStudent.groupCode}</p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="rounded-2xl bg-slate-100 p-3 text-slate-600"><X size={18} /></button>
            </div>

            <div className="mt-6 grid gap-4">
              <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <h4 className="text-xl font-black text-slate-950">Academic Profile</h4>
                <div className="mt-4 space-y-3">
                  {selectedStudent.subjects.map((subject) => (
                    <div key={subject}>
                      <div className="flex justify-between text-sm font-bold text-slate-700">
                        <span>{subject}</span>
                        <span>{selectedStudent.grades?.[subject] ?? selectedStudent.score}%</span>
                      </div>
                      <div className="mt-2 h-3 rounded-full bg-white">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${selectedStudent.grades?.[subject] ?? selectedStudent.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5">
                <h4 className="text-xl font-black text-slate-950">Grade Matrix</h4>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {Object.entries(selectedStudent.grades ?? {}).map(([subject, grade]) => (
                    <div key={subject} className="rounded-2xl bg-slate-50 px-4 py-3">
                      <p className="font-bold text-slate-950">{subject}</p>
                      <p className="text-sm text-slate-500">Test: {grade}% | Assignment: {Math.max(0, grade - 8)}% | Final: {Math.min(100, grade + 4)}%</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5">
                <h4 className="text-xl font-black text-slate-950">Attendance / Activity Log</h4>
                <div className="mt-4 space-y-3">
                  {(selectedStudent.history ?? []).map((item) => (
                    <div key={`${item.date}-${item.subject}`} className="flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3">
                      <span className="font-bold text-slate-800">{item.date} | {item.subject}</span>
                      <span className="text-sm font-bold text-emerald-700">{item.action} ({item.score})</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </div>
  );
}

function TeacherDashboard({
  user,
  onLogout,
  reviewQueue,
  setReviewQueue,
  setStudentTests,
  setStudents,
  subjects,
  setSubjects,
  settings,
}: {
  user: DemoUser;
  onLogout: () => void;
  reviewQueue: ReviewTest[];
  setReviewQueue: React.Dispatch<React.SetStateAction<ReviewTest[]>>;
  setStudentTests: React.Dispatch<React.SetStateAction<StudentTest[]>>;
  setStudents: React.Dispatch<React.SetStateAction<StudentRecord[]>>;
  subjects: SubjectRecord[];
  setSubjects: React.Dispatch<React.SetStateAction<SubjectRecord[]>>;
  settings: AppSettings;
}) {
  const [active, setActive] = useState('dashboard');
  const [subjectName, setSubjectName] = useState('');
  const [topicCount, setTopicCount] = useState('20');
  const [subjectGroup, setSubjectGroup] = useState('472-22');
  const [subjectCourses, setSubjectCourses] = useState('2,3');
  const [subjectStartDate, setSubjectStartDate] = useState(todayISO());
  const [subjectEndDate, setSubjectEndDate] = useState(daysFromNow(120));
  const [selectedSubmission, setSelectedSubmission] = useState<ReviewTest | null>(null);
  const [submissionScore, setSubmissionScore] = useState(String(settings.scoringValue));
  const [teacherSnapshot, setTeacherSnapshot] = useState<{
    subjects: SubjectRecord[];
    students: StudentRecord[];
    groups: Array<{ id: number; name: string }>;
    reviewQueue: ReviewTest[];
  } | null>(null);
  const [teacherApiStatus, setTeacherApiStatus] = useState(isPhpApiConfigured ? 'PHP/MySQL yuklanmoqda...' : 'PHP API ulanmagan. Demo ma\'lumot ko\'rsatilmaydi.');
  const mySubjects = teacherSnapshot?.subjects ?? (isPhpApiConfigured ? [] : subjects.filter((subject) => subject.teacher === user.name));
  const scopedStudents = teacherSnapshot?.students ?? [];
  const scopedGroups = teacherSnapshot?.groups ?? [];
  const effectiveQueue = teacherSnapshot?.reviewQueue ?? (isPhpApiConfigured ? [] : reviewQueue.filter((test) => mySubjects.some((subject) => subject.name === test.subject)));
  const pendingCount = effectiveQueue.filter((test) => test.status === 'pending').length;
  const connectedToBackend = Boolean(teacherSnapshot);

  useEffect(() => {
    if (!isPhpApiConfigured) return;
    let cancelled = false;

    const loadTeacherData = async () => {
      const payload = await loadTeacherSnapshot(user.id);
      if (cancelled) return;

      if (!payload) {
        setTeacherApiStatus('PHP/MySQL dan ma\'lumot kelmadi. teacher_api.php va sessionni tekshiring.');
        setTeacherSnapshot({ subjects: [], students: [], groups: [], reviewQueue: [] });
        return;
      }

      const mappedSubjects = ((payload.subjects ?? []) as any[]).map((item) => ({
        id: Number(item.id),
        name: item.name,
        teacher: user.name,
        topics: Number(item.topic_count ?? item.topics ?? 0),
        students: Number(item.student_count ?? item.students ?? 0),
        universityId: user.universityId,
        courses: [1],
        groupCodes: item.group_name ? [item.group_name] : [],
        startDate: item.start_time,
        endDate: item.end_time,
      })) as SubjectRecord[];

      const mappedStudents = ((payload.students ?? []) as any[]).map((item) => ({
        id: Number(item.id),
        name: item.name,
        email: item.email,
        password: 'hidden',
        subjects: item.subjects ?? [],
        tests: Number(item.tests ?? 0),
        score: Number(item.score ?? 0),
        status: item.status ?? 'active',
        universityId: user.universityId,
        groupCode: item.group_name ?? item.groupCode,
        lastActive: item.last_activity ?? item.lastActive,
      })) as StudentRecord[];

      const mappedQueue = ((payload.reviewQueue ?? []) as any[]).map((item) => ({
        id: Number(item.id),
        subject: item.subject_name ?? item.subject,
        topic: item.topic,
        question: item.question_title ?? item.question,
        status: item.status,
        difficulty: item.difficulty ?? 'Medium',
        student: item.student_name ?? item.student ?? 'Unknown student',
        answer: item.student_answer,
        correctAnswer: item.correct_answer,
        submittedAt: item.submitted_at,
        gradedAt: item.graded_at,
        score: Number(item.score ?? 0),
      })) as ReviewTest[];

      setTeacherSnapshot({
        subjects: mappedSubjects,
        students: mappedStudents,
        groups: ((payload.groups ?? []) as any[]).map((item) => ({ id: Number(item.id), name: item.name })),
        reviewQueue: mappedQueue,
      });
      setTeacherApiStatus('PHP/MySQL bilan ulangan: faqat o\'z guruh va talabalar ko\'rinadi.');
    };

    void loadTeacherData();
    const id = window.setInterval(loadTeacherData, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [user.id, user.name, user.universityId]);

  const approveSubmission = (test: ReviewTest, score: number) => {
    const normalizedScore = Math.max(0, Math.min(1, score));
    setReviewQueue((items) =>
      items.map((item) => (item.id === test.id ? { ...item, status: 'checked', score: normalizedScore, gradedAt: new Date().toISOString() } : item)),
    );
    setStudentTests((items) =>
      items.map((item) => (item.id === test.id ? { ...item, status: 'checked' } : item)),
    );
    setStudents((items) =>
      items.map((student) =>
        student.name === test.student
          ? { ...student, score: Math.min(100, Number((student.score + normalizedScore * 10).toFixed(1))) }
          : student,
      ),
    );
    setSelectedSubmission(null);
  };

  const rejectSubmission = (test: ReviewTest) => {
    setReviewQueue((items) => items.map((item) => (item.id === test.id ? { ...item, status: 'rejected', gradedAt: new Date().toISOString() } : item)));
    setStudentTests((items) => items.map((item) => (item.id === test.id ? { ...item, status: 'rejected' } : item)));
    setSelectedSubmission(null);
  };
  const nav = [
    { key: 'dashboard', label: 'Monitoring', icon: <Activity size={18} /> },
    { key: 'subjects', label: 'Fanlar', icon: <BookOpen size={18} /> },
    { key: 'tests', label: 'Testlar', icon: <PenTool size={18} /> },
    { key: 'students', label: 'Talabalar', icon: <GraduationCap size={18} /> },
  ];

  return (
    <DashboardShell user={user} title="Teacher Management" subtitle="Test tasdiqlash va guruh monitoringi" nav={nav} active={active} onSelect={setActive} onLogout={onLogout}>
      {active === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-3">
            <MetricCard label="Mening talabalarim" value={`${scopedStudents.length}`} helper="teacher_api.php scope" icon={<Users size={22} />} />
            <MetricCard label="Mening guruhlarim" value={`${scopedGroups.length}`} helper="faqat biriktirilgan" icon={<GraduationCap size={22} />} />
            <MetricCard label="Pending tests" value={`${pendingCount}`} helper="real queue" icon={<PenTool size={22} />} />
          </div>
          <Surface>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-2xl font-black">Real teacher data</h3>
                <p className="text-sm text-slate-500">{teacherApiStatus}</p>
              </div>
              <StatusBadge status={connectedToBackend ? 'active' : 'blocked'} label={connectedToBackend ? 'Backend ulangan' : 'Backend ulanmagan'} />
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-500">Guruhlar</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {scopedGroups.length ? scopedGroups.map((group) => <span key={group.id} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{group.name}</span>) : <span className="text-sm text-slate-500">Guruh biriktirilmagan</span>}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-500">Fanlar</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {mySubjects.length ? mySubjects.map((subject) => <span key={subject.id} className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">{subject.name}</span>) : <span className="text-sm text-slate-500">Fan topilmadi</span>}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-500">Status</p>
                <p className="mt-3 text-lg font-black text-slate-950">{connectedToBackend ? 'PHP/MySQL' : 'API yoq'}</p>
              </div>
            </div>
          </Surface>
        </div>
      )}
      {active === 'tests' && (
        <Surface className="bg-slate-950 text-white">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.25em] text-cyan-300">Teacher Review Queue</p>
              <h3 className="mt-2 text-3xl font-black">Pending testlar soni: {pendingCount}</h3>
            </div>
            <StatusBadge status="pending" label="Manual grading" />
          </div>
          <div className="mt-6 space-y-4">
            {reviewQueue.map((test) => (
              <div key={test.id} onClick={() => setSelectedSubmission(test)} className="cursor-pointer rounded-3xl border border-cyan-300/15 bg-white/[0.06] p-5 text-white transition hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_20px_60px_rgba(34,211,238,0.12)]">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-bold text-white">{test.question}</p>
                    <p className="mt-1 text-sm text-slate-300">{test.student} | {test.subject} | {test.topic} | {test.difficulty}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        approveSubmission(test, settings.scoringValue);
                      }}
                      className="rounded-2xl bg-emerald-50 p-3 text-emerald-600"
                    >
                      <Check size={18} />
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        rejectSubmission(test);
                      }}
                      className="rounded-2xl bg-rose-50 p-3 text-rose-600"
                    >
                      <X size={18} />
                    </button>
                    <StatusBadge status={test.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Surface>
      )}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-blue-600">Quick View</p>
                <h3 className="mt-1 text-2xl font-black text-slate-950">{selectedSubmission.question}</h3>
                <p className="mt-1 text-sm text-slate-500">{selectedSubmission.student} | {selectedSubmission.subject} | {selectedSubmission.difficulty}</p>
              </div>
              <button onClick={() => setSelectedSubmission(null)} className="rounded-2xl bg-slate-100 p-3 text-slate-600"><X size={18} /></button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-bold text-slate-500">Talaba javobi</p>
                <p className="mt-3 font-semibold text-slate-900">{selectedSubmission.answer ?? 'Talaba javobi kiritilmagan'}</p>
              </div>
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
                <p className="text-sm font-bold text-emerald-700">To'g'ri javob</p>
                <p className="mt-3 font-semibold text-slate-900">{selectedSubmission.correctAnswer ?? 'To\'g\'ri javob bazada yoq'}</p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-end">
              <label>
                <span className="text-sm font-semibold text-slate-600">Ball (0 dan 1 gacha)</span>
                <input value={submissionScore} onChange={(event) => setSubmissionScore(event.target.value)} type="number" step="0.01" min="0" max="1" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
              </label>
              <button onClick={() => approveSubmission(selectedSubmission, Number(submissionScore))} className="rounded-3xl bg-emerald-600 px-6 py-4 font-black text-white">Tasdiqlash</button>
              <button onClick={() => rejectSubmission(selectedSubmission)} className="rounded-3xl bg-rose-50 px-6 py-4 font-black text-rose-700">Rad etish</button>
            </div>
          </motion.div>
        </div>
      )}
      {active === 'subjects' && (
        <Surface>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-2xl font-black">Fanlar boshqaruvi</h3>
              <p className="text-sm text-slate-500">O'qituvchi fan kiritsa, Owner paneldagi fanlar ro'yxati shu zahoti o'zgaradi.</p>
            </div>
            <StatusBadge status="active" label={`${subjects.length} ta fan bazada`} />
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_120px_140px_120px_160px_160px_auto]">
            <input value={subjectName} onChange={(event) => setSubjectName(event.target.value)} placeholder="Fan nomi" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={topicCount} onChange={(event) => setTopicCount(event.target.value)} placeholder="Mavzu soni" type="number" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={subjectGroup} onChange={(event) => setSubjectGroup(event.target.value)} placeholder="Guruh" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={subjectCourses} onChange={(event) => setSubjectCourses(event.target.value)} placeholder="Kurslar" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={subjectStartDate} onChange={(event) => setSubjectStartDate(event.target.value)} type="date" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <input value={subjectEndDate} onChange={(event) => setSubjectEndDate(event.target.value)} type="date" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
            <button
              onClick={() => {
                if (!subjectName.trim()) return;
                setSubjects((items) => [
                  ...items,
                  {
                    id: Date.now(),
                    name: subjectName.trim(),
                    teacher: user.name,
                    topics: Number(topicCount) || 20,
                    students: 0,
                    universityId: user.universityId,
                    courses: subjectCourses.split(',').map((item) => Number(item.trim())).filter(Boolean),
                    groupCodes: subjectGroup.trim() ? [subjectGroup.trim()] : [],
                    startDate: subjectStartDate,
                    endDate: subjectEndDate,
                  },
                ]);
                setSubjectName('');
                setTopicCount('20');
                setSubjectGroup('472-22');
                setSubjectCourses('2,3');
                setSubjectStartDate(todayISO());
                setSubjectEndDate(daysFromNow(120));
              }}
              className="rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 font-bold text-white"
            >
              Fan qo'shish
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {mySubjects.map((subject) => (
              <div key={subject.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_120px_120px_auto] md:items-center">
                <p className="font-black text-slate-950">{subject.name}</p>
                <p className="font-bold text-blue-600">{subject.topics} mavzu</p>
                <p className="font-bold text-violet-600">{isSubjectLocked(subject) ? 'Bloklangan' : `${subject.groupCodes?.join(', ') ?? 'Guruh yoq'}`}</p>
                <button onClick={() => setSubjects((items) => items.filter((item) => item.id !== subject.id))} className="rounded-2xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">
                  O'chirish
                </button>
              </div>
            ))}
          </div>
        </Surface>
      )}
      {active === 'students' && <TeacherStudentsPanel students={scopedStudents} groups={scopedGroups} apiStatus={teacherApiStatus} />}
    </DashboardShell>
  );
}

function TeacherStudentsPanel({
  students,
  groups,
  apiStatus,
}: {
  students: StudentRecord[];
  groups: Array<{ id: number; name: string }>;
  apiStatus: string;
}) {
  return (
    <Surface>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-2xl font-black">Mening guruh va talabalarim</h3>
          <p className="text-sm text-slate-500">{apiStatus}</p>
        </div>
        <StatusBadge status={students.length ? 'active' : 'pending'} label={`${students.length} talaba`} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {groups.length ? (
          groups.map((group) => (
            <span key={group.id} className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">
              {group.name}
            </span>
          ))
        ) : (
          <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-black text-amber-700">Guruh biriktirilmagan</span>
        )}
      </div>

      <div className="mt-6 grid gap-3">
        {students.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50 p-6 text-sm font-bold text-blue-700">
            Backenddan bu o'qituvchiga biriktirilgan talaba kelmadi. teacher_api.php `students` va `groups` qaytarishi kerak.
          </div>
        ) : (
          students.map((student) => (
            <div key={student.id} className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_140px_120px_120px] md:items-center">
              <div className="flex items-center gap-3">
                <img src={`https://i.pravatar.cc/80?u=${student.email}`} className="h-11 w-11 rounded-2xl object-cover" alt={student.name} />
                <div>
                  <p className="font-black text-slate-950">{student.name}</p>
                  <p className="text-sm text-slate-500">{student.email}</p>
                </div>
              </div>
              <p className="font-bold text-blue-600">{student.groupCode ?? 'guruh yoq'}</p>
              <p className="font-bold text-violet-600">{student.score}%</p>
              <StatusBadge status={student.status} />
            </div>
          ))
        )}
      </div>
    </Surface>
  );
}

function StudentDashboard({
  user,
  onLogout,
  onSubmitReview,
  tests,
  setTests,
  reviewQueue,
  settings,
  students,
  subjects,
  universities,
}: {
  user: DemoUser;
  onLogout: () => void;
  onSubmitReview: (test: ReviewTest) => void;
  tests: StudentTest[];
  setTests: React.Dispatch<React.SetStateAction<StudentTest[]>>;
  reviewQueue: ReviewTest[];
  settings: AppSettings;
  students: StudentRecord[];
  subjects: SubjectRecord[];
  universities: UniversityRecord[];
}) {
  const [active, setActive] = useState('overview');
  const [question, setQuestion] = useState('');
  const currentStudent = students.find((student) => student.email === user.email || student.name === user.name);
  const assignedSubjects = subjects.filter((subject) => {
    if (!currentStudent) return false;
    const sameUniversity = !subject.universityId || subject.universityId === currentStudent.universityId;
    const bySubject = currentStudent.subjects.includes(subject.name);
    const byGroup = Boolean(currentStudent.groupCode && subject.groupCodes?.includes(currentStudent.groupCode));
    return sameUniversity && (bySubject || byGroup);
  });
  const [selectedSubjectName, setSelectedSubjectName] = useState('');
  const selectedSubject = assignedSubjects.find((subject) => subject.name === (selectedSubjectName || assignedSubjects[0]?.name));
  const subjectTopics = selectedSubject ? getSubjectTopics(selectedSubject) : [];
  const [selectedTopic, setSelectedTopic] = useState('');
  const visibleTests = tests.filter((test) => {
    const owner = (test as ReviewTest).student;
    if (owner) return owner === user.name;
    return currentStudent?.subjects.includes(test.subject) ?? false;
  });
  const nav = [
    { key: 'overview', label: 'Roadmap', icon: <Layers size={18} /> },
    { key: 'creator', label: 'Test creator', icon: <PenTool size={18} /> },
    { key: 'tests', label: 'My tests', icon: <BookOpen size={18} /> },
    { key: 'profile', label: 'Profil', icon: <User size={18} /> },
  ];

  const createdCount = visibleTests.length;
  const myPendingCount = reviewQueue.filter((test) => test.student === user.name && test.status === 'pending').length;
  const pendingLimitReached = myPendingCount >= settings.pendingLimit;
  const averageScore = currentStudent?.score ?? 0;
  const rank = (() => {
    if (!currentStudent) return '-';
    const groupStudents = students
      .filter((student) => student.groupCode === currentStudent.groupCode && student.universityId === currentStudent.universityId)
      .sort((a, b) => b.score - a.score);
    const index = groupStudents.findIndex((student) => student.id === currentStudent.id);
    return index >= 0 ? `#${index + 1}` : '-';
  })();
  const studentProgress = [
    { label: 'Fanlar', value: Math.min(100, assignedSubjects.length * 20), color: 'from-cyan-400 to-blue-500' },
    { label: 'Pending', value: Math.min(100, (myPendingCount / Math.max(1, settings.pendingLimit)) * 100), color: 'from-orange-400 to-pink-500' },
    { label: 'Reyting', value: averageScore, color: 'from-fuchsia-400 to-violet-500' },
  ];

  return (
    <DashboardShell user={user} title={currentStudent ? `${currentStudent.name} kabineti` : 'Talaba kabineti'} subtitle={currentStudent ? `${currentStudent.groupCode ?? 'Guruh'} | ${currentStudent.direction ?? currentStudent.subjects[0] ?? 'Yo\'nalish'}` : 'Profil bazaga ulanmagan'} nav={nav} active={active} onSelect={setActive} onLogout={onLogout}>
      {active === 'overview' && (
        <div className="space-y-6">
          <section className="rounded-[2rem] border border-white/60 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 text-slate-950 shadow-[0_24px_70px_rgba(99,102,241,0.14)] dark:border-white/10 dark:from-[#25284B] dark:via-[#1A1C2E] dark:to-[#25284B] dark:text-white">
            <div className="grid gap-6 xl:grid-cols-[1fr_auto] xl:items-center">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-indigo-500">Student dashboard</p>
                <h3 className="mt-3 text-4xl font-black">O'qishni davom ettirishga tayyormisiz?</h3>
                <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
                  {currentStudent
                    ? `${currentStudent.groupCode ?? 'Guruh yoq'} guruhi uchun biriktirilgan fanlar, testlar va reyting.`
                    : 'Profilingiz bazada topilmadi. Owner yoki universitet adminidan tasdiq so\'rang.'}
                </p>
              </div>
              <div className="rounded-3xl border border-white/60 bg-white/60 p-5 text-sm font-semibold text-slate-600 backdrop-blur-xl dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                Bugun davom ettiriladigan fanlar va pending testlar shu yerda.
              </div>
            </div>
          </section>
          <div className="grid gap-5 md:grid-cols-3">
            {studentProgress.map((item) => (
              <div key={item.label} className="rounded-2xl border border-[var(--luv-border)] bg-[var(--luv-surface)] p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[var(--luv-text)]">{item.label}</p>
                  <span className="font-black text-[var(--luv-text)]">{item.value}%</span>
                </div>
                <div className="mt-4 h-2 rounded-full bg-slate-200/70 dark:bg-white/10">
                  <div className={`h-full rounded-full bg-gradient-to-r ${item.color} shadow-[0_0_18px_rgba(88,166,255,0.25)]`} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-4">
            <MetricCard label="Fanlar" value={`${assignedSubjects.length}`} helper="Guruhingizga biriktirilgan" icon={<BookOpen size={22} />} />
            <MetricCard label="Created tests" value={`${createdCount}`} helper="Siz yaratgan testlar" icon={<PenTool size={22} />} />
            <MetricCard label="Average score" value={`${averageScore}%`} helper="Bazadagi real ball" icon={<TrendingUp size={22} />} />
            <MetricCard label="Rank" value={`${rank}`} helper={`${currentStudent?.groupCode ?? 'Guruh'} ichida`} icon={<GraduationCap size={22} />} />
          </div>
          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Surface>
              <h3 className="text-2xl font-black">Mening fanlarim</h3>
              <div className="mt-6 space-y-4">
                {assignedSubjects.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50 p-5 text-sm font-bold text-blue-700">
                    Sizga hali fan biriktirilmagan. Universitet admini yoki o'qituvchi fan va guruh bog'lagandan keyin shu yerda chiqadi.
                  </div>
                ) : assignedSubjects.map((subject) => {
                  const locked = isSubjectLocked(subject);
                  const progress = Math.min(100, Math.round((visibleTests.filter((test) => test.subject === subject.name).length / Math.max(1, subject.topics)) * 100));
                  return (
                  <button key={subject.id} onClick={() => { setActive('creator'); setSelectedSubjectName(subject.name); }} className="w-full rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:bg-blue-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-950">{subject.name}</p>
                        <p className="mt-1 text-sm text-slate-500">{subject.teacher} | {subject.groupCodes?.join(', ') ?? currentStudent?.groupCode}</p>
                      </div>
                      <StatusBadge status={locked ? 'blocked' : 'active'} label={locked ? 'Bloklangan' : 'Faol'} />
                    </div>
                    <div className="mt-3 h-3 rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600" style={{ width: `${progress}%` }} />
                    </div>
                  </button>
                );})}
              </div>
            </Surface>
            <Surface>
              <h3 className="text-2xl font-black">Growth chart</h3>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={studentGrowth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="week" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<EmptyChartTooltip />} />
                    <Area dataKey="score" name="Score" stroke="#2563eb" fill="#bfdbfe" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Surface>
          </div>
        </div>
      )}

      {active === 'creator' && (
        <Surface>
          <h3 className="text-2xl font-black">Self-testing system</h3>
          <p className="mt-2 text-sm text-slate-500">Talaba mavzu bo'yicha o'zi savol yaratadi, teacher tasdiqlaydi.</p>
          {pendingLimitReached && (
            <div className="mt-5 rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm font-bold text-amber-800">
              Pending limitga yetdingiz: {myPendingCount}/{settings.pendingLimit}. Yangi test yaratish teacher tekshirguncha yopildi.
            </div>
          )}
          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_180px_180px]">
            <textarea disabled={pendingLimitReached || assignedSubjects.length === 0 || Boolean(selectedSubject && isSubjectLocked(selectedSubject))} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Savol matnini yozing..." className="min-h-32 rounded-3xl border border-slate-200 bg-slate-50 p-5 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60" />
            <select value={selectedSubject?.name ?? ''} onChange={(event) => { setSelectedSubjectName(event.target.value); setSelectedTopic(''); }} className="h-14 rounded-3xl border border-slate-200 bg-slate-50 px-4 outline-none">
              {assignedSubjects.map((subject) => <option key={subject.id} value={subject.name}>{subject.name}</option>)}
            </select>
            <select value={selectedTopic || subjectTopics[0]?.title || ''} onChange={(event) => setSelectedTopic(event.target.value)} className="h-14 rounded-3xl border border-slate-200 bg-slate-50 px-4 outline-none">
              {subjectTopics.map((topic) => <option key={topic.id} value={topic.title}>{topic.title}</option>)}
            </select>
          </div>
          <button
            onClick={() => {
              if (!question.trim() || pendingLimitReached || !selectedSubject || isSubjectLocked(selectedSubject)) return;
              const newTest: ReviewTest = {
                id: Date.now(),
                subject: selectedSubject.name,
                topic: selectedTopic || subjectTopics[0]?.title || 'Mavzu 1',
                question,
                status: 'pending',
                difficulty: 'Medium',
                student: user.name,
                answer: 'Talaba ochiq javobi: mavzu bo\'yicha mustaqil izoh kiritildi.',
                correctAnswer: 'Teacher belgilagan namunaviy javob bilan solishtiriladi.',
                submittedAt: new Date().toISOString(),
              };
              setTests((items) => [newTest, ...items]);
              onSubmitReview(newTest);
              setQuestion('');
            }}
            className="mt-5 rounded-3xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/20 disabled:opacity-50"
            disabled={pendingLimitReached || assignedSubjects.length === 0 || Boolean(selectedSubject && isSubjectLocked(selectedSubject))}
          >
            Testni saqlash
          </button>
        </Surface>
      )}

      {active === 'tests' && <TestsList tests={visibleTests} />}
      {active === 'profile' && <ProfilePanel user={user} students={students} universities={universities} />}
    </DashboardShell>
  );
}

function TestsList({ tests }: { tests: StudentTest[] }) {
  return (
    <Surface>
      <h3 className="text-2xl font-black">Mening testlarim</h3>
      <div className="mt-6 space-y-3">
        {tests.map((test) => (
          <div key={test.id} className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-bold text-slate-950">{test.question}</p>
                <p className="mt-1 text-sm text-slate-500">{test.subject} | {test.topic} | {test.difficulty}</p>
              </div>
              <StatusBadge status={test.status} />
            </div>
          </div>
        ))}
      </div>
    </Surface>
  );
}

function ProfilePanel({ user, students, universities }: { user: DemoUser; students: StudentRecord[]; universities: UniversityRecord[] }) {
  const student = students.find((item) => item.email === user.email || item.name === user.name);
  const university = universityName(universities, student?.universityId ?? user.universityId);

  return (
    <Surface>
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 to-violet-600 text-4xl font-black text-white shadow-xl shadow-blue-600/20">
          {user.name[0]}
        </div>
        <div>
          <h3 className="text-3xl font-black">{user.name}</h3>
          <p className="text-slate-500">{user.email}</p>
          <div className="mt-3"><StatusBadge status="active" label={roleLabel(user.role)} /></div>
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ['Universitet', university],
          ['Fakultet', student?.faculty ?? 'Kiritilmagan'],
          ["Yo'nalish", student?.direction ?? student?.subjects?.[0] ?? 'Kiritilmagan'],
          ['Guruh', student?.groupCode ?? 'Kiritilmagan'],
          ['Ball', student ? `${student.score}%` : 'Kiritilmagan'],
          ['Status', student?.status ?? 'Kiritilmagan'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-sm font-semibold text-slate-600">{label}</span>
            <p className="mt-2 font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </div>
      {!student && <p className="mt-5 rounded-3xl bg-amber-50 p-4 text-sm font-bold text-amber-700">Bu profil bazadagi student yozuvi bilan bog'lanmagan.</p>}
    </Surface>
  );
}

function SettingsPanel({
  role,
  settings,
  setSettings,
  currentUserCount = 0,
}: {
  role: Role;
  settings?: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  currentUserCount?: number;
}) {
  const [draft, setDraft] = useState<AppSettings>(settings ?? defaultSettings);
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    setDraft(settings ?? defaultSettings);
  }, [settings]);

  const updateDraft = (key: keyof AppSettings, value: string) => {
    setDraft((current) => ({
      ...current,
      [key]: key === 'maxUsers' ? Number(value) || 0 : value,
    }));
  };

  const saveSettings = () => {
    setSettings?.(draft);
    setSavedMessage('Muvaffaqiyatli saqlandi');
    window.setTimeout(() => setSavedMessage(''), 2500);
  };

  return (
    <Surface>
      <h3 className="text-2xl font-black">{roleLabel(role)} sozlamalari</h3>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label>
          <span className="text-sm font-semibold text-slate-600">Tizim nomi</span>
          <input value={draft.systemName} onChange={(event) => updateDraft('systemName', event.target.value)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </label>
        <label>
          <span className="text-sm font-semibold text-slate-600">Maksimal foydalanuvchi</span>
          <input value={draft.maxUsers} onChange={(event) => updateDraft('maxUsers', event.target.value)} type="number" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <span className="mt-1 block text-xs text-slate-500">Hozirgi talabalar: {currentUserCount}</span>
        </label>
        <label>
          <span className="text-sm font-semibold text-slate-600">Pending test limiti</span>
          <input value={draft.pendingLimit} onChange={(event) => updateDraft('pendingLimit', event.target.value)} type="number" min="1" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" />
          <span className="mt-1 block text-xs text-slate-500">Talaba shu limitdan oshsa yangi test yarata olmaydi.</span>
        </label>
        <label>
          <span className="text-sm font-semibold text-slate-600">Notification mode</span>
          <select value={draft.notificationMode} onChange={(event) => updateDraft('notificationMode', event.target.value)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
            <option>Email + Dashboard</option>
            <option>Faqat Dashboard</option>
            <option>O'chirilgan</option>
          </select>
        </label>
        <label>
          <span className="text-sm font-semibold text-slate-600">Backup interval</span>
          <select value={draft.backupInterval} onChange={(event) => updateDraft('backupInterval', event.target.value)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
            <option>Har 6 soat</option>
            <option>Har 12 soat</option>
            <option>Har 24 soat</option>
            <option>Haftada 1 marta</option>
          </select>
        </label>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button onClick={saveSettings} className="rounded-3xl bg-slate-950 px-6 py-4 font-bold text-white shadow-lg shadow-slate-950/10">Saqlash</button>
        {savedMessage && <span className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">{savedMessage}</span>}
      </div>
    </Surface>
  );
}

function Maintenance404({ onVaultOpen }: { onVaultOpen: () => void }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-5 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,63,94,0.26),transparent_28%),radial-gradient(circle_at_80%_0%,rgba(37,99,235,0.24),transparent_32%)]" />
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative max-w-2xl text-center">
        <p className="text-sm font-black uppercase tracking-[0.45em] text-rose-300">System maintenance</p>
        <h1 className="mt-6 text-8xl font-black tracking-tighter md:text-9xl">404</h1>
        <p className="mt-5 text-xl font-semibold text-slate-200">LUVIONX 7+ vaqtincha yopiq.</p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">Owner dark vault orqali sayt maintenance rejimga tushirilgan. Oddiy foydalanuvchilar uchun platforma yopiq ko'rinadi.</p>
        <button onClick={onVaultOpen} className="mt-8 rounded-3xl border border-white/15 bg-white/10 px-6 py-4 font-black text-white backdrop-blur-xl transition hover:bg-white/15">
          Maxsus kirish
        </button>
      </motion.div>
    </div>
  );
}

function DarkEmergencyLogin({ onUnlock, onBack }: { onUnlock: () => void; onBack: () => void }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(244,63,94,0.24),transparent_34%),linear-gradient(135deg,rgba(2,6,23,1),rgba(15,23,42,0.94))]" />
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md rounded-[2.5rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_35px_100px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-rose-500/15 p-3 text-rose-300"><Lock size={22} /></div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-rose-200">Separate access</p>
            <h1 className="text-3xl font-black">Dark Vault</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">Maintenance rejimdagi alohida kirish. Demo login: dark, parol: web.</p>
        <div className="mt-6 space-y-4">
          <input value={login} onChange={(event) => setLogin(event.target.value)} placeholder="login" className="w-full rounded-3xl border border-white/10 bg-white/10 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-rose-400" />
          <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="parol" type="password" className="w-full rounded-3xl border border-white/10 bg-white/10 px-5 py-4 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-rose-400" />
        </div>
        {error && <p className="mt-4 rounded-2xl bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">{error}</p>}
        <button
          onClick={() => {
            if (login === 'dark' && password === 'web') {
              onUnlock();
            } else {
              setError('Login yoki parol xato.');
            }
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-3xl bg-rose-500 px-6 py-4 font-black text-white shadow-xl shadow-rose-500/20"
        >
          <Unlock size={18} /> Kirish
        </button>
        <button onClick={onBack} className="mt-3 w-full rounded-3xl bg-white/10 px-6 py-4 font-bold text-slate-200">
          404 sahifaga qaytish
        </button>
      </motion.div>
    </div>
  );
}

export default function App() {
  ensureStorageSchema();
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() => readStorage<DemoUser | null>('luvionx_current_user', null));
  const [maintenanceMode, setMaintenanceMode] = useState(() => readStorage('luvionx_maintenance', false));
  const [forceVaultLogin, setForceVaultLogin] = useState(false);
  const [admins, setAdmins] = useState<AdminAccount[]>(() => readStorage('luvionx_admins', defaultAdmins));
  const [adminPermissions, setAdminPermissions] = useState<AdminPermissions>(() => readStorage('luvionx_admin_permissions', defaultAdminPermissions));
  const [reviewQueue, setReviewQueue] = useState<ReviewTest[]>(() => readStorage('luvionx_review_queue', defaultReviewQueue));
  const [studentTests, setStudentTests] = useState<StudentTest[]>(() => readStorage('luvionx_student_tests', defaultStudentTests));
  const [subjects, setSubjects] = useState<SubjectRecord[]>(() => readStorage('luvionx_subjects', defaultSubjects));
  const [students, setStudents] = useState<StudentRecord[]>(() => readStorage('luvionx_students', defaultStudents));
  const [pendingApplications, setPendingApplications] = useState<PendingStudentApplication[]>(() => readStorage('luvionx_pending_applications', defaultPendingApplications));
  const [teachers, setTeachers] = useState<TeacherRecord[]>(() => readStorage('luvionx_teachers', defaultTeachers));
  const [accessControls, setAccessControls] = useState<AccessControlRecord[]>(() => readStorage('luvionx_access_controls', defaultAccessControls));
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlertRecord[]>(() => readStorage('luvionx_security_alerts', defaultSecurityAlerts));
  const [blockedIps, setBlockedIps] = useState<string[]>(() => readStorage('luvionx_blocked_ips', defaultBlockedIps));
  const [settings, setSettings] = useState<AppSettings>(() => readStorage('luvionx_system_settings', defaultSettings));
  const [universities, setUniversities] = useState<UniversityRecord[]>(() => readStorage('luvionx_universities', defaultUniversities));
  const [databaseReady, setDatabaseReady] = useState(false);
  const activeUser = useMemo(() => currentUser, [currentUser]);

  const handleSyncPacket = (packet: SyncPacket) => {
    const payload = packet.payload as any;
    if (packet.type === 'student_registered' && payload.student) {
      setStudents((items) => items.some((item) => item.id === payload.student.id) ? items : [payload.student, ...items]);
    }
    if (packet.type === 'student_status_changed') {
      setStudents((items) => items.map((item) => item.id === payload.student_id ? { ...item, status: payload.status } : item));
    }
    if (packet.type === 'student_deleted') {
      setStudents((items) => items.filter((item) => item.id !== payload.student_id));
    }
    if (packet.type === 'student_score_updated') {
      setStudents((items) => items.map((item) => item.id === payload.student_id ? { ...item, score: payload.score } : item));
    }
    if (packet.type === 'subject_created' && payload.subject) {
      setSubjects((items) => items.some((item) => item.id === payload.subject.id) ? items : [payload.subject, ...items]);
    }
    if (packet.type === 'subject_finished') {
      setSubjects((items) => items.map((item) => item.id === payload.subject_id ? { ...item, status: 'blocked' as Status } : item));
    }
    if (packet.type === 'review_queue_updated' && payload.reviewQueue) {
      setReviewQueue(payload.reviewQueue);
    }
    if (packet.type === 'security_alert_created' && payload.alert) {
      setSecurityAlerts((items) => items.some((item) => item.id === payload.alert.id) ? items : [payload.alert, ...items]);
    }
  };

  useSync(activeUser, handleSyncPacket);

  useEffect(() => {
    let mounted = true;

    async function hydrateDatabase() {
      const [savedAdmins, savedPermissions, savedQueue, savedTests, savedMaintenance, savedSubjects, savedStudents, savedPendingApplications, savedTeachers, savedAccessControls, savedSecurityAlerts, savedBlockedIps, savedSettings, savedUniversities] = await Promise.all([
        loadState('admins', readStorage('luvionx_admins', defaultAdmins)),
        loadState('admin_permissions', readStorage('luvionx_admin_permissions', defaultAdminPermissions)),
        loadState('review_queue', readStorage('luvionx_review_queue', defaultReviewQueue)),
        loadState('student_tests', readStorage('luvionx_student_tests', defaultStudentTests)),
        loadState('maintenance_mode', readStorage('luvionx_maintenance', false)),
        loadState('subjects', readStorage('luvionx_subjects', defaultSubjects)),
        loadState('students', readStorage('luvionx_students', defaultStudents)),
        loadState('pending_applications', readStorage('luvionx_pending_applications', defaultPendingApplications)),
        loadState('teachers', readStorage('luvionx_teachers', defaultTeachers)),
        loadState('access_controls', readStorage('luvionx_access_controls', defaultAccessControls)),
        loadState('security_alerts', readStorage('luvionx_security_alerts', defaultSecurityAlerts)),
        loadState('blocked_ips', readStorage('luvionx_blocked_ips', defaultBlockedIps)),
        loadState('system_settings', readStorage('luvionx_system_settings', defaultSettings)),
        loadAcademicSource(readStorage('luvionx_universities', defaultUniversities)),
      ]);

      if (!mounted) return;
      setAdmins(savedAdmins);
      setAdminPermissions(savedPermissions);
      setReviewQueue(savedQueue);
      setStudentTests(savedTests);
      setMaintenanceMode(savedMaintenance);
      setSubjects(savedSubjects);
      setStudents(savedStudents);
      setPendingApplications(savedPendingApplications);
      setTeachers(savedTeachers);
      setAccessControls(savedAccessControls);
      setSecurityAlerts(savedSecurityAlerts);
      setBlockedIps(savedBlockedIps);
      setSettings(savedSettings);
      setUniversities(savedUniversities);
      setDatabaseReady(true);
    }

    void hydrateDatabase();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return subscribeState((key, value) => {
      if (key === 'subjects') setSubjects(value as SubjectRecord[]);
      if (key === 'students') setStudents(value as StudentRecord[]);
      if (key === 'pending_applications') setPendingApplications(value as PendingStudentApplication[]);
      if (key === 'teachers') setTeachers(value as TeacherRecord[]);
      if (key === 'admins') setAdmins(value as AdminAccount[]);
      if (key === 'admin_permissions') setAdminPermissions(value as AdminPermissions);
      if (key === 'review_queue') setReviewQueue(value as ReviewTest[]);
      if (key === 'student_tests') setStudentTests(value as StudentTest[]);
      if (key === 'maintenance_mode') setMaintenanceMode(value as boolean);
      if (key === 'access_controls') setAccessControls(value as AccessControlRecord[]);
      if (key === 'security_alerts') setSecurityAlerts(value as SecurityAlertRecord[]);
      if (key === 'blocked_ips') setBlockedIps(value as string[]);
      if (key === 'system_settings') setSettings(value as AppSettings);
      if (key === 'universities') setUniversities(value as UniversityRecord[]);
    });
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key?.startsWith('luvionx_') || !event.newValue) return;
      try {
        const value = JSON.parse(event.newValue);
        if (event.key === 'luvionx_students') setStudents(value);
        if (event.key === 'luvionx_admins') setAdmins(value);
        if (event.key === 'luvionx_teachers') setTeachers(value);
        if (event.key === 'luvionx_subjects') setSubjects(value);
        if (event.key === 'luvionx_security_alerts') setSecurityAlerts(value);
        if (event.key === 'luvionx_review_queue') setReviewQueue(value);
        if (event.key === 'luvionx_pending_applications') setPendingApplications(value);
      } catch {
        // Ignore malformed cross-tab storage events.
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    document.title = settings.systemName;
  }, [settings.systemName]);

  useEffect(() => writeStorage('luvionx_current_user', currentUser), [currentUser]);
  useEffect(() => {
    writeStorage('luvionx_maintenance', maintenanceMode);
    if (databaseReady) void saveState('maintenance_mode', maintenanceMode);
  }, [maintenanceMode, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_admins', admins);
    if (databaseReady) void saveState('admins', admins);
  }, [admins, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_admin_permissions', adminPermissions);
    if (databaseReady) void saveState('admin_permissions', adminPermissions);
  }, [adminPermissions, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_review_queue', reviewQueue);
    if (databaseReady) void saveState('review_queue', reviewQueue);
  }, [reviewQueue, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_student_tests', studentTests);
    if (databaseReady) void saveState('student_tests', studentTests);
  }, [studentTests, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_subjects', subjects);
    if (databaseReady) void saveState('subjects', subjects);
  }, [subjects, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_students', students);
    if (databaseReady) void saveState('students', students);
  }, [students, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_pending_applications', pendingApplications);
    if (databaseReady) void saveState('pending_applications', pendingApplications);
  }, [pendingApplications, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_teachers', teachers);
    if (databaseReady) void saveState('teachers', teachers);
  }, [teachers, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_access_controls', accessControls);
    if (databaseReady) void saveState('access_controls', accessControls);
  }, [accessControls, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_security_alerts', securityAlerts);
    if (databaseReady) void saveState('security_alerts', securityAlerts);
  }, [securityAlerts, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_blocked_ips', blockedIps);
    if (databaseReady) void saveState('blocked_ips', blockedIps);
  }, [blockedIps, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_system_settings', settings);
    if (databaseReady) void saveState('system_settings', settings);
  }, [settings, databaseReady]);
  useEffect(() => {
    writeStorage('luvionx_universities', universities);
    if (databaseReady) void saveState('universities', universities);
  }, [universities, databaseReady]);

  if (maintenanceMode && !forceVaultLogin) {
    return <Maintenance404 onVaultOpen={() => setForceVaultLogin(true)} />;
  }

  if (maintenanceMode && forceVaultLogin && !activeUser) {
    return <DarkEmergencyLogin onBack={() => setForceVaultLogin(false)} onUnlock={() => setCurrentUser(users[0])} />;
  }

  if (!activeUser) {
    return <LoginScreen onLogin={setCurrentUser} setPendingApplications={setPendingApplications} settings={settings} currentStudentCount={students.length} universities={universities} />;
  }

  if (activeUser.role === 'owner') {
    return (
      <OwnerDashboard
        user={activeUser}
        onLogout={() => {
          setCurrentUser(null);
          setForceVaultLogin(false);
        }}
        maintenanceMode={maintenanceMode}
        setMaintenanceMode={setMaintenanceMode}
        admins={admins}
        setAdmins={setAdmins}
        adminPermissions={adminPermissions}
        setAdminPermissions={setAdminPermissions}
        reviewQueue={reviewQueue}
        subjects={subjects}
        setSubjects={setSubjects}
        students={students}
        pendingApplications={pendingApplications}
        setPendingApplications={setPendingApplications}
        teachers={teachers}
        studentTests={studentTests}
        accessControls={accessControls}
        setAccessControls={setAccessControls}
        securityAlerts={securityAlerts}
        blockedIps={blockedIps}
        setBlockedIps={setBlockedIps}
        setStudents={setStudents}
        settings={settings}
        setSettings={setSettings}
        universities={universities}
        setUniversities={setUniversities}
      />
    );
  }
  if (activeUser.role === 'admin') {
    return (
      <AdminDashboard
        user={activeUser}
        onLogout={() => setCurrentUser(null)}
        permissions={adminPermissions}
        securityAlerts={securityAlerts}
        blockedIps={blockedIps}
        setBlockedIps={setBlockedIps}
        students={students}
        setStudents={setStudents}
        teachers={teachers}
        setTeachers={setTeachers}
        subjects={subjects}
        setSubjects={setSubjects}
        universities={universities}
        admins={admins}
      />
    );
  }
  if (activeUser.role === 'teacher') {
    return (
      <TeacherDashboard
        user={activeUser}
        onLogout={() => setCurrentUser(null)}
        reviewQueue={reviewQueue}
        setReviewQueue={setReviewQueue}
        setStudentTests={setStudentTests}
        setStudents={setStudents}
        subjects={subjects}
        setSubjects={setSubjects}
        settings={settings}
      />
    );
  }
  return (
    <StudentDashboard
      user={activeUser}
      onLogout={() => setCurrentUser(null)}
      onSubmitReview={(test) => setReviewQueue((items) => [test, ...items])}
      tests={studentTests}
      setTests={setStudentTests}
      reviewQueue={reviewQueue}
      settings={settings}
      students={students}
      subjects={subjects}
      universities={universities}
    />
  );
}
