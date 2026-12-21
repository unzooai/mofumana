import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CURRICULUM, FOOD_GUIDE, PET_IMAGES } from '../data/curriculum';
import { useAppState } from '../store/AppStateContext';
import { COLORS, FONTS, RADIUS } from '../theme';
import { Lesson, PetMood, Question, SafetyLevel } from '../types';
import { playSound, triggerHaptic } from '../utils/feedback';

interface Props {
  lesson: Lesson | null;
  rewardItemId?: string;
  onClose: () => void;
}

export const LessonModal: React.FC<Props> = ({ lesson, rewardItemId, onClose }) => {
  const { progress, recordLessonComplete } = useAppState();
  const species = progress.activeSpecies;
  const petName = progress.petNames[species];

  const [index, setIndex] = useState(0);
  const [reviewQueue, setReviewQueue] = useState<Question[]>([]);
  const [inReviewPhase, setInReviewPhase] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);

  const [answered, setAnswered] = useState<null | { isCorrect: boolean }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const question: Question | undefined = inReviewPhase
    ? reviewQueue[reviewIndex]
    : lesson?.questions[index];

  const displaySteps = useMemo(() => {
    if (!question?.steps) return [];
    return [...question.steps].reverse();
  }, [question?.id, inReviewPhase]);

  if (!lesson || !question) return null;

  const mood: PetMood = answered
    ? answered.isCorrect
      ? 'happy'
      : 'curious'
    : 'idle';

  const submitAnswer = (isCorrect: boolean) => {
    if (answered) return;
    setAnswered({ isCorrect });
    if (isCorrect) {
      playSound('correct');
      triggerHaptic('success');
      if (!inReviewPhase) setCorrectCount((c) => c + 1);
    } else {
      playSound('gentle');
      triggerHaptic('gentle');
      if (!inReviewPhase) {
        setWrongCount((c) => c + 1);
        setReviewQueue((q) => (q.some((item) => item.id === question.id) ? q : [...q, question]));
      }
    }
  };

  const handleToggleStep = (stepId: string) => {
    if (answered) return;
    triggerHaptic('light');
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
    setAnswered(null);
    setSelectedOrder([]);

    if (!inReviewPhase) {
      if (index + 1 < lesson.questions.length) {
        setIndex((i) => i + 1);
        return;
      }
      if (reviewQueue.length > 0) {
        setInReviewPhase(true);
        setReviewIndex(0);
        return;
      }
    } else {
      if (reviewIndex + 1 < reviewQueue.length) {
        setReviewIndex((i) => i + 1);
        return;
      }
    }

    recordLessonComplete(lesson.lessonId, correctCount, wrongCount, rewardItemId);
    playSound('fanfare');
    triggerHaptic('success');
    setFinished(true);
  };

  const handleCloseAll = () => {
    setIndex(0);
    setReviewQueue([]);
    setInReviewPhase(false);
    setReviewIndex(0);
    setAnswered(null);
    setCorrectCount(0);
    setWrongCount(0);
    setSelectedOrder([]);
    setFinished(false);
    onClose();
  };

  const completedUnit = rewardItemId
    ? CURRICULUM[species].find((u) => u.rewardItemId === rewardItemId)
    : undefined;
  const certLevel = completedUnit?.order ?? 1;
  const certUnitTitle = completedUnit?.titleJa ?? 'お迎え＆おうち危険チェック';
  const certRewardName =
    completedUnit?.rewardItemNameJa ??
    (species === 'cat' ? 'ふわふわお迎えベッド' : 'あったかお迎えクッション');

  const handleShareCert = async () => {
    const text = `🐾 もふまな【守護レベル Lv.${certLevel} 認定】\n${petName}（${
      species === 'cat' ? '三毛ねこ' : '赤しば'
    }）と一緒に「${certUnitTitle}」をクリアしたよ！✨\nhttps://mofumana.unzoo.ai/`;
    if (Platform.OS === 'web') {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      return;
    }
    Share.share({ message: text }).catch(() => {});
  };

  const totalSteps = lesson.questions.length + reviewQueue.length;
  const doneSteps = inReviewPhase
    ? lesson.questions.length + reviewIndex + (answered ? 1 : 0)
    : index + (answered ? 1 : 0);
  const progressPct = Math.min(100, (doneSteps / Math.max(1, totalSteps)) * 100);

  return (
    <Modal visible={!!lesson} animationType="slide" onRequestClose={handleCloseAll}>
      <View style={styles.outer}>
        <View style={styles.container}>
        {finished ? (
          <ScrollView contentContainerStyle={styles.finishBox} showsVerticalScrollIndicator={false}>
            <Image
              source={PET_IMAGES[species].happy}
              style={styles.finishPet}
              resizeMode="contain"
            />
            <Text style={styles.finishTitle}>レッスン完了！おつかれさま✨</Text>
            <Text style={styles.finishSub}>
              「{lesson.titleJa}」をクリアしたよ！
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
                <Text style={styles.rewardLabel}>⭐ 初回正解</Text>
              </View>
            </View>

            {/* Unit Completion Certificate Card */}
            {rewardItemId && (
              <View style={styles.certCard}>
                <Text style={styles.certBadge}>🏅 UNIT {certLevel} クリア認定証</Text>
                <Text style={styles.certTitle}>守護レベル Lv.{certLevel} 認定</Text>
                <Text style={styles.certBody}>
                  {petName} と一緒に「{certUnitTitle}」をマスターしました！{'\n'}
                  お部屋に「{certRewardName}」が届いたよ♪
                </Text>
                <Pressable onPress={handleShareCert} style={styles.shareBtn}>
                  <Text style={styles.shareBtnText}>✨ 認定結果をシェア / コピー</Text>
                </Pressable>
              </View>
            )}

            <Pressable onPress={handleCloseAll} style={styles.nextBtn}>
              <Text style={styles.nextBtnText}>お部屋に戻っておやつをあげよう →</Text>
            </Pressable>
          </ScrollView>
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
                {inReviewPhase
                  ? `復習 ${reviewIndex + 1}/${reviewQueue.length}`
                  : `${index + 1}/${lesson.questions.length}`}
              </Text>
            </View>

            {inReviewPhase && (
              <View style={styles.reviewBanner}>
                <Text style={styles.reviewBannerText}>
                  🍪 さっきおしかった問題をもういちど！ゆっくり思い出してみよう♪
                </Text>
              </View>
            )}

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
                      ? inReviewPhase
                        ? '✨ 復習クリア！しっかり覚えられたね♪'
                        : '🎉 せいかい！おやつ +1 ゲット♪'
                      : '🍪 おしい！なぐさめクッキーをどうぞ（最後に復習するよ）'}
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
                      {!inReviewPhase && index + 1 < lesson.questions.length
                        ? 'つぎへ →'
                        : !inReviewPhase && reviewQueue.length > 0
                        ? 'やさしい復習へ →'
                        : inReviewPhase && reviewIndex + 1 < reviewQueue.length
                        ? 'つぎの復習へ →'
                        : 'けっかを見る →'}
                    </Text>
                  </Pressable>
                </View>
              )}
            </ScrollView>
          </>
        )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center' },
  container: { flex: 1, width: '100%', maxWidth: 440, backgroundColor: COLORS.bg, paddingTop: 48 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 12,
    marginBottom: 10,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 16, fontFamily: FONTS.black, color: COLORS.inkSoft },
  progressTrack: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.cardSoft,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: RADIUS.pill },
  counter: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.inkSoft },
  reviewBanner: {
    marginHorizontal: 18,
    marginBottom: 6,
    backgroundColor: COLORS.honeyLight,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  reviewBannerText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.ink, textAlign: 'center' },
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
  typeTag: { fontSize: 11, fontFamily: FONTS.black, color: COLORS.primaryDark, marginBottom: 4 },
  itemHighlight: { fontSize: 17, fontFamily: FONTS.black, color: COLORS.ink, marginBottom: 4 },
  promptText: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink, lineHeight: 21 },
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
  optionText: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.ink, lineHeight: 20 },
  stepHint: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.inkSoft, marginBottom: 4 },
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
  stepBadgeText: { fontSize: 13, fontFamily: FONTS.black, color: COLORS.ink },
  feedbackCard: {
    marginTop: 18,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 2,
  },
  feedbackGood: { backgroundColor: COLORS.safeBg, borderColor: COLORS.safe },
  feedbackGentle: { backgroundColor: COLORS.cautionBg, borderColor: COLORS.honey },
  feedbackTitle: { fontSize: 15, fontFamily: FONTS.black, color: COLORS.ink, marginBottom: 8 },
  feedbackBody: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.ink, lineHeight: 20, marginBottom: 8 },
  sourceText: { fontSize: 11, fontFamily: FONTS.medium, color: COLORS.inkSoft, marginBottom: 6 },
  emergencyText: {
    fontSize: 11,
    fontFamily: FONTS.medium,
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
  nextBtnText: { color: COLORS.white, fontSize: 15, fontFamily: FONTS.black },
  finishBox: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  finishPet: { width: 180, height: 180, marginBottom: 10 },
  finishTitle: { fontSize: 22, fontFamily: FONTS.black, color: COLORS.ink, textAlign: 'center' },
  finishSub: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.inkSoft, marginTop: 6, marginBottom: 18 },
  rewardRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  rewardPill: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  rewardNum: { fontSize: 18, fontFamily: FONTS.black, color: COLORS.primaryDark },
  rewardLabel: { fontSize: 11, fontFamily: FONTS.bold, color: COLORS.inkSoft, marginTop: 2 },
  certCard: {
    width: '100%',
    backgroundColor: COLORS.honeyLight,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.honey,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  certBadge: { fontSize: 12, fontFamily: FONTS.black, color: COLORS.primaryDark, marginBottom: 4 },
  certTitle: { fontSize: 18, fontFamily: FONTS.black, color: COLORS.ink, marginBottom: 6 },
  certBody: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.inkSoft, textAlign: 'center', lineHeight: 19, marginBottom: 12 },
  shareBtn: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.honey,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  shareBtnText: { fontSize: 12, fontFamily: FONTS.black, color: COLORS.ink },
});
