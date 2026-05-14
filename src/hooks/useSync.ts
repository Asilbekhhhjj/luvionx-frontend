import { useEffect, useState } from 'react';
import { off, onValue, ref } from 'firebase/database';
import { getFirebaseDatabase } from '../api/firebaseClient';

export type SyncPacketType =
  | 'student_registered'
  | 'student_status_changed'
  | 'student_deleted'
  | 'student_score_updated'
  | 'subject_created'
  | 'subject_finished'
  | 'result_created'
  | 'review_queue_updated'
  | 'security_alert_created';

export interface SyncPacket<T = unknown> {
  id: string;
  type: SyncPacketType;
  university_id?: number;
  group_id?: string;
  created_at: number;
  payload: T;
}

interface SyncUser {
  id: string;
  role: 'owner' | 'admin' | 'teacher' | 'student';
  universityId?: number;
}

function emitConnection(connected: boolean) {
  window.dispatchEvent(new CustomEvent('luvionx-sync-status', { detail: connected }));
}

export function useSync(user: SyncUser | null, onPacket: (packet: SyncPacket) => void) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const db = getFirebaseDatabase();
    if (!db || !user) {
      setConnected(false);
      emitConnection(false);
      return undefined;
    }

    const paths = ['sync/global'];
    if (user.role !== 'owner' && user.universityId) paths.push(`sync/university/${user.universityId}`);

    const unsubscribers = paths.map((path) => {
      const node = ref(db, path);
      const unsubscribe = onValue(
        node,
        (snapshot) => {
          setConnected(true);
          emitConnection(true);
          const value = snapshot.val() as Record<string, SyncPacket> | null;
          if (!value) return;

          Object.values(value)
            .sort((a, b) => (a.created_at ?? 0) - (b.created_at ?? 0))
            .forEach((packet) => {
              if (user.role === 'owner') {
                onPacket(packet);
                return;
              }
              if (!packet.university_id || packet.university_id === user.universityId) onPacket(packet);
            });
        },
        () => {
          setConnected(false);
          emitConnection(false);
        },
      );

      return () => {
        off(node);
        unsubscribe();
      };
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      setConnected(false);
      emitConnection(false);
    };
  }, [user?.id, user?.role, user?.universityId, onPacket]);

  return connected;
}
