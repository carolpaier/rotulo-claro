import React, { useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppStateProvider, useAppState } from './src/state/AppState';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { CloudSyncProvider } from './src/cloud/CloudSync';
import { RootStackParamList, TabParamList } from './src/navigation/types';
import { CompareIcon, DayIcon, HomeIcon, MoreIcon, StarIcon } from './src/components/Icons';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { TourScreen } from './src/screens/TourScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';
import { ProductScreen } from './src/screens/ProductScreen';
import { ManualEntryScreen } from './src/screens/ManualEntryScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { CompareScreen, PickProductScreen } from './src/screens/CompareScreen';
import { MyDayScreen } from './src/screens/MyDayScreen';
import { LearnScreen, MoreScreen, SettingsScreen } from './src/screens/MoreScreens';
import { PrivacyScreen } from './src/screens/PrivacyScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function Tabs() {
  const { c, fs } = useTheme();
  const tab = (title: string, Icon: (p: { color: string; size?: number }) => React.ReactElement, testID: string) => ({
    title,
    tabBarIcon: ({ color }: { color: string }) => <Icon color={color} />,
    tabBarButtonTestID: testID,
    tabBarAccessibilityLabel: title,
  });
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.tabInactive,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border, minHeight: 64 },
        tabBarLabelStyle: { fontSize: Math.min(fs(13), 16), fontWeight: '600' },
        headerStyle: { backgroundColor: c.background },
        headerTitleStyle: { color: c.text, fontSize: fs(20) },
        headerShadowVisible: false,
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ ...tab('Início', HomeIcon, 'tab-inicio'), headerTitle: 'Rótulo Claro' }} />
      <Tab.Screen name="Favoritos" component={FavoritesScreen} options={tab('Favoritos', StarIcon, 'tab-favoritos')} />
      <Tab.Screen name="Comparar" component={CompareScreen} options={tab('Comparar', CompareIcon, 'tab-comparar')} />
      <Tab.Screen name="MeuDia" component={MyDayScreen} options={tab('Meu dia', DayIcon, 'tab-meudia')} />
      <Tab.Screen name="Mais" component={MoreScreen} options={tab('Mais', MoreIcon, 'tab-mais')} />
    </Tab.Navigator>
  );
}

function Root() {
  const { data, loaded } = useAppState();
  const { c, fs } = useTheme();
  // Decide uma vez por abertura do app se começa pela apresentação.
  const startWithTour = useRef<boolean | null>(null);
  if (loaded && data.userName && startWithTour.current === null) startWithTour.current = data.showTourOnOpen;

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background }}>
        <ActivityIndicator size="large" color={c.primary} accessibilityLabel="Carregando" />
      </View>
    );
  }

  const base = c.dark ? DarkTheme : DefaultTheme;
  const navTheme: Theme = {
    ...base,
    colors: { ...base.colors, primary: c.primary, background: c.background, card: c.surface, text: c.text, border: c.border, notification: c.warning },
  };

  return (
    <NavigationContainer
      theme={navTheme}
      documentTitle={{ formatter: (options) => (options?.title ? `${options.title} · Rótulo Claro` : 'Rótulo Claro') }}
    >
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      {!data.userName ? (
        <WelcomeScreen />
      ) : (
        <Stack.Navigator
          initialRouteName={startWithTour.current ? 'Tour' : 'Tabs'}
          screenOptions={{
            headerStyle: { backgroundColor: c.background },
            headerTintColor: c.primary,
            headerTitleStyle: { color: c.text, fontSize: fs(20) },
            headerShadowVisible: false,
            headerBackTitle: 'Voltar',
          }}
        >
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Product" component={ProductScreen} options={{ title: 'Produto' }} />
          <Stack.Screen name="ManualEntry" component={ManualEntryScreen} options={{ title: 'Digitar a tabela' }} />
          <Stack.Screen name="PickProduct" component={PickProductScreen} options={{ title: 'Escolher produto', presentation: 'modal' }} />
          <Stack.Screen name="Tour" component={TourScreen} options={{ title: 'Apresentação', presentation: 'modal' }} />
          <Stack.Screen name="Learn" component={LearnScreen} options={{ title: 'Saiba mais' }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ajustes' }} />
          <Stack.Screen name="Privacy" component={PrivacyScreen} options={{ title: 'Privacidade' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <CloudSyncProvider>
          <ThemeProvider>
            <Root />
          </ThemeProvider>
        </CloudSyncProvider>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
