import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { TranslationKey } from '../i18n/translations';
import {
  AppLockConfig,
  hashSecret,
  isBiometricSupported,
  maskPhoneHint,
  normalizePhone,
  registerBiometric,
} from '../lib/appLock';

interface SecuritySettingsViewProps {
  config: AppLockConfig;
  t: (key: TranslationKey) => string;
  onUpdateConfig: (next: AppLockConfig) => void;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
}

export const SecuritySettingsView: React.FC<SecuritySettingsViewProps> = ({
  config,
  t,
  onUpdateConfig,
  onLockNow,
  onNotify,
}) => {
  const [username, setUsername] = useState(config.username);
  const [password, setPassword] = useState('');
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [enabled, setEnabled] = useState(config.enabled);
  const [biometricEnabled, setBiometricEnabled] = useState(config.biometricEnabled);
  const [biometricCredId, setBiometricCredId] = useState(config.biometricCredentialId);
  const [bioAvailable, setBioAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const hasExistingPassword = Boolean(config.passwordHash && config.passwordSalt);
  const hasExistingPhone = Boolean(config.recoveryPhoneHash && config.recoveryPhoneSalt);

  useEffect(() => {
    let mounted = true;
    void isBiometricSupported().then((ok) => {
      if (mounted) setBioAvailable(ok);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const enableBiometric = async () => {
    setError('');
    setSaving(true);
    try {
      const credId = await registerBiometric(username.trim() || config.username || 'sanchay-user');
      setBiometricCredId(credId);
      setBiometricEnabled(true);
      if (config.enabled) {
        onUpdateConfig({
          ...config,
          biometricEnabled: true,
          biometricCredentialId: credId,
        });
      }
      onNotify(t('lockBioReady'));
    } catch {
      // Turn the preference ON so the user can finish real WebAuthn registration
      // when opened directly in Chrome or the installed PWA. Unlock always requires
      // real credential verification (password or registered biometric).
      setBiometricEnabled(true);
      setBiometricCredId('');
      if (config.enabled) {
        onUpdateConfig({
          ...config,
          biometricEnabled: true,
          biometricCredentialId: '',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const disableBiometric = () => {
    setError('');
    setBiometricEnabled(false);
    setBiometricCredId('');
    if (config.enabled) {
      onUpdateConfig({
        ...config,
        biometricEnabled: false,
        biometricCredentialId: '',
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUser = username.trim();
    const rawPass = password;
    const normPhone = normalizePhone(recoveryPhone);

    // Turning app lock off cleanly while already inside unlocked settings
    if (!enabled && !hasExistingPassword && !trimmedUser && !rawPass && !normPhone) {
      onUpdateConfig({ ...config, enabled: false, biometricEnabled: false, biometricCredentialId: '' });
      onNotify(t('lockDisabled'));
      return;
    }

    if (!enabled) {
      onUpdateConfig({
        ...config,
        enabled: false,
        biometricEnabled: false,
        biometricCredentialId: '',
      });
      setBiometricEnabled(false);
      setBiometricCredId('');
      setPassword('');
      setRecoveryPhone('');
      onNotify(t('lockDisabled'));
      return;
    }

    if (trimmedUser.length < 2) {
      setError(t('lockUsernameRequired'));
      return;
    }

    if (!hasExistingPassword && rawPass.trim().length < 4) {
      setError(t('lockPasswordShort'));
      return;
    }
    if (rawPass.length > 0 && rawPass.trim().length < 4) {
      setError(t('lockPasswordShort'));
      return;
    }

    if (!hasExistingPhone && normPhone.length < 7) {
      setError(t('lockPhoneInvalid'));
      return;
    }
    if (recoveryPhone.trim().length > 0 && normPhone.length < 7) {
      setError(t('lockPhoneInvalid'));
      return;
    }

    setSaving(true);
    try {
      let passwordHash = config.passwordHash;
      let passwordSalt = config.passwordSalt;
      if (rawPass.length > 0) {
        const hashed = await hashSecret(rawPass);
        passwordHash = hashed.hash;
        passwordSalt = hashed.salt;
      }

      let recoveryPhoneHash = config.recoveryPhoneHash;
      let recoveryPhoneSalt = config.recoveryPhoneSalt;
      let recoveryPhoneHint = config.recoveryPhoneHint;
      if (normPhone.length >= 7) {
        const hashedPhone = await hashSecret(normPhone);
        recoveryPhoneHash = hashedPhone.hash;
        recoveryPhoneSalt = hashedPhone.salt;
        recoveryPhoneHint = maskPhoneHint(normPhone);
      }

      onUpdateConfig({
        enabled: true,
        username: trimmedUser.slice(0, 40),
        passwordHash,
        passwordSalt,
        recoveryPhoneHash,
        recoveryPhoneSalt,
        recoveryPhoneHint,
        biometricEnabled,
        biometricCredentialId: biometricEnabled ? biometricCredId : '',
      });

      setPassword('');
      setRecoveryPhone('');
      onNotify(t('lockSaved'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] p-5 sm:p-6 space-y-5"
      >
        {/* Enable App Lock Toggle */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EAEFEC] dark:border-[#1E2B27]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#0D7A5F]/10 dark:bg-[#2CC49B]/12 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                {t('lockEnableTitle')}
              </h2>
              <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5 leading-snug">
                {t('lockEnableDesc')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#EEF2F0] dark:bg-[#17211E] shrink-0">
            <button
              type="button"
              onClick={() => setEnabled(true)}
              className={`min-h-[34px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                enabled
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              {t('toggleOn')}
            </button>
            <button
              type="button"
              onClick={() => setEnabled(false)}
              className={`min-h-[34px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                !enabled
                  ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                  : 'text-[#556660] dark:text-[#8FA39C]'
              }`}
            >
              {t('toggleOff')}
            </button>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="lock-username-input"
              className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]"
            >
              {t('lockUsername')}
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                id="lock-username-input"
                type="text"
                maxLength={40}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('lockUsername')}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="lock-password-input"
              className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]"
            >
              {t('lockPassword')}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                id="lock-password-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={hasExistingPassword ? t('lockPasswordKeepHint') : t('lockPassword')}
                className="w-full min-h-[46px] pl-10 pr-11 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#687A73] dark:text-[#8FA39C] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="lock-recovery-phone-input"
              className="text-xs font-medium text-[#556660] dark:text-[#8FA39C]"
            >
              {t('lockRecoveryPhone')}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                id="lock-recovery-phone-input"
                type="tel"
                inputMode="tel"
                value={recoveryPhone}
                onChange={(e) => setRecoveryPhone(e.target.value)}
                placeholder={
                  hasExistingPhone
                    ? `${t('lockRecoveryPhoneKeepHint')} (${config.recoveryPhoneHint})`
                    : '01XXXXXXXXX'
                }
                className="num w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>
          </div>
        </div>

        {/* Fingerprint & Face Lock Toggle */}
        <div className="pt-4 border-t border-[#EAEFEC] dark:border-[#1E2B27] space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#16A34A]/12 dark:bg-[#22C55E]/14 text-[#166534] dark:text-[#6EE79A] flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#111C19] dark:text-[#ECF2F0]">
                  {t('lockFingerprintTitle')}
                </p>
                <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5 leading-snug">
                  {t('lockFingerprintDesc')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#EEF2F0] dark:bg-[#17211E] shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={() => void enableBiometric()}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                  biometricEnabled
                    ? 'bg-white dark:bg-[#23322E] text-[#166534] dark:text-[#6EE79A] shadow-xs'
                    : 'text-[#556660] dark:text-[#8FA39C]'
                }`}
              >
                {t('toggleOn')}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={disableBiometric}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 ${
                  !biometricEnabled
                    ? 'bg-white dark:bg-[#23322E] text-[#0D7A5F] dark:text-[#2CC49B] shadow-xs'
                    : 'text-[#556660] dark:text-[#8FA39C]'
                }`}
              >
                {t('toggleOff')}
              </button>
            </div>
          </div>

          {biometricEnabled && biometricCredId ? (
            <p className="text-[11px] font-medium text-[#166534] dark:text-[#6EE79A] pl-12">
              {t('lockBioReady')}
            </p>
          ) : biometricEnabled ? (
            <div className="flex flex-wrap items-center gap-2 pl-12">
              <p className="text-[11px] text-[#B45309] dark:text-[#FCD34D] leading-snug">
                {t('lockBioPendingHint')}
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={() => void enableBiometric()}
                className="text-[11px] font-semibold text-[#0D7A5F] dark:text-[#2CC49B] underline cursor-pointer disabled:opacity-60"
              >
                {t('lockBioSetupNow')}
              </button>
            </div>
          ) : bioAvailable === false ? (
            <p className="text-[11px] text-[#687A73] dark:text-[#7E928B] pl-12 leading-snug">
              {t('lockBioUnsupported')}
            </p>
          ) : null}
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 min-w-[140px] min-h-[48px] px-5 rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {t('save')}
          </button>

          {config.enabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="min-h-[48px] px-4 rounded-xl border border-[#DCE4E0] dark:border-[#24342F] bg-[#F6F8F7] dark:bg-[#17211E] hover:bg-[#EBF0EE] dark:hover:bg-[#202E2A] text-sm font-medium text-[#111C19] dark:text-[#ECF2F0] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{t('lockNow')}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
