import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Fingerprint, KeyRound, Lock, Phone, User } from 'lucide-react';
import { TranslationKey } from '../i18n/translations';
import {
  AppLockConfig,
  hashSecret,
  isBiometricSupported,
  normalizePhone,
  verifyBiometric,
  verifySecret,
} from '../lib/appLock';

interface AppLockScreenProps {
  config: AppLockConfig;
  t: (key: TranslationKey) => string;
  onUnlock: () => void;
  onUpdateConfig: (next: AppLockConfig) => void;
}

const MAX_FAILED_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

export const AppLockScreen: React.FC<AppLockScreenProps> = ({
  config,
  t,
  onUnlock,
  onUpdateConfig,
}) => {
  const [mode, setMode] = useState<'login' | 'recover' | 'reset'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    let mounted = true;
    void isBiometricSupported().then((ok) => {
      if (mounted) setBioAvailable(ok);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const registerFailure = (msg: string) => {
    const nextAttempts = failedAttempts + 1;
    setError(msg);
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      setFailedAttempts(0);
      setCooldownLeft(COOLDOWN_SECONDS);
    } else {
      setFailedAttempts(nextAttempts);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || busy) return;
    setError('');
    setBusy(true);
    try {
      const userOk = username.trim().toLowerCase() === config.username.trim().toLowerCase();
      const passOk = await verifySecret(password, config.passwordHash, config.passwordSalt);
      if (userOk && passOk) {
        setFailedAttempts(0);
        setPassword('');
        onUnlock();
      } else {
        registerFailure(t('lockInvalidCreds'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleFingerprint = async () => {
    if (busy || !config.biometricEnabled || !config.biometricCredentialId) return;
    setError('');
    setBusy(true);
    try {
      const ok = await verifyBiometric(config.biometricCredentialId);
      if (ok) {
        setFailedAttempts(0);
        onUnlock();
      } else {
        setError(t('lockBioFailed'));
      }
    } catch {
      setError(t('lockBioFailed'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || busy) return;
    setError('');
    setBusy(true);
    try {
      const userOk = username.trim().toLowerCase() === config.username.trim().toLowerCase();
      const phoneNormalized = normalizePhone(phone);
      const phoneOk = await verifySecret(
        phoneNormalized,
        config.recoveryPhoneHash,
        config.recoveryPhoneSalt
      );
      if (userOk && phoneOk) {
        setFailedAttempts(0);
        setMode('reset');
        setError('');
      } else {
        registerFailure(t('lockRecoveryMismatch'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (newPassword.trim().length < 4) {
      setError(t('lockPasswordShort'));
      return;
    }
    setError('');
    setBusy(true);
    try {
      const { hash, salt } = await hashSecret(newPassword);
      onUpdateConfig({
        ...config,
        passwordHash: hash,
        passwordSalt: salt,
      });
      setNewPassword('');
      setPhone('');
      setPassword('');
      onUnlock();
    } finally {
      setBusy(false);
    }
  };

  const isLockedOut = cooldownLeft > 0;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F6F8F7] dark:bg-[#0B1110] px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#121A18] border border-[#E1E7E4] dark:border-[#202C29] shadow-sm p-6 sm:p-7 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-[#0D7A5F]/12 dark:bg-[#2CC49B]/15 text-[#0D7A5F] dark:text-[#2CC49B] flex items-center justify-center">
            {mode === 'login' ? <Lock className="w-7 h-7" /> : <KeyRound className="w-7 h-7" />}
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#111C19] dark:text-[#ECF2F0] tracking-tight">
              {t('appName')}
            </h1>
            <p className="text-xs text-[#556660] dark:text-[#8FA39C] mt-0.5">
              {mode === 'login'
                ? t('lockScreenSubtitle')
                : mode === 'recover'
                  ? t('lockRecoverSubtitle')
                  : t('lockNewPasswordSubtitle')}
            </p>
          </div>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('lockUsername')}
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('lockPassword')}
                className="w-full min-h-[48px] pl-10 pr-11 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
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

            {error && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] px-1">
                {error}
              </p>
            )}

            {isLockedOut && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] px-1 num">
                {t('lockTooManyAttempts')} ({cooldownLeft}s)
              </p>
            )}

            <button
              type="submit"
              disabled={busy || isLockedOut}
              className="w-full min-h-[48px] rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {t('lockUnlockBtn')}
            </button>

            {config.biometricEnabled && config.biometricCredentialId && bioAvailable && (
              <button
                type="button"
                disabled={busy}
                onClick={handleFingerprint}
                className="w-full min-h-[48px] rounded-xl border border-[#15803D]/40 bg-[#16A34A]/12 hover:bg-[#16A34A]/18 dark:border-[#22C55E]/45 dark:bg-[#22C55E]/14 dark:hover:bg-[#22C55E]/20 text-[#166534] dark:text-[#6EE79A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Fingerprint className="w-5 h-5" />
                <span>{t('lockUseFingerprint')}</span>
              </button>
            )}

            {config.biometricEnabled && !config.biometricCredentialId && (
              <p className="text-[11px] text-center text-[#687A73] dark:text-[#7E928B] leading-snug px-1">
                {t('lockBioPendingHint')}
              </p>
            )}

            {config.recoveryPhoneHash && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('recover');
                }}
                className="w-full py-1.5 text-xs font-medium text-[#0D7A5F] dark:text-[#2CC49B] hover:underline cursor-pointer"
              >
                {t('lockForgotPassword')}
              </button>
            )}
          </form>
        )}

        {mode === 'recover' && (
          <form onSubmit={handleVerifyRecovery} className="space-y-3.5">
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t('lockUsername')}
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={`${t('lockRecoveryPhone')} (${config.recoveryPhoneHint})`}
                className="num w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] px-1">
                {error}
              </p>
            )}

            {isLockedOut && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] px-1 num">
                {t('lockTooManyAttempts')} ({cooldownLeft}s)
              </p>
            )}

            <button
              type="submit"
              disabled={busy || isLockedOut}
              className="w-full min-h-[48px] rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {t('lockVerifyBtn')}
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setMode('login');
              }}
              className="w-full py-1.5 text-xs font-medium text-[#556660] dark:text-[#8FA39C] hover:underline cursor-pointer"
            >
              {t('back')}
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#687A73] dark:text-[#7E928B] pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={4}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t('lockNewPassword')}
                className="w-full min-h-[48px] pl-10 pr-11 rounded-xl bg-[#F6F8F7] dark:bg-[#17211E] border border-[#DCE4E0] dark:border-[#24342F] text-sm text-[#111C19] dark:text-[#ECF2F0] placeholder:text-[#7B8E87] outline-none focus:border-[#0D7A5F] dark:focus:border-[#2CC49B]"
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

            {error && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] px-1">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-xl bg-[#0D7A5F] hover:bg-[#0A634D] dark:bg-[#2CC49B] dark:hover:bg-[#25B08B] text-white dark:text-[#0B1110] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {t('save')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
