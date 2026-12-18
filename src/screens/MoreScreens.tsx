import React from 'react';
import { Platform, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { pickBackupText, saveBackupFile } from '../platform/backupFile';
import { confirmAction, notify } from '../platform/dialogs';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, Field, MascotSays, Screen, SwitchRow } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { RootNav } from '../navigation/types';
import { useCloud } from '../cloud/CloudSync';
import { CLAIMS } from '../logic/claims';
import { createBackup, parseBackup } from '../logic/backup';
import { FONT_SCALES, ThemeMode } from '../logic/types';

// Aba "Mais": Saiba mais, Ajustes e apresentação.

export function MoreScreen() {
  const nav = useNavigation<RootNav>();
  return (
    <Screen testID="more-screen">
      <Button title="Saiba mais: frases da embalagem" variant="secondary" onPress={() => nav.navigate('Learn')} testID="more-learn" />
      <Button title="Ajustes: letra, tema e cópia dos dados" variant="secondary" onPress={() => nav.navigate('Settings')} testID="more-settings" />
      <Button title="Ver apresentação de novo" variant="secondary" onPress={() => nav.navigate('Tour')} testID="more-tour" />
      <Button title="Política de privacidade" variant="secondary" onPress={() => nav.navigate('Privacy')} testID="more-privacy" />
      <Disclaimer />
    </Screen>
  );
}

function Disclaimer() {
  const { c } = useTheme();
  return (
    <Card tone="pink">
      <AppText variant="heading">Importante</AppText>
      <AppText>
        O Rótulo Claro ajuda a entender os rótulos. Ele não substitui o acompanhamento com médico ou nutricionista, e quem define quanto
        carboidrato você pode comer são eles.
      </AppText>
      <AppText variant="small" color={c.textMuted}>
        A conversão em colheres de chá é uma aproximação: cerca de 4 g de carboidrato para cada colher.
      </AppText>
    </Card>
  );
}

export function LearnScreen() {
  const { c } = useTheme();
  return (
    <Screen testID="learn-screen">
      <MascotSays mood="wink">
        Eu me escondo em muito lugar! Açúcar, farinha, arroz, batata e fruta: tudo isso vira glicose no corpo.
      </MascotSays>
      <Card tone="mint">
        <AppText variant="heading">Por que olhar o carboidrato?</AppText>
        <AppText>
          “Açúcar” na tabela é só uma parte. Os carboidratos incluem também farinhas e amidos, que viram glicose na digestão. Por isso um pão
          sem açúcar ainda sobe a glicose.
        </AppText>
      </Card>
      <AppText variant="heading">Frases da embalagem</AppText>
      {CLAIMS.map((cl) => (
        <Card key={cl.id}>
          <AppText bold>“{cl.title}”</AppText>
          <AppText>{cl.meaning}</AppText>
          <AppText color={c.textMuted}>{cl.forGlucose}</AppText>
        </Card>
      ))}
      <Disclaimer />
    </Screen>
  );
}

const THEMES: { mode: ThemeMode; label: string }[] = [
  { mode: 'system', label: 'Igual ao celular' },
  { mode: 'light', label: 'Claro' },
  { mode: 'dark', label: 'Escuro' },
];

export function SettingsScreen() {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const [name, setName] = React.useState(data.userName ?? '');
  const level = data.settings.fontLevel;
  const cloud = useCloud();
  const syncText: Record<string, string> = {
    syncing: 'Salvando na sua conta…',
    synced: 'Tudo salvo na sua conta.',
    error: 'Não consegui salvar na conta agora. Seus dados continuam neste aparelho e eu tento de novo na próxima mudança.',
  };

  const exportBackup = async () => {
    try {
      const date = new Date().toISOString().slice(0, 10);
      const r = await saveBackupFile(createBackup(data), `rotulo-claro-copia-${date}.json`);
      if (r === 'unavailable') notify('Não foi possível compartilhar', 'Este celular não permite compartilhar arquivos.');
    } catch {
      notify('Não deu certo', 'Não consegui criar a cópia. Tente de novo.');
    }
  };

  const importBackup = async () => {
    try {
      const text = await pickBackupText();
      if (text === null) return;
      const result = parseBackup(text);
      if (!result.ok) return notify('Arquivo não reconhecido', result.message);
      const ok = await confirmAction('Restaurar a cópia?', 'Os dados atuais serão trocados pelos da cópia.', 'Restaurar');
      if (!ok) return;
      dispatch({ type: 'load', data: result.data });
      notify('Pronto!', 'Seus dados foram restaurados.');
    } catch {
      notify('Não deu certo', 'Não consegui abrir o arquivo.');
    }
  };

  const eraseAll = async () => {
    const ok = await confirmAction('Apagar todos os dados?', 'Favoritos, histórico e Meu dia serão apagados. Isso não pode ser desfeito.', 'Apagar', true);
    if (ok) dispatch({ type: 'eraseAll' });
  };

  return (
    <Screen testID="settings-screen">
      {cloud.available ? (
        <Card tone="mint">
          <AppText variant="heading">Conta</AppText>
          {cloud.email ? (
            <>
              <AppText>Conectada como {cloud.email}</AppText>
              <AppText color={cloud.status === 'error' ? c.warning : c.textMuted} accessibilityLiveRegion="polite" testID="sync-status">
                {syncText[cloud.status] ?? ''}
              </AppText>
              <Button title="Sair da conta" variant="secondary" onPress={cloud.signOut} hint="Os dados continuam neste aparelho" testID="account-signout" />
              <Button
                title="Apagar meus dados da conta"
                variant="danger"
                hint="Apaga a cópia na nuvem e sai da conta. Os dados deste aparelho continuam."
                onPress={async () => {
                  const ok = await confirmAction('Apagar os dados da conta?', 'A cópia na nuvem será apagada e você sairá da conta. Os dados deste aparelho continuam aqui.', 'Apagar', true);
                  if (!ok) return;
                  const done = await cloud.deleteCloudData();
                  notify(done ? 'Pronto' : 'Não deu certo', done ? 'Os dados da sua conta foram apagados.' : 'Não consegui apagar agora. Tente de novo ou escreva para o e-mail da política de privacidade.');
                }}
                testID="account-delete"
              />
            </>
          ) : (
            <>
              <AppText>Entre com o Google para guardar seus produtos na sua conta e ver em qualquer aparelho. O que já está aqui vai junto.</AppText>
              <Button title="Entrar com Google" onPress={cloud.signIn} testID="account-signin" />
            </>
          )}
        </Card>
      ) : null}

      <Card>
        <AppText variant="heading">Tamanho da letra</AppText>
        <AppText accessibilityLiveRegion="polite">Assim fica o texto do app.</AppText>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button
              title="A−"
              label="Diminuir letra"
              variant="secondary"
              disabled={level <= 0}
              onPress={() => dispatch({ type: 'setSettings', settings: { fontLevel: level - 1 } })}
              testID="font-smaller"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title="A+"
              label="Aumentar letra"
              variant="secondary"
              disabled={level >= FONT_SCALES.length - 1}
              onPress={() => dispatch({ type: 'setSettings', settings: { fontLevel: level + 1 } })}
              testID="font-bigger"
            />
          </View>
        </View>
        <AppText variant="small" color={c.textMuted}>
          Nível {level + 1} de {FONT_SCALES.length}
        </AppText>
      </Card>

      <Card>
        <AppText variant="heading">Tema</AppText>
        <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
          {THEMES.map((t) => {
            const selected = data.settings.themeMode === t.mode;
            return (
              <Button
                key={t.mode}
                title={`${selected ? '● ' : '○ '}${t.label}`}
                label={t.label}
                variant={selected ? 'primary' : 'secondary'}
                onPress={() => dispatch({ type: 'setSettings', settings: { themeMode: t.mode } })}
                testID={`theme-${t.mode}`}
              />
            );
          })}
        </View>
      </Card>

      <Card>
        <Field label="Seu nome" value={name} onChangeText={setName} testID="settings-name" />
        <Button title="Salvar nome" variant="secondary" disabled={!name.trim()} onPress={() => dispatch({ type: 'setName', name })} />
      </Card>

      <Card>
        <AppText variant="heading">Apresentação e dicas</AppText>
        <SwitchRow label="Mostrar a apresentação ao abrir o app" value={data.showTourOnOpen} onValueChange={(v) => dispatch({ type: 'setShowTour', value: v })} testID="settings-tour" />
        <Button
          title="Mostrar as dicas de novo"
          variant="secondary"
          disabled={data.dismissedTips.length === 0}
          onPress={() => dispatch({ type: 'resetTips' })}
          testID="settings-reset-tips"
        />
      </Card>

      <Card>
        <AppText variant="heading">Cópia de segurança</AppText>
        <AppText>
          {Platform.OS === 'web'
            ? 'Seus dados ficam só neste navegador. Salve uma cópia de vez em quando para não perder nada. No iPhone, adicione o app à Tela de Início para o Safari não apagar os dados.'
            : 'Seus dados ficam só neste celular. Salve uma cópia (por exemplo, no WhatsApp ou no Drive) para não perder nada se trocar de celular. As fotos das tabelas não entram na cópia.'}
        </AppText>
        <Button title="Salvar cópia" onPress={exportBackup} testID="backup-export" />
        <Button title="Restaurar cópia" variant="secondary" onPress={importBackup} testID="backup-import" />
      </Card>

      <Button title="Apagar todos os dados" variant="danger" onPress={eraseAll} testID="settings-erase" />
    </Screen>
  );
}
