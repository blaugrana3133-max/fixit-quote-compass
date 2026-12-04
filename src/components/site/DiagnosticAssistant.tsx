import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Camera, CheckCircle2, LoaderCircle, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n';
import { generateDiagnostic } from '@/lib/diagnostic.functions';
import { DIAGNOSTIC_PHOTO_BYTES, DIAGNOSTIC_PHOTO_LIMIT, type Diagnostic } from '@/lib/diagnostic-rules';

type Photo = { url: string; name: string };

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Lecture de la photo impossible.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscale large diagnostic photos before sending them to the AI service.
 * The original is retained whenever the browser cannot decode/encode it or
 * when conversion would make the payload larger.
 */
async function readPhoto(file: File): Promise<Photo> {
  if (typeof createImageBitmap !== 'function' || (file.size <= 900_000)) {
    return { url: await readAsDataUrl(file), name: file.name };
  }

  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const maxDimension = 1600;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return { url: await readAsDataUrl(file), name: file.name };
    context.drawImage(bitmap, 0, 0, width, height);

    const optimized = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, 'image/webp', 0.82),
    );
    if (!optimized || optimized.type !== 'image/webp' || optimized.size >= file.size) {
      return { url: await readAsDataUrl(file), name: file.name };
    }
    return { url: await readAsDataUrl(optimized), name: file.name };
  } catch {
    // Keep the existing supported-image path available on older browsers.
    return { url: await readAsDataUrl(file), name: file.name };
  } finally {
    bitmap?.close();
  }
}

export function DiagnosticAssistant({ interventionId }: { interventionId: string }) {
  const { t, locale } = useI18n();
  const analyse = useServerFn(generateDiagnostic);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<Diagnostic | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = Array.from(input.files ?? []);
    input.value = '';
    setError('');
    setResult(null);
    const available = DIAGNOSTIC_PHOTO_LIMIT - photos.length;
    const accepted = selected.slice(0, available);
    const valid = accepted.every(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
      file.size > 0 && file.size <= DIAGNOSTIC_PHOTO_BYTES
    );
    if (!valid || selected.length > available) {
      setError(t('ai.invalid'));
      return;
    }
    if (accepted.length === 0) return;
    setProcessingPhotos(true);
    try {
      const added = await Promise.all(accepted.map(readPhoto));
      setPhotos(current => [...current, ...added].slice(0, DIAGNOSTIC_PHOTO_LIMIT));
    } catch {
      setError(t('ai.invalid'));
    } finally {
      setProcessingPhotos(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await analyse({
        data: {
          interventionId,
          description,
          photos: photos.map(photo => photo.url),
          locale,
          consent: true,
        },
      });
      if (response.ok) setResult(response.diagnostic);
      else setError(t(`ai.${response.reason}`));
    } catch {
      setError(t('ai.unavailable'));
    } finally {
      setBusy(false);
    }
  }

  const money = (cents: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);

  return (
    <details className="rounded-lg border bg-card p-4">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold">
        <Sparkles className="size-5 text-primary" aria-hidden="true" />
        {t('ai.title')}
      </summary>
      <div className="mt-5 space-y-5">
        <p className="text-sm text-muted-foreground">{t('ai.privacy')}</p>
        <form className="space-y-5" onSubmit={submit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium">{t('ai.description')}</span>
            <Textarea
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              value={description}
              disabled={busy}
              onChange={event => { setDescription(event.target.value); setResult(null); setError(''); }}
            />
          </label>
          <div className="space-y-3">
            <label className="block space-y-2">
              <span className="flex items-center gap-2 text-sm font-medium"><Camera className="size-4" aria-hidden="true" />{t('ai.photos')}</span>
              <input
                className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-medium file:text-primary-foreground disabled:opacity-50"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={busy || processingPhotos || photos.length >= DIAGNOSTIC_PHOTO_LIMIT}
                aria-busy={processingPhotos}
                onChange={addPhotos}
                aria-describedby={`photo-limit-${interventionId}`}
              />
            </label>
            <p id={`photo-limit-${interventionId}`} className="text-sm text-muted-foreground">{t('ai.photoLimit')}</p>
            {photos.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo, index) => (
                  <li key={`${photo.name}-${index}`} className="relative overflow-hidden rounded-lg border">
                    <img src={photo.url} alt={photo.name} loading="lazy" decoding="async" width={160} height={160} className="aspect-square size-full object-cover" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute right-2 top-2 size-8"
                      disabled={busy}
                      aria-label={`${t('ai.remove')} : ${photo.name}`}
                      onClick={() => { setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index)); setResult(null); }}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input
              className="mt-1 size-4 accent-primary"
              type="checkbox"
              required
              checked={consent}
              disabled={busy}
              onChange={event => setConsent(event.target.checked)}
            />
            <span>{t('ai.consent')}</span>
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={busy || !consent || description.trim().length < 10}>
            {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
            {busy ? t('ai.loading') : t('ai.generate')}
          </Button>
          <span className="sr-only" role="status" aria-live="polite">{busy ? t('ai.loading') : ''}</span>
        </form>

        {result && (
          <article className="space-y-5 rounded-lg border border-primary/30 bg-muted/30 p-4" aria-live="polite">
            <div>
              <p className="whitespace-pre-wrap">{result.diagnosis}</p>
              <p className="mt-2 text-sm font-medium text-primary">{t('ai.review')}</p>
            </div>
            {result.checks.length > 0 && (
              <section>
                <h4 className="mb-2 flex items-center gap-2 font-semibold"><CheckCircle2 className="size-5 text-primary" aria-hidden="true" />{t('ai.checks')}</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">{result.checks.map((check, index) => <li key={index}>{check}</li>)}</ul>
              </section>
            )}
            {result.warnings.length > 0 && (
              <section>
                <h4 className="mb-2 flex items-center gap-2 font-semibold"><ShieldAlert className="size-5 text-destructive" aria-hidden="true" />{t('ai.warnings')}</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">{result.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
              </section>
            )}
            <section>
              <h4 className="mb-2 font-semibold">{t('work.details')}</h4>
              <p className="whitespace-pre-wrap text-sm">{result.quoteDescription}</p>
              <p className="mt-3 font-medium">
                {t('ai.estimate')} : {result.minCents === null || result.maxCents === null
                  ? t('ai.unknown')
                  : result.minCents === result.maxCents
                    ? money(result.minCents)
                    : `${money(result.minCents)} – ${money(result.maxCents)}`}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{t('ai.noGuarantee')}</p>
            </section>
          </article>
        )}
      </div>
    </details>
  );
}
