/**
 * Tests de robustesse des entrees exposees par l'API (ENF-PERF-04).
 * Ils passent exclusivement par les routes via le helper fourni.
 */
import { beforeEach, describe, expect, test } from 'vitest';
import { api, jetonPassager, reinitialiser, DEMO } from '../helpers/api';

beforeEach(reinitialiser);

describe('fuzzing borne des validations publiques', () => {
  test.each([
    ['nom', 'A'.repeat(50_000)],
    ['telephone', '+237' + '6'.repeat(50_000)],
    ['permis', 'LT' + '1'.repeat(50_000)],
    ['plaque', 'LT ' + '1'.repeat(50_000) + ' AB'],
  ])('chauffeur: saisie longue (%s) rejetee en moins de 50 ms', async (champ, valeur) => {
    const saisie: Record<string, unknown> = {
      nom: 'Jean Paul', telephone: '+237699876543', motDePasse: 'motdepasse-fuzz',
      permis: 'LT1234567', plaque: 'LT 123 AB', dateNaissance: '1990-01-01',
      anneeMoto: 2022, position: { lat: 4.05, lon: 9.77 },
    };
    saisie[champ] = valeur;
    const debut = performance.now();
    const resultat = await api('POST', '/api/chauffeurs', { corps: saisie });
    const duree = performance.now() - debut;
    expect(resultat.statut).toBe(400);
    expect(duree).toBeLessThan(50);
  });

  test.each([
    { nom: 'x'.repeat(50_000), telephone: '+237699876543', motDePasse: 'motdepasse' },
    { nom: 'Jean Paul', telephone: '+237' + '6'.repeat(50_000), motDePasse: 'motdepasse' },
  ])('passager: charge de validation longue rejetee en moins de 50 ms', async (corps) => {
    const debut = performance.now();
    const resultat = await api('POST', '/api/auth/inscription', { corps });
    const duree = performance.now() - debut;
    expect(resultat.statut).toBe(400);
    expect(duree).toBeLessThan(50);
  });
});

describe('confidentialite des journaux (ENF-CONF-01)', () => {
  test('ANO-CONF-LOG : le journal masque telephone et mot de passe', async () => {
    const telephone = DEMO.passagers[0].telephone;
    const motDePasse = 'motdepasse-demo';
    await api('POST', '/api/auth/connexion', {
      corps: { telephone, motDePasse },
    });
    const journal = await api('GET', '/api/test/journal');
    const texte = JSON.stringify(journal.donnees);
    expect(texte).not.toContain(telephone);
    expect(texte).not.toContain(motDePasse);
  });

  test('ANO-CONF-GPS : une course ne journalise pas la position GPS', async () => {
    const token = await jetonPassager(0);
    await api('POST', '/api/courses', {
      jeton: token,
      corps: {
        depart: { lat: 4.0511, lon: 9.7679 },
        arrivee: { lat: 4.0612, lon: 9.7861 },
      },
    });
    const journal = await api('GET', '/api/test/journal');
    const texte = JSON.stringify(journal.donnees);
    expect(texte).not.toContain('4.0511');
    expect(texte).not.toContain('9.7679');
  });
});
