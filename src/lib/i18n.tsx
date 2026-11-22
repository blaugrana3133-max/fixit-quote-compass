// Minimal i18n layer: add a locale by adding a dictionary below; components read keys via useT().
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LOCALES = ["fr", "en"] as const; // ready for: es, de, it, pt, ar
export type Locale = (typeof LOCALES)[number];

const dict = {
  fr: {
    'security.role':'Rôle','security.action':'Action','security.result':'Résultat','security.from':'Du','security.to':'Au','security.search':'Recherche','security.settings':'Réglages des alertes','security.denied':'Refus avant alerte','security.minutes':'Fenêtre (minutes)','security.hours':'Rappel après (heures)','security.save':'Enregistrer','security.reason':'Commentaire de résolution obligatoire','security.verified':'Incident vérifié et clôturé','security.false_positive':'Faux positif confirmé','security.mitigated':'Mesures de protection appliquées','security.assign':'Me l’assigner','security.unassign':'Retirer le responsable','security.triggers':'Événements déclencheurs','security.overdue':'Délai de traitement dépassé','security.batchExport':'Exporter le bilan groupé','security.deliveries':'Livraison des notifications','security.pending':'En attente','security.sent':'Envoyée','security.failed_delivery':'En échec','security.attempts':'Tentatives','security.resend':'Renvoyer','security.backup':'Je suis l’administrateur de secours','security.escalated':'Escalade : alerte non traitée','security.timeline':'Chronologie','security.comment':'Commentaire','security.assignment':'Responsable','security.by':'par',
    'security.title':'Journal de sécurité','security.refresh':'Actualiser','security.alerts':'Alertes','security.audit':'Audit','security.events':'Événements','security.export':'Préparer un export masqué','security.download':'Télécharger CSV','security.retention':'Conservation : 90 jours. Les exports expirent avec leurs événements sources.','security.error':'Opération indisponible. Réessayez.','security.severity':'Sévérité','security.status':'Statut','security.all':'Tous','security.minimum':'Occurrences minimum','security.critical':'Critique','security.high':'Élevée','security.medium':'Modérée','security.open':'Ouverte','security.investigating':'En cours','security.resolved':'Résolue','security.applyStatus':'Statut à appliquer','security.process':'Traiter la sélection','security.confirm':'Confirmer','security.cancel':'Annuler','security.success':'Réussies','security.conflict':'Mise à jour récente : actualisez','security.remaining':'Restantes','security.failed':'Échecs','security.retry':'Relancer uniquement les échecs','security.date':'Date','security.event':'Événement','security.count':'Occurrences','security.details':'Détails','security.select':'Sélectionner','security.empty':'Aucun événement correspondant.','security.similar':'Alertes similaires','security.history':'Historique individuel','security.before':'Supprimer les événements antérieurs au','security.delete':'Supprimer','security.deleteConfirm':'Supprimer ces événements et révoquer les exports existants ?','security.login':'Continuer avec Google','security.logout':'Se déconnecter','security.admin':'Administration sécurité','security.revoke':'Révoquer le lien','security.revoked':'Lien révoqué',
    "nav.home": "Accueil", "nav.repairs": "Nos réparations", "nav.how": "Comment ça marche",
    "nav.find": "Trouver un réparateur", "nav.pricing": "Tarifs", "nav.about": "À propos",
    "nav.contact": "Contact", "nav.login": "Se connecter", "nav.quote": "Obtenir un devis",
    "slogan": "Votre réparation, notre priorité.",
  },
  en: {
    'security.role':'Role','security.action':'Action','security.result':'Result','security.from':'From','security.to':'To','security.search':'Search','security.settings':'Alert settings','security.denied':'Denials before alert','security.minutes':'Window (minutes)','security.hours':'Reminder after (hours)','security.save':'Save','security.reason':'Required resolution comment','security.verified':'Incident verified and closed','security.false_positive':'Confirmed false positive','security.mitigated':'Protective measures applied','security.assign':'Assign to me','security.unassign':'Remove assignee','security.triggers':'Triggering events','security.overdue':'Processing deadline exceeded','security.batchExport':'Export batch report','security.deliveries':'Notification delivery','security.pending':'Pending','security.sent':'Sent','security.failed_delivery':'Failed','security.attempts':'Attempts','security.resend':'Resend','security.backup':'I am the backup administrator','security.escalated':'Escalation: unhandled alert','security.timeline':'Timeline','security.comment':'Comment','security.assignment':'Assignee','security.by':'by',
    'security.title':'Security journal','security.refresh':'Refresh','security.alerts':'Alerts','security.audit':'Audit','security.events':'Events','security.export':'Prepare masked export','security.download':'Download CSV','security.retention':'Retention: 90 days. Exports expire with their source events.','security.error':'Operation unavailable. Please retry.','security.severity':'Severity','security.status':'Status','security.all':'All','security.minimum':'Minimum occurrences','security.critical':'Critical','security.high':'High','security.medium':'Medium','security.open':'Open','security.investigating':'Investigating','security.resolved':'Resolved','security.applyStatus':'Target status','security.process':'Process selection','security.confirm':'Confirm','security.cancel':'Cancel','security.success':'Succeeded','security.conflict':'Recently updated: refresh','security.remaining':'Remaining','security.failed':'Failed','security.retry':'Retry failures only','security.date':'Date','security.event':'Event','security.count':'Occurrences','security.details':'Details','security.select':'Select','security.empty':'No matching events.','security.similar':'Similar alerts','security.history':'Individual history','security.before':'Delete events before','security.delete':'Delete','security.deleteConfirm':'Delete these events and revoke existing exports?','security.login':'Continue with Google','security.logout':'Sign out','security.admin':'Security administration','security.revoke':'Revoke link','security.revoked':'Link revoked',
    "nav.home": "Home", "nav.repairs": "Repairs", "nav.how": "How it works",
    "nav.find": "Find a repairer", "nav.pricing": "Pricing", "nav.about": "About",
    "nav.contact": "Contact", "nav.login": "Sign in", "nav.quote": "Get a quote",
    "slogan": "Your repair, our priority.",
  },
} satisfies Record<Locale, Record<string, string>>;

type Key = keyof (typeof dict)["fr"];
const Ctx = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({ locale: "fr", setLocale: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  useEffect(() => {
    const saved = localStorage.getItem("rn-locale");
    if (saved === "en" || saved === "fr") setLocaleState(saved);
  }, []);
  const setLocale = (l: Locale) => { setLocaleState(l); localStorage.setItem("rn-locale", l); document.documentElement.lang = l; };
  return <Ctx.Provider value={{ locale, setLocale }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const { locale, setLocale } = useContext(Ctx);
  return { locale, setLocale, t: (k: Key) => dict[locale][k] ?? dict.fr[k] };
}
