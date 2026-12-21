import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CURRICULUM } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, FONTS, RADIUS } from '../theme';
import { Lesson } from '../types';
import { triggerHaptic } from '../utils/feedback';

interface Props {
  onStartLesson: (lesson: Lesson, rewardItemId?: string) => void;
  onGoShop: () => void;
}

const NODE_OFFSETS = [0, -48, 0, 48];
const ICON_MAP: Record<string, string> = {
  flower: '🌷',
  food: '🍲',
  home: '🏠',
  sparkle: '✨',
  apple: '🍎',
  cat_mood: '🐱',
  dog_mood: '🐶',
  toy: '🧶',
  season: '🌸',
  water: '💧',
  health: '🩺',
  shield: '🎒',
  walk: '🦮',
  coin: '💰',
  heart: '💛',
};

export const LearnPathScreen: React.FC<Props> = ({ onStartLesson }) => {
  const { progress, setActiveSpecies } = useAppState();
  const species = progress.activeSpecies;
  const units = CURRICULUM[species];

  const totalLessons = units.reduce((sum, u) => sum + u.lessons.length, 0);
  const totalDone = units.reduce(
    (sum, u) =>
      sum + u.lessons.filter((l) => progress.completedLessons.includes(l.lessonId)).length,
    0
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {species === 'cat' ? '🐱 ねこコース' : '🐶 いぬコース'}
          </Text>
          <Text style={styles.headerSub}>
            全5ユニット・{totalDone}/{totalLessons} レッスン達成（1回2分）
          </Text>
        </View>
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            setActiveSpecies(species === 'cat' ? 'dog' : 'cat');
          }}
          style={styles.switchBtn}
        >
          <Text style={styles.switchText}>
            {species === 'cat' ? '🐶 いぬへ切替' : '🐱 ねこへ切替'}
          </Text>
        </Pressable>
      </View>

      {units.map((unit) => {
        const unitCompletedCount = unit.lessons.filter((l) =>
          progress.completedLessons.includes(l.lessonId)
        ).length;
        const unitComplete =
          unit.lessons.length > 0 && unitCompletedCount === unit.lessons.length;

        return (
          <View key={unit.unitId} style={styles.unitBlock}>
            {/* Unit Banner */}
            <View style={[styles.unitBanner, unitComplete && styles.unitBannerDone]}>
              <View style={styles.unitTopRow}>
                <Text style={styles.unitTag}>
                  UNIT {unit.order} {unitComplete ? '・コンプリート✨' : '・公開中'}
                </Text>
                <Text style={styles.unitProgress}>
                  {unitCompletedCount}/{unit.lessons.length} クリア
                </Text>
              </View>
              <Text style={styles.unitTitle}>{unit.titleJa}</Text>
              <Text style={styles.unitSub}>{unit.subtitleJa}</Text>
            </View>

            {/* S-Curve Path Nodes */}
            <View style={styles.pathContainer}>
              {unit.lessons.map((lesson, idx) => {
                const done = progress.completedLessons.includes(lesson.lessonId);
                const offsetX = NODE_OFFSETS[idx % NODE_OFFSETS.length];
                const isLastInUnit = idx === unit.lessons.length - 1;

                return (
                  <View
                    key={lesson.lessonId}
                    style={[styles.nodeWrapper, { transform: [{ translateX: offsetX }] }]}
                  >
                    <Pressable
                      onPress={() => {
                        triggerHaptic('light');
                        onStartLesson(
                          lesson,
                          isLastInUnit ? unit.rewardItemId : undefined
                        );
                      }}
                      style={({ pressed }) => [
                        styles.nodeCircle,
                        done && styles.nodeCircleDone,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.nodeEmoji}>
                        {done ? '⭐' : ICON_MAP[lesson.icon] ?? '🐾'}
                      </Text>
                    </Pressable>
                    <Text style={styles.nodeLabel}>
                      {lesson.order}. {lesson.titleJa}
                    </Text>
                  </View>
                );
              })}

              <View style={[styles.chestBanner, unitComplete && styles.chestBannerDone]}>
                <Text style={styles.chestText}>
                  {unitComplete
                    ? `✨ 獲得済み：${unit.rewardItemNameJa}`
                    : `🎁 クリア報酬：${unit.rewardItemNameJa}`}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 36 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: { fontSize: 21, fontFamily: FONTS.black, color: COLORS.ink },
  headerSub: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.inkSoft, marginTop: 2 },
  switchBtn: {
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  switchText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.ink },
  unitBlock: { marginBottom: 24 },
  unitBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 16,
  },
  unitBannerDone: {
    backgroundColor: COLORS.safe,
  },
  unitTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  unitTag: { color: '#FFF3DF', fontSize: 11, fontFamily: FONTS.black },
  unitProgress: { color: COLORS.white, fontSize: 11, fontFamily: FONTS.black },
  unitTitle: { color: COLORS.white, fontSize: 17, fontFamily: FONTS.black },
  unitSub: { color: '#FFF8ED', fontSize: 12, fontFamily: FONTS.medium, marginTop: 4 },
  pathContainer: { alignItems: 'center', gap: 16 },
  nodeWrapper: { alignItems: 'center' },
  nodeCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.white,
    borderWidth: 4,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
  nodeCircleDone: {
    backgroundColor: COLORS.honeyLight,
    borderColor: COLORS.honey,
  },
  nodeEmoji: { fontSize: 28 },
  nodeLabel: {
    marginTop: 6,
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.ink,
    textAlign: 'center',
    maxWidth: 220,
  },
  chestBanner: {
    backgroundColor: COLORS.honeyLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    marginTop: 4,
  },
  chestBannerDone: {
    backgroundColor: COLORS.safeBg,
  },
  chestText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.ink },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
});
