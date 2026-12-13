import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DEFAULT_PET_NAMES, PET_IMAGES } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';
import { Species } from '../types';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useAppState();
  const [species, setSpecies] = useState<Species>('cat');
  const [name, setName] = useState(DEFAULT_PET_NAMES.cat[0]);

  const handleSelectSpecies = (next: Species) => {
    setSpecies(next);
    setName(DEFAULT_PET_NAMES[next][0]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>もふまな・登録不要でスタート</Text>
      </View>

      <Text style={styles.title}>いっしょに学ぶ{'\n'}パートナーを選ぼう</Text>
      <Text style={styles.subtitle}>
        毎日2分のやさしいペットクイズで{'\n'}おやつをあげて育てよう（あとからいつでも切替OK）
      </Text>

      <View style={styles.petRow}>
        {(['cat', 'dog'] as Species[]).map((sp) => {
          const selected = species === sp;
          return (
            <Pressable
              key={sp}
              onPress={() => handleSelectSpecies(sp)}
              style={[styles.petCard, selected && styles.petCardSelected]}
            >
              <Image source={PET_IMAGES[sp].idle} style={styles.petImg} resizeMode="contain" />
              <Text style={styles.petTitle}>{sp === 'cat' ? '三毛ねこ' : '赤しば'}</Text>
              <Text style={styles.petSub}>
                {sp === 'cat' ? 'ねこコース' : 'いぬコース'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.nameCard}>
        <Text style={styles.nameLabel}>おなまえを決めてあげよう</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="おなまえを入力"
          placeholderTextColor={COLORS.inkMuted}
          style={styles.input}
          maxLength={12}
        />
        <View style={styles.presetRow}>
          {DEFAULT_PET_NAMES[species].map((preset) => (
            <Pressable
              key={preset}
              onPress={() => setName(preset)}
              style={[styles.presetChip, name === preset && styles.presetChipActive]}
            >
              <Text
                style={[styles.presetText, name === preset && styles.presetTextActive]}
              >
                {preset}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => completeOnboarding(species, name)}
        style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
      >
        <Text style={styles.ctaText}>
          「{name.trim() || DEFAULT_PET_NAMES[species][0]}」とはじめる →
        </Text>
      </Pressable>

      <Text style={styles.note}>
        ※ 失敗してもペナルティなし。オフラインでいつでも図鑑が見られます。
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 24, paddingTop: 44, paddingBottom: 40, alignItems: 'center' },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    marginBottom: 14,
  },
  badgeText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: '700' },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.ink,
    textAlign: 'center',
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.inkSoft,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
  },
  petRow: { flexDirection: 'row', gap: 14, width: '100%', marginBottom: 20 },
  petCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  petCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.bg,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  petImg: { width: 120, height: 120, marginBottom: 6 },
  petTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  petSub: { fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
  nameCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 22,
  },
  nameLabel: { fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 10 },
  input: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  presetRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cardSoft,
  },
  presetChipActive: { backgroundColor: COLORS.primary },
  presetText: { fontSize: 13, fontWeight: '700', color: COLORS.inkSoft },
  presetTextActive: { color: COLORS.white },
  cta: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  ctaPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  ctaText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  note: {
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 14,
    textAlign: 'center',
  },
});
