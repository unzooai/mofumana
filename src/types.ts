export type Species = 'cat' | 'dog';
export type PetMood = 'idle' | 'happy' | 'curious';
export type SafetyLevel = 'safe' | 'caution' | 'danger';
export type QuestionType = 'scenario_choice' | 'food_judge' | 'body_match' | 'step_order';

export interface QuestionOption {
  id: string;
  textJa: string;
  isCorrect: boolean;
}

export interface StepItem {
  id: string;
  textJa: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  promptJa: string;
  itemNameJa?: string;
  correctLevel?: SafetyLevel;
  options?: QuestionOption[];
  steps?: StepItem[];
  correctOrder?: string[];
  explanationJa: string;
  unlockGuideId: string;
  sourceRef: string;
  showEmergencyNotice: boolean;
}

export interface Lesson {
  lessonId: string;
  order: number;
  titleJa: string;
  icon: string;
  questions: Question[];
}

export interface CurriculumUnit {
  packId: string;
  species: Species;
  unitId: string;
  order: number;
  isPaid: boolean;
  titleJa: string;
  subtitleJa: string;
  rewardItemId: string;
  rewardItemNameJa: string;
  lessons: Lesson[];
}

export interface FoodGuideItem {
  id: string;
  nameJa: string;
  category: string;
  catLevel: SafetyLevel;
  dogLevel: SafetyLevel;
  summaryJa: string;
  detailJa: string;
  sourceRef: string;
}

export interface EmergencyStep {
  step: number;
  titleJa: string;
  descJa: string;
}

export interface FoodGuideData {
  emergencyDisclaimerJa: string;
  emergencyStepsJa: EmergencyStep[];
  items: FoodGuideItem[];
}

export interface UserProgress {
  onboarded: boolean;
  activeSpecies: Species;
  petNames: Record<Species, string>;
  treats: number;
  comfortCookies: number;
  affection: Record<Species, number>;
  streakDays: number;
  completedLessons: string[];
  unlockedItems: string[];
  isFullUnlocked: boolean;
  soundEnabled?: boolean;
}
