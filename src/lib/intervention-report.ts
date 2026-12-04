export type InterventionReportEvent = { status: string; created_at: string };

export type InterventionReportInput = {
  company: string;
  clientName: string;
  clientEmail: string;
  device: string;
  issue: string;
  requestDescription: string;
  interventionStatus: string;
  createdAt: string;
  diagnosis: string;
  workPerformed: string;
  partsUsed: string;
  testsPerformed: string;
  recommendations: string;
  events: InterventionReportEvent[];
  locale?: 'fr' | 'en';
};

const clean = (value: string) => value.trim().replace(/\r\n?/g, '\n');

/** Build a customer-ready report from information explicitly entered or already visible to the professional. */
export function buildInterventionReport(input: InterventionReportInput) {
  const fr = input.locale !== 'en';
  const label = (fr ? {
    title: 'COMPTE RENDU DE RÉPARATION', company: 'Professionnel', client: 'Client', email: 'E-mail', device: 'Appareil', issue: 'Panne signalée', request: 'Description initiale', status: 'Statut de l’intervention', opened: 'Demande créée le', diagnosis: 'Diagnostic / constat', work: 'Travaux réalisés', parts: 'Pièces utilisées', tests: 'Tests effectués', advice: 'Conseils et recommandations', history: 'Historique de l’intervention', generated: 'Compte rendu généré le', disclaimer: 'Ce compte rendu reprend les informations saisies par le professionnel. Il ne constitue pas une garantie supplémentaire ni une expertise indépendante.'
  } : {
    title: 'REPAIR REPORT', company: 'Professional', client: 'Customer', email: 'Email', device: 'Device', issue: 'Reported issue', request: 'Initial description', status: 'Intervention status', opened: 'Request created', diagnosis: 'Diagnosis / findings', work: 'Work performed', parts: 'Parts used', tests: 'Tests performed', advice: 'Advice and recommendations', history: 'Intervention history', generated: 'Report generated', disclaimer: 'This report reflects information entered by the professional. It does not create an additional warranty or constitute an independent expert assessment.'
  });
  const lines = [
    label.title,
    '='.repeat(label.title.length),
    `${label.company}: ${clean(input.company) || '—'}`,
    `${label.client}: ${clean(input.clientName) || '—'}`,
    `${label.email}: ${clean(input.clientEmail) || '—'}`,
    `${label.device}: ${clean(input.device) || '—'}`,
    `${label.issue}: ${clean(input.issue) || '—'}`,
    `${label.request}: ${clean(input.requestDescription) || '—'}`,
    `${label.status}: ${clean(input.interventionStatus) || '—'}`,
    `${label.opened}: ${input.createdAt || '—'}`,
    '',
    `${label.diagnosis}:`, clean(input.diagnosis) || '—',
    '',
    `${label.work}:`, clean(input.workPerformed) || '—',
    '',
    `${label.parts}:`, clean(input.partsUsed) || '—',
    '',
    `${label.tests}:`, clean(input.testsPerformed) || '—',
    '',
    `${label.advice}:`, clean(input.recommendations) || '—',
    '',
    `${label.history}:`,
    ...(input.events.length ? input.events.map(event => `- ${event.created_at}: ${event.status}`) : ['—']),
    '',
    `${label.generated}: ${new Date().toLocaleString(input.locale === 'en' ? 'en-GB' : 'fr-FR')}`,
    '',
    label.disclaimer,
  ];
  return lines.join('\n');
}
