import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getLifecycleStage, PET_IMAGES } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';
import { PetMood } from '../types';

interface Props {
  onGoLearn: () => void;
}

const CUDDLE_MESSAGES = {
  cat: [
    'ごろごろ… なでてくれてうれしいにゃ！',
    '今日もいっしょにお勉強しようね♪',
    'おやつ、楽しみにしてるよ〜',
  ],
  dog: [
    'わーい！なでなで大好きだよ！',
    '今日も2分だけ一緒に学ぼうね♪',
    'しっぽぶんぶん！おやつまだかな？',
  ],
};

export const RoomScreen: React.FC<Props> = ({ onGoLearn }) => {
  const { progress, setActiveSpecies, feedPet, petCuddle } = useAppState();
  const species = progress.activeSpecies;
  const petName = progress.petNames[species];
  const affection = progress.affection[species];
  const stage = getLifecycleStage(affection);

  const [mood, setMood] = useState<PetMood>('idle');
  const [speech, setSpeech] = useState(
    species === 'cat'
      ? `おかえり！${petName}だよ。今日も少しだけ学ぼうにゃ♪`
      : `おかえり！${petName}だよ。今日もいっしょに学ぼうね♪`
  );

  const breatheAnim = useRef(new Animated.Value(0)).current;
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, { toValue: -6, duration: 1400, useNativeDriver: true }),
        Animated.timing(breatheAnim, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breatheAnim]);

  useEffect(() => {
    setMood('idle');
    setSpeech(
      species === 'cat'
        ? `${progress.petNames.cat}のお部屋へようこそ！なでてみてね`
        : `${progress.petNames.dog}のお部屋へようこそ！なでてみてね`
    );
  }, [species, progress.petNames.cat, progress.petNames.dog]);

  const showTempMood = (nextMood: PetMood, msg: string) => {
    if (moodTimer.current) clearTimeout(moodTimer.current);
    setMood(nextMood);
    setSpeech(msg);
    moodTimer.current = setTimeout(() => setMood('idle'), 2600);
  };

  const handleCuddle = () => {
    petCuddle();
    const list = CUDDLE_MESSAGES[species];
    const msg = list[Math.floor(Math.random() * list.length)];
    showTempMood('happy', msg);
  };

  const handleFeed = () => {
    const ok = feedPet();
    if (ok) {
      showTempMood(
        'happy',
        species === 'cat'
          ? 'もぐもぐ…おいしいにゃ！なかよし度 +6 ✨'
          : 'もぐもぐ…最高においしいよ！なかよし度 +6 ✨'
      );
    } else {
      showTempMood(
        'curious',
        'おやつがなくなっちゃった！レッスンを1つクリアしてもらおう♪'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Status Bar */}
      <View style={styles.topRow}>
        <View style={styles.speciesToggle}>
          <Pressable
            onPress={() => setActiveSpecies('cat')}
            style={[styles.toggleBtn, species === 'cat' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, species === 'cat' && styles.toggleTextActive]}>
              🐱 ねこ
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveSpecies('dog')}
            style={[styles.toggleBtn, species === 'dog' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, species === 'dog' && styles.toggleTextActive]}>
              🐶 いぬ
            </Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statText}>🔥 {progress.streakDays}日</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statText}>🦴 {progress.treats}</Text>
          </View>
        </View>
      </View>

      {/* Pet Room Stage */}
      <View style={styles.roomCard}>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{speech}</Text>
        </View>

        <Pressable onPress={handleCuddle} style={styles.petTapArea}>
          <Animated.View style={{ transform: [{ translateY: breatheAnim }] }}>
            <Image
              source={PET_IMAGES[species][mood]}
              style={styles.petImage}
              resizeMode="contain"
            />
          </Animated.View>
          <Text style={styles.tapHint}>タップしてなでる</Text>
        </Pressable>

        <View style={styles.nameRow}>
          <Text style={styles.petName}>{petName}</Text>
          <View style={styles.stageBadge}>
            <Text style={styles.stageText}>
              {stage.badgeEmoji} なかよし度 {affection}
            </Text>
          </View>
        </View>
        <Text style={styles.stageDesc}>{stage.labelJa}</Text>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={handleFeed}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Text style={styles.actionBtnText}>🍪 おやつをあげる ({progress.treats})</Text>
          </Pressable>
          <Pressable
            onPress={handleCuddle}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.actionBtnSoft,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.actionBtnSoftText}>💛 なでなで</Text>
          </Pressable>
        </View>
      </View>

      {/* Main CTA to Learn */}
      <Pressable
        onPress={onGoLearn}
        style={({ pressed }) => [styles.learnCta, pressed && styles.pressed]}
      >
        <View>
          <Text style={styles.learnCtaTitle}>今日の2分レッスンをはじめる</Text>
          <Text style={styles.learnCtaSub}>
            クイズに答えておやつと守護図鑑をゲットしよう
          </Text>
        </View>
        <Text style={styles.learnCtaArrow}>→</Text>
      </Pressable>

      {/* Unlocked Room Decor */}
      <View style={styles.decorCard}>
        <Text style={styles.sectionTitle}>🏡 お部屋のアイテム</Text>
        {progress.unlockedItems.length === 0 ? (
          <Text style={styles.emptyDecor}>
            Unit 1 をクリアすると「{species === 'cat' ? 'ふわふわお迎えベッド' : 'あったかお迎えクッション'}」が届くよ！
          </Text>
        ) : (
          <View style={styles.decorChips}>
            {progress.unlockedItems.map((id) => (
              <View key={id} style={styles.decorChip}>
                <Text style={styles.decorChipText}>🛏️ お迎えベッド解放済み</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 30 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  speciesToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardSoft,
    borderRadius: RADIUS.pill,
    padding: 3,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  toggleBtnActive: { backgroundColor: COLORS.white },
  toggleText: { fontSize: 13, fontWeight: '700', color: COLORS.inkSoft },
  toggleTextActive: { color: COLORS.ink },
  statsRow: { flexDirection: 'row', gap: 8 },
  statPill: {
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  statText: { fontSize: 13, fontWeight: '800', color: COLORS.ink },
  roomCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 18,
    alignItems: 'center',
    marginBottom: 16,
  },
  bubble: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: '100%',
    marginBottom: 10,
  },
  bubbleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
    textAlign: 'center',
    lineHeight: 20,
  },
  petTapArea: { alignItems: 'center', marginVertical: 4 },
  petImage: { width: 210, height: 210 },
  tapHint: { fontSize: 11, color: COLORS.inkMuted, marginTop: -4 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  petName: { fontSize: 22, fontWeight: '800', color: COLORS.ink },
  stageBadge: {
    backgroundColor: COLORS.honeyLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  stageText: { fontSize: 12, fontWeight: '800', color: COLORS.ink },
  stageDesc: { fontSize: 12, color: COLORS.inkSoft, marginTop: 4, marginBottom: 14 },
  actionRow: { flexDirection: 'row', gap: 10, width: '100%' },
  actionBtn: {
    flex: 1.3,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  actionBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  actionBtnSoft: {
    flex: 1,
    backgroundColor: COLORS.cardSoft,
  },
  actionBtnSoftText: { color: COLORS.ink, fontSize: 13, fontWeight: '800' },
  learnCta: {
    backgroundColor: COLORS.ink,
    borderRadius: RADIUS.lg,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  learnCtaTitle: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  learnCtaSub: { color: '#EADBD0', fontSize: 12, marginTop: 4 },
  learnCtaArrow: { color: COLORS.honey, fontSize: 22, fontWeight: '800' },
  decorCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.ink, marginBottom: 8 },
  emptyDecor: { fontSize: 12, color: COLORS.inkSoft, lineHeight: 19 },
  decorChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  decorChip: {
    backgroundColor: COLORS.safeBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  decorChipText: { fontSize: 12, fontWeight: '700', color: COLORS.safe },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
});
