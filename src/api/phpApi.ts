import type { AcademicUniversitySource } from './academicSource';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
const PHP_API_BASE = env.VITE_PHP_API_BASE_URL;

export const isPhpApiConfigured = Boolean(PHP_API_BASE);

export interface PhpSnapshot {
  universities?: AcademicUniversitySource[];
  admins?: unknown[];
  teachers?: unknown[];
  students?: unknown[];
  subjects?: unknown[];
  groups?: unknown[];
  reviewQueue?: unknown[];
  securityAlerts?: unknown[];
}

export interface AuthUserDto {
  id: number | string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'teacher' | 'student';
  university_id?: number | null;
  universityId?: number | null;
}

export interface PublicUniversityDto {
  id: number;
  name: string;
  location?: string;
  region?: string;
  domain?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!PHP_API_BASE) return null;

  try {
    const response = await fetch(`${PHP_API_BASE}${path}`, {
      credentials: 'include',
      headers: { Accept: 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.ok ? (payload.data as T) : null;
  } catch {
    return null;
  }
}

export function loadOwnerSnapshot() {
  return request<PhpSnapshot>('/owner_api.php?action=snapshot');
}

export function loadAdminSnapshot(universityId: number) {
  return request<PhpSnapshot>(`/admin_api.php?action=snapshot&university_id=${universityId}`);
}

export function loadTeacherSnapshot(teacherId: string) {
  return request<PhpSnapshot>(`/teacher_api.php?action=snapshot&teacher_id=${teacherId}`);
}

export function loadStudentSnapshot(studentId: string) {
  return request<PhpSnapshot>(`/student_api.php?action=snapshot&student_id=${studentId}`);
}

export function loginWithPhp(login: string, password: string) {
  return request<AuthUserDto>('/auth_api.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ login, password }),
  });
}

export function registerStudentWithPhp(data: {
  fullName: string;
  email: string;
  password: string;
  universityId: number;
  groupNumber: string;
}) {
  return request<{ message: string }>('/register_student.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      full_name: data.fullName,
      email: data.email,
      password: data.password,
      university_id: String(data.universityId),
      group_number: data.groupNumber,
    }),
  });
}

export async function loadPublicUniversities() {
  const result = await request<PublicUniversityDto[]>('/universities_api.php');
  return result ?? [];
}
