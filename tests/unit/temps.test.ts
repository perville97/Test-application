import { describe, expect, test } from 'vitest';
import { enDouala, parseDateIso } from '@/domain/temps';

describe('enDouala (ENF-HOR-01)', () => {
  test.each([
    ['2026-11-23T22:59:00Z', { annee: 2026, mois: 11, jour: 23, heure: 23, minute: 59 }],
    ['2026-11-23T23:00:00Z', { annee: 2026, mois: 11, jour: 24, heure: 0, minute: 0 }],
    ['2026-12-31T23:30:00Z', { annee: 2027, mois: 1, jour: 1, heure: 0, minute: 30 }],
  ])('%s correspond aux composantes calendaires de Douala', (iso, attendu) => {
    expect(enDouala(new Date(iso))).toEqual(attendu);
  });
});

describe('parseDateIso (EF-CHF-06)', () => {
  test.each([
    ['2005-11-23', { annee: 2005, mois: 11, jour: 23 }],
    ['2024-02-29', { annee: 2024, mois: 2, jour: 29 }],
  ])('accepte la date ISO valide %s', (date, attendu) => {
    expect(parseDateIso(date)).toEqual(attendu);
  });

  test.each([
    null,
    20051123,
    {},
    'x2005-11-23',
    '2005-11-23x',
    '2005-02-29',
    '2005-13-01',
    '2005-00-01',
  ])('rejette une valeur qui ne représente pas une date AAAA-MM-JJ valide', (date) => {
    expect(parseDateIso(date)).toBeNull();
  });
});
