import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Bell, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { markAllRepairerNotificationsRead, markRepairerNotificationRead } from '@/lib/operations.functions';
import { dedupeRepairerNotifications, type RepairerNotification } from '@/lib/operations-rules';

export function NotificationCenter({ notifications }: { notifications: RepairerNotification[] }) {
  const { t, locale } = useI18n();
  const markRead = useServerFn(markRepairerNotificationRead);
  const markAllRead = useServerFn(markAllRepairerNotificationsRead);
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const visibleNotifications = dedupeRepairerNotifications(notifications);
  const unread = visibleNotifications.filter(notification => !notification.read_at).length;
  const rows = unreadOnly ? visibleNotifications.filter(notification => !notification.read_at) : visibleNotifications;

  async function readAll() {
    if (!unread || busy) return;
    setBusy('all');
    setError('');
    try {
      await markAllRead();
      await queryClient.invalidateQueries({ queryKey: ['professional-workspace'] });
    } catch {
      setError(t('notice.markAllError'));
    } finally {
      setBusy('');
    }
  }

  async function read(id: string) {
    setBusy(id);
    setError('');
    try {
      await markRead({ data: { id } });
      await queryClient.invalidateQueries({ queryKey: ['professional-workspace'] });
    } catch {
      setError(t('work.error'));
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="space-y-4 border-b pb-6" aria-labelledby="notification-center-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="notification-center-title" className="flex items-center gap-2 text-xl font-semibold">
          <Bell className="text-primary" aria-hidden="true" />
          {t('notice.title')}
          {unread > 0 && <span className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">{unread} {t('notice.unread')}</span>}
        </h2>
        <div className="flex gap-2" aria-label={t('notice.title')}>
          <Button type="button" size="sm" variant={unreadOnly ? 'outline' : 'default'} onClick={() => setUnreadOnly(false)}>{t('notice.all')}</Button>
          <Button type="button" size="sm" variant={unreadOnly ? 'default' : 'outline'} onClick={() => setUnreadOnly(true)}>{t('notice.unread')}</Button>
        </div>
      </div>
      {unread > 0 && <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void readAll()}>{t('notice.markAllRead')}</Button>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!rows.length && <p className="text-muted-foreground">{t('notice.empty')}</p>}
      <div>
        {rows.map(notification => (
          <article key={notification.id} className="flex flex-wrap items-center gap-3 border-b py-4 last:border-0">
            <div className="min-w-0 flex-1">
              <h3 className="font-medium">{t(`notice.${notification.type}`)}</h3>
              <p className="text-sm text-muted-foreground">
                {new Date(notification.created_at).toLocaleString(locale)}
                {notification.read_at && ` · ${t('notice.read')} ${new Date(notification.read_at).toLocaleString(locale)}`}
              </p>
            </div>
            <a className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline" href={`#intervention-${notification.intervention_id}`}>
              {t('notice.open')}<ChevronRight className="size-4" aria-hidden="true" />
            </a>
            {!notification.read_at && (
              <Button type="button" size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void read(notification.id)}>
                <Check aria-hidden="true" />{t('notice.markRead')}
              </Button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
