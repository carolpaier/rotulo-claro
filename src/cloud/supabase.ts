import { Platform } from 'react-native';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Conexão com o Supabase (login com Google + cópia dos dados na nuvem).
// Sem as variáveis abaixo, o app funciona normalmente, só que sem conta.
//   EXPO_PUBLIC_SUPABASE_URL       ex.: https://abcd1234.supabase.co
//   EXPO_PUBLIC_SUPABASE_ANON_KEY  chave pública "anon" (pode ficar no app; quem protege os dados é a RLS)

if (Platform.OS !== 'web') {
  // O Supabase precisa da classe URL completa, que o React Native não tem.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('react-native-url-polyfill/auto');
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          storage: Platform.OS === 'web' ? undefined : AsyncStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: Platform.OS === 'web',
          flowType: 'pkce',
        },
      })
    : null;

/** Login com Google por enquanto só na versão web (no app nativo entra numa próxima versão). */
export const cloudLoginAvailable = !!supabase && Platform.OS === 'web';

export const TABLE = 'app_data';
