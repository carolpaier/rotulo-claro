import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextProps,
  View,
  ViewStyle,
  StyleProp,
  KeyboardTypeOptions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useAppState } from '../state/AppState';
import { Mascot, Mood } from './Mascot';

// Componentes básicos, já com acessibilidade e tamanho de letra do app.

type Variant = 'big' | 'title' | 'heading' | 'body' | 'small';
const SIZES: Record<Variant, number> = { big: 34, title: 26, heading: 21, body: 18, small: 16 };

export function AppText({
  variant = 'body',
  color,
  bold,
  center,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string; bold?: boolean; center?: boolean }) {
  const { c, fs } = useTheme();
  const size = fs(SIZES[variant]);
  const isHeader = variant === 'title' || variant === 'heading';
  return (
    <Text
      accessibilityRole={isHeader ? 'header' : undefined}
      style={[
        {
          color: color ?? c.text,
          fontSize: size,
          lineHeight: Math.round(size * 1.35),
          fontWeight: bold || isHeader || variant === 'big' ? '700' : '400',
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

export function Screen({ children, scroll = true, testID }: { children: React.ReactNode; scroll?: boolean; testID?: string }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  if (!scroll) return <View testID={testID} style={{ flex: 1, backgroundColor: c.background, padding: 20 }}>{children}</View>;
  return (
    <ScrollView
      testID={testID}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 32 + insets.bottom, gap: 16 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, tone = 'surface', style }: { children: React.ReactNode; tone?: 'surface' | 'mint' | 'pink' | 'warning'; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  const bg = { surface: c.surface, mint: c.surfaceAlt, pink: c.accentSoft, warning: c.warningSoft }[tone];
  return <View style={[{ backgroundColor: bg, borderRadius: 20, padding: 18, gap: 10, borderWidth: 1, borderColor: c.border }, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  hint,
  testID,
  icon,
  disabled,
  label,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  hint?: string;
  testID?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Nome lido pelo leitor de tela, quando diferente do texto visível. */
  label?: string;
}) {
  const { c } = useTheme();
  const bg = variant === 'primary' ? c.primary : 'transparent';
  const fg = variant === 'primary' ? c.onPrimary : variant === 'danger' ? c.warning : c.secondary;
  const border = variant === 'secondary' ? c.secondary : variant === 'danger' ? c.warning : 'transparent';
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 },
      ]}
    >
      {icon}
      <AppText bold color={fg} center>
        {title}
      </AppText>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  testID,
  multiline,
  hint,
  onSubmitEditing,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  testID?: string;
  multiline?: boolean;
  hint?: string;
  onSubmitEditing?: () => void;
}) {
  const { c, fs } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <AppText bold>{label}</AppText>
      {hint ? <AppText variant="small" color={c.textMuted}>{hint}</AppText> : null}
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel={label}
        accessibilityHint={hint}
        style={{
          minHeight: 56,
          borderWidth: 2,
          borderColor: c.border,
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 10,
          fontSize: fs(18),
          color: c.text,
          backgroundColor: c.surface,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}

export function SwitchRow({ label, value, onValueChange, testID, textColor }: { label: string; value: boolean; onValueChange: (v: boolean) => void; testID?: string; textColor?: string }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}
      testID={testID}
    >
      <View style={{ flex: 1 }}>
        <AppText color={textColor}>{label}</AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: c.primary, false: c.border }}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    </Pressable>
  );
}

/** Balão do Cubinho com uma fala. */
export function MascotSays({ children, mood = 'happy', size = 80 }: { children: React.ReactNode; mood?: Mood; size?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Mascot size={size} mood={mood} />
      <View style={{ flex: 1, backgroundColor: c.accentSoft, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: c.border }}>
        {typeof children === 'string' ? <AppText>{children}</AppText> : children}
      </View>
    </View>
  );
}

/** Dica de uma tela, que some quando a pessoa marca "não mostrar mais". */
export function Tip({ id, text, mood = 'happy' }: { id: string; text: string; mood?: Mood }) {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  if (data.dismissedTips.includes(id)) return null;
  return (
    <Card tone="pink">
      <MascotSays mood={mood} size={64}>
        <AppText>{text}</AppText>
      </MascotSays>
      <Pressable
        testID={`tip-dismiss-${id}`}
        onPress={() => dispatch({ type: 'dismissTip', tip: id })}
        accessibilityRole="button"
        accessibilityLabel="Entendi, não mostrar mais esta dica"
        style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'flex-end', paddingHorizontal: 8 }}
      >
        <AppText bold color={c.secondary}>Entendi, não mostrar mais</AppText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
});
