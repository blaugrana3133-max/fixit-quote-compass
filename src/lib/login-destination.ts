export type LoginDestination = '/mes-devis' | '/espace-reparateur';
export function loginDestination(value: string | null): LoginDestination | null {
  return value === '/mes-devis' || value === '/espace-reparateur' ? value : null;
}