import { BaseLocale, CurrencyCode, LanguageConfig, NumeralSystem, getCurrencySymbol } from '../types';

export type TranslationKey =
  | 'appName'
  | 'navHome'
  | 'navGrid'
  | 'navInsights'
  | 'navSettings'
  | 'back'
  | 'save'
  | 'cancel'
  | 'close'
  | 'delete'
  | 'edit'
  | 'add'
  | 'reset'
  | 'confirm'
  | 'searchPlaceholder'
  | 'totalSaved'
  | 'targetGoal'
  | 'remaining'
  | 'streak'
  | 'bestStreak'
  | 'days'
  | 'daysCompleted'
  | 'day'
  | 'today'
  | 'todaySavings'
  | 'targetAmount'
  | 'savedAmount'
  | 'markSaved'
  | 'markedSaved'
  | 'undoSaved'
  | 'editEntry'
  | 'addNote'
  | 'notePlaceholder'
  | 'quickPresets'
  | 'half'
  | 'double'
  | 'clear'
  | 'recentDays'
  | 'viewAllDays'
  | 'currentPlan'
  | 'changePlan'
  | 'progressiveMode'
  | 'fixedMode'
  | 'progressiveDesc'
  | 'fixedDesc'
  | 'baseMultiplier'
  | 'dailyAmount'
  | 'currency'
  | 'startDate'
  | 'planPreview'
  | 'filterAll'
  | 'filterSaved'
  | 'filterRemaining'
  | 'filterToday'
  | 'allMonths'
  | 'noDaysMatch'
  | 'clearFilters'
  | 'cumulativeTitle'
  | 'cumulativeSubtitle'
  | 'actual'
  | 'planned'
  | 'monthlyTitle'
  | 'monthlySubtitle'
  | 'milestones'
  | 'avgDeposit'
  | 'projectedTotal'
  | 'aheadBy'
  | 'behindBy'
  | 'onTrack'
  | 'settingsPlan'
  | 'settingsPlanDesc'
  | 'settingsLanguage'
  | 'settingsLanguageDesc'
  | 'settingsNumerals'
  | 'settingsNumeralsDesc'
  | 'settingsTheme'
  | 'lightMode'
  | 'darkMode'
  | 'settingsData'
  | 'settingsDataDesc'
  | 'defaultLocked'
  | 'activeLanguage'
  | 'installedLanguages'
  | 'addLanguage'
  | 'addPresetLanguage'
  | 'createCustomLanguage'
  | 'languageName'
  | 'nativeName'
  | 'languageCode'
  | 'textDirection'
  | 'baseDictionary'
  | 'customLabels'
  | 'customLabelsHint'
  | 'cannotDeleteLocked'
  | 'numeralEnglish'
  | 'numeralBengali'
  | 'cloudSync'
  | 'signInGoogle'
  | 'signOut'
  | 'guestMode'
  | 'syncedAccount'
  | 'syncNow'
  | 'syncLocalNotice'
  | 'exportCsv'
  | 'exportJson'
  | 'importCsv'
  | 'importJson'
  | 'importSuccess'
  | 'importFailed'
  | 'importHint'
  | 'resetAll'
  | 'resetConfirmTitle'
  | 'resetConfirmBody'
  | 'msFirstTitle'
  | 'msFirstDesc'
  | 'msWeekTitle'
  | 'msWeekDesc'
  | 'msMonthTitle'
  | 'msMonthDesc'
  | 'msQuarterTitle'
  | 'msQuarterDesc'
  | 'msHundredTitle'
  | 'msHundredDesc'
  | 'msHalfTitle'
  | 'msHalfDesc'
  | 'msThreeQuarterTitle'
  | 'msThreeQuarterDesc'
  | 'msCompleteTitle'
  | 'msCompleteDesc'
  | 'quickPayBar'
  | 'quickPayTitle'
  | 'quickPaySearchPlaceholder'
  | 'quickPayPickDate'
  | 'quickPayAvailable'
  | 'quickPayAlreadyPaid'
  | 'quickPayOutOfRange'
  | 'quickPayPayNow'
  | 'quickPayAllPaid'
  | 'quickPaySelectedLabel'
  | 'tapForBalance'
  | 'balanceTapSetting'
  | 'balanceTapDesc'
  | 'toggleOn'
  | 'toggleOff'
  | 'profileStatusTitle'
  | 'profileStatusDesc'
  | 'profileStatusPlaceholder'
  | 'savedDaysListTitle'
  | 'remainingDaysListTitle'
  | 'noSavedDaysYet'
  | 'tapToEdit'
  | 'missedAlertPrefix'
  | 'missedAlertSuffix'
  | 'missedMoreDays'
  | 'todayUnpaidAlert'
  | 'paidOnLabel'
  | 'installmentLabel'
  | 'slotLabel'
  | 'depositNumberSuffix'
  | 'notPaidSuffix'
  | 'settingsSecurity'
  | 'settingsSecurityDesc'
  | 'lockEnableTitle'
  | 'lockEnableDesc'
  | 'lockUsername'
  | 'lockPassword'
  | 'lockPasswordKeepHint'
  | 'lockRecoveryPhone'
  | 'lockRecoveryPhoneKeepHint'
  | 'lockFingerprintTitle'
  | 'lockFingerprintDesc'
  | 'lockBioUnsupported'
  | 'lockBioFailed'
  | 'lockBioReady'
  | 'lockBioPendingHint'
  | 'lockBioSetupNow'
  | 'lockSaved'
  | 'lockDisabled'
  | 'lockNow'
  | 'lockScreenSubtitle'
  | 'lockRecoverSubtitle'
  | 'lockNewPasswordSubtitle'
  | 'lockUnlockBtn'
  | 'lockUseFingerprint'
  | 'lockForgotPassword'
  | 'lockVerifyBtn'
  | 'lockNewPassword'
  | 'lockInvalidCreds'
  | 'lockRecoveryMismatch'
  | 'lockUsernameRequired'
  | 'lockPasswordShort'
  | 'lockPhoneInvalid'
  | 'lockTooManyAttempts';

export const EDITABLE_TRANSLATION_KEYS: TranslationKey[] = [
  'appName',
  'navHome',
  'navGrid',
  'navInsights',
  'navSettings',
  'totalSaved',
  'targetGoal',
  'remaining',
  'streak',
  'todaySavings',
  'markSaved',
  'markedSaved',
  'filterAll',
  'filterSaved',
  'filterRemaining',
  'filterToday',
  'save',
  'cancel',
];

export const BASE_TRANSLATIONS: Record<BaseLocale, Record<TranslationKey, string>> = {
  en: {
    appName: 'Sanchay 365',
    navHome: 'Home',
    navGrid: '365 Grid',
    navInsights: 'Insights',
    navSettings: 'Settings',
    back: 'Back',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    reset: 'Reset',
    confirm: 'Confirm',
    searchPlaceholder: 'Search day number or note…',
    totalSaved: 'Total Saved',
    targetGoal: 'Target Goal',
    remaining: 'Remaining',
    streak: 'Current Streak',
    bestStreak: 'Best Streak',
    days: 'days',
    daysCompleted: 'Days Saved',
    day: 'Day',
    today: 'Today',
    todaySavings: "Today's Saving",
    targetAmount: 'Target',
    savedAmount: 'Deposited Amount',
    markSaved: 'Mark Saved',
    markedSaved: 'Saved',
    undoSaved: 'Mark Pending',
    editEntry: 'Edit Entry',
    addNote: 'Note',
    notePlaceholder: 'e.g., Skipped takeout, bonus cash…',
    quickPresets: 'Quick amounts',
    half: 'Half',
    double: '2x Target',
    clear: 'Clear',
    recentDays: 'Around Today',
    viewAllDays: 'Open 365 Grid',
    currentPlan: 'Active Plan',
    changePlan: 'Edit Plan',
    progressiveMode: 'Progressive',
    fixedMode: 'Fixed Daily',
    progressiveDesc: 'Multiplies your base amount by the day number (Base × Day).',
    fixedDesc: 'Saves the exact same amount every single day of the year.',
    baseMultiplier: 'Base amount (per day step)',
    dailyAmount: 'Daily fixed amount',
    currency: 'Currency',
    startDate: 'Challenge Start Date',
    planPreview: 'Plan Preview',
    filterAll: 'All',
    filterSaved: 'Saved',
    filterRemaining: 'Remaining',
    filterToday: 'Today',
    allMonths: 'All Months',
    noDaysMatch: 'No days match your current filter or search.',
    clearFilters: 'Clear filters',
    cumulativeTitle: 'Cumulative Savings',
    cumulativeSubtitle: 'Actual progress compared against your 365-day target curve.',
    actual: 'Actual',
    planned: 'Planned',
    monthlyTitle: 'Monthly Breakdown',
    monthlySubtitle: 'Saved versus remaining target for each month.',
    milestones: 'Milestones',
    avgDeposit: 'Avg per saved day',
    projectedTotal: 'Projected Year Total',
    aheadBy: 'Ahead by',
    behindBy: 'Behind by',
    onTrack: 'Right on pace',
    settingsPlan: 'Savings Plan & Currency',
    settingsPlanDesc: 'Progressive or fixed daily targets, start date, currency',
    settingsLanguage: 'Language',
    settingsLanguageDesc: 'English is default & locked; add or edit other languages',
    settingsNumerals: 'Numeral Style',
    settingsNumeralsDesc: 'Switch digits independently of UI language',
    settingsTheme: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',
    settingsData: 'Cloud Sync & Backup',
    settingsDataDesc: 'Google sign-in sync, export CSV/JSON, reset progress',
    defaultLocked: 'Default · Locked',
    activeLanguage: 'Active',
    installedLanguages: 'Installed Languages',
    addLanguage: 'Add Language',
    addPresetLanguage: 'Quick Add Preset',
    createCustomLanguage: 'Create Custom Language',
    languageName: 'Display Name',
    nativeName: 'Native Name',
    languageCode: 'Code',
    textDirection: 'Text Direction',
    baseDictionary: 'Base Dictionary',
    customLabels: 'Custom Label Overrides',
    customLabelsHint: 'Optionally customize key words shown in the interface.',
    cannotDeleteLocked: 'English is permanently locked and cannot be deleted.',
    numeralEnglish: 'English (0–9)',
    numeralBengali: 'বাংলা (০–৯)',
    cloudSync: 'Cloud Sync',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    guestMode: 'Saved locally on this device',
    syncedAccount: 'Synced to cloud',
    syncNow: 'Sync local data',
    syncLocalNotice: 'Local entries found. Sync them to your cloud account?',
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
    importCsv: 'Import CSV',
    importJson: 'Import JSON',
    importSuccess: 'Backup imported',
    importFailed: 'Invalid or unsupported backup file.',
    importHint: 'Select a previously exported CSV or JSON file to restore your savings.',
    resetAll: 'Clear All & Start Fresh',
    resetConfirmTitle: 'Clear all records and start fresh?',
    resetConfirmBody: 'This will erase all saved deposits and notes and reset your start date to today so you can begin from Day 1. Your plan type, currency, and languages will stay intact.',
    msFirstTitle: 'First Step',
    msFirstDesc: 'Complete your first day of savings.',
    msWeekTitle: '7-Day Streak',
    msWeekDesc: 'Save for 7 consecutive days.',
    msMonthTitle: '30-Day Habit',
    msMonthDesc: 'Reach a 30-day saving streak.',
    msQuarterTitle: 'Quarter Way',
    msQuarterDesc: 'Reach 25% of your annual target.',
    msHundredTitle: 'Century Club',
    msHundredDesc: 'Mark 100 individual days as saved.',
    msHalfTitle: 'Halfway Mark',
    msHalfDesc: 'Reach 50% of your annual target.',
    msThreeQuarterTitle: 'Final Stretch',
    msThreeQuarterDesc: 'Reach 75% of your annual target.',
    msCompleteTitle: '365 Champion',
    msCompleteDesc: 'Complete all 365 days or 100% of your goal.',
    quickPayBar: 'Deposit Money',
    quickPayTitle: 'Quick Pay a Day',
    quickPaySearchPlaceholder: 'Type day number (1–365)…',
    quickPayPickDate: 'Or pick a date',
    quickPayAvailable: 'Unpaid days available',
    quickPayAlreadyPaid: 'Already paid! This date cannot be selected again.',
    quickPayOutOfRange: 'Please choose a day between 1 and 365.',
    quickPayPayNow: 'Pay Now',
    quickPayAllPaid: 'All 365 days have been paid!',
    quickPaySelectedLabel: 'Selected to pay',
    tapForBalance: 'Tap for Balance',
    balanceTapSetting: 'Home Balance Tap',
    balanceTapDesc: 'Show or hide the balance button and the amount inside the circle',
    toggleOn: 'On',
    toggleOff: 'Off',
    profileStatusTitle: 'Profile Status',
    profileStatusDesc: 'Shown neatly below the circle on the Home page',
    profileStatusPlaceholder: 'Write a short status or goal note…',
    savedDaysListTitle: 'Saved Days',
    remainingDaysListTitle: 'Remaining Days',
    noSavedDaysYet: 'No days saved yet. Tap Deposit Money to start!',
    tapToEdit: 'Tap a day to edit or update',
    missedAlertPrefix: 'Not paid:',
    missedAlertSuffix: '— tap to pay',
    missedMoreDays: 'more',
    todayUnpaidAlert: 'Not paid today:',
    paidOnLabel: 'Paid on',
    installmentLabel: 'Counts as today',
    slotLabel: 'Amount #',
    depositNumberSuffix: 'deposit',
    notPaidSuffix: 'not paid',
    settingsSecurity: 'Lock & Security',
    settingsSecurityDesc: 'App lock with username, password, recovery phone & fingerprint',
    lockEnableTitle: 'Enable App Lock',
    lockEnableDesc: 'Require security verification when opening the app.',
    lockUsername: 'Username',
    lockPassword: 'Password',
    lockPasswordKeepHint: 'Leave blank to keep current password',
    lockRecoveryPhone: 'Recovery Phone Number',
    lockRecoveryPhoneKeepHint: 'Leave blank to keep saved number',
    lockFingerprintTitle: 'Fingerprint & Face Lock',
    lockFingerprintDesc: 'Use device fingerprint or Face ID to unlock faster.',
    lockBioUnsupported: 'Direct browser or installed app is required to activate fingerprint & face lock.',
    lockBioFailed: 'Fingerprint or face setup was cancelled or unavailable here. Try in Chrome or installed app.',
    lockBioReady: 'Fingerprint & Face Lock is active on this device.',
    lockBioPendingHint: 'Enabled — open in Chrome or the installed app to finish biometric setup.',
    lockBioSetupNow: 'Set up now',
    lockSaved: 'Security settings saved',
    lockDisabled: 'App lock turned off',
    lockNow: 'Lock App Now',
    lockScreenSubtitle: 'Enter your username and password to continue.',
    lockRecoverSubtitle: 'Verify your username and recovery phone number.',
    lockNewPasswordSubtitle: 'Create a new password for your app lock.',
    lockUnlockBtn: 'Unlock',
    lockUseFingerprint: 'Unlock with Fingerprint',
    lockForgotPassword: 'Forgot password?',
    lockVerifyBtn: 'Verify & Continue',
    lockNewPassword: 'New Password',
    lockInvalidCreds: 'Incorrect username or password.',
    lockRecoveryMismatch: 'Username or recovery phone number did not match.',
    lockUsernameRequired: 'Username must be at least 2 characters.',
    lockPasswordShort: 'Password must be at least 4 characters.',
    lockPhoneInvalid: 'Enter a valid recovery phone number.',
    lockTooManyAttempts: 'Too many failed attempts. Try again in',
  },
  bn: {
    appName: 'সঞ্চয় ৩৬৫',
    navHome: 'হোম',
    navGrid: '৩৬৫ গ্রিড',
    navInsights: 'ইনসাইটস',
    navSettings: 'সেটিংস',
    back: 'ফিরে যান',
    save: 'সেভ করুন',
    cancel: 'বাতিল',
    close: 'বন্ধ',
    delete: 'মুছুন',
    edit: 'সম্পাদনা',
    add: 'যোগ করুন',
    reset: 'রিসেট',
    confirm: 'নিশ্চিত করুন',
    searchPlaceholder: 'দিন নম্বর বা নোট খুঁজুন…',
    totalSaved: 'মোট সঞ্চয়',
    targetGoal: 'লক্ষ্যমাত্রা',
    remaining: 'বাকি টাকা',
    streak: 'চলতি স্ট্রিক',
    bestStreak: 'সর্বোচ্চ স্ট্রিক',
    days: 'দিন',
    daysCompleted: 'সম্পন্ন দিন',
    day: 'দিন',
    today: 'আজ',
    todaySavings: 'আজকের সঞ্চয়',
    targetAmount: 'লক্ষ্য',
    savedAmount: 'জমার পরিমাণ',
    markSaved: 'জমা হিসেবে মার্ক করুন',
    markedSaved: 'জমা হয়েছে',
    undoSaved: 'বাকি হিসেবে রাখুন',
    editEntry: 'তথ্য এডিট',
    addNote: 'নোট',
    notePlaceholder: 'যেমন: অপ্রয়োজনীয় খরচ বাঁচিয়ে, বোনাস…',
    quickPresets: 'দ্রুত পরিমাণ',
    half: 'অর্ধেক',
    double: '২ গুণ',
    clear: 'মুছে ফেলুন',
    recentDays: 'আজকের আশেপাশের দিন',
    viewAllDays: '৩৬৫ গ্রিড দেখুন',
    currentPlan: 'বর্তমান পরিকল্পনা',
    changePlan: 'প্ল্যান বদলান',
    progressiveMode: 'প্রগ্রেসিভ',
    fixedMode: 'নির্দিষ্ট দৈনিক',
    progressiveDesc: 'মূল টাকার সাথে দিন নম্বর গুণ হয় (মূল × দিন)।',
    fixedDesc: 'বছরের প্রতিটি দিন একই পরিমাণ টাকা সঞ্চয় হবে।',
    baseMultiplier: 'মূল টাকা (দিন প্রতি বৃদ্ধি)',
    dailyAmount: 'দৈনিক নির্দিষ্ট পরিমাণ',
    currency: 'মুদ্রা',
    startDate: 'চ্যালেঞ্জ শুরুর তারিখ',
    planPreview: 'পরিকল্পনার সারসংক্ষেপ',
    filterAll: 'সব',
    filterSaved: 'জমা',
    filterRemaining: 'বাকি',
    filterToday: 'আজ',
    allMonths: 'সব মাস',
    noDaysMatch: 'এই ফিল্টার বা সার্চে কোনো দিন পাওয়া যায়নি।',
    clearFilters: 'ফিল্টার মুছুন',
    cumulativeTitle: 'ক্রমবর্ধমান সঞ্চয়',
    cumulativeSubtitle: '৩৬৫ দিনের পরিকল্পিত লক্ষ্যের সাথে আপনার প্রকৃত অগ্রগতির তুলনা।',
    actual: 'প্রকৃত',
    planned: 'পরিকল্পিত',
    monthlyTitle: 'মাসভিত্তিক হিসাব',
    monthlySubtitle: 'প্রতি মাসের জমা ও বাকি লক্ষ্যমাত্রা।',
    milestones: 'মাইলফলক ব্যাজ',
    avgDeposit: 'গড় দৈনিক জমা',
    projectedTotal: 'সম্ভাব্য বার্ষিক সঞ্চয়',
    aheadBy: 'এগিয়ে আছেন',
    behindBy: 'পিছিয়ে আছেন',
    onTrack: 'ঠিক সময়েই আছেন',
    settingsPlan: 'সঞ্চয় পরিকল্পনা ও মুদ্রা',
    settingsPlanDesc: 'প্রগ্রেসিভ বা ফিক্সড মোড, শুরুর তারিখ, মুদ্রা নির্বাচন',
    settingsLanguage: 'ভাষা (Language)',
    settingsLanguageDesc: 'English ডিফল্ট ও লকড; অন্য ভাষা যোগ বা পরিবর্তন করুন',
    settingsNumerals: 'সংখ্যার ধরন',
    settingsNumeralsDesc: 'UI ভাষার বাইরে আলাদাভাবে সংখ্যা পরিবর্তন করুন',
    settingsTheme: 'থিম',
    lightMode: 'লাইট',
    darkMode: 'ডার্ক',
    settingsData: 'ক্লাউড সিঙ্ক ও ব্যাকআপ',
    settingsDataDesc: 'Google সাইন-ইন সিঙ্ক, CSV/JSON এক্সপোর্ট, রিসেট',
    defaultLocked: 'ডিফল্ট · লকড',
    activeLanguage: 'সক্রিয়',
    installedLanguages: 'ইনস্টল করা ভাষা',
    addLanguage: 'ভাষা যোগ করুন',
    addPresetLanguage: 'প্রিসেট ভাষা যোগ করুন',
    createCustomLanguage: 'কাস্টম ভাষা তৈরি করুন',
    languageName: 'ইংরেজি নাম',
    nativeName: 'নিজস্ব নাম',
    languageCode: 'কোড',
    textDirection: 'লেখার দিক',
    baseDictionary: 'মূল ডিকশনারি',
    customLabels: 'কাস্টম লেবেল পরিবর্তন',
    customLabelsHint: 'চাইলে অ্যাপের মূল শব্দগুলো নিজের মতো পরিবর্তন করুন।',
    cannotDeleteLocked: 'English সবসময় লকড থাকবে এবং ডিলিট করা যাবে না।',
    numeralEnglish: 'English (0–9)',
    numeralBengali: 'বাংলা (০–৯)',
    cloudSync: 'ক্লাউড সিঙ্ক',
    signInGoogle: 'Google দিয়ে সাইন ইন',
    signOut: 'সাইন আউট',
    guestMode: 'এই ডিভাইসের লোকাল স্টোরেজে সংরক্ষিত',
    syncedAccount: 'ক্লাউডে সিঙ্ক করা হয়েছে',
    syncNow: 'লোকাল ডেটা সিঙ্ক করুন',
    syncLocalNotice: 'লোকাল ডেটা পাওয়া গেছে। ক্লাউড অ্যাকাউন্টে সিঙ্ক করবেন?',
    exportCsv: 'CSV ডাউনলোড',
    exportJson: 'JSON ডাউনলোড',
    importCsv: 'CSV ইমপোর্ট',
    importJson: 'JSON ইমপোর্ট',
    importSuccess: 'ব্যাকআপ ইমপোর্ট সম্পন্ন',
    importFailed: 'ফাইলটি সঠিক নয় বা সমর্থিত নয়।',
    importHint: 'আগে এক্সপোর্ট করা CSV বা JSON ফাইল সিলেক্ট করে হিসাব ফিরিয়ে আনুন।',
    resetAll: 'সকল হিসাব মুছে নতুন শুরু',
    resetConfirmTitle: 'সকল হিসাব মুছে নতুন করে শুরু করবেন?',
    resetConfirmBody: 'এতে সব জমার হিসাব ও নোট একবারে মুছে যাবে এবং শুরুর তারিখ আজকে সেট হয়ে ১ম দিন থেকে নতুন করে শুরু হবে। আপনার প্ল্যান, মুদ্রা ও ভাষার সেটিংস ঠিক থাকবে।',
    msFirstTitle: 'প্রথম ধাপ',
    msFirstDesc: 'প্রথম দিনের সঞ্চয় সম্পন্ন করুন।',
    msWeekTitle: '৭ দিনের স্ট্রিক',
    msWeekDesc: 'টানা ৭ দিন সঞ্চয় করুন।',
    msMonthTitle: '৩০ দিনের অভ্যাস',
    msMonthDesc: 'টানা ৩০ দিন সঞ্চয় বজায় রাখুন।',
    msQuarterTitle: 'এক-চতুর্থাংশ লক্ষ্য',
    msQuarterDesc: 'মোট লক্ষ্যমাত্রার ২৫% পূরণ করুন।',
    msHundredTitle: '১০০ দিনের ক্লাব',
    msHundredDesc: 'মোট ১০০টি দিন জমা হিসেবে মার্ক করুন।',
    msHalfTitle: 'অর্ধেক পথ',
    msHalfDesc: 'মোট লক্ষ্যমাত্রার ৫০% পূরণ করুন।',
    msThreeQuarterTitle: 'শেষ পর্যায়',
    msThreeQuarterDesc: 'মোট লক্ষ্যমাত্রার ৭৫% পূরণ করুন।',
    msCompleteTitle: '৩৬৫ চ্যাম্পিয়ন',
    msCompleteDesc: '৩৬৫ দিন বা ১০০% লক্ষ্যমাত্রা সম্পন্ন করুন।',
    quickPayBar: 'টাকা জমা করুন',
    quickPayTitle: 'দ্রুত তারিখ পে করুন',
    quickPaySearchPlaceholder: 'দিন নম্বর লিখুন (১–৩৬৫)…',
    quickPayPickDate: 'অথবা তারিখ সিলেক্ট করুন',
    quickPayAvailable: 'বাকি থাকা দিনসমূহ',
    quickPayAlreadyPaid: 'এই তারিখটি আগেই পে করা হয়েছে! এটি আর সিলেক্ট করা যাবে না।',
    quickPayOutOfRange: 'অনুগ্রহ করে ১ থেকে ৩৬৫ এর মধ্যে একটি দিন বেছে নিন।',
    quickPayPayNow: 'পে করুন',
    quickPayAllPaid: 'সব ৩৬৫ দিনই পে করা হয়ে গেছে!',
    quickPaySelectedLabel: 'পে করার জন্য নির্বাচিত',
    tapForBalance: 'টাকা দেখুন',
    balanceTapSetting: 'হোম ব্যালেন্স ট্যাপ',
    balanceTapDesc: 'হোম পেজের টাকা দেখার বাটন ও গোলকের ভেতরের অ্যামাউন্ট চালু বা বন্ধ রাখুন',
    toggleOn: 'চালু',
    toggleOff: 'বন্ধ',
    profileStatusTitle: 'প্রোফাইল স্ট্যাটাস',
    profileStatusDesc: 'হোম পেজের লাল গোলকের নিচে এই লেখাটি দেখা যাবে',
    profileStatusPlaceholder: 'একটি সুন্দর স্ট্যাটাস বা লক্ষ্যের কথা লিখুন…',
    savedDaysListTitle: 'জমা হওয়া দিনসমূহ',
    remainingDaysListTitle: 'বাকি থাকা দিনসমূহ',
    noSavedDaysYet: 'এখনও কোনো দিন জমা হয়নি। শুরু করতে টাকা জমা করুন-এ চাপুন।',
    tapToEdit: 'যেকোনো দিনে ট্যাপ করে এডিট বা জমা করুন',
    missedAlertPrefix: 'জমা দেওয়া হয়নি:',
    missedAlertSuffix: '— পে করতে ট্যাপ করুন',
    missedMoreDays: 'টি আরও',
    todayUnpaidAlert: 'আজকে জমা দেওয়া হয়নি:',
    paidOnLabel: 'জমার তারিখ',
    installmentLabel: 'আজকের কিস্তি হিসেবে জমা হবে',
    slotLabel: 'টাকার স্লট #',
    depositNumberSuffix: 'নম্বর জমা',
    notPaidSuffix: 'দেওয়া হয়নি',
    settingsSecurity: 'লক অ্যান্ড সিকিউরিটি',
    settingsSecurityDesc: 'ইউজারনেম, পাসওয়ার্ড, রিকভারি ফোন ও ফিঙ্গারপ্রিন্ট লক',
    lockEnableTitle: 'অ্যাপ লক চালু করুন',
    lockEnableDesc: 'অ্যাপে ঢোকার সময় সিকিউরিটি যাচাই করতে হবে।',
    lockUsername: 'ইউজারনেম',
    lockPassword: 'পাসওয়ার্ড',
    lockPasswordKeepHint: 'আগের পাসওয়ার্ড রাখতে ফাঁকা রাখুন',
    lockRecoveryPhone: 'রিকভারি ফোন নাম্বার',
    lockRecoveryPhoneKeepHint: 'আগের নাম্বার রাখতে ফাঁকা রাখুন',
    lockFingerprintTitle: 'ফিঙ্গারপ্রিন্ট ও ফেস লক',
    lockFingerprintDesc: 'দ্রুত আনলক করতে ডিভাইসের ফিঙ্গারপ্রিন্ট বা ফেস লক ব্যবহার করুন।',
    lockBioUnsupported: 'ফিঙ্গারপ্রিন্ট ও ফেস লক চালু করতে সরাসরি Chrome ব্রাউজার বা ইনস্টল করা অ্যাপে খুলুন।',
    lockBioFailed: 'ফিঙ্গারপ্রিন্ট বা ফেস সেটআপ বাতিল হয়েছে বা এই ভিউতে সাপোর্ট করছে না। সরাসরি Chrome বা অ্যাপে চেষ্টা করুন।',
    lockBioReady: 'এই ডিভাইসে ফিঙ্গারপ্রিন্ট ও ফেস লক সক্রিয় আছে।',
    lockBioPendingHint: 'চালু করা হয়েছে — সরাসরি Chrome বা ইনস্টল করা অ্যাপে খুলে বায়োমেট্রিক সেটআপ সম্পন্ন করুন।',
    lockBioSetupNow: 'এখনই সেটআপ করুন',
    lockSaved: 'সিকিউরিটি সেটিংস সেভ হয়েছে',
    lockDisabled: 'অ্যাপ লক বন্ধ করা হয়েছে',
    lockNow: 'এখনই লক করুন',
    lockScreenSubtitle: 'অ্যাপে ঢুকতে ইউজারনেম ও পাসওয়ার্ড দিন।',
    lockRecoverSubtitle: 'ইউজারনেম ও রিকভারি ফোন নাম্বার যাচাই করুন।',
    lockNewPasswordSubtitle: 'নতুন একটি পাসওয়ার্ড সেট করুন।',
    lockUnlockBtn: 'আনলক করুন',
    lockUseFingerprint: 'ফিঙ্গারপ্রিন্ট দিয়ে আনলক',
    lockForgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    lockVerifyBtn: 'যাচাই করুন',
    lockNewPassword: 'নতুন পাসওয়ার্ড',
    lockInvalidCreds: 'ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে।',
    lockRecoveryMismatch: 'ইউজারনেম বা রিকভারি ফোন নাম্বার মেলেনি।',
    lockUsernameRequired: 'ইউজারনেম কমপক্ষে ২ অক্ষরের হতে হবে।',
    lockPasswordShort: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।',
    lockPhoneInvalid: 'সঠিক রিকভারি ফোন নাম্বার দিন।',
    lockTooManyAttempts: 'অনেকবার ভুল চেষ্টা হয়েছে। অপেক্ষা করুন',
  },
  hi: {
    appName: 'संचय 365',
    navHome: 'होम',
    navGrid: '365 ग्रिड',
    navInsights: 'इनसाइट्स',
    navSettings: 'सेटिंग्स',
    back: 'वापस',
    save: 'सेव करें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    add: 'जोड़ें',
    reset: 'रीसेट',
    confirm: 'पुष्टि करें',
    searchPlaceholder: 'दिन संख्या या नोट खोजें…',
    totalSaved: 'कुल बचत',
    targetGoal: 'लक्ष्य राशि',
    remaining: 'बाकी राशि',
    streak: 'वर्तमान स्ट्रीक',
    bestStreak: 'सर्वश्रेष्ठ स्ट्रीक',
    days: 'दिन',
    daysCompleted: 'पूर्ण दिन',
    day: 'दिन',
    today: 'आज',
    todaySavings: 'आज की बचत',
    targetAmount: 'लक्ष्य',
    savedAmount: 'जमा राशि',
    markSaved: 'जमा चिह्नित करें',
    markedSaved: 'जमा हो गया',
    undoSaved: 'बाकी करें',
    editEntry: 'संपादित करें',
    addNote: 'नोट',
    notePlaceholder: 'उदा., कॉफी के पैसे बचाए…',
    quickPresets: 'त्वरित राशि',
    half: 'आधा',
    double: '2 गुना',
    clear: 'साफ़ करें',
    recentDays: 'आज के आसपास',
    viewAllDays: '365 ग्रिड खोलें',
    currentPlan: 'सक्रिय योजना',
    changePlan: 'योजना बदलें',
    progressiveMode: 'प्रोग्रेसिव',
    fixedMode: 'निश्चित दैनिक',
    progressiveDesc: 'मूल राशि × दिन संख्या।',
    fixedDesc: 'हर दिन समान राशि बचाएं।',
    baseMultiplier: 'मूल राशि',
    dailyAmount: 'दैनिक निश्चित राशि',
    currency: 'मुद्रा',
    startDate: 'प्रारंभ तिथि',
    planPreview: 'योजना पूर्वावलोकन',
    filterAll: 'सभी',
    filterSaved: 'जमा',
    filterRemaining: 'बाकी',
    filterToday: 'आज',
    allMonths: 'सभी महीने',
    noDaysMatch: 'कोई दिन मेल नहीं खाता।',
    clearFilters: 'फ़िल्टर हटाएं',
    cumulativeTitle: 'संचयी बचत',
    cumulativeSubtitle: 'लक्ष्य की तुलना में वास्तविक प्रगति।',
    actual: 'वास्तविक',
    planned: 'योजनाबद्ध',
    monthlyTitle: 'मासिक विवरण',
    monthlySubtitle: 'हर महीने की जमा और बाकी राशि।',
    milestones: 'माइलस्टोन बैज',
    avgDeposit: 'औसत दैनिक जमा',
    projectedTotal: 'अनुमानित वार्षिक कुल',
    aheadBy: 'आगे हैं',
    behindBy: 'पीछे हैं',
    onTrack: 'सही गति पर',
    settingsPlan: 'बचत योजना और मुद्रा',
    settingsPlanDesc: 'प्रोग्रेसिव या निश्चित मोड, तारीख, मुद्रा',
    settingsLanguage: 'भाषा',
    settingsLanguageDesc: 'English डिफ़ॉल्ट और लॉक है; अन्य भाषा जोड़ें',
    settingsNumerals: 'अंक शैली',
    settingsNumeralsDesc: 'अंग्रेजी या बंगाली अंक चुनें',
    settingsTheme: 'थीम',
    lightMode: 'लाइट',
    darkMode: 'डार्क',
    settingsData: 'क्लाउड सिंक और बैकअप',
    settingsDataDesc: 'Google साइन-इन, CSV/JSON निर्यात, रीसेट',
    defaultLocked: 'डिफ़ॉल्ट · लॉक',
    activeLanguage: 'सक्रिय',
    installedLanguages: 'इंस्टॉल की गई भाषाएं',
    addLanguage: 'भाषा जोड़ें',
    addPresetLanguage: 'प्रीसेट जोड़ें',
    createCustomLanguage: 'कस्टम भाषा बनाएं',
    languageName: 'प्रदर्शन नाम',
    nativeName: 'मूल नाम',
    languageCode: 'कोड',
    textDirection: 'पाठ दिशा',
    baseDictionary: 'मूल शब्दकोश',
    customLabels: 'कस्टम लेबल',
    customLabelsHint: 'मुख्य शब्दों को अपनी पसंद से बदलें।',
    cannotDeleteLocked: 'English लॉक है और हटाई नहीं जा सकती।',
    numeralEnglish: 'English (0–9)',
    numeralBengali: 'বাংলা (০–৯)',
    cloudSync: 'क्लाउड सिंक',
    signInGoogle: 'Google से साइन इन करें',
    signOut: 'साइन आउट',
    guestMode: 'डिवाइस पर स्थानीय रूप से सहेजा गया',
    syncedAccount: 'क्लाउड से सिंक',
    syncNow: 'डेटा सिंक करें',
    syncLocalNotice: 'स्थानीय डेटा मिला। क्या क्लाउड में सिंक करें?',
    exportCsv: 'CSV निर्यात',
    exportJson: 'JSON निर्यात',
    importCsv: 'CSV आयात',
    importJson: 'JSON आयात',
    importSuccess: 'बैकअप आयात सफल',
    importFailed: 'अमान्य या असमर्थित बैकअप फ़ाइल।',
    importHint: 'अपनी बचत वापस लाने के लिए पहले निर्यात की गई CSV या JSON फ़ाइल चुनें।',
    resetAll: 'सभी हिसाब मिटाकर नई शुरुआत करें',
    resetConfirmTitle: 'सभी हिसाब मिटाकर नई शुरुआत करें?',
    resetConfirmBody: 'इससे सभी जमा दिन और नोट्स मिट जाएंगे और प्रारंभ तिथि आज से शुरू होगी। आपकी योजना और भाषा सेटिंग्स सुरक्षित रहेंगी।',
    msFirstTitle: 'पहला कदम',
    msFirstDesc: 'पहला दिन पूरा करें।',
    msWeekTitle: '7-दिन की स्ट्रीक',
    msWeekDesc: 'लगातार 7 दिन बचत करें।',
    msMonthTitle: '30-दिन की आदत',
    msMonthDesc: 'लगातार 30 दिन बचत करें।',
    msQuarterTitle: '25% लक्ष्य',
    msQuarterDesc: 'वार्षिक लक्ष्य का 25% पूरा करें।',
    msHundredTitle: '100 दिन क्लब',
    msHundredDesc: '100 दिन जमा करें।',
    msHalfTitle: 'आधा सफ़र',
    msHalfDesc: 'वार्षिक लक्ष्य का 50% पूरा करें।',
    msThreeQuarterTitle: 'अंतिम चरण',
    msThreeQuarterDesc: 'वार्षिक लक्ष्य का 75% पूरा करें।',
    msCompleteTitle: '365 चैंपियन',
    msCompleteDesc: 'सभी 365 दिन पूरे करें।',
    quickPayBar: 'पैसे जमा करें',
    quickPayTitle: 'त्वरित दिन भुगतान',
    quickPaySearchPlaceholder: 'दिन संख्या लिखें (1–365)…',
    quickPayPickDate: 'या तारीख चुनें',
    quickPayAvailable: 'बाकी दिन उपलब्ध',
    quickPayAlreadyPaid: 'यह तारीख पहले ही भुगतान की जा चुकी है! दोबारा चयन नहीं हो सकता।',
    quickPayOutOfRange: 'कृपया 1 से 365 के बीच का दिन चुनें।',
    quickPayPayNow: 'भुगतान करें',
    quickPayAllPaid: 'सभी 365 दिन पूरे हो चुके हैं!',
    quickPaySelectedLabel: 'भुगतान के लिए चयनित',
    tapForBalance: 'बैलेंस देखें',
    balanceTapSetting: 'होम बैलेंस टैप',
    balanceTapDesc: 'होम बैलेंस बटन और गोले के अंदर की राशि दिखाएं या छिपाएं',
    toggleOn: 'चालू',
    toggleOff: 'बंद',
    profileStatusTitle: 'प्रोफ़ाइल स्टेटस',
    profileStatusDesc: 'होम पेज के लाल गोले के नीचे दिखेगा',
    profileStatusPlaceholder: 'एक छोटा स्टेटस या लक्ष्य लिखें…',
    savedDaysListTitle: 'जमा हुए दिन',
    remainingDaysListTitle: 'बाकी दिन',
    noSavedDaysYet: 'अभी तक कोई दिन जमा नहीं हुआ है।',
    tapToEdit: 'संपादित करने के लिए किसी दिन पर टैप करें',
    missedAlertPrefix: 'जमा नहीं हुआ:',
    missedAlertSuffix: '— भरने के लिए टैप करें',
    missedMoreDays: 'और दिन',
    todayUnpaidAlert: 'आज जमा नहीं हुआ:',
    paidOnLabel: 'जमा तिथि',
    installmentLabel: 'आज की किस्त के रूप में जमा होगा',
    slotLabel: 'राशि #',
    depositNumberSuffix: 'नंबर जमा',
    notPaidSuffix: 'जमा नहीं हुआ',
    settingsSecurity: 'लॉक और सुरक्षा',
    settingsSecurityDesc: 'यूज़रनेम, पासवर्ड, रिकवरी फ़ोन और फ़िंगरप्रिंट लॉक',
    lockEnableTitle: 'ऐप लॉक चालू करें',
    lockEnableDesc: 'ऐप खोलते समय सुरक्षा जांच आवश्यक होगी।',
    lockUsername: 'यूज़रनेम',
    lockPassword: 'पासवर्ड',
    lockPasswordKeepHint: 'वर्तमान पासवर्ड रखने के लिए खाली छोड़ें',
    lockRecoveryPhone: 'रिकवरी फ़ोन नंबर',
    lockRecoveryPhoneKeepHint: 'सहेजा गया नंबर रखने के लिए खाली छोड़ें',
    lockFingerprintTitle: 'फ़िंगरप्रिंट और फेस लॉक',
    lockFingerprintDesc: 'जल्दी अनलॉक करने के लिए फ़िंगरप्रिंट या फेस लॉक का उपयोग करें।',
    lockBioUnsupported: 'फ़िंगरप्रिंट और फेस लॉक के लिए ऐप को सीधे Chrome या इंस्टॉल किए गए ऐप में खोलें।',
    lockBioFailed: 'बायोमेट्रिक सेटअप रद्द हो गया या यहाँ उपलब्ध नहीं है। सीधे Chrome में प्रयास करें।',
    lockBioReady: 'इस डिवाइस पर फ़िंगरप्रिंट और फेस लॉक सक्रिय है।',
    lockBioPendingHint: 'चालू है — सेटअप पूरा करने के लिए सीधे Chrome या इंस्टॉल ऐप में खोलें।',
    lockBioSetupNow: 'अभी सेटअप करें',
    lockSaved: 'सुरक्षा सेटिंग्स सहेजी गईं',
    lockDisabled: 'ऐप लॉक बंद कर दिया गया',
    lockNow: 'अभी लॉक करें',
    lockScreenSubtitle: 'आगे बढ़ने के लिए यूज़रनेम और पासवर्ड दर्ज करें।',
    lockRecoverSubtitle: 'अपना यूज़रनेम और रिकवरी फ़ोन नंबर सत्यापित करें।',
    lockNewPasswordSubtitle: 'नया पासवर्ड बनाएं।',
    lockUnlockBtn: 'अनलॉक करें',
    lockUseFingerprint: 'फ़िंगरप्रिंट से अनलॉक करें',
    lockForgotPassword: 'पासवर्ड भूल गए?',
    lockVerifyBtn: 'सत्यापित करें',
    lockNewPassword: 'नया पासवर्ड',
    lockInvalidCreds: 'गलत यूज़रनेम या पासवर्ड।',
    lockRecoveryMismatch: 'यूज़रनेम या रिकवरी फ़ोन नंबर मेल नहीं खाया।',
    lockUsernameRequired: 'यूज़रनेम कम से कम 2 अक्षरों का होना चाहिए।',
    lockPasswordShort: 'पासवर्ड कम से कम 4 अक्षरों का होना चाहिए।',
    lockPhoneInvalid: 'सही रिकवरी फ़ोन नंबर दर्ज करें।',
    lockTooManyAttempts: 'बहुत अधिक गलत प्रयास। कृपया प्रतीक्षा करें',
  },
  es: {
    ...({} as Record<TranslationKey, string>),
  },
  fr: {
    ...({} as Record<TranslationKey, string>),
  },
  ar: {
    ...({} as Record<TranslationKey, string>),
  },
  pt: {
    ...({} as Record<TranslationKey, string>),
  },
  id: {
    ...({} as Record<TranslationKey, string>),
  },
};

// Populate concise translations for additional preset locales (falling back to English for unspecified keys)
BASE_TRANSLATIONS.es = {
  ...BASE_TRANSLATIONS.en,
  navHome: 'Inicio',
  navGrid: 'Cuadrícula',
  navInsights: 'Resumen',
  navSettings: 'Ajustes',
  back: 'Atrás',
  save: 'Guardar',
  cancel: 'Cancelar',
  delete: 'Eliminar',
  edit: 'Editar',
  totalSaved: 'Total ahorrado',
  targetGoal: 'Meta',
  remaining: 'Restante',
  streak: 'Racha actual',
  todaySavings: 'Ahorro de hoy',
  markSaved: 'Marcar ahorrado',
  markedSaved: 'Ahorrado',
  filterAll: 'Todos',
  filterSaved: 'Ahorrado',
  filterRemaining: 'Pendiente',
  filterToday: 'Hoy',
};

BASE_TRANSLATIONS.fr = {
  ...BASE_TRANSLATIONS.en,
  navHome: 'Accueil',
  navGrid: 'Grille 365',
  navInsights: 'Analyses',
  navSettings: 'Paramètres',
  back: 'Retour',
  save: 'Enregistrer',
  cancel: 'Annuler',
  delete: 'Supprimer',
  edit: 'Modifier',
  totalSaved: 'Total épargné',
  targetGoal: 'Objectif',
  remaining: 'Restant',
  streak: 'Série actuelle',
  todaySavings: "Épargne du jour",
  markSaved: 'Marquer épargné',
  markedSaved: 'Épargné',
  filterAll: 'Tout',
  filterSaved: 'Épargné',
  filterRemaining: 'Restant',
  filterToday: "Aujourd'hui",
};

BASE_TRANSLATIONS.ar = {
  ...BASE_TRANSLATIONS.en,
  navHome: 'الرئيسية',
  navGrid: 'الشبكة 365',
  navInsights: 'التحليلات',
  navSettings: 'الإعدادات',
  back: 'رجوع',
  save: 'حفظ',
  cancel: 'إلغاء',
  delete: 'حذف',
  edit: 'تعديل',
  totalSaved: 'إجمالي المدخرات',
  targetGoal: 'الهدف',
  remaining: 'المتبقي',
  streak: 'السلسلة الحالية',
  todaySavings: 'ادخار اليوم',
  markSaved: 'تحديد كمدخر',
  markedSaved: 'تم الادخار',
  filterAll: 'الكل',
  filterSaved: 'مدخر',
  filterRemaining: 'متبقي',
  filterToday: 'اليوم',
};

BASE_TRANSLATIONS.pt = {
  ...BASE_TRANSLATIONS.en,
  navHome: 'Início',
  navGrid: 'Grade 365',
  navInsights: 'Análises',
  navSettings: 'Configurações',
  back: 'Voltar',
  save: 'Salvar',
  cancel: 'Cancelar',
  delete: 'Excluir',
  edit: 'Editar',
  totalSaved: 'Total poupado',
  targetGoal: 'Meta',
  remaining: 'Restante',
  streak: 'Sequência atual',
  todaySavings: 'Economia de hoje',
  markSaved: 'Marcar salvo',
  markedSaved: 'Salvo',
  filterAll: 'Todos',
  filterSaved: 'Salvos',
  filterRemaining: 'Restante',
  filterToday: 'Hoje',
};

BASE_TRANSLATIONS.id = {
  ...BASE_TRANSLATIONS.en,
  navHome: 'Beranda',
  navGrid: 'Grid 365',
  navInsights: 'Wawasan',
  navSettings: 'Pengaturan',
  back: 'Kembali',
  save: 'Simpan',
  cancel: 'Batal',
  delete: 'Hapus',
  edit: 'Ubah',
  totalSaved: 'Total Tabungan',
  targetGoal: 'Target',
  remaining: 'Sisa',
  streak: 'Runtutan Saat Ini',
  todaySavings: 'Tabungan Hari Ini',
  markSaved: 'Tandai Tersimpan',
  markedSaved: 'Tersimpan',
  filterAll: 'Semua',
  filterSaved: 'Tersimpan',
  filterRemaining: 'Belum',
  filterToday: 'Hari Ini',
};

export const LOCKED_ENGLISH_LANGUAGE: LanguageConfig = {
  id: 'en',
  name: 'English',
  nativeName: 'English',
  code: 'en',
  direction: 'ltr',
  baseLocale: 'en',
  isLocked: true,
  isDefault: true,
  overrides: {},
};

export const PRESET_LANGUAGES: Omit<LanguageConfig, 'overrides'>[] = [
  { id: 'bn', name: 'Bengali', nativeName: 'বাংলা', code: 'bn', direction: 'ltr', baseLocale: 'bn' },
  { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी', code: 'hi', direction: 'ltr', baseLocale: 'hi' },
  { id: 'es', name: 'Spanish', nativeName: 'Español', code: 'es', direction: 'ltr', baseLocale: 'es' },
  { id: 'fr', name: 'French', nativeName: 'Français', code: 'fr', direction: 'ltr', baseLocale: 'fr' },
  { id: 'ar', name: 'Arabic', nativeName: 'العربية', code: 'ar', direction: 'rtl', baseLocale: 'ar' },
  { id: 'pt', name: 'Portuguese', nativeName: 'Português', code: 'pt', direction: 'ltr', baseLocale: 'pt' },
  { id: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', code: 'id', direction: 'ltr', baseLocale: 'id' },
];

export const DEFAULT_INSTALLED_LANGUAGES: LanguageConfig[] = [
  LOCKED_ENGLISH_LANGUAGE,
  {
    id: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    code: 'bn',
    direction: 'ltr',
    baseLocale: 'bn',
    overrides: {},
  },
];

export function translate(key: TranslationKey, lang: LanguageConfig | undefined): string {
  if (!lang) return BASE_TRANSLATIONS.en[key];
  const custom = lang.overrides?.[key];
  if (custom && custom.trim().length > 0) return custom;
  const baseDict = BASE_TRANSLATIONS[lang.baseLocale] ?? BASE_TRANSLATIONS.en;
  return baseDict[key] ?? BASE_TRANSLATIONS.en[key];
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
}

export function formatDigits(value: string | number, numeralSystem: NumeralSystem): string {
  const str = String(value);
  return numeralSystem === 'bn' ? toBengaliDigits(str) : str;
}

export function formatNumber(value: number, numeralSystem: NumeralSystem): string {
  const rounded = Number.isInteger(value) ? value : Number(value.toFixed(2));
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: rounded % 1 === 0 ? 0 : 2,
  }).format(rounded);
  return numeralSystem === 'bn' ? toBengaliDigits(formatted) : formatted;
}

export function formatCurrency(
  value: number,
  currencyCode: CurrencyCode,
  numeralSystem: NumeralSystem,
  compact = false
): string {
  const symbol = getCurrencySymbol(currencyCode);
  if (compact && Math.abs(value) >= 1000000) {
    const short = (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    return `${symbol}${formatDigits(short, numeralSystem)}`;
  }
  if (compact && Math.abs(value) >= 10000) {
    const short = (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return `${symbol}${formatDigits(short, numeralSystem)}`;
  }
  return `${symbol}${formatNumber(value, numeralSystem)}`;
}

export const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES_BN = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
export const MONTH_NAMES_FULL_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const MONTH_NAMES_FULL_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];
