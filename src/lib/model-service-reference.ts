export const manufacturerRepairResources = [
  {
    id: 'apple',
    manufacturer: 'Apple',
    title: 'Self Service Repair — manuels et pièces officiels',
    url: 'https://support.apple.com/fr-fr/self-service-repair',
    scope: 'iPhone, iPad, Mac, écrans Apple et produits Beats selon les modèles éligibles',
    note: 'Le manuel exact du modèle décrit les étapes, pièces, outils et éventuels outils logiciels de post-réparation.',
  },
  {
    id: 'samsung',
    manufacturer: 'Samsung',
    title: 'Self-repair Samsung France',
    url: 'https://www.samsung.com/fr/support/self-repair/',
    scope: 'Certains smartphones, tablettes, ordinateurs et appareils Samsung',
    note: 'Rechercher la référence produit dans Manuels et Logiciels ; la disponibilité dépend du modèle et du pays.',
  },
  {
    id: 'google-pixel',
    manufacturer: 'Google Pixel',
    title: 'Manuels de réparation Pixel — aide officielle',
    url: 'https://support.google.com/pixelphone/answer/14257407?hl=fr',
    scope: 'Manuels annoncés pour Pixel 6a et modèles ultérieurs, selon les réparations prises en charge',
    note: 'Google indique aussi des outils de diagnostic avant/après réparation ; vérifier la compatibilité exacte du modèle.',
  },
] as const;

export const modelReferenceChecklist = [
  'Référence commerciale ET code modèle exact relevés sur l’appareil ou sa documentation',
  'Variante régionale, capacité et génération confirmées ; ne pas se fier au seul nom commercial',
  'Révision/date du manuel et pays/région de la procédure vérifiés',
  'Type de réparation explicitement couvert par ce manuel',
  'Référence de pièce et compatibilité confirmées pour cette variante',
  'Outils, consommables, avertissements et opérations post-réparation vérifiés',
] as const;

export function isOfficialManufacturerResource(url: string, manufacturerId: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (manufacturerId === 'apple') return host === 'support.apple.com' || host.endsWith('.apple.com');
    if (manufacturerId === 'samsung') return host === 'samsung.com' || host.endsWith('.samsung.com');
    if (manufacturerId === 'google-pixel') return host === 'support.google.com' || host.endsWith('.google.com');
    return false;
  } catch {
    return false;
  }
}
