import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchSheetTab, getCachedSheetTab } from '../services/sheets';

/**
 * React hook for reading a Google Sheets tab with per-visit caching,
 * loading/error states, and manual refetch support.
 */
export function useSheetTab(tabName) {
  const cached = getCachedSheetTab(tabName);
  const [data, setData] = useState(() => cached ?? []);
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadTab = useCallback(
    async ({ forceRefresh = false } = {}) => {
      if (!forceRefresh) {
        const existing = getCachedSheetTab(tabName);
        if (existing) {
          if (isMountedRef.current) {
            setData(existing);
            setLoading(false);
            setError(null);
          }
          return existing;
        }
      }

      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }

      try {
        const rows = await fetchSheetTab(tabName, { forceRefresh });
        if (isMountedRef.current) {
          setData(rows);
          setLoading(false);
        }
        return rows;
      } catch (err) {
        if (isMountedRef.current) {
          setError(err instanceof Error ? err : new Error('Failed to load sheet tab.'));
          setLoading(false);
        }
        return null;
      }
    },
    [tabName]
  );

  useEffect(() => {
    const existing = getCachedSheetTab(tabName);
    if (existing) {
      setData(existing);
      setLoading(false);
      setError(null);
      return;
    }

    loadTab({ forceRefresh: false });
  }, [tabName, loadTab]);

  const refetch = useCallback(() => loadTab({ forceRefresh: true }), [loadTab]);

  return { data, loading, error, refetch };
}
