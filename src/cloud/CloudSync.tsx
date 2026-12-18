import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, cloudLoginAvailable, TABLE } from './supabase';
import { useAppState } from '../state/AppState';
import { sanitize } from '../logic/backup';
import { mergeData } from '../logic/merge';

// Conta Google + cópia automática dos dados no Supabase.
// O app continua funcionando sem conta e sem internet: a nuvem é só uma cópia.

export type SyncStatus = 'off' | 'signed-out' | 'syncing' | 'synced' | 'error';

interface Cloud {
  available: boolean;
  status: SyncStatus;
  email: string | null;
  googleName: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const CloudCtx = createContext<Cloud>({
  available: false,
  status: 'off',
  email: null,
  googleName: null,
  signIn: async () => {},
  signOut: async () => {},
});

export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const { data, dispatch, loaded } = useAppState();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<SyncStatus>(cloudLoginAvailable ? 'signed-out' : 'off');
  const ready = useRef(false); // só envia depois de juntar com a nuvem
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!supabase || !cloudLoginAvailable) return;
    supabase.auth.getSession().then(({ data: d }) => setSession(d.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Ao entrar: busca os dados da conta, junta com os deste aparelho e envia o resultado.
  useEffect(() => {
    if (!supabase || !loaded) return;
    if (!session) {
      ready.current = false;
      if (cloudLoginAvailable) setStatus('signed-out');
      return;
    }
    let alive = true;
    (async () => {
      setStatus('syncing');
      const { data: row, error } = await supabase.from(TABLE).select('data').eq('user_id', session.user.id).maybeSingle();
      if (!alive) return;
      if (error) return setStatus('error');
      let merged = dataRef.current;
      if (row?.data) merged = mergeData(dataRef.current, sanitize(row.data as Record<string, unknown>));
      if (!merged.userName) {
        const meta = session.user.user_metadata ?? {};
        const name = (meta.full_name || meta.name || '').toString().split(' ')[0];
        if (name) merged = { ...merged, userName: name };
      }
      dispatch({ type: 'load', data: merged });
      const up = await supabase.from(TABLE).upsert({ user_id: session.user.id, data: merged, updated_at: new Date().toISOString() });
      if (!alive) return;
      ready.current = true;
      setStatus(up.error ? 'error' : 'synced');
    })();
    return () => {
      alive = false;
    };
  }, [session, loaded, dispatch]);

  // Depois de juntar, cada mudança é enviada (com uma pequena espera para agrupar).
  useEffect(() => {
    if (!supabase || !session || !ready.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setStatus('syncing');
      const { error } = await supabase!.from(TABLE).upsert({ user_id: session.user.id, data, updated_at: new Date().toISOString() });
      setStatus(error ? 'error' : 'synced');
    }, 1500);
  }, [data, session]);

  const signIn = useCallback(async () => {
    if (!supabase) return;
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    ready.current = false;
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<Cloud>(() => {
    const meta = session?.user.user_metadata ?? {};
    return {
      available: cloudLoginAvailable,
      status,
      email: session?.user.email ?? null,
      googleName: (meta.full_name || meta.name || null) as string | null,
      signIn,
      signOut,
    };
  }, [session, status, signIn, signOut]);

  return <CloudCtx.Provider value={value}>{children}</CloudCtx.Provider>;
}

export const useCloud = () => useContext(CloudCtx);
