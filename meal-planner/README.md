# Weekly Meal Planner

A responsive React + TypeScript application for planning meals across an entire week. The desktop layout surfaces all seven days at a glance, while the mobile layout focuses on a single selected day, complete with a day selector.

## Features

- Pre-seeded meal library sourced from the provided CSV list (70+ entries).
- Four sections per day (Breakfast, Soup, Dinner, Supper) with support for multiple meals each.
- Add meals from the library via search or create entirely new meals with descriptions, tags, and ingredients.
- Automatic weekly seeding that suggests sensible defaults per section based on tags.
- Dedicated drawer/panel for managing meals that works on both web and mobile widths.

## Getting Started

```bash
npm install
npm run dev
```

The dev server runs on [http://localhost:5173](http://localhost:5173) by default.

## Project Structure

- `src/data/initialMeals.ts` – parsed meal objects from the CSV list.
- `src/types.ts` – shared TypeScript types and constants for days/sections.
- `src/utils/plan.ts` – helpers for seeding the week and building lookup maps.
- `src/App.tsx` – main UI with responsive layouts and the add-meal workflow.

## Adding Meals

1. Click **Add meal** on any section.
2. Use the search box to filter the existing library and click **Add** to attach a meal.
3. Alternatively, fill out the form at the bottom of the panel to create a brand-new meal; it will be added to the global library and the current section immediately.
