# Rapport de synthèse — vérification et livrables INF563

**Projet :** BendSkin Go  
**Date :** 12 décembre 2026  
**Périmètre :** synthèse des travaux des lots 1 à 11 de l'énoncé du professeur, sur le kit du groupe 2.

## Résumé exécutif

La campagne couvre les onze lots demandés : stratégie et conception, tests unitaires, API et intégration, calculs, E2E, performance, sécurité, modèle formel, CI et rapports. Les résultats sont indiqués lot par lot ci-dessous; les mesures non exécutées restent signalées comme telles.

Les consignes de préservation ont été respectées : **aucun fichier sous `src/`, aucun document de référence et aucun fichier de `tests/helpers/` n'a été modifié.** Les anomalies déjà présentes sont isolées sous le préfixe `ANO-`.

## Travaux effectués aujourd'hui

### Tests et qualité

- Ajout de tests unitaires sur le temps local de Douala, le choix du chauffeur le plus proche et les validations d'entrées.
- Retrait d'un test de statistiques admin qui comparait une valeur à elle-même et ne pouvait pas révéler le défaut annoncé.
- Marquage `ANO-` des tests qui reproduisent des défauts déjà constatés dans la version fournie.
- Ajout de tests de fuzzing sur les entrées trop longues et de scénarios de confidentialité des journaux.
- Ajout d'un scénario navigateur qui vérifie qu'un commentaire contenant du HTML reste du texte inerte.
- Ajout des scripts k6 pour les statistiques admin, la charge d'endurance et le préchargement de 10 000 courses de démonstration.

### Vérification formelle et documentation

- Modèle TLA+ du cycle de vie d'une course et de son paiement, configuration TLC et sortie de vérification.
- Plan/conception de tests, matrice de traçabilité, rapports d'anomalies, analyse sécurité et confidentialité, journal IA, rapport de performance et analyse des mutants Stryker.
- Configuration ESLint pour analyser les tests de sécurité.

### Pipeline CI

Le workflow ajoute les suites de couverture, sécurité et contrat, Stryker avec seuil bloquant à 80 %, build, navigateur Playwright, intégration MongoDB et analyses Semgrep, npm audit et Trivy. Les anomalies attendues ont un job distinct dont l'échec est toléré afin de les rendre visibles sans confondre leur résultat avec les contrôles bloquants.

Les sections suivantes suivent explicitement la numérotation des **lots 1 à 11** de l'énoncé. Les résultats non mesurés sont signalés comme tels.

## Lot 1 — stratégie, risques et plan de test

Le plan et la conception listent les risques produit et leurs priorités, puis précisent le périmètre, les niveaux, les techniques, l'environnement et les critères d'entrée/sortie. Les documents sont dans `docs/plan-test.txt` et `docs/plan-et-conception.md`. La matrice des risques contient douze risques identifiés. Le plan couvre les tests unitaires, API, intégration, E2E, sécurité, performance et formel.

## Lot 2 — conception des tests et oracles

Les documents de conception décrivent les classes et limites d'inscription chauffeur, les frontières du tarif et du fuseau horaire, les tables de décision d'éligibilité et d'annulation, ainsi que les transitions d'état. Les tests incluent des cas paramétrés et MC/DC pour l'éligibilité. Les oracles et anomalies connus sont reliés aux exigences dans `docs/matrice-tracabilite.md`.

## Lot 3 — tests unitaires, couverture et mutation

Des tests couvrent le domaine, dont la géométrie, les tarifs, l'inscription, l'éligibilité et le temps de Douala. La suite filtrée passe 338 tests et ignore 47 cas connus; la couverture atteint 96,2 % des lignes et 90,94 % des branches. Stryker mesure 92,61 % (336 mutants tués, 40 expirés, 23 survivants, 7 sans couverture), au-dessus du seuil de 80 %. Les survivants sont détaillés dans `docs/mutation-survivants.md`.

## Lot 4 — API, MongoDB et contrats

**Objectif :** vérifier que les routes API répondent correctement, que les parcours fonctionnent avec MongoDB et que les échanges respectent le contrat prévu.

| Axe | Travail / preuve | État constaté |
|---|---|---|
| Réponses API | Suites API existantes, assertions sur statuts, autorisations et données; anomalies observées consignées | Tests présents; 41 échecs connus dans la suite globale sont étiquetés `ANO-` |
| Contrats | Configuration et commande dédiées `test:contrat`; job CI pour les tests Pact/contrat | 2/2 réussis localement |
| MongoDB | Service MongoDB 7, serveur démarré avec URI dédiée et suite d'intégration | 13/13 étapes réussies contre MongoDB 7 |
| E2E API/navigateur | Parcours Playwright, y compris affichage inerte d'un commentaire HTML | 6/6 réussis contre le serveur local connecté à MongoDB |

La couverture locale filtrée a passé 338 tests (47 cas filtrés) : 96,2 % des lignes et 90,94 % des branches au total; domaine 98,95 % lignes / 96,22 % branches; services 94,14 % lignes / 87,16 % branches. Cette mesure ne constitue pas une preuve de l'intégration MongoDB.

## Lot 5 — calculs, unités et paiements

**Objectif :** vérifier les calculs de distance et de prix, les unités utilisées et la cohérence du paiement en présence de lenteur, d'échec ou de requêtes simultanées.

| Sujet | Vérifications ajoutées ou présentes | Résultat / anomalie suivie |
|---|---|---|
| Distance | Propriétés géométriques, cas déterministes, distances et sélection du chauffeur le plus proche | `ANO-GEO-REFLEXIVITE` : certains points identiques produisent une distance non nulle |
| Prix et unités | Cas de tarifs, distance, attente et frontières; assertion exacte du message hors zone | `ANO-TAR-04` : attente tarifée de façon incorrecte; `ANO-H5` : tarif de nuit incorrect |
| Temps local | Tests de conversion et de frontières horaires pour Douala | `ANO-H5` reste associé à un écart de tarif lié à l'heure |
| Paiement lent | Cas de délai passerelle et invariants du modèle TLA+ | `ANO-PAI-DELAI` : succès rapporté malgré le délai au lieu du résultat attendu |
| Paiement simultané | Test de demandes concurrentes et invariant « pas de double débit » dans TLA+ | `ANO-PAI-DOUBLE` : deux succès rapportés dans le scénario défectueux |
| Paiement en échec | Traçabilité vers les scénarios de refus, état et écritures comptables | Couvert par les tests/API et le modèle; revoir toute anomalie lors de la campagne CI |

TLC a terminé sans erreur sur le modèle fini : 71 états générés, 42 distincts, profondeur 9. Propriétés vérifiées : pas de double débit, une course annulée ne démarre jamais, paiement terminé. Cela vérifie le modèle et ses hypothèses, pas l'implémentation réelle ni la persistance MongoDB.

## Lot 6 — tests de bout en bout

Six tests Playwright sont organisés avec des page objects et exercent les rôles passager, chauffeur et administrateur : estimation, inscription invalide, course et paiement, notation et avis, rendu inerte d'un commentaire HTML et consultation admin. Les 6 tests ont réussi contre le serveur local connecté à MongoDB. La commande `npm run test:e2e:visible` ouvre Chromium en séquence sur son serveur mémoire dédié.

## Lot 7 — performance et profilage

Les scripts k6 prévoient une charge d'estimation, une mesure des statistiques sur 10 000 courses et une endurance de 30 minutes avec relevé mémoire. Le script de préchargement utilise l'API publique et réinitialise sa base : il doit être lancé uniquement sur une base de performance isolée. k6 n'a pas pu être téléchargé; aucun p95, taux d'erreur, résultat d'endurance ni profil CPU n'est fourni.

## Lot 8 — sécurité et conformité

Le dossier documente STRIDE, les contrôles d'accès, les jetons, le rendu utilisateur, le fuzzing et les journaux. Les tests fonctionnels de sécurité comptent 6 réussites et 2 cas `ANO-` ignorés par le filtre. ESLint avec typescript-eslint passe sur `tests/securite/`. `npm audit` signale 15 avis (4 critiques, 1 élevée, 10 modérés). Semgrep n'a pas été récupéré; Trivy et ZAP n'ont pas été exécutés. Les vérifications de journal ne suffisent pas à conclure à la conformité juridique globale.

## Lot 9 — vérification formelle

Le modèle TLA+ comporte deux demandeurs de paiement et vérifie l'absence de double débit, l'impossibilité de démarrer après annulation et la terminaison d'un paiement en cours. TLC termine sans erreur : 71 états générés, 42 distincts, profondeur maximale 9. Le modèle fini ne prouve pas l'implémentation distribuée complète.

## Lot 10 — pipeline d'intégration continue

Le workflow GitHub Actions enchaîne typecheck, couverture, sécurité, contrats, mutation, build, E2E et intégration MongoDB. Il fixe un seuil de couverture (60 % lignes, 50 % branches), un seuil de mutation à 80 % et isole les tests `ANO-` dans un job toléré. La campagne locale atteint le seuil Stryker; le workflow complet reste à confirmer sur un runner propre. L'audit npm actuel échoue et bloque le job de dépendances.

## Lot 11 — rapports et traçabilité

Le dépôt contient le plan, la conception, la matrice de traçabilité, les rapports d'anomalies, l'analyse des mutants, la sécurité, la performance, le rapport final et le journal IA. Le présent rapport fait moins de dix pages et précise les métriques, défauts, risques et limites. Le groupe doit compléter le journal IA avec ses propres usages et vérifier que chaque fiche d'anomalie demandée renvoie à son test démonstrateur.

## Résultats de vérification

| Vérification | Résultat |
|---|---|
| Suite complète locale | 385 tests : 344 réussis et 41 échecs connus marqués `ANO-` |
| Couverture filtrée | 338 réussis, 47 filtrés; 96,2 % lignes; 90,94 % branches |
| Stryker | 92,61 %; 336 tués, 40 expirés, 23 survivants, 7 sans couverture; seuil 80 % atteint |
| Playwright E2E | 6/6 réussis contre MongoDB |
| Typecheck / build | Réussis; le build affiche un avertissement relatif à ESLint 6.4 ancien |
| Tests fonctionnels sécurité | 6 réussis; 2 cas `ANO-` ignorés par le filtre |
| ESLint + typescript-eslint | Réussi sur `tests/securite/` |
| TLC | Réussi; détails dans le tableau ci-dessus |
| npm audit | Échec : 15 avis (4 critiques, 1 élevée, 10 modérées) dans les dépendances verrouillées |

## Points restant à mesurer ou confirmer

- Confirmer les résultats MongoDB (13/13) et Pact (2/2) sur le runner CI et archiver les sorties.
- Revoir les 23 survivants Stryker, 40 expirés et 7 mutants sans couverture.
- Lancer k6 : estimation, statistiques avec 10 000 courses et endurance de 30 minutes; joindre p95, taux d'erreur et série mémoire. L'image k6 n'a pas été récupérée du registre Docker dans cette campagne.
- Produire un profil CPU représentatif.
- Archiver et trier les résultats Semgrep et Trivy; exécuter ZAP sur un environnement de test isolé. Le téléchargement Semgrep est resté bloqué; installer Trivy/ZAP nécessite des privilèges système absents de cette session.
- Traiter les dépendances vulnérables après arbitrage, puis relancer l'audit.

## Fichiers de référence dans le dépôt

- Plan et résultats : `docs/rapport-final.md`, `docs/plan-et-conception.md`, `docs/plan-test.txt`.
- Exigences et cas associés : `docs/matrice-tracabilite.md`.
- Défauts reproductibles : `docs/rapports-anomalies.md`.
- Stryker : `docs/mutation-survivants.md`.
- Sécurité/confidentialité : `docs/securite-et-conformite.md`.
- Performance : `docs/performance-et-resultats.md`.
- Modèle formel : `formel/CoursePaiement.tla`, `formel/CoursePaiement.cfg`, `formel/resultat-tlc.txt`.

---

**Conclusion :** les livrables des lots 1 à 11 sont représentés dans la campagne et les preuves locales sont résumées. Les tests MongoDB, Pact et E2E réussissent, et le seuil Stryker est atteint. La clôture complète dépend encore des mesures de performance, des scans SAST/DAST manquants, de la revue des mutants, du traitement des vulnérabilités npm et de la confirmation CI.
