import { isSupabaseConfigured, supabase } from './supabaseClient';

export type AppStateKey =
  | 'admins'
  | 'admin_permissions'
  | 'review_queue'
  | 'student_tests'
  | 'maintenance_mode'
  | 'subjects'
  | 'students'
  | 'pending_applications'
  | 'teachers'
  | 'universities'
  | 'access_controls'
  | 'security_alerts'
  | 'system_settings'
  | 'blocked_ips';

export async function loadState<T>(key: AppStateKey, fallback: T): Promise<T> {
  if (!isSupabaseConfigured || !supabase) return fallback;

  const { data, error } = await supabase.from('app_state').select('value').eq('key', key).maybeSingle();

  if (error || !data) return fallback;
  return data.value as T;
}

export async function saveState<T>(key: AppStateKey, value: T): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const { error } = await supabase.from('app_state').upsert(
    {
      key,
      value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' },
  );

  if (error) {
    console.error(`Supabase save failed for ${key}:`, error.message);
  }
}

export function subscribeState(onChange: (key: AppStateKey, value: unknown) => void) {
  if (!isSupabaseConfigured || !supabase) return () => undefined;

  const channel = supabase
    .channel('app_state_realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'app_state' },
      (payload) => {
        const row = (payload.new ?? payload.old) as { key?: AppStateKey; value?: unknown };
        if (row.key && row.value !== undefined) onChange(row.key, row.value);
      },
    )
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}

export { isSupabaseConfigured };
