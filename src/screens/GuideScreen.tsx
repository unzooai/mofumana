import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FOOD_GUIDE } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';
import { SafetyLevel } from '../types';

const LEVEL_META: Record<SafetyLevel, { label: string; color: string; bg: string }> = {
  danger: { label: '× ぜったいNG', color: COLORS.danger, bg: COLORS.dangerBg },
  caution: { label: '△ 注意', color: COLORS.caution, bg: COLORS.cautionBg },
  safe: { label: '○ 基本OK', color: COLORS.safe, bg: COLORS.safeBg },
};

export const GuideScreen: React.FC = () => {
  const { progress } = useAppState();
  const species = progress.activeSpecies;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | SafetyLevel>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_GUIDE.items.filter((item) => {
      const level = species === 'cat' ? item.catLevel : item.dogLevel;
      if (filter !== 'all' && level !== filter) return false;
      if (!q) return true;
      return (
        item.nameJa.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summaryJa.toLowerCase().includes(q)
      );
    });
  }, [query, filter, species]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>📖 ペット守護図鑑（オフライン対応）</Text>
      <Text style={styles.subtitle}>
        現在の表示：{species === 'cat' ? '🐱 ねこ基準' : '🐶 いぬ基準'}（食べていい？ダメ？をすぐ確認）
      </Text>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="食材・植物を検索（例：ねぎ、ユリ、りんご）"
        placeholderTextColor={COLORS.inkMuted}
        style={styles.searchInput}
      />

      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: 'すべて' },
            { key: 'danger', label: '× NG' },
            { key: 'caution', label: '△ 注意' },
            { key: 'safe', label: '○ OK' },
          ] as { key: 'all' | SafetyLevel; label: string }[]
        ).map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.emergencyBanner}>
        <Text style={styles.emergencyText}>{FOOD_GUIDE.emergencyDisclaimerJa}</Text>
      </View>

      <View style={styles.list}>
        {filtered.map((item) => {
          const level = species === 'cat' ? item.catLevel : item.dogLevel;
          const meta = LEVEL_META[level];
          const expanded = expandedId === item.id;

          return (
            <Pressable
              key={item.id}
              onPress={() => setExpandedId(expanded ? null : item.id)}
              style={styles.card}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemCategory}>{item.category}</Text>
                  <Text style={styles.itemName}>{item.nameJa}</Text>
                </View>
                <View style={[styles.levelBadge, { backgroundColor: meta.bg }]}>
                  <Text style={[styles.levelText, { color: meta.color }]}>{meta.label}</Text>
                </View>
              </View>
              <Text style={styles.summary}>{item.summaryJa}</Text>
              {expanded && (
                <View style={styles.detailBox}>
                  <Text style={styles.detailText}>{item.detailJa}</Text>
                  <Text style={styles.sourceText}>参考：{item.sourceRef}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 34 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  subtitle: { fontSize: 12, color: COLORS.inkSoft, marginTop: 4, marginBottom: 14 },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.ink,
    marginBottom: 12,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cardSoft,
  },
  filterChipActive: { backgroundColor: COLORS.ink },
  filterText: { fontSize: 12, fontWeight: '800', color: COLORS.inkSoft },
  filterTextActive: { color: COLORS.white },
  emergencyBanner: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 14,
  },
  emergencyText: { fontSize: 11, color: COLORS.danger, lineHeight: 16, fontWeight: '600' },
  list: { gap: 10 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  itemCategory: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted },
  itemName: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  levelBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  levelText: { fontSize: 11, fontWeight: '800' },
  summary: { fontSize: 12, color: COLORS.inkSoft, lineHeight: 18 },
  detailBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailText: { fontSize: 12, color: COLORS.ink, lineHeight: 19, marginBottom: 6 },
  sourceText: { fontSize: 10, color: COLORS.inkMuted },
});
