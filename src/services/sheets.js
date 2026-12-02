const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export const SHEET_TABS = {
  settings: 'settings',
  portfolio: 'portfolio',
  stories: 'stories',
  storyPhotos: 'story photos',
  personalWork: 'personal work',
  personalPhotos: 'personal photos',
  journey: 'journey',
  films: 'films',
  services: 'services',
  testimonials: 'testimonials',
  awards: 'awards',
};

const TAB_FALLBACK_NAMES = {
  settings: ['Settings'],
  services: ['Services', 'Packages', 'Services & Packages'],
  testimonials: ['Testimonials'],
  awards: ['Awards', 'Features', 'Awards & Features'],
  'story photos': ['StoryPhotos'],
  'personal work': ['PersonalWork'],
  'personal photos': ['PersonalPhotos'],
  journey: ['Journey', 'My Journey', 'MyJourney'],
};

// In-memory per-visit caches (cleared only on full page reload or explicit clear)
const tabDataCache = new Map();
const inFlightRequests = new Map();

function getSheetsConfig() {
  const apiKey = import.meta.env?.VITE_GOOGLE_SHEETS_API_KEY?.trim();
  const sheetId = import.meta.env?.VITE_GOOGLE_SHEET_ID?.trim();

  if (!apiKey || !sheetId) {
    throw new Error(
      'Google Sheets API credentials are not configured. Set VITE_GOOGLE_SHEETS_API_KEY and VITE_GOOGLE_SHEET_ID in your .env file.'
    );
  }

  return { apiKey, sheetId };
}

function formatSheetRange(tabName) {
  const cleanName = String(tabName ?? '').trim();
  if (!cleanName) {
    throw new Error('A valid Google Sheets tab name is required.');
  }
  const escaped = cleanName.replace(/'/g, "''");
  return `'${escaped}'`;
}

/**
 * Converts a 2D array of Google Sheets rows into an array of objects,
 * treating the first row as column header keys.
 */
export function rowsToObjects(values) {
  if (!Array.isArray(values) || values.length === 0) {
    return [];
  }

  const headers = values[0].map((header) => String(header ?? '').trim());
  const hasAnyHeader = headers.some((header) => header.length > 0);
  if (!hasAnyHeader) {
    return [];
  }

  const objects = [];

  for (let rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
    const row = values[rowIndex];
    if (!Array.isArray(row)) continue;

    const isBlankRow = row.every(
      (cell) => cell === undefined || cell === null || String(cell).trim() === ''
    );
    if (isBlankRow) continue;

    const entry = {};
    headers.forEach((header, colIndex) => {
      if (!header) return;
      const rawValue = row[colIndex];
      entry[header] = rawValue === undefined || rawValue === null ? '' : String(rawValue);
    });

    objects.push(entry);
  }

  return objects;
}

export function getCachedSheetTab(tabName) {
  return tabDataCache.get(tabName);
}

export function clearSheetCache(tabName) {
  if (tabName) {
    tabDataCache.delete(tabName);
    inFlightRequests.delete(tabName);
  } else {
    tabDataCache.clear();
    inFlightRequests.clear();
  }
}

/**
 * Fetches any tab by name from the configured Google Sheet and returns row objects.
 * Caches resolved data and deduplicates concurrent requests per tab for the visit.
 */
export async function fetchSheetTab(tabName, { forceRefresh = false } = {}) {
  if (!forceRefresh && tabDataCache.has(tabName)) {
    return tabDataCache.get(tabName);
  }

  if (!forceRefresh && inFlightRequests.has(tabName)) {
    return inFlightRequests.get(tabName);
  }

  const requestPromise = (async () => {
    const { apiKey, sheetId } = getSheetsConfig();
    const candidates = [tabName, ...(TAB_FALLBACK_NAMES[tabName] || [])];
    let lastError = null;

    for (const candidateName of candidates) {
      const range = formatSheetRange(candidateName);
      const url = `${SHEETS_API_BASE}/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}&majorDimension=ROWS`;

      const response = await fetch(url);
      if (response.ok) {
        const payload = await response.json();
        const parsedRows = rowsToObjects(payload.values);
        tabDataCache.set(tabName, parsedRows);
        return parsedRows;
      }

      let apiMessage = `Failed to fetch "${candidateName}" (${response.status})`;
      try {
        const errorBody = await response.json();
        if (errorBody?.error?.message) {
          apiMessage = errorBody.error.message;
        }
      } catch {
        // Ignore JSON parse failures on non-JSON error responses
      }
      lastError = new Error(apiMessage);
      // Only retry alternate tab casing/spacing on 400 range parse errors
      if (response.status !== 400) {
        throw lastError;
      }
    }

    throw lastError || new Error(`Failed to fetch "${tabName}"`);
  })();

  inFlightRequests.set(tabName, requestPromise);

  try {
    return await requestPromise;
  } finally {
    inFlightRequests.delete(tabName);
  }
}
