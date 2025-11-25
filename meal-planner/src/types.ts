export type MealSection = 'breakfast' | 'soup' | 'dinner' | 'supper';

export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface Meal {
  id: string;
  name: string;
  imgUrl: string;
  ingredients: string[];
  description: string;
  tags: string[];
}

export interface DayPlan {
  day: DayKey;
  sections: Record<MealSection, string[]>;
}

export const daySequence: { key: DayKey; label: string; shortLabel: string }[] = [
  { key: 'monday', label: 'Monday', shortLabel: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', shortLabel: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', shortLabel: 'Wed' },
  { key: 'thursday', label: 'Thursday', shortLabel: 'Thu' },
  { key: 'friday', label: 'Friday', shortLabel: 'Fri' },
  { key: 'saturday', label: 'Saturday', shortLabel: 'Sat' },
  { key: 'sunday', label: 'Sunday', shortLabel: 'Sun' },
];

export const mealSections: { key: MealSection; label: string; accent: string }[] = [
  { key: 'breakfast', label: 'Breakfast', accent: '#f97316' },
  { key: 'soup', label: 'Soup', accent: '#0ea5e9' },
  { key: 'dinner', label: 'Dinner', accent: '#10b981' },
  { key: 'supper', label: 'Supper', accent: '#a855f7' },
];

export const defaultSectionTags: Record<MealSection, string[]> = {
  breakfast: ['Śniadanie'],
  soup: ['Zupa'],
  dinner: ['Obiad'],
  supper: ['Kolacja', 'Śniadanie'],
};

export const emptySections = (): Record<MealSection, string[]> => ({
  breakfast: [],
  soup: [],
  dinner: [],
  supper: [],
});
