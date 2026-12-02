import { useMemo } from 'react';
import { SHEET_TABS } from '../services/sheets';
import { useSheetTab } from './useSheetTab';

/**
 * Normalizes the Settings sheet into a flat key->value dictionary regardless of
 * whether the sheet uses key/value rows or column-per-setting rows.
 */
function buildSettingsMap(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return {};
  }

  const map = {};
  const firstKeys = Object.keys(rows[0]).map((k) => k.toLowerCase());
  const hasKeyCol = firstKeys.includes('key') || firstKeys.includes('setting') || firstKeys.includes('name');
  const hasValCol = firstKeys.includes('value');

  if (hasKeyCol && hasValCol) {
    rows.forEach((row) => {
      const entries = Object.entries(row);
      const keyEntry = entries.find(([col]) =>
        ['key', 'setting', 'name'].includes(col.toLowerCase())
      );
      const valEntry = entries.find(([col]) => col.toLowerCase() === 'value');
      const keyName = keyEntry?.[1]?.trim();
      if (keyName) {
        map[keyName] = valEntry?.[1] ?? '';
      }
    });
    return map;
  }

  // Fallback: merge first row columns as key->value settings
  Object.entries(rows[0]).forEach(([col, val]) => {
    if (col) map[col] = val;
  });
  return map;
}

export function useSettings() {
  const result = useSheetTab(SHEET_TABS.settings);
  const settingsMap = useMemo(() => buildSettingsMap(result.data), [result.data]);
  return { ...result, settingsMap };
}

export function usePortfolio() {
  return useSheetTab(SHEET_TABS.portfolio);
}

export function useStories() {
  return useSheetTab(SHEET_TABS.stories);
}

export function useStoryPhotos() {
  return useSheetTab(SHEET_TABS.storyPhotos);
}

export function usePersonalWork() {
  return useSheetTab(SHEET_TABS.personalWork);
}

export function usePersonalPhotos() {
  return useSheetTab(SHEET_TABS.personalPhotos);
}

export function useJourney() {
  return useSheetTab(SHEET_TABS.journey);
}

export function useFilms() {
  return useSheetTab(SHEET_TABS.films);
}

export function useServices() {
  return useSheetTab(SHEET_TABS.services);
}

export function useTestimonials() {
  return useSheetTab(SHEET_TABS.testimonials);
}

export function useAwards() {
  return useSheetTab(SHEET_TABS.awards);
}
