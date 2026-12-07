export type CampaignInput = { destination: string; source: string; medium: string; campaign: string; content?: string; term?: string };
const allowed = /^[a-z0-9][a-z0-9_-]{0,59}$/i;
export function buildCampaignUrl(input: CampaignInput): string {
  const url = new URL(input.destination);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('URL de destination invalide.');
  for (const [key, value] of Object.entries({ utm_source: input.source, utm_medium: input.medium, utm_campaign: input.campaign, utm_content: input.content ?? '', utm_term: input.term ?? '' })) {
    const clean = value.trim();
    if (clean && !allowed.test(clean)) throw new Error('Utilisez uniquement des lettres, chiffres, tirets et underscores dans les paramètres UTM.');
    if (clean) url.searchParams.set(key, clean.toLowerCase());
  }
  return url.toString();
}
export function readCampaignAttribution(href: string) {
  const url = new URL(href);
  const source = url.searchParams.get('utm_source');
  const medium = url.searchParams.get('utm_medium');
  const campaign = url.searchParams.get('utm_campaign');
  if (!source && !medium && !campaign) return { tagged: false as const, source: null, medium: null, campaign: null, channel: 'non-attribué' as const };
  const normalized = (medium ?? '').toLowerCase();
  const channel = normalized === 'cpc' || normalized === 'paid' ? 'publicité' : normalized === 'social' || normalized === 'social-paid' ? 'réseaux sociaux' : normalized === 'email' ? 'email' : normalized === 'organic' ? 'référencement naturel' : normalized === 'referral' ? 'partenaire / recommandation' : 'autre campagne';
  return { tagged: true as const, source, medium, campaign, channel };
}
