import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  ZenMaruGothic_500Medium,
  ZenMaruGothic_700Bold,
  ZenMaruGothic_900Black,
} from '@expo-google-fonts/zen-maru-gothic';
import { GuideScreen } from './src/screens/GuideScreen';
import { LearnPathScreen } from './src/screens/LearnPathScreen';
import { LessonModal } from './src/screens/LessonModal';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { RoomScreen } from './src/screens/RoomScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { AppStateProvider, useAppState } from './src/store/AppStateContext';
import { COLORS, FONTS } from './src/theme';
import { Lesson } from './src/types';
import { triggerHaptic } from './src/utils/feedback';

type TabKey = 'room' | 'learn' | 'guide' | 'settings';

const MainShell: React.FC = () => {
  const { progress, loaded } = useAppState();
  const [tab, setTab] = useState<TabKey>('room');
  const [activeLesson, setActiveLesson] = useState<{
    lesson: Lesson;
    rewardItemId?: string;
  } | null>(null);

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!progress.onboarded) {
    return <OnboardingScreen />;
  }

  return (
    <View style={styles.shell}>
      <View style={styles.body}>
        {tab === 'room' && <RoomScreen onGoLearn={() => setTab('learn')} />}
        {tab === 'learn' && (
          <LearnPathScreen
            onStartLesson={(lesson, rewardItemId) =>
              setActiveLesson({ lesson, rewardItemId })
            }
            onGoShop={() => setTab('settings')}
          />
        )}
        {tab === 'guide' && <GuideScreen />}
        {tab === 'settings' && <SettingsScreen />}
      </View>

      {/* Bottom 4-Tab Bar */}
      <View style={styles.tabBar}>
        {(
          [
            { key: 'room', icon: '🏡', label: 'ルーム' },
            { key: 'learn', icon: '🐾', label: 'まなぶ' },
            { key: 'guide', icon: '📖', label: 'ずかん' },
            { key: 'settings', icon: '⚙️', label: 'せってい' },
          ] as { key: TabKey; icon: string; label: string }[]
        ).map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => {
                triggerHaptic('light');
                setTab(item.key);
              }}
              style={styles.tabBtn}
            >
              <Text style={styles.tabIcon}>{item.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <LessonModal
        lesson={activeLesson?.lesson ?? null}
        rewardItemId={activeLesson?.rewardItemId}
        onClose={() => setActiveLesson(null)}
      />
    </View>
  );
};

export default function App() {
  const isWeb = Platform.OS === 'web';
  const [fontsLoaded, fontError] = useFonts({
    ZenMaruGothic_500Medium,
    ZenMaruGothic_700Bold,
    ZenMaruGothic_900Black,
  });
  const [fontTimedOut, setFontTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFontTimedOut(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  const ready = fontsLoaded || Boolean(fontError) || fontTimedOut;

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <SafeAreaView style={[styles.root, isWeb && styles.webRoot]} edges={['top', 'bottom']}>
          <StatusBar style="dark" />
          <View style={[styles.viewport, isWeb && styles.webViewport]}>
            {ready ? (
              <MainShell />
            ) : (
              <View style={styles.loading}>
                <ActivityIndicator color={COLORS.primary} size="large" />
              </View>
            )}
          </View>
        </SafeAreaView>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  webRoot: {
    backgroundColor: '#F3E8D8',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  viewport: { flex: 1, width: '100%' },
  webViewport: {
    maxWidth: 420,
    maxHeight: 860,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 6,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.bg,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
  },
  shell: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: 10,
  },
  tabBtn: { flex: 1, alignItems: 'center', gap: 2 },
  tabIcon: { fontSize: 20 },
  tabLabel: { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.inkMuted },
  tabLabelActive: { color: COLORS.primaryDark, fontFamily: FONTS.black },
});
