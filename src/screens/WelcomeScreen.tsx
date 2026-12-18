import React, { useState } from 'react';
import { PrivacyScreen } from './PrivacyScreen';
import { View } from 'react-native';
import { useAppState } from '../state/AppState';
import { AppText, Button, Field, Screen } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { useTheme } from '../theme/ThemeContext';
import { useCloud } from '../cloud/CloudSync';

// Primeiro acesso: só o nome. Sem e-mail, sem senha.

export function WelcomeScreen() {
  const { dispatch } = useAppState();
  const { c } = useTheme();
  const [name, setName] = useState('');
  const cloud = useCloud();
  const [showPrivacy, setShowPrivacy] = useState(false);
  if (showPrivacy) {
    return (
      <View style={{ flex: 1 }}>
        <PrivacyScreen />
        <View style={{ padding: 16, backgroundColor: c.background }}>
          <Button title="Voltar" onPress={() => setShowPrivacy(false)} testID="welcome-privacy-back" />
        </View>
      </View>
    );
  }
  const save = () => {
    if (name.trim()) dispatch({ type: 'setName', name });
  };
  return (
    <Screen testID="welcome-screen">
      <View style={{ alignItems: 'center', gap: 8, marginTop: 24 }}>
        <Mascot size={150} mood="wink" />
        <AppText variant="big" center accessibilityRole="header">Rótulo Claro</AppText>
        <AppText center color={c.textMuted}>
          Oi! Eu sou o Cubinho, um cubo de açúcar. Vou te mostrar quanto de cada alimento vira açúcar no seu corpo.
        </AppText>
      </View>
      {cloud.available ? (
        <>
          <Button
            title={cloud.status === 'syncing' ? 'Entrando…' : 'Entrar com Google'}
            onPress={cloud.signIn}
            disabled={cloud.status === 'syncing'}
            hint="Guarda seus produtos na sua conta, para ver em qualquer aparelho"
            testID="welcome-google"
          />
          <AppText center color={c.textMuted}>ou continue só com o seu nome, sem conta:</AppText>
        </>
      ) : null}
      <Field label="Como posso te chamar?" value={name} onChangeText={setName} placeholder="Seu nome" testID="welcome-name" onSubmitEditing={save} />
      <Button title="Começar" variant={cloud.available ? 'secondary' : 'primary'} onPress={save} disabled={!name.trim()} testID="welcome-start" />
      <AppText variant="small" center color={c.textMuted}>
        {cloud.available
          ? 'Com a conta Google, seus dados ficam guardados na sua conta. Sem conta, ficam só neste aparelho.'
          : 'Seus dados ficam só neste celular. Não precisa de e-mail nem senha.'}
      </AppText>
      <Button title="Política de privacidade" variant="ghost" onPress={() => setShowPrivacy(true)} testID="welcome-privacy" />
    </Screen>
  );
}
