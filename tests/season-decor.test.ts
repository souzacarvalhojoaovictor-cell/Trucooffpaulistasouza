import { describe, expect, it } from 'vitest';
import { seasonDecor, newYearAt } from '../src/ui/HomeDecor';

describe('decoração por data em Brasília (pedido 192)', () => {
  it('troca nas viradas certas, em qualquer fuso', () => {
    expect(seasonDecor(new Date('2026-12-25T23:59:59-03:00'))).toBe('natal');
    expect(seasonDecor(new Date('2026-12-26T00:00:00-03:00'))).toBe('anonovo');
    expect(seasonDecor(new Date('2026-12-26T02:30:00Z'))).toBe('natal'); // 23:30 de 25/12 em Brasília
    expect(seasonDecor(new Date('2026-12-31T23:59:59-03:00'))).toBe('anonovo');
    expect(seasonDecor(new Date('2027-01-01T00:00:00-03:00'))).toBe('feliz');
    expect(seasonDecor(new Date('2027-01-07T23:59:59-03:00'))).toBe('feliz');
    expect(seasonDecor(new Date('2027-01-08T00:00:00-03:00'))).toBe(null);
    expect(newYearAt(2027).toISOString()).toBe('2027-01-01T03:00:00.000Z');
  });
});
