import type { DayKey, DayPlan, Meal, MealSection } from '../types';
import { daySequence, defaultSectionTags, emptySections, mealSections } from '../types';

const matchMealsForSection = (meals: Meal[], section: MealSection): Meal[] => {
  const tags = defaultSectionTags[section];
  return meals.filter((meal) => tags.some((tag) => meal.tags.includes(tag)));
};

export const seedWeekPlan = (meals: Meal[]): DayPlan[] => {
  const pools: Record<MealSection, Meal[]> = {
    breakfast: matchMealsForSection(meals, 'breakfast'),
    soup: matchMealsForSection(meals, 'soup'),
    dinner: matchMealsForSection(meals, 'dinner'),
    supper: matchMealsForSection(meals, 'supper'),
  };

  const counters: Record<MealSection, number> = {
    breakfast: 0,
    soup: 0,
    dinner: 0,
    supper: 0,
  };

  return daySequence.map(({ key }) => {
    const sections = emptySections();
    mealSections.forEach(({ key: sectionKey }) => {
      const pool = pools[sectionKey];
      if (pool.length === 0) {
        sections[sectionKey] = [];
        return;
      }
      const meal = pool[counters[sectionKey] % pool.length];
      counters[sectionKey] += 1;
      sections[sectionKey] = meal ? [meal.id] : [];
    });
    return { day: key, sections };
  });
};

export const buildMealMap = (items: Meal[]): Record<string, Meal> =>
  items.reduce<Record<string, Meal>>((acc, meal) => {
    acc[meal.id] = meal;
    return acc;
  }, {});

export const findDayPlan = (plan: DayPlan[], day: DayKey): DayPlan | undefined =>
  plan.find((entry) => entry.day === day);
