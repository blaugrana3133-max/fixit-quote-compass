import { describe, expect, it } from 'vitest';
import { CATEGORIES, buildBrandDirectory, buildPartFamilies, getPartFamily, BRAND_RESEARCH_SOURCES } from '@/lib/catalog';

describe('RepairNow device catalogue', () => {
  it('keeps unique stable category slugs for quote drafts and server validation', () => {
    const slugs = CATEGORIES.map((category) => category.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(35);
    for (const category of CATEGORIES) {
      expect(category.name.length).toBeGreaterThan(2);
      expect(category.brands.length).toBeGreaterThan(0);
    }
  });

  it('covers the requested consumer electronics, mobility, home, health and workshop devices', () => {
    const catalogueText = CATEGORIES.flatMap((category) => [category.name, ...(category.keywords ?? [])]).join(' ').toLocaleLowerCase('fr');
    const requiredTerms = [
      'smartwatch', 'bracelet connecté', 'liseuse', 'bluetooth', 'vidéoprojecteur', 'barre de son',
      'enceinte connectée', 'chaîne hifi', 'platine vinyle', 'blu-ray', 'caméscope', 'action cam', 'drone',
      'ordinateur portable', 'ordinateur bureau', 'moniteur', 'nas', 'imprimante', 'scanner', 'disque dur externe',
      'routeur', 'console portable', 'réalité virtuelle', 'thermomix', 'air fryer', 'machine à café automatique',
      'blender', 'micro-ondes', 'four encastrable', 'aspirateur robot', 'aspirateur balai sans fil',
      "purificateur d'air", 'déshumidificateur', 'climatiseur mobile', 'ventilateur connecté', 'centrale vapeur',
      'thermostat connecté', 'serrure connectée', 'caméra de surveillance', 'sonnette vidéo', 'prise connectée',
      'brosse à dents électrique', 'rasoir', 'tondeuse électrique', 'épilateur', 'sèche-cheveux', 'lisseur',
      'tensiomètre', 'thermomètre médical sans contact', 'balance connectée', 'robot tondeuse',
      'taille-haie sans fil', 'perceuse', 'visseuse', 'nettoyeur', 'synthétiseur', 'batterie électronique',
      'trottinette', 'scooter électrique', 'vélo électrique', 'gyropode', 'hoverboard', 'monoroue',
      'skateboard électrique', 'voiture électrique', 'voiture hybride', 'moto électrique', 'quad électrique', 'kart électrique',
    ];
    for (const term of requiredTerms) expect(catalogueText, `Missing catalogue term: ${term}`).toContain(term);
  });
  it('exposes an expanded manufacturer directory and component taxonomy for every supported family', () => {
    const brands = buildBrandDirectory(CATEGORIES);
    const parts = buildPartFamilies(CATEGORIES);
    expect(brands.length).toBeGreaterThan(180);
    expect(new Set(brands.map((brand) => brand.name)).size).toBe(brands.length);
    expect(parts.length).toBeGreaterThanOrEqual(30);
    for (const category of CATEGORIES.filter((item) => item.slug !== 'autres')) {
      expect(category.brands.length, `No brands for ${category.slug}`).toBeGreaterThan(0);
      expect(getPartFamily(category.slug)?.parts.length, `No part taxonomy for ${category.slug}`).toBeGreaterThan(5);
    }
    expect(BRAND_RESEARCH_SOURCES.every((source) => source.url.startsWith('https://'))).toBe(true);
  });

});
