import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CURRICULUM } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';
import { Lesson } from '../types';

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
};

export const LearnPathScreen: React.FC<Props> = ({ onStartLesson }) => {
  const { progress, setActiveSpecies } = useAppState();
  const species = progress.activeSpecies;
  const units = CURRICULUM[species];

  const handleUpcomingPress = (unitTitle: string) => {
    const msg = `「${unitTitle}」は今後のアップデートで順次追加予定です。お楽しみに！`;
    if (Platform.OS === 'web') {
      // No blocking alert needed on web; subtle feedback handled by badge
      return;
    }
    Alert.alert('アップデート予定', msg, [{ text: 'OK' }]);
  };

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
          <Text style={styles.headerSub}>1レッスン2分・まちがえても安心</Text>
        </View>
        <Pressable
          onPress={() => setActiveSpecies(species === 'cat' ? 'dog' : 'cat')}
          style={styles.switchBtn}
        >
          <Text style={styles.switchText}>
            {species === 'cat' ? '🐶 いぬへ切替' : '🐱 ねこへ切替'}
          </Text>
        </Pressable>
      </View>

      {units.map((unit) => {
        const isUpcoming = unit.lessons.length === 0;
        const unitCompletedCount = unit.lessons.filter((l) =>
          progress.completedLessons.includes(l.lessonId)
        ).length;

        return (
          <View key={unit.unitId} style={styles.unitBlock}>
            {/* Unit Banner */}
            <View style={[styles.unitBanner, isUpcoming && styles.unitBannerUpcoming]}>
              <View style={styles.unitTopRow}>
                <Text style={[styles.unitTag, isUpcoming && styles.unitTagUpcoming]}>
                  UNIT {unit.order} {isUpcoming ? '・アップデート予定' : '・公開中'}
                </Text>
                {!isUpcoming && (
                  <Text style={styles.unitProgress}>
                    {unitCompletedCount}/{unit.lessons.length} クリア
                  </Text>
                )}
              </View>
              <Text style={[styles.unitTitle, isUpcoming && styles.unitTitleUpcoming]}>
                {unit.titleJa}
              </Text>
              <Text style={[styles.unitSub, isUpcoming && styles.unitSubUpcoming]}>
                {unit.subtitleJa}
              </Text>
            </View>

            {/* S-Curve Path Nodes */}
            {!isUpcoming ? (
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
                        onPress={() =>
                          onStartLesson(
                            lesson,
                            isLastInUnit ? unit.rewardItemId : undefined
                          )
                        }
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

                <View style={styles.chestBanner}>
                  <Text style={styles.chestText}>
                    🎁 クリア報酬：{unit.rewardItemNameJa}
                  </Text>
                </View>
              </View>
            ) : (
              <Pressable
                onPress={() => handleUpcomingPress(unit.titleJa)}
                style={styles.upcomingCard}
              >
                <Text style={styles.upcomingIcon}>🌱</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.upcomingTitle}>今後のアップデートで追加予定</Text>
                  <Text style={styles.upcomingSub}>
                    予定報酬：{unit.rewardItemNameJa}
                  </Text>
                </View>
                <Text style={styles.upcomingPill}>制作中</Text>
              </Pressable>
            )}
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
  headerTitle: { fontSize: 21, fontWeight: '800', color: COLORS.ink },
  headerSub: { fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
  switchBtn: {
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  switchText: { fontSize: 12, fontWeight: '800', color: COLORS.ink },
  unitBlock: { marginBottom: 22 },
  unitBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 16,
  },
  unitBannerUpcoming: {
    backgroundColor: COLORS.cardSoft,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  unitTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  unitTag: { color: '#FFF3DF', fontSize: 11, fontWeight: '800' },
  unitTagUpcoming: { color: COLORS.inkMuted },
  unitProgress: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  unitTitle: { color: COLORS.white, fontSize: 17, fontWeight: '800' },
  unitTitleUpcoming: { color: COLORS.ink },
  unitSub: { color: '#FFF8ED', fontSize: 12, marginTop: 4 },
  unitSubUpcoming: { color: COLORS.inkSoft },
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
    fontWeight: '700',
    color: COLORS.ink,
    textAlign: 'center',
    maxWidth: 210,
  },
  chestBanner: {
    backgroundColor: COLORS.honeyLight,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    marginTop: 4,
  },
  chestText: { fontSize: 12, fontWeight: '800', color: COLORS.ink },
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 14,
  },
  upcomingIcon: { fontSize: 22 },
  upcomingTitle: { fontSize: 13, fontWeight: '800', color: COLORS.ink },
  upcomingSub: { fontSize: 11, color: COLORS.inkSoft, marginTop: 2 },
  upcomingPill: {
    backgroundColor: COLORS.cardSoft,
    color: COLORS.inkSoft,
    fontWeight: '800',
    fontSize: 11,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
});
