import { ImageSourcePropType } from 'react-native';
import catUnit1Raw from '../../assets/data/cat_unit1.json';
import catUnits2to5Raw from '../../assets/data/cat_units_2_5.json';
import dogUnit1Raw from '../../assets/data/dog_unit1.json';
import dogUnits2to5Raw from '../../assets/data/dog_units_2_5.json';
import foodGuideRaw from '../../assets/data/food_guide.json';
import { CurriculumUnit, FoodGuideData, PetMood, Species } from '../types';

export const PET_IMAGES: Record<Species, Record<PetMood, ImageSourcePropType>> = {
  cat: {
    idle: require('../../assets/images/pets/cat_calico_idle.png'),
    happy: require('../../assets/images/pets/cat_calico_happy.png'),
    curious: require('../../assets/images/pets/cat_calico_curious.png'),
  },
  dog: {
    idle: require('../../assets/images/pets/dog_shiba_idle.png'),
    happy: require('../../assets/images/pets/dog_shiba_happy.png'),
    curious: require('../../assets/images/pets/dog_shiba_curious.png'),
  },
};

export const ROOM_ASSETS = {
  bg: require('../../assets/images/room/room_bg.png'),
  bedCat: require('../../assets/images/room/bed_cat.png'),
  bedDog: require('../../assets/images/room/bed_dog.png'),
};

export const DEFAULT_PET_NAMES: Record<Species, string[]> = {
  cat: ['きなこ', 'もち', 'むぎ'],
  dog: ['こたろう', 'まる', 'はな'],
};

export const CURRICULUM: Record<Species, CurriculumUnit[]> = {
  cat: [catUnit1Raw as CurriculumUnit, ...(catUnits2to5Raw as CurriculumUnit[])],
  dog: [dogUnit1Raw as CurriculumUnit, ...(dogUnits2to5Raw as CurriculumUnit[])],
};

export interface RoomItemMeta {
  id: string;
  emoji: string;
  nameJa: string;
  unitOrder: number;
}

export const ROOM_ITEM_CATALOG: Record<Species, RoomItemMeta[]> = {
  cat: [
    { id: 'item_cat_bed_01', emoji: '🛏️', nameJa: 'ふわふわお迎えベッド', unitOrder: 1 },
    { id: 'item_cat_tower', emoji: '🏰', nameJa: 'ミニキャットタワー', unitOrder: 2 },
    { id: 'item_cat_kotatsu', emoji: '🍊', nameJa: 'ぽかぽかこたつ', unitOrder: 3 },
    { id: 'item_cat_bousai', emoji: '🎒', nameJa: '安心防災リュック', unitOrder: 4 },
    { id: 'item_cat_sunbed', emoji: '☀️', nameJa: 'ひなたぼっこクッション', unitOrder: 5 },
  ],
  dog: [
    { id: 'item_dog_bed_01', emoji: '🛏️', nameJa: 'あったかお迎えクッション', unitOrder: 1 },
    { id: 'item_dog_toys', emoji: '🧸', nameJa: 'おもちゃバスケット', unitOrder: 2 },
    { id: 'item_dog_leash', emoji: '🦮', nameJa: 'おさんぽリード掛け', unitOrder: 3 },
    { id: 'item_dog_bousai', emoji: '🎒', nameJa: '安心防災リュック', unitOrder: 4 },
    { id: 'item_dog_mat', emoji: '☁️', nameJa: 'すべり止めふわふわマット', unitOrder: 5 },
  ],
};

export const FOOD_GUIDE: FoodGuideData = foodGuideRaw as FoodGuideData;

export function getLifecycleStage(affection: number): {
  labelJa: string;
  badgeEmoji: string;
  nextAt: number | null;
} {
  if (affection < 40) {
    return { labelJa: 'こねこ・こいぬ期（すくすく成長中）', badgeEmoji: '🌱', nextAt: 40 };
  }
  if (affection < 120) {
    return { labelJa: 'おとな期（毎日いっしょに元気）', badgeEmoji: '🌼', nextAt: 120 };
  }
  if (affection < 220) {
    return { labelJa: 'シニア期（ゆったり優しい時間）', badgeEmoji: '🍂', nextAt: 220 };
  }
  return { labelJa: 'ずっと元気な守り神（永遠のパートナー）', badgeEmoji: '✨', nextAt: null };
}
