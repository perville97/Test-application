# Plan et conception des tests

Référence normative : *Cahier des charges BendSkin Go, version 1.0*. Ce plan complète les tests du dépôt; il ne constitue pas une validation de résultats d'exécution.

## Périmètre et méthode

| Niveau | Cible | Technique et oracle | Preuve dans le dépôt |
|---|---|---|---|
| Unitaire | fonctions exportées de `src/domain` | classes d'équivalence, valeurs limites, tables de décision, MC/DC, propriétés géométriques; valeurs calculées depuis les formules du cahier | `tests/unit/` |
| API | routes publiques et protégées, dépôt mémoire | statuts, corps JSON, droits, invariants; `tests/helpers/api.ts` | `tests/api/` |
| Intégration | parcours complet sur serveur réel + MongoDB | oracle de parcours, état persistant après relecture | `tests/integration/parcours.mongo.test.ts` (préconditions locales) |
| Contrat | consommateur mobile / API | schémas et types attendus par Pact | `tests/contrat/` |
| E2E | navigateur et rôles utilisateur | assertions visibles et transitions d'un parcours | `tests/e2e/` |
| Sécurité | validations, accès, jetons et rendu | abuse cases STRIDE, entrées longues bornées, assertions d'accès et d'échappement | `tests/securite/`, `tests/api/`, `tests/e2e/` |
| Performance | estimation, statistiques, endurance | seuils ENF-PERF-01 à 03; résultats à mesurer sur environnement décrit | `tests/perf/` |
| Formel | cycle course/paiement | exploration exhaustive TLC, invariants et vivacité | `formel/CoursePaiement.tla` |

Les tests descriptifs de défaut portent le préfixe `ANO-` et restent tels quels. Ils sont rapportés séparément. Les oracles viennent des identifiants d'exigence cités dans la matrice; les montants et états utilisent une tolérance nulle. Les durées et mesures de performance sont évaluées dans l'environnement cible, sans tolérance fonctionnelle.

## Risques et priorités

Échelle P et I de 1 (bas) à 5 (haut), score = P × I.

| ID | Risque produit | P | I | Score | Priorité / réponse |
|---|---|---:|---:|---:|---|
| R1 | Double débit ou comptabilité incohérente | 3 | 5 | 15 | P1 — concurrence API, pannes injectées, invariants et TLA+ |
| R2 | Contrôle d'accès insuffisant sur une course | 3 | 5 | 15 | P1 — passager tiers, rôles et propriétaire |
| R3 | Tarif ou commission erronés | 4 | 4 | 16 | P1 — limites, calculs manufacturés, valeurs de référence |
| R4 | Validation d'inscription contournée / âge erroné | 3 | 3 | 9 | P2 — classes par champ, dates limites, fuzzing |
| R5 | Mauvais fuseau pour nuit/date | 3 | 4 | 12 | P1 — frontière 22:00/06:00 en heure de Douala |
| R6 | Chauffeur inadmissible attribué | 3 | 4 | 12 | P1 — MC/DC et tableau de décision |
| R7 | Transition de course illégale | 2 | 5 | 10 | P1 — table exhaustive et modèle formel |
| R8 | Annulation et frais incorrects | 3 | 3 | 9 | P2 — table de décision F6 et limites 120 s |
| R9 | Fuite de données personnelles dans les journaux | 3 | 5 | 15 | P1 — tests de confidentialité et revue des journaux |
| R10 | XSS dans un avis utilisateur | 2 | 5 | 10 | P1 — payload HTML inoffensif et vérification navigateur |
| R11 | Régression à grand volume sur les statistiques | 3 | 4 | 12 | P1 — base de 10 000 courses et p95 |
| R12 | Déni de service par validation coûteuse | 2 | 4 | 8 | P2 — entrées longues, mesure <50 ms |

## Entrée, sortie et environnement

Entrée : dépôt installé avec Node 22, `.env.example` copié si besoin, base de démonstration réinitialisée, identifiants et horloge déterministes. Pour intégration/performance, MongoDB 7 et serveur lancé sont requis. Sortie : tous les tests conformes passent, les anomalies connues échouent uniquement dans le job ANO, seuils de CI franchis, résultats d'outils et rapports archivés. Toute exécution non faite est notée « non mesurée », pas « réussie ».

