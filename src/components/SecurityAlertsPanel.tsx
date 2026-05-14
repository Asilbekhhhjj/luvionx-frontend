import { motion } from 'framer-motion';
import { Shield, Siren } from 'lucide-react';

export interface SecurityAlertViewModel {
  id: string;
  riskCode: string;
  time: string;
  description: string;
  source: string;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  deliveryStatus: 'SENT' | 'DELIVERED';
  ip?: string;
  snapshot?: string;
}

const riskClasses: Record<SecurityAlertViewModel['riskLevel'], string> = {
  CRITICAL: 'bg-rose-100 text-rose-700 ring-1 ring-rose-200',
  HIGH: 'bg-orange-100 text-orange-700 ring-1 ring-orange-200',
  MEDIUM: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200',
  LOW: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

export function SecurityBridgeCard() {
  return (
    <section className="rounded-[2.5rem] border border-rose-200 bg-gradient-to-br from-rose-950 via-slate-950 to-slate-900 p-7 text-white shadow-[0_32px_100px_rgba(127,29,29,0.28)]">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-4 py-2 text-xs font-black uppercase tracking-[0.25em] text-rose-200">
            <Siren size={16} /> Intrusion Alert Bridge
          </div>
          <h3 className="mt-5 max-w-3xl text-4xl font-black tracking-tight">
            Buzib kirish urinishlari admin panelga avtomatik yetkaziladi.
          </h3>
          <p className="mt-4 max-w-2xl text-slate-300">
            Owner barcha security signallarni ko'radi, Admin esa darhol operation queue ichida alertlarni oladi.
          </p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5">
          <p className="text-sm text-slate-300">Admin delivery status</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]" />
            <p className="text-4xl font-black text-emerald-300">ONLINE</p>
          </div>
          <p className="mt-2 text-sm text-slate-400">Push, log queue va dashboard banner faol</p>
        </div>
      </div>
    </section>
  );
}

export function SecurityAlertsPanel({
  alerts,
  blockedIps,
  onBlockIp,
  compact = false,
}: {
  alerts: SecurityAlertViewModel[];
  blockedIps: string[];
  onBlockIp: (ip: string) => void;
  compact?: boolean;
}) {
  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-2xl font-black text-slate-950">Security alertlar</h3>
          <p className="text-sm text-slate-500">Risklar PHP/MySQL API yoki Supabase state orqali real-time ko'rinadi.</p>
        </div>
        <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">{alerts.length} active risks</span>
      </div>

      <div className="mt-6 space-y-4">
        {alerts.length === 0 ? (
          <div className="rounded-3xl bg-slate-50 p-5 text-sm font-semibold text-slate-500">Aktiv security alert yo'q.</div>
        ) : (
          alerts.map((alert) => {
            const ip = alert.ip ?? (alert.source.startsWith('IP ') ? alert.source.replace('IP ', '') : '');
            const isBlocked = Boolean(ip && blockedIps.includes(ip));

            return (
              <motion.div
                key={alert.id}
                whileHover={{ y: -3 }}
                className={`grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 ${
                  compact ? 'lg:grid-cols-[1fr_auto]' : 'xl:grid-cols-[150px_1fr_150px_220px]'
                } xl:items-center`}
              >
                <div>
                  <p className="font-mono text-xs font-bold text-slate-400">{alert.riskCode}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{alert.time}</p>
                </div>
                <div>
                  <p className="font-black text-slate-950">{alert.description}</p>
                  <p className="mt-1 text-sm text-slate-500">Manba: {alert.source}</p>
                  {alert.snapshot && <p className="mt-2 rounded-2xl bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600">{alert.snapshot}</p>}
                </div>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-black ${riskClasses[alert.riskLevel]}`}>{alert.riskLevel}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="italic text-cyan-600">Admin panelga yuborildi</span>
                  {ip && (
                    <button
                      onClick={() => onBlockIp(ip)}
                      disabled={isBlocked}
                      className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-black ${
                        isBlocked ? 'bg-slate-100 text-slate-500' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      <Shield size={14} /> {isBlocked ? 'IP bloklangan' : 'IP bloklash'}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </section>
  );
}
