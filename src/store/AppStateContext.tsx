import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Species, UserProgress } from '../types';
import { setSoundEnabled } from '../utils/feedback';

const STORAGE_KEY = 'mofumana_progress_v1';

const INITIAL_PROGRESS: UserProgress = {
  onboarded: false,
  activeSpecies: 'cat',
  petNames: {
    cat: 'きなこ',
    dog: 'こたろう',
  },
  treats: 2,
  comfortCookies: 0,
  affection: {
    cat: 0,
    dog: 0,
  },
  streakDays: 1,
  completedLessons: [],
  unlockedItems: [],
  isFullUnlocked: false,
  soundEnabled: true,
};

interface AppStateContextValue {
  progress: UserProgress;
  loaded: boolean;
  completeOnboarding: (species: Species, name: string) => void;
  setActiveSpecies: (species: Species) => void;
  renamePet: (species: Species, name: string) => void;
  recordLessonComplete: (
    lessonId: string,
    correctCount: number,
    wrongCount: number,
    rewardItemId?: string
  ) => void;
  feedPet: () => boolean;
  petCuddle: () => void;
  toggleSound: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  toggleFullUnlockDemo: () => void;
  resetProgress: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(INITIAL_PROGRESS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<UserProgress>;
          setProgress({
            ...INITIAL_PROGRESS,
            ...parsed,
            petNames: { ...INITIAL_PROGRESS.petNames, ...(parsed.petNames ?? {}) },
            affection: { ...INITIAL_PROGRESS.affection, ...(parsed.affection ?? {}) },
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const persist = (next: UserProgress) => {
    setProgress(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const completeOnboarding = (species: Species, name: string) => {
    const trimmed = name.trim() || INITIAL_PROGRESS.petNames[species];
    persist({
      ...progress,
      onboarded: true,
      activeSpecies: species,
      petNames: {
        ...progress.petNames,
        [species]: trimmed,
      },
    });
  };

  const setActiveSpecies = (species: Species) => {
    persist({ ...progress, activeSpecies: species });
  };

  const renamePet = (species: Species, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    persist({
      ...progress,
      petNames: { ...progress.petNames, [species]: trimmed },
    });
  };

  const recordLessonComplete = (
    lessonId: string,
    correctCount: number,
    wrongCount: number,
    rewardItemId?: string
  ) => {
    const completedLessons = progress.completedLessons.includes(lessonId)
      ? progress.completedLessons
      : [...progress.completedLessons, lessonId];
    const unlockedItems =
      rewardItemId && !progress.unlockedItems.includes(rewardItemId)
        ? [...progress.unlockedItems, rewardItemId]
        : progress.unlockedItems;
    const sp = progress.activeSpecies;

    persist({
      ...progress,
      completedLessons,
      unlockedItems,
      treats: progress.treats + Math.max(1, correctCount),
      comfortCookies: progress.comfortCookies + wrongCount,
      affection: {
        ...progress.affection,
        [sp]: progress.affection[sp] + correctCount * 4 + 2,
      },
    });
  };

  const feedPet = (): boolean => {
    if (progress.treats <= 0) return false;
    const sp = progress.activeSpecies;
    persist({
      ...progress,
      treats: progress.treats - 1,
      affection: {
        ...progress.affection,
        [sp]: progress.affection[sp] + 6,
      },
    });
    return true;
  };

  const petCuddle = () => {
    const sp = progress.activeSpecies;
    persist({
      ...progress,
      affection: {
        ...progress.affection,
        [sp]: progress.affection[sp] + 1,
      },
    });
  };

  const toggleSound = () => {
    const next = !(progress.soundEnabled ?? true);
    setSoundEnabled(next);
    persist({ ...progress, soundEnabled: next });
  };

  const exportProgressJson = (): string => {
    return JSON.stringify(
      {
        app: 'mofumana',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        progress,
      },
      null,
      2
    );
  };

  const importProgressJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw.trim());
      const incoming = parsed?.progress ?? parsed;
      if (
        !incoming ||
        typeof incoming !== 'object' ||
        (incoming.activeSpecies !== 'cat' && incoming.activeSpecies !== 'dog')
      ) {
        return { ok: false, error: 'バックアップデータの形式が正しくありません。' };
      }
      const merged: UserProgress = {
        ...INITIAL_PROGRESS,
        ...incoming,
        onboarded: true,
        petNames: { ...INITIAL_PROGRESS.petNames, ...(incoming.petNames ?? {}) },
        affection: { ...INITIAL_PROGRESS.affection, ...(incoming.affection ?? {}) },
        completedLessons: Array.isArray(incoming.completedLessons)
          ? incoming.completedLessons
          : [],
        unlockedItems: Array.isArray(incoming.unlockedItems)
          ? incoming.unlockedItems
          : [],
      };
      persist(merged);
      return { ok: true };
    } catch {
      return { ok: false, error: 'JSONの読み込みに失敗しました。文字列を確認してください。' };
    }
  };

  const toggleFullUnlockDemo = () => {
    persist({ ...progress, isFullUnlocked: !progress.isFullUnlocked });
  };

  const resetProgress = () => {
    persist(INITIAL_PROGRESS);
  };

  return (
    <AppStateContext.Provider
      value={{
        progress,
        loaded,
        completeOnboarding,
        setActiveSpecies,
        renamePet,
        recordLessonComplete,
        feedPet,
        petCuddle,
        toggleSound,
        exportProgressJson,
        importProgressJson,
        toggleFullUnlockDemo,
        resetProgress,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
