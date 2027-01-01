import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  BASE_TRANSLATIONS,
  EDITABLE_TRANSLATION_KEYS,
  PRESET_LANGUAGES,
  TranslationKey,
} from '../i18n/translations';
import { BaseLocale, LanguageConfig, TextDirection } from '../types';

interface LanguageEditorModalProps {
  open: boolean;
  editingLang: LanguageConfig | null;
  existingIds: string[];
  t: (key: TranslationKey) => string;
  onSave: (lang: LanguageConfig) => void;
  onClose: () => void;
}

export const LanguageEditorModal: React.FC<LanguageEditorModalProps> = ({
  open,
  editingLang,
  existingIds,
  t,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [nativeName, setNativeName] = useState('');
  const [code, setCode] = useState('');
  const [direction, setDirection] = useState<TextDirection>('ltr');
  const [baseLocale, setBaseLocale] = useState<BaseLocale>('en');
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingLang) {
      setName(editingLang.name);
      setNativeName(editingLang.nativeName);
      setCode(editingLang.code);
      setDirection(editingLang.direction);
      setBaseLocale(editingLang.baseLocale);
      setOverrides({ ...(editingLang.overrides ?? {}) });
    } else {
      setName('');
      setNativeName('');
      setCode('');
      setDirection('ltr');
      setBaseLocale('en');
      setOverrides({});
    }
  }, [open, editingLang]);

  if (!open) return null;

  const handlePresetQuickSelect = (presetId: string) => {
    const preset = PRESET_LANGUAGES.find((p) => p.id === presetId);
    if (!preset) return;
    setName(preset.name);
    setNativeName(preset.nativeName);
    setCode(preset.code);
    setDirection(preset.direction);
    setBaseLocale(preset.baseLocale);
    setOverrides({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanNative = nativeName.trim() || cleanName;
    const rawCode = (code.trim() || cleanName.slice(0, 3)).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!cleanName) {
      setError('Display name is required.');
      return;
    }
    if (!rawCode || rawCode === 'en') {
      setError('Please choose a unique code other than "en" (English is locked).');
      return;
    }

    const id = editingLang
      ? editingLang.id
      : existingIds.includes(rawCode)
        ? `${rawCode}_${Date.now().toString(36).slice(-4)}`
        : rawCode;

    if (id === 'en') {
      setError(t('cannotDeleteLocked'));
      return;
    }

    const cleanedOverrides: Record<string, string> = {};
    for (const [k, v] of Object.entries(overrides)) {
      if (v && v.trim().length > 0) {
        cleanedOverrides[k] = v.trim().slice(0, 120);
      }
    }

    onSave({
      id,
      name: cleanName.slice(0, 48),
      nativeName: cleanNative.slice(0, 48),
      code: rawCode.slice(0, 12),
      direction,
      baseLocale,
      overrides: cleanedOverrides,
    });
    onClose();
  };

  const availablePresets = PRESET_LANGUAGES.filter((p) => !existingIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-editor-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] flex flex-col bg-white dark:bg-[#121A18] rounded-t-3xl sm:rounded-2xl border border-[#E1E7E4] dark:border-[#202C29] overflow-hidden animate-sheet-up sm:animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E1E7E4] dark:border-[#202C29] shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('back')}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#374843] dark:text-[#C5D4CE] hover:bg-[#F0F4F2] dark:hover:bg-[#1A2522] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2
            id="lang-editor-title"
            className="text-base font-semibold text-[#111C19] dark:text-[#ECF2F0]"
          >
            {editingLang ? `${t('edit')} · ${editingLang.nativeName}` : t('addLanguage')}
          </h2>
          <div className="w-10" />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 space-y-5">
          {/* Quick Presets when adding */}
          {!editingLang && availablePresets.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
                {t('addPresetLanguage')}
              </p>
              <div className="flex flex-wrap gap-2">
                {availablePresets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetQuickSelect(p.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      code === p.code && baseLocale === p.baseLocale
                        ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC49B] dark:border-[#2CC49B] dark:text-[#0B1110]'
                        : 'bg-[#F6F8F7] border-[#DCE4E0] text-[#283733] hover:border-[#0D7A5F]/50 dark:bg-[#17211E] dark:border-[#24342F] dark:text-[#CBD8D3]'
                    }`}
                  >
                    {p.nativeName} · {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Core Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="lang-name" className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
                {t('languageName')}
              </label>
              <input
                id="lang-name"
                type="text"
                maxLength={48}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Hindi"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lang-native" className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
                {t('nativeName')}
              </label>
              <input
                id="lang-native"
                type="text"
                maxLength={48}
                value={nativeName}
                onChange={(e) => setNativeName(e.target.value)}
                placeholder="e.g., हिन्दी"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lang-code" className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
                {t('languageCode')}
              </label>
              <input
                id="lang-code"
                type="text"
                maxLength={12}
                value={code}
                disabled={Boolean(editingLang)}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., hi"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] outline-none disabled:opacity-60 focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lang-dir" className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
                {t('textDirection')}
              </label>
              <select
                id="lang-dir"
                value={direction}
                onChange={(e) => setDirection(e.target.value === 'rtl' ? 'rtl' : 'ltr')}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              >
                <option value="ltr">LTR (Left to Right)</option>
                <option value="rtl">RTL (Right to Left)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="lang-base" className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]">
              {t('baseDictionary')}
            </label>
            <select
              id="lang-base"
              value={baseLocale}
              onChange={(e) => setBaseLocale(e.target.value as BaseLocale)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
            >
              <option value="en">English (Fallback)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="es">Español (Spanish)</option>
              <option value="fr">Français (French)</option>
              <option value="ar">العربية (Arabic)</option>
              <option value="pt">Português (Portuguese)</option>
              <option value="id">Bahasa Indonesia</option>
            </select>
          </div>

          {/* Custom Translation Overrides */}
          <div className="space-y-3 pt-3 border-t border-[#EAEFEC] dark:border-[#1E2B27]">
            <div>
              <h3 className="text-xs font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('customLabels')}
              </h3>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5">
                {t('customLabelsHint')}
              </p>
            </div>
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {EDITABLE_TRANSLATION_KEYS.map((key) => {
                const fallbackVal = BASE_TRANSLATIONS[baseLocale]?.[key] ?? BASE_TRANSLATIONS.en[key];
                return (
                  <div key={key} className="grid grid-cols-5 items-center gap-2">
                    <label
                      htmlFor={`override-${key}`}
                      className="col-span-2 text-xs text-[#556660] dark:text-[#8FA39C] truncate"
                      title={BASE_TRANSLATIONS.en[key]}
                    >
                      {BASE_TRANSLATIONS.en[key]}
                    </label>
                    <input
                      id={`override-${key}`}
                      type="text"
                      maxLength={120}
                      value={overrides[key] ?? ''}
                      placeholder={fallbackVal}
                      onChange={(e) =>
                        setOverrides((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="col-span-3 min-h-[38px] px-3 rounded-lg bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-xs text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#83968F] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{error}</p>
          )}

          {/* Footer Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl text-sm font-medium bg-[#F0F4F2] dark:bg-[#1A2522] text-[#374843] dark:text-[#C5D4CE] hover:bg-[#E4ECE9] dark:hover:bg-[#23322E] cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl text-sm font-medium bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] cursor-pointer"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
