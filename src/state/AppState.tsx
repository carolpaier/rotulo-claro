import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Action, reducer } from '../logic/reducer';
import { AppData, initialData } from '../logic/types';
import { sanitize } from '../logic/backup';

// Guarda tudo no próprio celular (AsyncStorage). Nada vai para servidor.

const STORAGE_KEY = 'rotulo-claro:data:v1';

interface Ctx {
  data: AppData;
  dispatch: React.Dispatch<Action>;
  loaded: boolean;
}

const AppStateContext = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, initialData);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) dispatch({ type: 'load', data: sanitize(JSON.parse(raw)) });
      } catch {
        // Dados corrompidos: começa do zero em vez de travar o app.
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
    }, 300);
  }, [data, loaded]);

  const value = useMemo(() => ({ data, dispatch, loaded }), [data, loaded]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): Ctx {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState precisa estar dentro de AppStateProvider');
  return ctx;
}
