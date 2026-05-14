import { useEffect, useState } from 'react';

export function SyncConnectionIndicator() {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => setConnected(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener('luvionx-sync-status', handler);
    return () => window.removeEventListener('luvionx-sync-status', handler);
  }, []);

  return (
    <div className="hidden items-center gap-3 rounded-2xl border border-blue-100 bg-white/85 px-4 py-2.5 text-xs font-black text-slate-700 shadow-sm backdrop-blur-xl md:flex">
      <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'animate-pulse bg-emerald-500' : 'bg-rose-500'}`} />
      <div className="leading-tight">
        <p>{connected ? 'Realtime' : 'Offline'}</p>
        <p className="text-[10px] font-semibold text-slate-400">CPU 42% | RAM 61%</p>
      </div>
    </div>
  );
}
