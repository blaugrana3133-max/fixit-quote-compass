import { expect, it } from 'vitest';
import { loginDestination } from '@/lib/login-destination';
it('only permits the client or professional workspace after sign-in', () => {
  expect(loginDestination('/mes-devis')).toBe('/mes-devis');
  expect(loginDestination('/espace-reparateur')).toBe('/espace-reparateur');
  expect(loginDestination('https://other.example')).toBeNull();
  expect(loginDestination('/admin-securite')).toBeNull();
  expect(loginDestination(null)).toBeNull();
});