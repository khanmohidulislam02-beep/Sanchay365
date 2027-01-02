import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Cloud,
  Home,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { AppLockScreen } from './components/AppLockScreen';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { DayEditModal } from './components/DayEditModal';
import { DaysListModal } from './components/DaysListModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GridView } from './components/GridView';
import { InsightsView } from './components/InsightsView';
import { LanguageEditorModal } from './components/LanguageEditorModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuickPayModal } from './components/QuickPayModal';
import { SettingsView } from './components/SettingsView';
import { useHistoryNav } from './hooks/useHistoryNav';
import {
  LOCKED_ENGLISH_LANGUAGE,
  TranslationKey,
  formatCurrency,
  formatDigits,
  translate,
} from './i18n/translations';
import {
  auth,
  batchUploadEntries,
  clearAllUserEntries,
  deleteUserLanguage,
  fetchUserEntries,
  fetchUserLanguages,
  fetchUserProfile,
  saveUserEntry,
  saveUserLanguage,
  saveUserProfile,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  AppLockConfig,
  loadAppLockConfig,
  saveAppLockConfig,
} from './lib/appLock';
import {
  computeSavingsStats,
  getDayDate,
  getDayTarget,
  getTodayISO,
} from './lib/savings';
import {
  ensureLockedEnglish,
  exportAsCSV,
  exportAsJSON,
  loadLocalEntries,
  loadLocalLanguages,
  loadLocalSettings,
  parseImportedCSV,
  parseImportedJSON,
  saveLocalEntries,
  saveLocalLanguages,
  saveLocalSettings,
} from './lib/storage';
import {
  AppTab,
  EntriesMap,
  LanguageConfig,
  SavingsEntry,
  UserSettings,
} from './types';

function AppShell() {
  const [settings, setSettings] = useState<UserSettings>(() => loadLocalSettings());
  const [entries, setEntries] = useState<EntriesMap>(() => loadLocalEntries());
  const [languages, setLanguages] = useState<LanguageConfig[]>(() => loadLocalLanguages());
  const [appLock, setAppLock] = useState<AppLockConfig>(() => loadAppLockConfig());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !loadAppLockConfig().enabled);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const profileSaveTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  const {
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
  } = useHistoryNav();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const handleUpdateAppLock = useCallback((next: AppLockConfig) => {
    setAppLock(next);
    saveAppLockConfig(next);
    if (!next.enabled) {
      setIsUnlocked(true);
    }
  }, []);

  // Resolve active language (always safely falls back to locked English)
  const activeLanguage = useMemo(() => {
    return (
      languages.find((l) => l.id === settings.activeLanguageId) ??
      LOCKED_ENGLISH_LANGUAGE
    );
  }, [languages, settings.activeLanguageId]);

  const t = useCallback(
    (key: TranslationKey) => translate(key, activeLanguage),
    [activeLanguage]
  );

  // Sync theme, language script, and reading direction on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = activeLanguage.code || 'en';
    root.dir = activeLanguage.direction || 'ltr';
    root.dataset.script = activeLanguage.baseLocale === 'bn' ? 'bn' : 'en';
  }, [settings.theme, activeLanguage]);

  // Persist local cache whenever state changes
  useEffect(() => {
    saveLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveLocalEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveLocalLanguages(languages);
  }, [languages]);

  // Startup Firestore connectivity test
  useEffect(() => {
    void testConnection();
  }, []);

  // Firebase Auth listener & initial cloud hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) return;

      setSyncing(true);
      try {
        const [remoteProfile, remoteEntries, remoteLangs] = await Promise.all([
          fetchUserProfile(nextUser.uid),
          fetchUserEntries(nextUser.uid),
          fetchUserLanguages(nextUser.uid),
        ]);

        if (remoteProfile) {
          setSettings(remoteProfile);
        } else {
          // First-time cloud user: bootstrap profile with current local settings
          const localS = loadLocalSettings();
          await saveUserProfile(nextUser.uid, localS, true);
        }

        if (Object.keys(remoteEntries).length > 0) {
          setEntries(remoteEntries);
        } else {
          // If cloud is empty and guest had local entries, upload them seamlessly
          const localE = loadLocalEntries();
          if (Object.keys(localE).length > 0) {
            await batchUploadEntries(nextUser.uid, localE);
            showToast('Local savings synced to cloud');
          }
        }

        if (remoteLangs.length > 0) {
          setLanguages(ensureLockedEnglish(remoteLangs));
        } else {
          // Save any local non-English installed languages
          const localL = loadLocalLanguages().filter((l) => l.id !== 'en');
          for (const lang of localL) {
            await saveUserLanguage(nextUser.uid, lang);
          }
        }
      } catch (err) {
        console.error('Failed to sync from cloud:', err);
        showToast('Offline or sync error — showing local data');
      } finally {
        setSyncing(false);
      }
    });

    return () => unsub();
  }, [showToast]);

  // Debounced cloud save for profile/settings updates
  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        if (authReady && user) {
          if (profileSaveTimer.current) window.clearTimeout(profileSaveTimer.current);
          profileSaveTimer.current = window.setTimeout(() => {
            void saveUserProfile(user.uid, next).catch((e) =>
              console.error('Profile save failed:', e)
            );
          }, 800);
        }
        return next;
      });
    },
    [authReady, user]
  );

  // Save/update a single day entry
  const handleSaveEntry = useCallback(
    (entry: SavingsEntry) => {
      setEntries((prev) => ({
        ...prev,
        [entry.day]: entry,
      }));
      if (authReady && user) {
        void saveUserEntry(user.uid, entry).catch((e) =>
          console.error('Entry save failed:', e)
        );
      }
    },
    [authReady, user]
  );

  // Pay a day directly from the Home Quick Pay modal (prevents double-paying)
  const handleQuickPayDay = useCallback(
    (entry: SavingsEntry) => {
      if (entries[entry.day]?.saved) {
        showToast(t('quickPayAlreadyPaid'));
        return;
      }
      handleSaveEntry(entry);
      showToast(
        `${t('day')} ${formatDigits(entry.day, settings.numeralSystem)} ${t('markedSaved')} · ${formatCurrency(
          entry.amount,
          settings.currencyCode,
          settings.numeralSystem
        )}`
      );
    },
    [entries, handleSaveEntry, showToast, settings.currencyCode, settings.numeralSystem, t]
  );

  // Language CRUD (English is permanently locked and cannot be edited or deleted)
  const handleSaveLanguage = useCallback(
    (lang: LanguageConfig) => {
      if (lang.id === 'en') return;
      setLanguages((prev) => {
        const exists = prev.some((l) => l.id === lang.id);
        const updated = exists
          ? prev.map((l) => (l.id === lang.id ? lang : l))
          : [...prev, lang];
        return ensureLockedEnglish(updated);
      });
      if (authReady && user) {
        void saveUserLanguage(user.uid, lang).catch((e) =>
          console.error('Language save failed:', e)
        );
      }
      showToast(`${t('save')} · ${lang.nativeName}`);
    },
    [authReady, user, showToast, t]
  );

  const handleDeleteLanguage = useCallback(
    (langId: string) => {
      if (langId === 'en') {
        showToast(t('cannotDeleteLocked'));
        return;
      }
      setLanguages((prev) => ensureLockedEnglish(prev.filter((l) => l.id !== langId)));
      if (settings.activeLanguageId === langId) {
        updateSettings({ activeLanguageId: 'en' });
      }
      if (authReady && user) {
        void deleteUserLanguage(user.uid, langId).catch((e) =>
          console.error('Language delete failed:', e)
        );
      }
      showToast(t('delete'));
    },
    [authReady, user, settings.activeLanguageId, updateSettings, showToast, t]
  );

  const handleSelectLanguage = useCallback(
    (langId: string) => {
      updateSettings({ activeLanguageId: langId });
    },
    [updateSettings]
  );

  // Auth actions
  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in failed:', err);
      showToast('Sign-in cancelled or blocked');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutUser();
      showToast(t('signOut'));
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  }, [showToast, t]);

  const handleSyncLocalToCloud = useCallback(async () => {
    if (!user) return;
    setSyncing(true);
    try {
      await saveUserProfile(user.uid, settings);
      await batchUploadEntries(user.uid, entries);
      for (const lang of languages) {
        if (lang.id !== 'en') {
          await saveUserLanguage(user.uid, lang);
        }
      }
      showToast(t('syncedAccount'));
    } catch (err) {
      console.error('Manual sync failed:', err);
      showToast('Sync failed — try again');
    } finally {
      setSyncing(false);
    }
  }, [user, settings, entries, languages, showToast, t]);

  const handleResetAll = useCallback(async () => {
    setEntries({});
    updateSettings({ startDate: getTodayISO() });
    if (authReady && user) {
      try {
        await clearAllUserEntries(user.uid);
      } catch (err) {
        console.error('Failed to reset cloud entries:', err);
      }
    }
    closeResetModal();
    showToast(t('resetAll'));
  }, [authReady, user, updateSettings, closeResetModal, showToast, t]);

  const handleImportCsv = useCallback(
    async (file: File) => {
      if (file.size > 5 * 1024 * 1024) {
        showToast(t('importFailed'));
        return;
      }
      setSyncing(true);
      try {
        const text = await file.text();
        const parsed = parseImportedCSV(text);
        setEntries((prev) => ({ ...prev, ...parsed.entries }));
        if (authReady && user && parsed.entryCount > 0) {
          await batchUploadEntries(user.uid, parsed.entries);
        }
        showToast(
          `${t('importSuccess')} · ${formatDigits(parsed.savedCount, settings.numeralSystem)} ${t('days')}`
        );
      } catch (err) {
        console.error('CSV import failed:', err);
        showToast(t('importFailed'));
      } finally {
        setSyncing(false);
      }
    },
    [authReady, user, settings.numeralSystem, showToast, t]
  );

  const handleImportJson = useCallback(
    async (file: File) => {
      if (file.size > 5 * 1024 * 1024) {
        showToast(t('importFailed'));
        return;
      }
      setSyncing(true);
      try {
        const text = await file.text();
        const parsed = parseImportedJSON(text);
        let mergedSettings = settings;
        if (parsed.settings) {
          mergedSettings = { ...settings, ...parsed.settings };
          setSettings(mergedSettings);
        }
        if (parsed.languages) {
          setLanguages(ensureLockedEnglish(parsed.languages));
        }
        if (parsed.entryCount > 0) {
          setEntries((prev) => ({ ...prev, ...parsed.entries }));
        }
        if (authReady && user) {
          if (parsed.settings) {
            await saveUserProfile(user.uid, mergedSettings);
          }
          if (parsed.languages) {
            for (const lang of parsed.languages) {
              if (lang.id !== 'en') {
                await saveUserLanguage(user.uid, lang);
              }
            }
          }
          if (parsed.entryCount > 0) {
            await batchUploadEntries(user.uid, parsed.entries);
          }
        }
        showToast(
          `${t('importSuccess')} · ${formatDigits(parsed.savedCount, settings.numeralSystem)} ${t('days')}`
        );
      } catch (err) {
        console.error('JSON import failed:', err);
        showToast(t('importFailed'));
      } finally {
        setSyncing(false);
      }
    },
    [authReady, user, settings, showToast, t]
  );

  // Derived analytics
  const stats = useMemo(
    () => computeSavingsStats(entries, settings, activeLanguage.baseLocale, settings.numeralSystem),
    [entries, settings, activeLanguage.baseLocale]
  );

  const localEntryCount = useMemo(
    () => Object.values(entries).filter((e) => e.saved).length,
    [entries]
  );

  const editingLang = useMemo(() => {
    const mode = nav.langModalMode;
    if (!mode.open || !mode.editingId) return null;
    return languages.find((l) => l.id === mode.editingId) ?? null;
  }, [nav.langModalMode, languages]);

  const pageTitle = useMemo(() => {
    if (nav.tab === 'grid') return t('navGrid');
    if (nav.tab === 'insights') return t('navInsights');
    if (nav.tab === 'settings') {
      if (nav.settingsSubView === 'plan') return t('settingsPlan');
      if (nav.settingsSubView === 'language') return t('settingsLanguage');
      if (nav.settingsSubView === 'data') return t('settingsData');
      if (nav.settingsSubView === 'security') return t('settingsSecurity');
      return t('navSettings');
    }
    return t('appName');
  }, [nav.tab, nav.settingsSubView, t]);

  const navItems: { key: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'home', label: t('navHome'), icon: Home },
    { key: 'grid', label: t('navGrid'), icon: CalendarDays },
    { key: 'insights', label: t('navInsights'), icon: BarChart3 },
    { key: 'settings', label: t('navSettings'), icon: Settings },
  ];

  if (appLock.enabled && !isUnlocked) {
    return (
      <AppLockScreen
        config={appLock}
        t={t}
        onUnlock={() => setIsUnlocked(true)}
        onUpdateConfig={handleUpdateAppLock}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6F8F7] text-[#111C19] dark:bg-[#0B1110] dark:text-[#ECF2F0]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-[#101715] border-r border-[#E1E7E4] dark:border-[#1E2B27] z-30">
        <div className="px-6 h-16 flex items-center border-b border-[#EAEFEC] dark:border-[#1E2B27]">
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="text-lg font-semibold tracking-tight text-[#0D7A5F] dark:text-[#2CC49B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('appName')}
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = nav.tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateTab(item.key)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0D7A5F]/10 text-[#0D7A5F] dark:bg-[#2CC49B]/14 dark:text-[#2CC49B]'
                    : 'text-[#4C5E58] dark:text-[#96AAA3] hover:bg-[#F2F6F4] dark:hover:bg-[#17211E] hover:text-[#111C19] dark:hover:text-[#ECF2F0]'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Footer inside Sidebar */}
        <div className="p-4 border-t border-[#EAEFEC] dark:border-[#1E2B27] space-y-2">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F0F4F2] dark:bg-[#17211E]">
            <button
              type="button"
              onClick={() => updateSettings({ numeralSystem: 'en' })}
              className={`min-h-[34px] rounded-lg text-xs font-medium num transition-colors cursor-pointer ${
                settings.numeralSystem === 'en'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              0–9
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ numeralSystem: 'bn' })}
              className={`min-h-[34px] rounded-lg text-xs font-medium num transition-colors cursor-pointer ${
                settings.numeralSystem === 'bn'
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              ০–৯
            </button>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
            className="w-full min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#4C5E58] dark:text-[#96AAA3] hover:bg-[#F2F6F4] dark:hover:bg-[#17211E] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>{settings.theme === 'dark' ? t('darkMode') : t('lightMode')}</span>
            {settings.theme === 'dark' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsSubView('data')}
            className="w-full min-h-[38px] px-3 rounded-xl text-xs text-[#556660] dark:text-[#8FA39C] hover:bg-[#F2F6F4] dark:hover:bg-[#17211E] flex items-center gap-2 transition-colors truncate cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{user ? user.displayName || user.email || t('syncedAccount') : t('signInGoogle')}</span>
          </button>

          <PWAInstallButton label="Install App" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Compact Sticky Top Bar (52px mobile, 64px desktop) */}
        <header className="sticky top-0 z-20 h-[52px] lg:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-[#F6F8F7]/90 dark:bg-[#0B1110]/90 backdrop-blur-md border-b border-[#E1E7E4] dark:border-[#1E2B27]">
          <div className="flex items-center gap-2 min-w-0">
            {canGoBack && (
              <button
                type="button"
                onClick={goBack}
                aria-label={t('back')}
                className="min-h-[40px] min-w-[40px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#2B3B36] dark:text-[#CBD8D3] hover:bg-[#E7EEEC] dark:hover:bg-[#1A2522] transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-base lg:text-lg font-semibold tracking-tight text-[#111C19] dark:text-[#ECF2F0] truncate whitespace-nowrap">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Compact PWA Install button (auto-hides once installed) */}
            <PWAInstallButton compact label="Install App" />

            {/* Mobile quick theme toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              aria-label={settings.theme === 'dark' ? t('lightMode') : t('darkMode')}
              className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E7EEEC] dark:hover:bg-[#1A2522] transition-colors cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Primary header CTA: Quick jump to today's entry when not editing */}
            <button
              type="button"
              onClick={() => openDayEditor(stats.todayDay)}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('today')}
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-7 pb-20 lg:pb-10">
          {nav.tab === 'home' && (
            <DashboardView
              stats={stats}
              entries={entries}
              settings={settings}
              locale={activeLanguage.baseLocale}
              t={t}
              onOpenQuickPay={openQuickPay}
              onOpenDaysPopup={openDaysPopup}
              onEditDay={openDayEditor}
            />
          )}

          {nav.tab === 'grid' && (
            <GridView
              entries={entries}
              settings={settings}
              todayDay={stats.todayDay}
              monthFilter={nav.monthFilter}
              statusFilter={nav.statusFilter}
              searchQuery={nav.searchQuery}
              locale={activeLanguage.baseLocale}
              t={t}
              onMonthChange={setMonthFilter}
              onStatusChange={setStatusFilter}
              onSearchChange={setSearchQuery}
              onClearFilters={clearGridFilters}
              onSelectDay={openDayEditor}
            />
          )}

          {nav.tab === 'insights' && (
            <InsightsView stats={stats} settings={settings} t={t} />
          )}

          {nav.tab === 'settings' && (
            <SettingsView
              subView={nav.settingsSubView}
              settings={settings}
              languages={languages}
              activeLanguage={activeLanguage}
              user={user}
              syncing={syncing}
              localEntryCount={localEntryCount}
              t={t}
              onChangeSubView={setSettingsSubView}
              onUpdateSettings={updateSettings}
              onSelectLanguage={handleSelectLanguage}
              onOpenAddLanguage={() => openLangModal(null)}
              onOpenEditLanguage={(id) => openLangModal(id)}
              onDeleteLanguage={handleDeleteLanguage}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onSyncLocalToCloud={handleSyncLocalToCloud}
              onExportCsv={() =>
                exportAsCSV(
                  settings,
                  entries,
                  (d) => getDayTarget(d, settings),
                  (d) => getDayDate(settings.startDate, d).toISOString().slice(0, 10)
                )
              }
              onExportJson={() => exportAsJSON(settings, entries, languages)}
              onImportCsv={handleImportCsv}
              onImportJson={handleImportJson}
              onOpenReset={openResetModal}
              appLock={appLock}
              onUpdateAppLock={handleUpdateAppLock}
              onLockNow={() => setIsUnlocked(false)}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (60px height — combined with 52px top bar = 112px <= 15% cap) */}
      <nav
        aria-label="Primary Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[60px] pb-safe bg-white/95 dark:bg-[#101715]/95 backdrop-blur-md border-t border-[#E1E7E4] dark:border-[#1E2B27] grid grid-cols-4"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = nav.tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigateTab(item.key)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[#0D7A5F] dark:text-[#2CC49B]'
                  : 'text-[#5C6E67] dark:text-[#869B94]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium leading-tight whitespace-nowrap truncate max-w-[90%]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Sheets (all wired to Browser History API back navigation) */}
      <DaysListModal
        mode={nav.daysPopupMode}
        entries={entries}
        settings={settings}
        locale={activeLanguage.baseLocale}
        t={t}
        onSelectDay={openDayEditor}
        onClose={closeDaysPopup}
      />

      <QuickPayModal
        open={nav.quickPayOpen}
        entries={entries}
        settings={settings}
        locale={activeLanguage.baseLocale}
        t={t}
        onPayDay={handleQuickPayDay}
        onClose={closeQuickPay}
      />

      <DayEditModal
        day={nav.editingDay}
        todayDay={stats.todayDay}
        entries={entries}
        settings={settings}
        locale={activeLanguage.baseLocale}
        t={t}
        onSave={handleSaveEntry}
        onClose={closeDayEditor}
      />

      <LanguageEditorModal
        open={nav.langModalMode.open}
        editingLang={editingLang}
        existingIds={languages.map((l) => l.id)}
        t={t}
        onSave={handleSaveLanguage}
        onClose={closeLangModal}
      />

      <ConfirmModal
        open={nav.resetModalOpen}
        title={t('resetConfirmTitle')}
        description={t('resetConfirmBody')}
        confirmLabel={t('reset')}
        cancelLabel={t('cancel')}
        destructive
        onConfirm={handleResetAll}
        onCancel={closeResetModal}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#111C19] dark:bg-[#ECF2F0] text-white dark:text-[#0B1110] text-xs font-medium shadow-lg whitespace-nowrap pointer-events-none"
        >
          {toast}
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
