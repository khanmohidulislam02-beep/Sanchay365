import { useCallback, useEffect, useRef, useState } from 'react';
import { AppTab, GridStatusFilter, NavState, SettingsSubView } from '../types';

export const INITIAL_NAV_STATE: NavState = {
  tab: 'home',
  monthFilter: 0,
  statusFilter: 'remaining',
  searchQuery: '',
  settingsSubView: 'main',
  editingDay: null,
  quickPayOpen: false,
  daysPopupMode: null,
  langModalMode: { open: false },
  resetModalOpen: false,
};

function isSameNav(a: NavState, b: NavState): boolean {
  return (
    a.tab === b.tab &&
    a.monthFilter === b.monthFilter &&
    a.statusFilter === b.statusFilter &&
    a.searchQuery === b.searchQuery &&
    a.settingsSubView === b.settingsSubView &&
    a.editingDay === b.editingDay &&
    a.quickPayOpen === b.quickPayOpen &&
    a.daysPopupMode === b.daysPopupMode &&
    a.langModalMode.open === b.langModalMode.open &&
    (a.langModalMode.open && b.langModalMode.open
      ? a.langModalMode.editingId === b.langModalMode.editingId
      : true) &&
    a.resetModalOpen === b.resetModalOpen
  );
}

export function isAtRootHome(nav: NavState): boolean {
  return isSameNav(nav, INITIAL_NAV_STATE);
}

interface HistoryPayload {
  __sanchay365Nav: NavState;
  depth: number;
}

/**
 * Manages Browser History API stack so pressing browser Back or app Back
 * always steps cleanly backward through:
 * Modals -> Day Edit Sheet -> Sub-views -> Grid Filters -> Previous Tab -> Home.
 */
export function useHistoryNav() {
  const [nav, setNav] = useState<NavState>(INITIAL_NAV_STATE);
  const depthRef = useRef<number>(0);

  // Initialize root history entry once on mount
  useEffect(() => {
    const current = window.history.state as Partial<HistoryPayload> | null;
    if (!current || !current.__sanchay365Nav) {
      const payload: HistoryPayload = {
        __sanchay365Nav: INITIAL_NAV_STATE,
        depth: 0,
      };
      window.history.replaceState(payload, '');
      depthRef.current = 0;
    } else {
      setNav(current.__sanchay365Nav);
      depthRef.current = typeof current.depth === 'number' ? current.depth : 0;
    }

    const handlePopState = (event: PopStateEvent) => {
      const payload = event.state as Partial<HistoryPayload> | null;
      if (payload && payload.__sanchay365Nav) {
        setNav(payload.__sanchay365Nav);
        depthRef.current = typeof payload.depth === 'number' ? payload.depth : 0;
      } else {
        setNav(INITIAL_NAV_STATE);
        depthRef.current = 0;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const pushNav = useCallback((updater: (prev: NavState) => NavState) => {
    setNav((prev) => {
      const next = updater(prev);
      if (isSameNav(prev, next)) return prev;
      const nextDepth = depthRef.current + 1;
      depthRef.current = nextDepth;
      const payload: HistoryPayload = {
        __sanchay365Nav: next,
        depth: nextDepth,
      };
      window.history.pushState(payload, '');
      return next;
    });
  }, []);

  const replaceNav = useCallback((updater: (prev: NavState) => NavState) => {
    setNav((prev) => {
      const next = updater(prev);
      const payload: HistoryPayload = {
        __sanchay365Nav: next,
        depth: depthRef.current,
      };
      window.history.replaceState(payload, '');
      return next;
    });
  }, []);

  const stepBackFallback = useCallback((prev: NavState): NavState => {
    if (prev.resetModalOpen) return { ...prev, resetModalOpen: false };
    if (prev.langModalMode.open) return { ...prev, langModalMode: { open: false } };
    if (prev.quickPayOpen) return { ...prev, quickPayOpen: false };
    if (prev.editingDay !== null) return { ...prev, editingDay: null };
    if (prev.daysPopupMode !== null) return { ...prev, daysPopupMode: null };
    if (prev.tab === 'settings' && prev.settingsSubView !== 'main') {
      return { ...prev, settingsSubView: 'main' };
    }
    if (prev.tab === 'grid') {
      if (prev.searchQuery.trim().length > 0) return { ...prev, searchQuery: '' };
      if (prev.statusFilter !== 'remaining') return { ...prev, statusFilter: 'remaining' };
      if (prev.monthFilter !== 0) return { ...prev, monthFilter: 0 };
    }
    if (prev.tab !== 'home') {
      return { ...INITIAL_NAV_STATE, tab: 'home' };
    }
    return INITIAL_NAV_STATE;
  }, []);

  const goBack = useCallback(() => {
    if (depthRef.current > 0) {
      window.history.back();
    } else {
      setNav((prev) => {
        const next = stepBackFallback(prev);
        const payload: HistoryPayload = {
          __sanchay365Nav: next,
          depth: 0,
        };
        window.history.replaceState(payload, '');
        return next;
      });
    }
  }, [stepBackFallback]);

  const navigateTab = useCallback(
    (tab: AppTab) => {
      pushNav((prev) => ({
        ...prev,
        tab,
        editingDay: null,
        quickPayOpen: false,
        daysPopupMode: null,
        langModalMode: { open: false },
        resetModalOpen: false,
        settingsSubView: tab === 'settings' ? 'main' : prev.settingsSubView,
      }));
    },
    [pushNav]
  );

  const setMonthFilter = useCallback(
    (monthFilter: number) => {
      pushNav((prev) => ({ ...prev, monthFilter }));
    },
    [pushNav]
  );

  const setStatusFilter = useCallback(
    (statusFilter: GridStatusFilter) => {
      pushNav((prev) => ({ ...prev, statusFilter }));
    },
    [pushNav]
  );

  const setSearchQuery = useCallback(
    (query: string) => {
      // Replace history entry while typing so backspace/back doesn't step per keystroke
      replaceNav((prev) => ({ ...prev, searchQuery: query }));
    },
    [replaceNav]
  );

  const clearGridFilters = useCallback(() => {
    pushNav((prev) => ({
      ...prev,
      monthFilter: 0,
      statusFilter: 'remaining',
      searchQuery: '',
    }));
  }, [pushNav]);

  const setSettingsSubView = useCallback(
    (subView: SettingsSubView) => {
      pushNav((prev) => ({ ...prev, tab: 'settings', settingsSubView: subView }));
    },
    [pushNav]
  );

  const openDayEditor = useCallback(
    (day: number) => {
      pushNav((prev) => ({ ...prev, editingDay: day }));
    },
    [pushNav]
  );

  const closeDayEditor = useCallback(() => {
    goBack();
  }, [goBack]);

  const openQuickPay = useCallback(() => {
    pushNav((prev) => ({ ...prev, quickPayOpen: true }));
  }, [pushNav]);

  const closeQuickPay = useCallback(() => {
    goBack();
  }, [goBack]);

  const openDaysPopup = useCallback(
    (mode: 'saved' | 'remaining') => {
      pushNav((prev) => ({ ...prev, daysPopupMode: mode }));
    },
    [pushNav]
  );

  const closeDaysPopup = useCallback(() => {
    goBack();
  }, [goBack]);

  const openLangModal = useCallback(
    (editingId: string | null) => {
      pushNav((prev) => ({
        ...prev,
        langModalMode: { open: true, editingId },
      }));
    },
    [pushNav]
  );

  const closeLangModal = useCallback(() => {
    goBack();
  }, [goBack]);

  const openResetModal = useCallback(() => {
    pushNav((prev) => ({ ...prev, resetModalOpen: true }));
  }, [pushNav]);

  const closeResetModal = useCallback(() => {
    goBack();
  }, [goBack]);

  const canGoBack = !isAtRootHome(nav);

  return {
    nav,
    canGoBack,
    goBack,
    navigateTab,
    setMonthFilter,
    setStatusFilter,
    setSearchQuery,
    clearGridFilters,
    setSettingsSubView,
    openDayEditor,
    closeDayEditor,
    openQuickPay,
    closeQuickPay,
    openDaysPopup,
    closeDaysPopup,
    openLangModal,
    closeLangModal,
    openResetModal,
    closeResetModal,
  };
}
