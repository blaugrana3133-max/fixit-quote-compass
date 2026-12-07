import type { OperationalAnomaly } from '@/lib/operational-anomalies';

const nextStep = (code: OperationalAnomaly['code']): string => {
  switch (code) {
    case 'stale_assigned': return 'Contacter le partenaire pour confirmer la prise en charge ou réattribuer le dossier si nécessaire.';
    case 'stale_accepted': return 'Demander une date de démarrage et vérifier que les prochaines étapes sont planifiées.';
    case 'stale_progress': return 'Demander un point d’avancement, identifier le blocage et convenir d’une prochaine échéance.';
    case 'status_churn': return 'Relire l’historique avec le partenaire et clarifier le statut réel communiqué au client.';
    case 'partner_backlog': return 'Examiner la capacité du partenaire et répartir les dossiers après vérification humaine.';
  }
};

/** Builds a portable, human-review-only snapshot of the currently displayed operational alerts. */
export function buildOperationalReport(anomalies: OperationalAnomaly[], generatedAt = new Date()): string {
  const high = anomalies.filter(item => item.severity === 'high').length;
  const lines = [
    'REPAIRNOW — RAPPORT OPÉRATIONNEL',
    `Généré le : ${generatedAt.toLocaleString('fr-FR')}`,
    '',
    `Alertes affichées : ${anomalies.length}`,
    `Priorité élevée : ${high}`,
    `À surveiller : ${anomalies.length - high}`,
    '',
    'DÉTAIL DES ALERTES',
  ];
  if (!anomalies.length) lines.push('Aucune alerte dans le filtre actuellement sélectionné.');
  anomalies.forEach((item, index) => {
    lines.push(
      '',
      `${index + 1}. [${item.severity === 'high' ? 'PRIORITÉ ÉLEVÉE' : 'À SURVEILLER'}] ${item.title}`,
      `Partenaire : ${item.partner}`,
      `Intervention : ${item.interventionId}`,
      `Détail : ${item.detail}`,
      `Prochaine étape proposée : ${nextStep(item.code)}`,
    );
  });
  lines.push('', 'Note : signaux indicatifs calculés à partir des données disponibles. Vérification humaine requise ; aucune action automatique n’est déclenchée.');
  return lines.join('\n');
}
