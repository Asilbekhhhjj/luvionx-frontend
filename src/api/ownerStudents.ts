import { isPhpApiConfigured } from './phpApi';

export interface OwnerStudentRow {
  id: number;
  name: string;
  email: string;
  subjects: string[];
  tests: number;
  score: number;
  status: 'pending' | 'active' | 'blocked';
  groupCode?: string;
  lastActive?: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
const PHP_API_BASE = env.VITE_PHP_API_BASE_URL;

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

export async function fetchOwnerStudents() {
  if (!isPhpApiConfigured) return null;
  return request<OwnerStudentRow[]>('/students_api.php');
}

export async function approveStudentApi(id: number) {
  if (!isPhpApiConfigured) return false;
  const result = await request<{ id: number }>('/approve.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id: String(id) }),
  });
  return Boolean(result);
}

export async function deleteStudentApi(id: number) {
  if (!isPhpApiConfigured) return false;
  const result = await request<{ id: number }>('/delete.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id: String(id) }),
  });
  return Boolean(result);
}

export async function updatePercentageApi(id: number, score: number) {
  if (!isPhpApiConfigured) return false;
  const result = await request<{ id: number; score: number }>('/update_percentage.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ id: String(id), score: String(score) }),
  });
  return Boolean(result);
}
