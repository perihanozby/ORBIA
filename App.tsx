import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from './src/app/store';
import {
  en,
  translate,
  type Language,
  type StringKey,
} from './src/app/strings';
import { openRepository } from './src/data/nativeDatabase';
import type { Repository } from './src/data/repository';
import { Editor, type EditRequest } from './src/features/editor/Editor';
import { Onboarding } from './src/features/onboarding/Onboarding';
import {
  GoalsScreen,
  HabitsScreen,
  MoreScreen,
  TasksScreen,
  TodayScreen,
} from './src/features/workspace/Screens';
import {
  reconcileReminders,
  syncItemReminders,
} from './src/services/reminders';
import { dark, light } from './src/theme/tokens';
import { Icon } from './src/ui/Icon';
import { Button, Empty, UiContext } from './src/ui/kit';
import { RenderBoundary } from './src/ui/RenderBoundary';
const Tabs = createBottomTabNavigator();
const makeTabIcon = (name: 'today' | 'tasks' | 'goals' | 'habits' | 'more') =>
  function TabIcon({ color }: { color: string }) {
    return <Icon name={name} color={color} />;
  };
const screens = [
  { name: 'today', component: TodayScreen, icon: makeTabIcon('today') },
  { name: 'tasks', component: TasksScreen, icon: makeTabIcon('tasks') },
  { name: 'goals', component: GoalsScreen, icon: makeTabIcon('goals') },
  { name: 'habits', component: HabitsScreen, icon: makeTabIcon('habits') },
  { name: 'more', component: MoreScreen, icon: makeTabIcon('more') },
] as const;
export default function App({ repository }: { repository?: Repository }) {
  const { data, ready, error, busy, initialize } = useApp();
  const [request, setRequest] = useState<EditRequest | null>(null);
  const [initialError, setInitialError] = useState(false);
  const repo = useRef<Repository | null>(repository || null);
  const latestData = useRef(data);
  latestData.current = data;
  const lastReminderLimit = useRef(0);
  const scheme = useColorScheme();
  const language: Language = data.preferences.language === 'tr' ? 'tr' : 'en';
  const isDark =
    data.preferences.appearance === 'dark' ||
    (data.preferences.appearance !== 'light' && scheme === 'dark');
  const colors = isDark ? dark : light;
  const t = (key: StringKey) => translate(language, key);
  const start = useCallback(() => {
    setInitialError(false);
    try {
      if (!repo.current) {
        repo.current = openRepository();
      }
      initialize(repo.current);
    } catch {
      setInitialError(true);
    }
  }, [initialize]);
  useEffect(() => {
    start();
  }, [start]);
  useEffect(() => {
    if (!ready) {
      return;
    }
    const sync = () =>
      syncItemReminders(latestData.current, language)
        .then(result => {
          if (result.total > 49 && result.total !== lastReminderLimit.current) {
            lastReminderLimit.current = result.total;
            Alert.alert(
              translate(language, 'itemReminders'),
              translate(language, 'reminderLimit'),
            );
          }
          if (result.total <= 49) {
            lastReminderLimit.current = 0;
          }
        })
        .catch(() =>
          Alert.alert(
            translate(language, 'error'),
            translate(language, 'notificationError'),
          ),
        );
    sync();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') {
        sync();
      }
    });
    return () => listener.remove();
  }, [
    ready,
    language,
    data.tasks,
    data.habits,
    data.occurrences,
    data.preferences.itemReminders,
  ]);
  useEffect(() => {
    if (!ready) {
      return;
    }
    const reconcile = () =>
      reconcileReminders(
        data.preferences.reminders === 'yes',
        language,
        data.preferences.reminderTime || '09:00',
      ).catch(() =>
        Alert.alert(
          translate(language, 'error'),
          translate(language, 'notificationError'),
        ),
      );
    reconcile();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        reconcile();
      }
    });
    return () => subscription.remove();
  }, [
    ready,
    language,
    data.preferences.reminders,
    data.preferences.reminderTime,
  ]);
  useEffect(() => {
    if (ready && error) {
      Alert.alert(
        translate(language, 'error'),
        error in en
          ? translate(language, error as StringKey)
          : translate(language, 'storageError'),
      );
    }
  }, [error, ready, language]);
  return (
    <UiContext.Provider value={{ language, isDark }}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={[
            layoutStyles.safeAreaViewFlex,
            { backgroundColor: colors.background },
          ]}
        >
          <RenderBoundary language={language}>
            {!ready ? (
              <View style={layoutStyles.viewFlex}>
                <Empty
                  title={t(initialError || error ? 'loadError' : 'loading')}
                  body={
                    error === 'futureDatabase'
                      ? t('futureDatabase')
                      : t('tagline')
                  }
                  action={
                    initialError || error ? (
                      <Button
                        label={t('retry')}
                        disabled={busy}
                        onPress={start}
                      />
                    ) : undefined
                  }
                />
              </View>
            ) : data.preferences.onboarded !== 'yes' ? (
              <Onboarding />
            ) : (
              <NavigationContainer
                theme={{
                  ...(isDark ? DarkTheme : DefaultTheme),
                  colors: {
                    ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
                    primary: colors.primary,
                    background: colors.background,
                    card: colors.surface,
                    text: colors.text,
                    border: colors.border,
                  },
                }}
              >
                <Tabs.Navigator
                  backBehavior="history"
                  screenOptions={{
                    headerShown: false,
                    animation: 'none',
                    tabBarActiveTintColor: colors.primary,
                    tabBarInactiveTintColor: colors.secondaryText,
                    tabBarStyle: {
                      backgroundColor: colors.surface,
                      minHeight: 72,
                    },
                    tabBarLabelStyle: { fontSize: 12, marginBottom: 8 },
                  }}
                >
                  {screens.map(({ name, component: Screen, icon }) => (
                    <Tabs.Screen
                      key={name}
                      name={name}
                      options={{
                        title: t(name),
                        tabBarIcon: icon,
                      }}
                    >
                      {() => <Screen open={setRequest} />}
                    </Tabs.Screen>
                  ))}
                </Tabs.Navigator>
              </NavigationContainer>
            )}
            {request && (
              <Editor request={request} close={() => setRequest(null)} />
            )}
          </RenderBoundary>
        </SafeAreaView>
      </SafeAreaProvider>
    </UiContext.Provider>
  );
}

const layoutStyles = StyleSheet.create({
  safeAreaViewFlex: { flex: 1 },
  viewFlex: { flex: 1, justifyContent: 'center', padding: 24 },
});
