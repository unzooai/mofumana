import { ImageSourcePropType } from 'react-native';
import catUnit1Raw from '../../assets/data/cat_unit1.json';
import dogUnit1Raw from '../../assets/data/dog_unit1.json';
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

const CAT_PREVIEW_UNITS: CurriculumUnit[] = [
  {
    packId: 'core_cat',
    species: 'cat',
    unitId: 'cat_u2',
    order: 2,
    isPaid: true,
    titleJa: 'ねこ語マスター',
    subtitleJa: 'しっぽ・まばたき・ゴロゴロのほんとの気持ち',
    rewardItemId: 'item_cat_tower',
    rewardItemNameJa: 'ミニキャットタワー',
    lessons: [],
  },
  {
    packId: 'core_cat',
    species: 'cat',
    unitId: 'cat_u3',
    order: 3,
    isPaid: true,
    titleJa: '四季のお世話と健康習慣',
    subtitleJa: '換毛期・夏の熱中症・冬のこたつと水分補給',
    rewardItemId: 'item_cat_kotatsu',
    rewardItemNameJa: 'ぽかぽかこたつ',
    lessons: [],
  },
  {
    packId: 'core_cat',
    species: 'cat',
    unitId: 'cat_u4',
    order: 4,
    isPaid: true,
    titleJa: 'もしもの防災＆暮らしマナー',
    subtitleJa: '台風・地震の「同行避難」とキャリー慣らし',
    rewardItemId: 'item_cat_bousai',
    rewardItemNameJa: '安心防災リュック',
    lessons: [],
  },
  {
    packId: 'core_cat',
    species: 'cat',
    unitId: 'cat_u5',
    order: 5,
    isPaid: true,
    titleJa: 'ずっと一緒・シニア期と費用',
    subtitleJa: '15年のリアル費用と7歳からの見守りサイン',
    rewardItemId: 'item_cat_sunbed',
    rewardItemNameJa: 'ひなたぼっこクッション',
    lessons: [],
  },
];

const DOG_PREVIEW_UNITS: CurriculumUnit[] = [
  {
    packId: 'core_dog',
    species: 'dog',
    unitId: 'dog_u2',
    order: 2,
    isPaid: true,
    titleJa: 'いぬ語＆カーミングシグナル',
    subtitleJa: 'あくび・鼻ぺろ・しっぽの高さで気持ちがわかる',
    rewardItemId: 'item_dog_toys',
    rewardItemNameJa: 'おもちゃバスケット',
    lessons: [],
  },
  {
    packId: 'core_dog',
    species: 'dog',
    unitId: 'dog_u3',
    order: 3,
    isPaid: true,
    titleJa: '日本の季節・予防カレンダー',
    subtitleJa: '4月の狂犬病・5月のフィラリア・夏の肉球チェック',
    rewardItemId: 'item_dog_leash',
    rewardItemNameJa: 'おさんぽリード掛け',
    lessons: [],
  },
  {
    packId: 'core_dog',
    species: 'dog',
    unitId: 'dog_u4',
    order: 4,
    isPaid: true,
    titleJa: '防災「同行避難」＆お散歩マナー',
    subtitleJa: '避難所のルール・クレート慣らし・マナー水',
    rewardItemId: 'item_dog_bousai',
    rewardItemNameJa: '安心防災リュック',
    lessons: [],
  },
  {
    packId: 'core_dog',
    species: 'dog',
    unitId: 'dog_u5',
    order: 5,
    isPaid: true,
    titleJa: 'シニア犬のケアと一生の費用',
    subtitleJa: '15年のリアル費用と7歳からの関節・心臓ケア',
    rewardItemId: 'item_dog_mat',
    rewardItemNameJa: 'すべり止めふわふわマット',
    lessons: [],
  },
];

export const CURRICULUM: Record<Species, CurriculumUnit[]> = {
  cat: [catUnit1Raw as CurriculumUnit, ...CAT_PREVIEW_UNITS],
  dog: [dogUnit1Raw as CurriculumUnit, ...DOG_PREVIEW_UNITS],
};

export const FOOD_GUIDE: FoodGuideData = foodGuideRaw as FoodGuideData;

export const UPCOMING_DLC_PACKS = [
  {
    id: 'dlc_longhair_cat',
    titleJa: '長毛ねこ守護パック（予定）',
    descJa: 'ラグドール追加 ＋ 毛玉・ブラッシング専門レッスン ＋ 専用お部屋テーマ',
    priceJa: '¥300（予定）',
    emoji: '🐱',
  },
  {
    id: 'dlc_small_dog',
    titleJa: '小型室内犬パック（予定）',
    descJa: 'トイプードル追加 ＋ 膝・歯みがき・段差対策専門レッスン ＋ 専用家具',
    priceJa: '¥300（予定）',
    emoji: '🐶',
  },
];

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
