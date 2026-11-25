import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { escalationHistory } from '@/lib/operations.functions';
import type { EscalationEntry } from '@/lib/operations-rules';
import { useI18n } from '@/lib/i18n';
export function EscalationHistory(){
  const {t}=useI18n();const load=useServerFn(escalationHistory);const [rows,setRows]=useState<EscalationEntry[]>([]);const [error,setError]=useState(false);
  useEffect(()=>{load().then(setRows).catch(()=>setError(true));},[load]);
  const label=(r:EscalationEntry['resolution'])=>r==='pending'||r==='investigating'||r==='resolved'?t(`esc.${r}`):t(`security.${r}`);
  return <section className="border-b pb-4 space-y-3"><h2 className="font-semibold">{t('esc.title')}</h2>{error&&<p role="alert" className="text-destructive">{t('security.error')}</p>}
    <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="border-b"><tr><th className="py-2">{t('esc.date')}</th><th>{t('security.alerts')}</th><th>{t('esc.reason')}</th><th>{t('esc.owner')}</th><th>{t('esc.resolution')}</th></tr></thead>
    <tbody>{rows.map((r,i)=><tr key={i} className="border-b"><td className="py-2 pr-3 whitespace-nowrap">{new Date(r.at).toLocaleString()}</td><td className="font-mono pr-3">{r.alert}</td><td className="pr-3">{t('esc.reasonText').replace('{l}',String(r.level)).replace('{h}',String(r.delayHours))}</td><td className="font-mono pr-3">{r.responsible}</td><td>{label(r.resolution)}{r.resolvedAt&&<span className="block text-muted-foreground">{new Date(r.resolvedAt).toLocaleString()}</span>}</td></tr>)}</tbody></table>
    {!rows.length&&!error&&<p className="py-4 text-muted-foreground">{t('esc.empty')}</p>}</div></section>;
}
