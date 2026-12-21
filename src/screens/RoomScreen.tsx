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
import { getLifecycleStage, PET_IMAGES, ROOM_ASSETS, ROOM_ITEM_CATALOG } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, FONTS, RADIUS } from '../theme';
import { PetMood } from '../types';
import { playSound, triggerHaptic } from '../utils/feedback';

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

interface Particle {
  id: number;
  emoji: string;
  x: number;
  anim: Animated.Value;
}

export const RoomScreen: React.FC<Props> = ({ onGoLearn }) => {
  const { progress, setActiveSpecies, feedPet, petCuddle } = useAppState();
  const species = progress.activeSpecies;
  const petName = progress.petNames[species];
  const affection = progress.affection[species];
  const stage = getLifecycleStage(affection);

  const hasCatBed = progress.unlockedItems.includes('item_cat_bed_01');
  const hasDogBed = progress.unlockedItems.includes('item_dog_bed_01');
  const showBed = species === 'cat' ? hasCatBed : hasDogBed;
  const roomCatalog = ROOM_ITEM_CATALOG[species];
  const unlockedForSpecies = roomCatalog.filter((item) =>
    progress.unlockedItems.includes(item.id)
  );

  const [mood, setMood] = useState<PetMood>('idle');
  const [particles, setParticles] = useState<Particle[]>([]);
  const [speech, setSpeech] = useState(
    species === 'cat'
      ? `おかえり！${petName}だよ。今日も少しだけ学ぼうにゃ♪`
      : `おかえり！${petName}だよ。今日もいっしょに学ぼうね♪`
  );

  const breatheAnim = useRef(new Animated.Value(0)).current;
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const particleId = useRef(0);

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

  const spawnParticles = (emojis: string[]) => {
    const created: Particle[] = emojis.map((emoji, idx) => ({
      id: ++particleId.current,
      emoji,
      x: (idx - 1) * 44 + (Math.random() * 18 - 9),
      anim: new Animated.Value(0),
    }));
    setParticles((prev) => [...prev, ...created]);

    created.forEach((p) => {
      Animated.timing(p.anim, {
        toValue: 1,
        duration: 950,
        useNativeDriver: true,
      }).start(() => {
        setParticles((prev) => prev.filter((item) => item.id !== p.id));
      });
    });
  };

  const showTempMood = (nextMood: PetMood, msg: string) => {
    if (moodTimer.current) clearTimeout(moodTimer.current);
    setMood(nextMood);
    setSpeech(msg);
    moodTimer.current = setTimeout(() => setMood('idle'), 2600);
  };

  const handleCuddle = () => {
    petCuddle();
    playSound('cuddle');
    triggerHaptic('light');
    spawnParticles(['💛', '✨', '🐾']);
    const list = CUDDLE_MESSAGES[species];
    const msg = list[Math.floor(Math.random() * list.length)];
    showTempMood('happy', msg);
  };

  const handleFeed = () => {
    const ok = feedPet();
    if (ok) {
      playSound('eat');
      triggerHaptic('success');
      spawnParticles(['🍪', '✨', '💛']);
      showTempMood(
        'happy',
        species === 'cat'
          ? 'もぐもぐ…おいしいにゃ！なかよし度 +6 ✨'
          : 'もぐもぐ…最高においしいよ！なかよし度 +6 ✨'
      );
    } else {
      playSound('gentle');
      triggerHaptic('gentle');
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
            onPress={() => {
              triggerHaptic('light');
              setActiveSpecies('cat');
            }}
            style={[styles.toggleBtn, species === 'cat' && styles.toggleBtnActive]}
          >
            <Text style={[styles.toggleText, species === 'cat' && styles.toggleTextActive]}>
              🐱 ねこ
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setActiveSpecies('dog');
            }}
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

      {/* Cozy Picture-Book Room Stage */}
      <View style={styles.roomFrame}>
        <View style={styles.roomBg}>
          <Image
            source={ROOM_ASSETS.bg}
            style={styles.roomBgFill}
            resizeMode="stretch"
          />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{speech}</Text>
          </View>

          <Pressable onPress={handleCuddle} style={styles.stageArea}>
            {/* Real Unlocked Pet Bed rendered on the wooden floor */}
            {showBed && (
              <Image
                source={species === 'cat' ? ROOM_ASSETS.bedCat : ROOM_ASSETS.bedDog}
                style={styles.bedImage}
                resizeMode="contain"
              />
            )}

            {/* Soft ground shadow */}
            <View style={styles.floorShadow} />

            {/* Transparent Pet Character */}
            <Animated.View style={{ transform: [{ translateY: breatheAnim }] }}>
              <Image
                source={PET_IMAGES[species][mood]}
                style={styles.petImage}
                resizeMode="contain"
              />
            </Animated.View>

            {/* Floating Heart / Snack Particles */}
            {particles.map((p) => (
              <Animated.Text
                key={p.id}
                pointerEvents="none"
                style={[
                  styles.particle,
                  {
                    opacity: p.anim.interpolate({
                      inputRange: [0, 0.2, 1],
                      outputRange: [0, 1, 0],
                    }),
                    transform: [
                      { translateX: p.x },
                      {
                        translateY: p.anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [10, -90],
                        }),
                      },
                      {
                        scale: p.anim.interpolate({
                          inputRange: [0, 0.5, 1],
                          outputRange: [0.7, 1.25, 0.9],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {p.emoji}
              </Animated.Text>
            ))}

            <View style={styles.tapPill}>
              <Text style={styles.tapHint}>タップしてなでる 💛</Text>
            </View>
          </Pressable>
        </View>

        {/* Info & Actions Footer */}
        <View style={styles.roomFooter}>
          <View style={styles.nameRow}>
            <Text style={styles.petName}>{petName}</Text>
            <View style={styles.stageBadge}>
              <Text style={styles.stageText}>
                {stage.badgeEmoji} なかよし度 {affection}
              </Text>
            </View>
          </View>
          <Text style={styles.stageDesc}>{stage.labelJa}</Text>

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
      </View>

      {/* Main CTA to Learn */}
      <Pressable
        onPress={() => {
          triggerHaptic('light');
          onGoLearn();
        }}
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
        <Text style={styles.sectionTitle}>
          🏡 お部屋のアイテム（{unlockedForSpecies.length}/{roomCatalog.length} 獲得）
        </Text>
        {unlockedForSpecies.length === 0 ? (
          <Text style={styles.emptyDecor}>
            Unit 1〜5 をクリアすると、ベッド・キャットタワー・防災リュックなど全5種類のアイテムがお部屋に届くよ！
          </Text>
        ) : (
          <View style={styles.decorChips}>
            {unlockedForSpecies.map((item) => (
              <View key={item.id} style={styles.decorChip}>
                <Text style={styles.decorChipText}>
                  {item.emoji} {item.nameJa} ✨
                </Text>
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
  content: { padding: 16, paddingBottom: 30 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
  toggleText: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.inkSoft },
  toggleTextActive: { color: COLORS.ink },
  statsRow: { flexDirection: 'row', gap: 8 },
  statPill: {
    backgroundColor: COLORS.cardSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  statText: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.ink },
  roomFrame: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  roomBg: {
    padding: 14,
    paddingBottom: 10,
    alignItems: 'center',
    height: 312,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  roomBgFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  bubble: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    width: '100%',
  },
  bubbleText: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: COLORS.ink,
    textAlign: 'center',
    lineHeight: 20,
  },
  stageArea: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: '100%',
    height: 224,
    position: 'relative',
  },
  bedImage: {
    position: 'absolute',
    right: 6,
    bottom: 24,
    width: 104,
    height: 104,
  },
  floorShadow: {
    position: 'absolute',
    bottom: 26,
    width: 126,
    height: 18,
    borderRadius: 63,
    backgroundColor: 'rgba(78, 52, 46, 0.18)',
  },
  petImage: { width: 174, height: 174, marginBottom: 8 },
  particle: {
    position: 'absolute',
    top: 76,
    fontSize: 22,
  },
  tapPill: {
    backgroundColor: 'rgba(255,251,242,0.88)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  tapHint: { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.inkSoft },
  roomFooter: {
    padding: 14,
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  petName: { fontSize: 22, fontFamily: FONTS.black, color: COLORS.ink },
  stageBadge: {
    backgroundColor: COLORS.honeyLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  stageText: { fontSize: 12, fontFamily: FONTS.black, color: COLORS.ink },
  stageDesc: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.inkSoft, marginTop: 4, marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 10, width: '100%' },
  actionBtn: {
    flex: 1.3,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  actionBtnText: { color: COLORS.white, fontSize: 13, fontFamily: FONTS.black },
  actionBtnSoft: {
    flex: 1,
    backgroundColor: COLORS.cardSoft,
  },
  actionBtnSoftText: { color: COLORS.ink, fontSize: 13, fontFamily: FONTS.black },
  learnCta: {
    backgroundColor: COLORS.ink,
    borderRadius: RADIUS.lg,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  learnCtaTitle: { color: COLORS.white, fontSize: 16, fontFamily: FONTS.black },
  learnCtaSub: { color: '#EADBD0', fontSize: 12, fontFamily: FONTS.medium, marginTop: 4 },
  learnCtaArrow: { color: COLORS.honey, fontSize: 22, fontFamily: FONTS.black },
  decorCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
  },
  sectionTitle: { fontSize: 14, fontFamily: FONTS.black, color: COLORS.ink, marginBottom: 8 },
  emptyDecor: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.inkSoft, lineHeight: 19 },
  decorChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  decorChip: {
    backgroundColor: COLORS.safeBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  decorChipText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.safe },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
});
