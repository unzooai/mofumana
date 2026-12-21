import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CURRICULUM, ROOM_ITEM_CATALOG } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';

export const SettingsScreen: React.FC = () => {
  const {
    progress,
    renamePet,
    toggleSound,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useAppState();
  const isSoundOn = progress.soundEnabled ?? true;

  const [catName, setCatName] = useState(progress.petNames.cat);
  const [dogName, setDogName] = useState(progress.petNames.dog);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSaveNames = () => {
    renamePet('cat', catName);
    renamePet('dog', dogName);
    setStatusMsg('おなまえを保存しました ✨');
  };

  const handleExport = async () => {
    const json = exportProgressJson();
    if (Platform.OS === 'web') {
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mofumana-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setStatusMsg('バックアップJSONをダウンロードしました 📥');
      } catch {
        setStatusMsg('書き出しに失敗しました');
      }
      return;
    }

    try {
      await Share.share({
        title: 'もふまな バックアップデータ',
        message: json,
      });
      setStatusMsg('バックアップデータの共有画面を開きました 📤');
    } catch {
      setStatusMsg('共有をキャンセルしました');
    }
  };

  const handleImport = () => {
    const res = importProgressJson(importText);
    if (res.ok) {
      setImportText('');
      setShowImport(false);
      setStatusMsg('バックアップから復元しました ✨');
    } else {
      setStatusMsg(res.error ?? '復元に失敗しました');
    }
  };

  const handleReset = () => {
    if (Platform.OS === 'web') {
      resetProgress();
      return;
    }
    Alert.alert(
      'データの初期化',
      'これまでの学習記録となかよし度を初期化しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '初期化する', style: 'destructive', onPress: resetProgress },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>⚙️ せってい</Text>

      {statusMsg && (
        <View style={styles.statusBanner}>
          <Text style={styles.statusText}>{statusMsg}</Text>
        </View>
      )}

      {/* Pet Names */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🐾 パートナーのおなまえ</Text>
        <Text style={styles.label}>🐱 三毛ねこのおなまえ</Text>
        <TextInput
          value={catName}
          onChangeText={setCatName}
          style={styles.input}
          maxLength={12}
        />
        <Text style={styles.label}>🐶 赤しばのおなまえ</Text>
        <TextInput
          value={dogName}
          onChangeText={setDogName}
          style={styles.input}
          maxLength={12}
        />
        <Pressable onPress={handleSaveNames} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>おなまえを保存する</Text>
        </Pressable>
      </View>

      {/* Sound Toggle */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔔 効果音（SE）</Text>
        <Text style={styles.cardDesc}>
          なでなで・クイズ正解・おやつタイムのやさしいマリンバ効果音を切り替えられます。
        </Text>
        <Pressable
          onPress={toggleSound}
          style={isSoundOn ? styles.primaryBtn : styles.secondaryBtn}
        >
          <Text style={isSoundOn ? styles.primaryBtnText : styles.secondaryBtnText}>
            {isSoundOn ? '🔊 効果音：ON（タップでOFF）' : '🔇 効果音：OFF（タップでON）'}
          </Text>
        </Pressable>
      </View>

      {/* Local Backup Export & Import */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💾 ローカルデータのバックアップ</Text>
        <Text style={styles.cardDesc}>
          もふまなはアカウント登録不要・100%端末内保存です。機種変更時のためにJSON形式で書き出し・復元ができます。
        </Text>
        <View style={styles.btnRow}>
          <Pressable onPress={handleExport} style={[styles.primaryBtn, { flex: 1 }]}>
            <Text style={styles.primaryBtnText}>書き出す (JSON)</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowImport((v) => !v)}
            style={[styles.secondaryBtn, { flex: 1 }]}
          >
            <Text style={styles.secondaryBtnText}>復元する</Text>
          </Pressable>
        </View>

        {showImport && (
          <View style={styles.importBox}>
            <Text style={styles.label}>バックアップJSONを貼り付けてください</Text>
            <TextInput
              value={importText}
              onChangeText={setImportText}
              placeholder='{"app":"mofumana", ...}'
              placeholderTextColor={COLORS.inkMuted}
              multiline
              style={[styles.input, styles.textArea]}
            />
            <Pressable onPress={handleImport} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>このデータで復元する</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Learning Stats Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 これまでの学習きろく</Text>
        <Text style={styles.cardDesc}>
          ・クリア済みレッスン：{progress.completedLessons.length} /{' '}
          {CURRICULUM.cat.reduce((s, u) => s + u.lessons.length, 0) +
            CURRICULUM.dog.reduce((s, u) => s + u.lessons.length, 0)}
          {'\n'}
          ・獲得アイテム：{progress.unlockedItems.length} /{' '}
          {ROOM_ITEM_CATALOG.cat.length + ROOM_ITEM_CATALOG.dog.length}
          {'\n'}
          ・なかよし度：🐱 {progress.affection.cat} ／ 🐶 {progress.affection.dog}
          {'\n'}
          ・なぐさめクッキー：{progress.comfortCookies} 個
        </Text>
      </View>

      {/* Compliance & Privacy */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📋 本アプリについて（プライバシー・免責事項）</Text>
        <Text style={styles.infoText}>
          ・本アプリ「もふまな」は個人制作のオリジナル学習アプリ（非公式）です。各種公式検定試験の過去問等は使用していません。{'\n'}
          ・個人情報の収集や外部サーバーへの送信は一切行わず、すべての記録はお使いの端末内にのみ保存されます。{'\n'}
          ・掲載内容は環境省の公開ガイドラインおよび一般的な動物飼育知識をもとに作成した参考情報であり、獣医師による診断・治療・医薬品の推奨を行うものではありません。
        </Text>
      </View>

      <Pressable onPress={handleReset} style={styles.resetBtn}>
        <Text style={styles.resetText}>学習データを初期化する</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 18, paddingBottom: 36 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.ink, marginBottom: 14 },
  statusBanner: {
    backgroundColor: COLORS.safeBg,
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 12,
  },
  statusText: { fontSize: 12, fontWeight: '700', color: COLORS.safe, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink, marginBottom: 8 },
  cardDesc: { fontSize: 12, color: COLORS.inkSoft, lineHeight: 19, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.inkSoft, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 10,
  },
  textArea: { height: 96, textAlignVertical: 'top', fontWeight: '400', fontSize: 12 },
  btnRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  secondaryBtn: {
    backgroundColor: COLORS.cardSoft,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
  },
  secondaryBtnText: { color: COLORS.ink, fontSize: 13, fontWeight: '800' },
  importBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  infoCard: {
    backgroundColor: COLORS.cardSoft,
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 16,
  },
  infoTitle: { fontSize: 13, fontWeight: '800', color: COLORS.ink, marginBottom: 6 },
  infoText: { fontSize: 11, color: COLORS.inkSoft, lineHeight: 18 },
  resetBtn: { paddingVertical: 12, alignItems: 'center' },
  resetText: { fontSize: 12, color: COLORS.inkMuted, textDecorationLine: 'underline' },
});
