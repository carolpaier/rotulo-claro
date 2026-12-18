import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

export type TabParamList = {
  Inicio: undefined;
  Favoritos: undefined;
  Comparar: undefined;
  MeuDia: undefined;
  Mais: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Scanner: undefined;
  Product: { barcode?: string; id?: string };
  ManualEntry: { barcode?: string; id?: string };
  PickProduct: { slot: 0 | 1 };
  Tour: undefined;
  Learn: undefined;
  Settings: undefined;
  Privacy: undefined;
};

export type RootNav = NativeStackNavigationProp<RootStackParamList>;
export type RootProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
