import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Bell } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { notificationPreferences } from '@/lib/operations.functions';
import { notificationTypes, defaultPreferences, type Preferences } from '@/lib/operations-rules';
import { useI18n } from '@/lib/i18n';

export function NotificationPreferences() {
  const { t } = useI18n();
  const savePreferences = useServerFn(notificationPreferences);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<'work.error' | ''>('');

  useEffect(() => {
    let active = true;

    savePreferences({ data: undefined })
      .then((saved) => {
        if (active) setPreferences(saved);
      })
      .catch(() => {
        if (active) setError('work.error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [savePreferences]);

  async function toggle(key: keyof Preferences, value: boolean) {
    // Serialise preference writes: rapid toggles could otherwise complete out
    // of order and leave the server with an older value than the visible UI.
    if (saving || loading) return;

    const previous = preferences;
    const next = { ...previous, [key]: value };
    setPreferences(next);
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const saved = await savePreferences({ data: next });
      setPreferences(saved);
      setMessage(t('prefs.saved'));
    } catch {
      setPreferences(previous);
      setError('work.error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-3 border-b pb-6" aria-labelledby="notification-preferences-title" aria-busy={loading || saving}>
      <h2 id="notification-preferences-title" className="flex items-center gap-2 text-xl font-semibold">
        <Bell className="text-primary" aria-hidden="true" />
        {t('prefs.title')}
      </h2>
      {notificationTypes.map((key) => (
        <label key={key} className="flex max-w-xl items-center justify-between gap-4">
          <span>{t(`prefs.${key}`)}</span>
          <Switch
            checked={preferences[key]}
            disabled={loading || saving}
            onCheckedChange={(value) => void toggle(key, value)}
            aria-label={t(`prefs.${key}`)}
          />
        </label>
      ))}
      {message && <p role="status" className="text-sm text-primary">{message}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
    </section>
  );
}
