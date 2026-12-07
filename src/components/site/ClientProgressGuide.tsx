import { ArrowRight, CircleHelp, MessageCircle } from 'lucide-react';
import { getClientProgressGuidance } from '@/lib/client-progress-guidance';

export function ClientProgressGuide({ status }: { status: string }) {
  const guide = getClientProgressGuidance(status);
  return (
    <section className="space-y-3 rounded-lg border border-primary/20 bg-primary/[0.03] p-3" aria-label="Explication de l’étape actuelle">
      <div className="flex items-start gap-2">
        <CircleHelp className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          <h5 className="text-sm font-semibold">{guide.title}</h5>
          <p className="mt-1 text-sm text-muted-foreground">{guide.explanation}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm"><span className="font-medium">Prochaine étape possible</span><span className="mt-1 block text-muted-foreground">{guide.nextStep}</span></p>
        </div>
        <div className="flex items-start gap-2">
          <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm"><span className="font-medium">Ce que vous pouvez faire</span><span className="mt-1 block text-muted-foreground">{guide.clientAction}</span></p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Les étapes indiquées sont informatives : elles ne constituent ni un délai garanti ni une confirmation d’opération non encore enregistrée.</p>
    </section>
  );
}
