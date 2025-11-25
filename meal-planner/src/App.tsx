import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { initialMeals } from './data/initialMeals';
import type { DayKey, DayPlan, Meal, MealSection } from './types';
import { daySequence, mealSections } from './types';
import { buildMealMap, findDayPlan, seedWeekPlan } from './utils/plan';

type PanelState = { day: DayKey; section: MealSection } | null;

const createMealId = (name: string) => {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base || 'custom-meal'}-${Date.now().toString(36)}`;
};

const listFromInput = (value: string): string[] =>
  value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);

const getDayLabel = (dayKey: DayKey) =>
  daySequence.find((day) => day.key === dayKey)?.label ?? dayKey;

const getSectionLabel = (sectionKey: MealSection) =>
  mealSections.find((section) => section.key === sectionKey)?.label ?? sectionKey;

const useIsMobile = (breakpoint = 900) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window === 'undefined' ? false : window.innerWidth < breakpoint,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return isMobile;
};

const SectionCard = ({
  label,
  accent,
  meals,
  onAdd,
}: {
  label: string;
  accent: string;
  meals: Meal[];
  onAdd: () => void;
}) => (
  <div className="section-card">
    <div className="section-card__header">
      <span className="section-card__dot" style={{ backgroundColor: accent }} />
      <h4>{label}</h4>
      <span className="section-card__count">{meals.length} meals</span>
    </div>
    {meals.length === 0 ? (
      <p className="section-card__empty">Nothing planned yet.</p>
    ) : (
      <ul className="meal-list">
        {meals.map((meal) => (
          <li key={meal.id} className="meal-list__item">
            <div>
              <p className="meal-list__title">{meal.name}</p>
              <p className="meal-list__description">{meal.description}</p>
              <div className="chip-row">
                {meal.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    )}
    <button className="ghost-button" onClick={onAdd}>
      Add meal
    </button>
  </div>
);

const DayColumn = ({
  dayPlan,
  mealMap,
  onAdd,
}: {
  dayPlan: DayPlan;
  mealMap: Record<string, Meal>;
  onAdd: (day: DayKey, section: MealSection) => void;
}) => {
  const totalMeals = Object.values(dayPlan.sections).reduce(
    (sum, sectionMeals) => sum + sectionMeals.length,
    0,
  );
  return (
    <div className="day-column">
      <div className="day-column__header">
        <div>
          <p className="day-column__label">{getDayLabel(dayPlan.day)}</p>
          <p className="day-column__meta">{totalMeals} planned meals</p>
        </div>
      </div>
      <div className="day-column__sections">
        {mealSections.map((section) => (
          <SectionCard
            key={section.key}
            label={section.label}
            accent={section.accent}
            meals={dayPlan.sections[section.key]
              .map((mealId) => mealMap[mealId])
              .filter(Boolean)}
            onAdd={() => onAdd(dayPlan.day, section.key)}
          />
        ))}
      </div>
    </div>
  );
};

type AddMealPanelProps = {
  panelState: PanelState;
  onClose: () => void;
  filteredMeals: Meal[];
  searchTerm: string;
  onSearch: (value: string) => void;
  onAddExisting: (mealId: string) => void;
  onCreateMeal: (meal: Omit<Meal, 'id'>) => void;
};

const AddMealPanel = ({
  panelState,
  onClose,
  filteredMeals,
  searchTerm,
  onSearch,
  onAddExisting,
  onCreateMeal,
}: AddMealPanelProps) => {
  const [name, setName] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [ingredientsInput, setIngredientsInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!panelState) {
      setName('');
      setImgUrl('');
      setIngredientsInput('');
      setTagsInput('');
      setDescription('');
    }
  }, [panelState]);

  if (!panelState) {
    return null;
  }

  const dayLabel = getDayLabel(panelState.day);
  const sectionLabel = getSectionLabel(panelState.section);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }
    onCreateMeal({
      name: name.trim(),
      imgUrl: imgUrl.trim(),
      ingredients: listFromInput(ingredientsInput),
      tags: listFromInput(tagsInput),
      description: description.trim(),
    });
    setName('');
    setImgUrl('');
    setIngredientsInput('');
    setTagsInput('');
    setDescription('');
  };

  return (
    <div className="panel-overlay" role="dialog" aria-modal="true">
      <div className="panel">
        <header className="panel__header">
          <div>
            <p className="panel__eyebrow">
              Add meal to {sectionLabel} · {dayLabel}
            </p>
            <h3>Meal library</h3>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close panel">
            ×
          </button>
        </header>

        <div className="panel__section">
          <label className="field-label" htmlFor="meal-search">
            Search meals
          </label>
          <input
            id="meal-search"
            className="text-input"
            placeholder="Search by name or tag..."
            value={searchTerm}
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>

        <div className="panel__section panel__section--list">
          {filteredMeals.length === 0 ? (
            <p className="panel__empty">No meals match your search.</p>
          ) : (
            <ul className="library-list">
              {filteredMeals.map((meal) => (
                <li key={meal.id} className="library-list__item">
                  <div>
                    <p className="library-list__title">{meal.name}</p>
                    <p className="library-list__description">{meal.description}</p>
                    <div className="chip-row">
                      {meal.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="chip chip--light">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button className="ghost-button" onClick={() => onAddExisting(meal.id)}>
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="panel__section" onSubmit={handleSubmit}>
          <h4>Create a new meal</h4>
          <label className="field-label" htmlFor="meal-name">
            Meal name
          </label>
          <input
            id="meal-name"
            className="text-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="E.g. Grillowane warzywa"
            required
          />

          <label className="field-label" htmlFor="meal-image">
            Image URL (optional)
          </label>
          <input
            id="meal-image"
            className="text-input"
            value={imgUrl}
            onChange={(event) => setImgUrl(event.target.value)}
            placeholder="https://..."
          />

          <label className="field-label" htmlFor="meal-ingredients">
            Ingredients (comma or newline separated)
          </label>
          <textarea
            id="meal-ingredients"
            className="text-area"
            rows={3}
            value={ingredientsInput}
            onChange={(event) => setIngredientsInput(event.target.value)}
          />

          <label className="field-label" htmlFor="meal-tags">
            Tags (comma or newline separated)
          </label>
          <textarea
            id="meal-tags"
            className="text-area"
            rows={2}
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
          />

          <label className="field-label" htmlFor="meal-description">
            Description
          </label>
          <textarea
            id="meal-description"
            className="text-area"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short note about the meal"
          />

          <button type="submit" className="primary-button">
            Save and add to plan
          </button>
        </form>
      </div>
    </div>
  );
};

function App() {
  const [mealLibrary, setMealLibrary] = useState<Meal[]>(initialMeals);
  const [weekPlan, setWeekPlan] = useState<DayPlan[]>(() => seedWeekPlan(initialMeals));
  const [selectedDay, setSelectedDay] = useState<DayKey>('monday');
  const [panelState, setPanelState] = useState<PanelState>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const isMobile = useIsMobile(960);

  const mealMap = useMemo(() => buildMealMap(mealLibrary), [mealLibrary]);

  const filteredMeals = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return mealLibrary;
    return mealLibrary.filter((meal) => {
      const haystack = `${meal.name} ${meal.tags.join(' ')}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [mealLibrary, searchTerm]);

  const openPanel = (dayKey: DayKey, section: MealSection) => {
    setPanelState({ day: dayKey, section });
  };

  const closePanel = () => setPanelState(null);

  const addMealToSection = (mealId: string) => {
    setWeekPlan((prev) =>
      prev.map((dayPlan) => {
        if (!panelState || dayPlan.day !== panelState.day) {
          return dayPlan;
        }
        const existing = dayPlan.sections[panelState.section];
        if (existing.includes(mealId)) {
          return dayPlan;
        }
        return {
          ...dayPlan,
          sections: {
            ...dayPlan.sections,
            [panelState.section]: [...existing, mealId],
          },
        };
      }),
    );
  };

  const handleCreateMeal = (mealInput: Omit<Meal, 'id'>) => {
    const newMeal: Meal = {
      ...mealInput,
      id: createMealId(mealInput.name),
    };
    setMealLibrary((prev) => [...prev, newMeal]);
    addMealToSection(newMeal.id);
  };

  const selectedDayPlan = findDayPlan(weekPlan, selectedDay) ?? weekPlan[0];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Weekly planner</p>
          <h1>Plan meals for the entire week</h1>
          <p className="subhead">
            Desktop shows all seven days. On mobile you get a focused view for the selected day.
          </p>
        </div>
        <div className="info-card">
          <p className="info-card__title">Need inspiration?</p>
          <p className="info-card__body">
            Use the meal library to search the curated list or add your own recipe and reuse it.
          </p>
        </div>
      </header>

      {isMobile ? (
        <section className="mobile-view">
          <div className="mobile-selector">
            {daySequence.map((day) => (
              <button
                key={day.key}
                className={`selector-chip ${selectedDay === day.key ? 'selector-chip--active' : ''}`}
                onClick={() => setSelectedDay(day.key)}
              >
                {day.shortLabel}
              </button>
            ))}
          </div>
          {selectedDayPlan && (
            <DayColumn dayPlan={selectedDayPlan} mealMap={mealMap} onAdd={openPanel} />
          )}
        </section>
      ) : (
        <section className="week-grid">
          {weekPlan.map((dayPlan) => (
            <DayColumn key={dayPlan.day} dayPlan={dayPlan} mealMap={mealMap} onAdd={openPanel} />
          ))}
        </section>
      )}

      <AddMealPanel
        panelState={panelState}
        onClose={closePanel}
        filteredMeals={filteredMeals}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
        onAddExisting={(mealId) => {
          addMealToSection(mealId);
        }}
        onCreateMeal={handleCreateMeal}
      />
    </div>
  );
}

export default App;
