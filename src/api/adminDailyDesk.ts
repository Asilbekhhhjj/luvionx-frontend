export interface AdminDailyDeskStats {
  pendingUserRequests: number;
  failedLoginReview: number;
  teacherApprovals: number;
  usersManaged: number;
  blockedUsers: number;
  auditLogs: number;
}

export interface AdminAuditLogRow {
  id: string;
  actor: string;
  ip: string;
  action: string;
  status: string;
  createdAt: string;
}

export interface AdminSecurityAlertRow {
  id: string;
  riskCode: string;
  source: string;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  deliveryStatus: 'SENT' | 'DELIVERED';
  time: string;
  ip?: string;
}

export interface AdminDailyDeskPayload {
  stats: AdminDailyDeskStats;
  logs: AdminAuditLogRow[];
  alerts: AdminSecurityAlertRow[];
}

const ADMIN_DESK_API = '/backend/admin_daily_desk_api.php';

export async function fetchAdminDailyDesk(universityId: number): Promise<AdminDailyDeskPayload | null> {
  try {
    const response = await fetch(`${ADMIN_DESK_API}?university_id=${universityId}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload.ok ? (payload.data as AdminDailyDeskPayload) : null;
  } catch {
    return null;
  }
}
