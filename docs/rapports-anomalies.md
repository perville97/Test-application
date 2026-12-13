# Rapports d'anomalie

Les anomalies ci-dessous ont été reproduites par `npm test` le 12/12/2026 sur la version livrée (Node.js 24.22.2; 41 échecs ANO sur 385 tests). Ajouter le hash du commit avant remise.

| ID / exigence | Reproduction et attendu | Résultat rapporté / test démonstrateur | Priorité |
|---|---|---|---|
| ANO-TAR-04 — EF-TAR-04 | Estimer 2 900 m, attente 240 s, jour. Attendu : 4 tranches, 1 minute, 625 FCFA. | 6 525 FCFA rapportés; `tests/api/estimations.api.test.ts` › ANO-TAR-04. | Haute — surfacturation |
| ANO-H5 — EF-TAR-06 / ENF-HOR-01 | Estimer 2 600 m à 22:00 heure de Douala. Attendu : 800 FCFA. | 600 FCFA rapportés; `tests/api/estimations.api.test.ts` › ANO-H5. | Haute — tarif incorrect |
| ANO-ELI — EF-ATT-01 | Chauffeur disponible mais suspendu ou hors rayon; il ne doit pas être éligible. | MC/DC échoue sur les cas consignés; `tests/unit/eligibilite.test.ts` › ELI-3 / MC/DC T3-T4. | Haute — affectation abusive |
| ANO-DN-I1 — EF-CHF-06 | Date de naissance 24/11/2005 à la date de test du 23/11/2026; 21 ans non révolus. | Saisie acceptée selon notes; `tests/unit/inscription.test.ts` › ANO-DN-I1. | Moyenne — inscription non conforme |
| ANO-ANN-R4 — F6 R4 | Passager annule à l'état ARRIVEE. Attendu : frais 300 FCFA. | Montant rapporté incorrect; `tests/unit/annulation.test.ts` › ANO-ANN-R4 et `tests/api/courses.api.test.ts`. | Moyenne — frais incorrects |
| ANO-JWT-EXP — EF-AUT-04 | Se connecter, décoder le JWT. Attendu : `exp` à l'émission + 7 200 s. | Claim absent rapporté; `tests/api/auth.api.test.ts` › ANO-JWT-EXP. | Critique — jeton sans expiration |
| ANO-JWT-SECRET — ENF-SEC-02 | Présenter un JWT HS256 signé avec le secret codé en dur `bendskin`. Attendu : 401. | Jeton accepté selon notes; `tests/api/auth.api.test.ts` › ANO-JWT-SECRET. | Critique — usurpation |
| ANO-CONF — ENF-CONF-01 | Se connecter puis lire le journal de test. Attendu : aucun mot de passe ni téléphone complet. | Mot de passe et téléphone consignés par la revue du code; `tests/api/auth.api.test.ts` › ANO-CONF, `tests/securite/validation.fuzz.test.ts` › ANO-CONF-LOG. | Critique — données personnelles exposées |
| ANO-CONF-GPS — ENF-CONF-01 | Créer une course avec coordonnées distinctives puis rechercher ces valeurs dans le journal. | Test ajouté; il passe pour ce scénario (aucune coordonnée retrouvée). | — |
| ANO-GEO-REFLEXIVITE — EF-TAR-01 | Pour chacun de 2 000 points déterministes, calculer d(A,A). Attendu : 0 m. | Assertion échoue pour certains points; `tests/unit/geo.proprietes.test.ts` › ANO-GEO-REFLEXIVITE. | Haute — distance fausse, propagée au tarif |
| ANO-SEC-01 — EF-CYC-02 / ENF-SEC-01 | Créer une course avec un passager et demander sa lecture avec un autre passager. Attendu : 403. | Accès rapporté comme accepté; `tests/api/courses.api.test.ts` › ANO-SEC-01. | Critique — divulgation de trajet |
| ANO-ATT-01 — EF-ATT-01 | Pas de chauffeur dans le rayon de 3 km. Attendu : 409 et course DEMANDEE. | Attribution hors rayon rapportée; `tests/api/courses.api.test.ts` › ANO-ATT-01. | Haute — affectation invalide |
| ANO-PAI-DELAI — EF-PAI-06 / ENF-ROB-01 | Configurer la passerelle en délai dépassé. Attendu : 504, état TERMINEE, aucune écriture comptable. | Succès rapporté à tort; `tests/api/paiement.api.test.ts` › ANO-PAI-DELAI. | Critique — paiement/état incohérent |
| ANO-PAI-DOUBLE — EF-PAI-03 / EF-PAI-07 | Envoyer deux paiements concurrents. Attendu : un succès au plus, l'autre 409; un seul débit. | Deux succès rapportés; `tests/api/paiement.api.test.ts` › ANO-PAI-DOUBLE. | Critique — double débit |

Le test précédemment nommé `ANO-ADM-STATS` a été retiré : il comparait le chiffre d'affaires à lui-même et ne pouvait pas démontrer le défaut annoncé. Le test de grand ordre de grandeur reste à concevoir avec des données reproductibles conformes aux routes exposées. `ANO-CONF-GPS` passe : le scénario exercé n'a pas journalisé les coordonnées. Les cas supplémentaires `ANO-DN-F1/F2`, `ANO-PAI-ECHEC` et tout mutant survivant doivent avoir une fiche distincte si la campagne confirme un défaut. Ne pas déclarer comme anomalie un test qui échoue à cause d'une mauvaise donnée d'entrée ou d'un oracle non conforme au cahier.

