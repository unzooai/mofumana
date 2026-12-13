import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FOOD_GUIDE, PET_IMAGES } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, RADIUS } from '../theme';
import { Lesson, PetMood, SafetyLevel } from '../types';

interface Props {
  lesson: Lesson | null;
  rewardItemId?: string;
  onClose: () => void;
}

export const LessonModal: React.FC<Props> = ({ lesson, rewardItemId, onClose }) => {
  const { progress, recordLessonComplete } = useAppState();
  const species = progress.activeSpecies;

  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<null | { isCorrect: boolean }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const question = lesson?.questions[index];

  // Shuffle step_order options deterministically per question
  const displaySteps = useMemo(() => {
    if (!question?.steps) return [];
    return [...question.steps].reverse();
  }, [question?.id]);

  if (!lesson || !question) return null;

  const mood: PetMood = answered
    ? answered.isCorrect
      ? 'happy'
      : 'curious'
    : 'idle';

  const submitAnswer = (isCorrect: boolean) => {
    if (answered) return;
    setAnswered({ isCorrect });
    if (isCorrect) setCorrectCount((c) => c + 1);
    else setWrongCount((c) => c + 1);
  };

  const handleToggleStep = (stepId: string) => {
    if (answered) return;
    const next = selectedOrder.includes(stepId)
      ? selectedOrder.filter((id) => id !== stepId)
      : [...selectedOrder, stepId];
    setSelectedOrder(next);

    if (question.correctOrder && next.length === question.correctOrder.length) {
      const ok = next.every((id, i) => id === question.correctOrder![i]);
      submitAnswer(ok);
    }
  };

  const handleNext = () => {
    if (index + 1 < lesson.questions.length) {
      setIndex((i) => i + 1);
      setAnswered(null);
      setSelectedOrder([]);
    } else {
      recordLessonComplete(lesson.lessonId, correctCount, wrongCount, rewardItemId);
      setFinished(true);
    }
  };

  const handleCloseAll = () => {
    setIndex(0);
    setAnswered(null);
    setCorrectCount(0);
    setWrongCount(0);
    setSelectedOrder([]);
    setFinished(false);
    onClose();
  };

  const progressPct = ((index + (answered ? 1 : 0)) / lesson.questions.length) * 100;

  return (
    <Modal visible={!!lesson} animationType="slide" onRequestClose={handleCloseAll}>
      <View style={styles.container}>
        {finished ? (
          <View style={styles.finishBox}>
            <Image
              source={PET_IMAGES[species].happy}
              style={styles.finishPet}
              resizeMode="contain"
            />
            <Text style={styles.finishTitle}>レッスン完了！おつかれさま✨</Text>
            <Text style={styles.finishSub}>
              {lesson.titleJa} をクリアしたよ！
            </Text>
            <View style={styles.rewardRow}>
              <View style={styles.rewardPill}>
                <Text style={styles.rewardNum}>+{Math.max(1, correctCount)}</Text>
                <Text style={styles.rewardLabel}>🦴 おやつ</Text>
              </View>
              {wrongCount > 0 && (
                <View style={styles.rewardPill}>
                  <Text style={styles.rewardNum}>+{wrongCount}</Text>
                  <Text style={styles.rewardLabel}>🍪 なぐさめクッキー</Text>
                </View>
              )}
              <View style={styles.rewardPill}>
                <Text style={styles.rewardNum}>
                  {correctCount}/{lesson.questions.length}
                </Text>
                <Text style={styles.rewardLabel}>⭐ 正解</Text>
              </View>
            </View>
            <Pressable onPress={handleCloseAll} style={styles.nextBtn}>
              <Text style={styles.nextBtnText}>お部屋に戻っておやつをあげよう →</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Top progress bar */}
            <View style={styles.topBar}>
              <Pressable onPress={handleCloseAll} style={styles.closeBtn}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
              </View>
              <Text style={styles.counter}>
                {index + 1}/{lesson.questions.length}
              </Text>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Pet + Prompt */}
              <View style={styles.petRow}>
                <Image
                  source={PET_IMAGES[species][mood]}
                  style={styles.miniPet}
                  resizeMode="contain"
                />
                <View style={styles.promptBubble}>
                  <Text style={styles.typeTag}>
                    {question.type === 'food_judge'
                      ? '🍽️ 食べていい？ジャッジ'
                      : question.type === 'step_order'
                      ? '🔢 正しい順番にならべよう'
                      : question.type === 'body_match'
                      ? '🐾 ぴったりを選ぼう'
                      : '💬 おうちミニ劇場'}
                  </Text>
                  {question.itemNameJa && (
                    <Text style={styles.itemHighlight}>{question.itemNameJa}</Text>
                  )}
                  <Text style={styles.promptText}>{question.promptJa}</Text>
                </View>
              </View>

              {/* Question Body */}
              {question.type === 'food_judge' && (
                <View style={styles.judgeGroup}>
                  {(
                    [
                      { level: 'safe', label: '○ あげてOK', color: COLORS.safe, bg: COLORS.safeBg },
                      {
                        level: 'caution',
                        label: '△ 条件つき・少量なら',
                        color: COLORS.caution,
                        bg: COLORS.cautionBg,
                      },
                      {
                        level: 'danger',
                        label: '× ぜったいNG',
                        color: COLORS.danger,
                        bg: COLORS.dangerBg,
                      },
                    ] as { level: SafetyLevel; label: string; color: string; bg: string }[]
                  ).map((btn) => (
                    <Pressable
                      key={btn.level}
                      disabled={!!answered}
                      onPress={() => submitAnswer(btn.level === question.correctLevel)}
                      style={[
                        styles.optionCard,
                        { backgroundColor: btn.bg, borderColor: btn.color },
                      ]}
                    >
                      <Text style={[styles.optionText, { color: btn.color, textAlign: 'center' }]}>
                        {btn.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {(question.type === 'scenario_choice' || question.type === 'body_match') &&
                question.options && (
                  <View style={styles.optionGroup}>
                    {question.options.map((opt) => (
                      <Pressable
                        key={opt.id}
                        disabled={!!answered}
                        onPress={() => submitAnswer(opt.isCorrect)}
                        style={[
                          styles.optionCard,
                          answered && opt.isCorrect && styles.optionCorrect,
                        ]}
                      >
                        <Text style={styles.optionText}>{opt.textJa}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}

              {question.type === 'step_order' && (
                <View style={styles.optionGroup}>
                  <Text style={styles.stepHint}>
                    1番目 → 2番目 → 3番目 の順にタップしてね
                  </Text>
                  {displaySteps.map((st) => {
                    const orderNum = selectedOrder.indexOf(st.id);
                    return (
                      <Pressable
                        key={st.id}
                        disabled={!!answered}
                        onPress={() => handleToggleStep(st.id)}
                        style={[
                          styles.optionCard,
                          styles.stepRow,
                          orderNum >= 0 && styles.stepSelected,
                        ]}
                      >
                        <View style={styles.stepBadge}>
                          <Text style={styles.stepBadgeText}>
                            {orderNum >= 0 ? orderNum + 1 : '・'}
                          </Text>
                        </View>
                        <Text style={[styles.optionText, { flex: 1 }]}>{st.textJa}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {/* Gentle Feedback Sheet */}
              {answered && (
                <View
                  style={[
                    styles.feedbackCard,
                    answered.isCorrect ? styles.feedbackGood : styles.feedbackGentle,
                  ]}
                >
                  <Text style={styles.feedbackTitle}>
                    {answered.isCorrect
                      ? '🎉 せいかい！おやつ +1 ゲット♪'
                      : '🍪 おしい！なぐさめクッキーをどうぞ'}
                  </Text>
                  <Text style={styles.feedbackBody}>{question.explanationJa}</Text>
                  <Text style={styles.sourceText}>参考：{question.sourceRef}</Text>
                  {question.showEmergencyNotice && (
                    <Text style={styles.emergencyText}>
                      {FOOD_GUIDE.emergencyDisclaimerJa}
                    </Text>
                  )}
                  <Pressable onPress={handleNext} style={styles.nextBtn}>
                    <Text style={styles.nextBtnText}>
                      {index + 1 < lesson.questions.length ? 'つぎへ →' : 'けっかを見る →'}
                    </Text>
                  </Pressable>
                </View>
              )}
            </ScrollView>
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 48 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 12,
    marginBottom: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 16, fontWeight: '800', color: COLORS.inkSoft },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.cardSoft,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: RADIUS.pill },
  counter: { fontSize: 12, fontWeight: '800', color: COLORS.inkSoft },
  scrollContent: { padding: 18, paddingBottom: 40 },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  miniPet: { width: 92, height: 92 },
  promptBubble: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 14,
  },
  typeTag: { fontSize: 11, fontWeight: '800', color: COLORS.primaryDark, marginBottom: 4 },
  itemHighlight: { fontSize: 17, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  promptText: { fontSize: 14, fontWeight: '700', color: COLORS.ink, lineHeight: 21 },
  optionGroup: { gap: 10 },
  judgeGroup: { gap: 12 },
  optionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 15,
  },
  optionCorrect: {
    backgroundColor: COLORS.safeBg,
    borderColor: COLORS.safe,
  },
  optionText: { fontSize: 14, fontWeight: '700', color: COLORS.ink, lineHeight: 20 },
  stepHint: { fontSize: 12, color: COLORS.inkSoft, marginBottom: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: { fontSize: 13, fontWeight: '800', color: COLORS.ink },
  feedbackCard: {
    marginTop: 18,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 2,
  },
  feedbackGood: { backgroundColor: COLORS.safeBg, borderColor: COLORS.safe },
  feedbackGentle: { backgroundColor: COLORS.cautionBg, borderColor: COLORS.honey },
  feedbackTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink, marginBottom: 8 },
  feedbackBody: { fontSize: 13, color: COLORS.ink, lineHeight: 20, marginBottom: 8 },
  sourceText: { fontSize: 11, color: COLORS.inkSoft, marginBottom: 6 },
  emergencyText: {
    fontSize: 11,
    color: COLORS.danger,
    backgroundColor: COLORS.white,
    padding: 10,
    borderRadius: RADIUS.sm,
    lineHeight: 16,
    marginBottom: 12,
  },
  nextBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    marginTop: 6,
    width: '100%',
  },
  nextBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  finishBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  finishPet: { width: 190, height: 190, marginBottom: 12 },
  finishTitle: { fontSize: 22, fontWeight: '800', color: COLORS.ink, textAlign: 'center' },
  finishSub: { fontSize: 14, color: COLORS.inkSoft, marginTop: 6, marginBottom: 20 },
  rewardRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  rewardPill: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  rewardNum: { fontSize: 18, fontWeight: '800', color: COLORS.primaryDark },
  rewardLabel: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft, marginTop: 2 },
});
