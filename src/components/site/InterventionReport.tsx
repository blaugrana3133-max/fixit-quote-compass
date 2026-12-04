import { useState, type FormEvent } from 'react';
import { ClipboardCopy, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { buildInterventionReport, type InterventionReportEvent } from '@/lib/intervention-report';

type Props = {
  company: string;
  clientName: string;
  clientEmail: string;
  device: string;
  issue: string;
  requestDescription: string;
  interventionStatus: string;
  createdAt: string;
  events: InterventionReportEvent[];
  locale: 'fr' | 'en';
};

export function InterventionReport(props: Props) {
  const fr = props.locale === 'fr';
  const [diagnosis, setDiagnosis] = useState('');
  const [workPerformed, setWorkPerformed] = useState('');
  const [partsUsed, setPartsUsed] = useState('');
  const [testsPerformed, setTestsPerformed] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [report, setReport] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  function generate(event: FormEvent) {
    event.preventDefault();
    if (diagnosis.trim().length < 10 || workPerformed.trim().length < 10) {
      setError(fr ? 'Renseignez un diagnostic et les travaux réalisés (10 caractères minimum chacun).' : 'Enter a diagnosis and the work performed (at least 10 characters each).');
      return;
    }
    setError('');
    setReport(buildInterventionReport({ ...props, diagnosis, workPerformed, partsUsed, testsPerformed, recommendations }));
    setCopied(false);
  }

  function download() {
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compte-rendu-reparation-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return <details className="border-l-2 border-accent pl-4">
    <summary className="flex cursor-pointer items-center gap-2 font-medium"><FileText className="size-4 text-primary"/>{fr ? 'Créer un compte rendu client' : 'Create customer repair report'}</summary>
    <form onSubmit={generate} className="mt-3 space-y-3">
      <p className="text-sm text-muted-foreground">{fr ? 'Préparez un document récapitulatif à remettre au client. Il est généré localement et n’est pas enregistré dans le dossier.' : 'Prepare a summary document for the customer. It is generated locally and is not saved to the case.'}</p>
      <label className="block space-y-1">{fr ? 'Diagnostic / constat *' : 'Diagnosis / findings *'}<Textarea required minLength={10} maxLength={3000} value={diagnosis} onChange={e => setDiagnosis(e.target.value)}/></label>
      <label className="block space-y-1">{fr ? 'Travaux réalisés *' : 'Work performed *'}<Textarea required minLength={10} maxLength={3000} value={workPerformed} onChange={e => setWorkPerformed(e.target.value)}/></label>
      <label className="block space-y-1">{fr ? 'Pièces utilisées (facultatif)' : 'Parts used (optional)'}<Textarea maxLength={1500} value={partsUsed} onChange={e => setPartsUsed(e.target.value)}/></label>
      <label className="block space-y-1">{fr ? 'Tests effectués (facultatif)' : 'Tests performed (optional)'}<Textarea maxLength={1500} value={testsPerformed} onChange={e => setTestsPerformed(e.target.value)}/></label>
      <label className="block space-y-1">{fr ? 'Conseils au client (facultatif)' : 'Customer recommendations (optional)'}<Textarea maxLength={1500} value={recommendations} onChange={e => setRecommendations(e.target.value)}/></label>
      <Button type="submit"><FileText/>{fr ? 'Générer le compte rendu' : 'Generate report'}</Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </form>
    {report && <div className="mt-4 space-y-3">
      <label className="block space-y-1 font-medium">{fr ? 'Aperçu modifiable' : 'Editable preview'}<Textarea rows={16} value={report} onChange={e => setReport(e.target.value)}/></label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => { void navigator.clipboard.writeText(report).then(() => setCopied(true)).catch(() => setError(fr ? 'Copie impossible dans ce navigateur.' : 'Clipboard access is unavailable.')); }}><ClipboardCopy/>{copied ? (fr ? 'Copié' : 'Copied') : (fr ? 'Copier' : 'Copy')}</Button>
        <Button type="button" variant="outline" onClick={download}><Download/>{fr ? 'Télécharger le .txt' : 'Download .txt'}</Button>
        {props.clientEmail && <Button asChild variant="outline"><a href={`mailto:${props.clientEmail}?subject=${encodeURIComponent(fr ? 'Compte rendu de réparation' : 'Repair report')}&body=${encodeURIComponent(report)}`}>{fr ? 'Préparer un e-mail' : 'Prepare email'}</a></Button>}
      </div>
      <p className="text-xs text-muted-foreground">{fr ? 'Vérifiez le contenu avant de le transmettre. L’envoi de l’e-mail reste à votre initiative.' : 'Review the content before sharing. Sending the email remains your responsibility.'}</p>
    </div>}
  </details>;
}
