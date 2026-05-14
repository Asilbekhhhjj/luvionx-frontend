export interface SecurityAlertDTO {
  id: string;
  riskCode: string;
  source: string;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  deliveryStatus: 'SENT' | 'DELIVERED';
  time: string;
  ip?: string;
}

const SECURITY_API_URL = '/backend/security_alerts_api.php';

export async function fetchSecurityAlerts(): Promise<SecurityAlertDTO[]> {
  try {
    const response = await fetch(SECURITY_API_URL, { headers: { Accept: 'application/json' } });
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload.data) ? payload.data : [];
  } catch {
    return [];
  }
}

export async function blockIpAddress(ip: string): Promise<boolean> {
  try {
    const response = await fetch(SECURITY_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ action: 'block_ip', ip }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
