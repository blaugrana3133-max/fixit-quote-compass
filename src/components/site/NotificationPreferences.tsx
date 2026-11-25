import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Bell } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { notificationPreferences } from '@/lib/operations.functions';
import { notificationTypes, defaultPreferences, type Preferences } from '@/lib/operations-rules';
import { useI18n } from '@/lib/i18n';
export function NotificationPreferences(){
  const {t}=useI18n();const fn=useServerFn(notificationPreferences);const [prefs,setPrefs]=useState<Preferences>(defaultPreferences);const [msg,setMsg]=useState('');const [error,setError]=useState('');
  useEffect(()=>{fn({data:undefined}).then(setPrefs).catch(()=>{});},[fn]);
  async function toggle(k:keyof Preferences,v:boolean){const next={...prefs,[k]:v};setPrefs(next);setMsg('');setError('');try{await fn({data:next});setMsg(t('prefs.saved'));}catch(e){setPrefs(prefs);setError(e instanceof Error?e.message:t('work.error'));}}
  return <section className="border-b pb-6 space-y-3"><h2 className="text-xl font-semibold flex items-center gap-2"><Bell className="text-primary"/>{t('prefs.title')}</h2>
    {notificationTypes.map(k=><label key={k} className="flex items-center justify-between gap-4 max-w-xl"><span>{t(`prefs.${k}`)}</span><Switch checked={prefs[k]} onCheckedChange={v=>void toggle(k,v)} aria-label={t(`prefs.${k}`)}/></label>)}
    {msg&&<p role="status" className="text-primary text-sm">{msg}</p>}{error&&<p role="alert" className="text-destructive text-sm">{error}</p>}</section>;
}
