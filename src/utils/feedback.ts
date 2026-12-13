import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';

export type SoundKey = 'correct' | 'gentle' | 'cuddle' | 'eat' | 'fanfare';

const SOUND_ASSETS: Record<SoundKey, number> = {
  correct: require('../../assets/sounds/correct.wav'),
  gentle: require('../../assets/sounds/gentle.wav'),
  cuddle: require('../../assets/sounds/cuddle.wav'),
  eat: require('../../assets/sounds/eat.wav'),
  fanfare: require('../../assets/sounds/fanfare.wav'),
};

let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function getSoundEnabled(): boolean {
  return soundEnabled;
}

export async function playSound(key: SoundKey) {
  if (!soundEnabled) return;
  try {
    const { sound } = await Audio.Sound.createAsync(SOUND_ASSETS[key], {
      shouldPlay: true,
      volume: 0.75,
    });
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
      }
    });
  } catch {
    // Gracefully ignore audio errors (e.g. muted browser autoplay policy)
  }
}

export function triggerHaptic(kind: 'light' | 'success' | 'gentle') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'light') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (kind === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
    }
  } catch {
    // Ignore on unsupported devices
  }
}
