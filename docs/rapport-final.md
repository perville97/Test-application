# Rapport final de test — BendSkin Go

**Version de référence :** cahier des charges 1.0. **État : campagne partiellement exécutée le 12/12/2026; performances et scans SAST complémentaires restent à mesurer.**

## Périmètre

Ce rapport couvre les **11 lots** de l'énoncé : plan et conception (1–2), tests unitaires/API et calculs (3–5), E2E (6), performance (7), sécurité (8), vérification formelle (9), CI (10) et rapports (11). Les résultats non exécutés sont explicitement marqués comme tels.

Les tests du dépôt couvrent les règles de domaine, les API, un parcours MongoDB, les contrats Pact, les parcours navigateur et une mesure de charge. Des tests de fuzzing et un modèle TLA+ ont été ajoutés. Aucun code applicatif sous `src/` ni document de référence n'a été modifié.

## Résultats connus dans les notes de campagne

La suite complète locale a produit 41 échecs et 344 réussites sur 385 tests. Les 41 échecs sont préfixés `ANO-` et correspondent aux anomalies de la version livrée. La configuration de couverture filtre 47 cas; ses 338 tests passent. Les causes reproduites comprennent le tarif d'attente, le fuseau de nuit, l'âge, l'éligibilité, l'annulation à l'arrivée, les JWT, le contrôle d'accès, la journalisation et le paiement. `ANO-GEO-REFLEXIVITE` révèle aussi une distance non nulle pour certains points identiques.

## Métriques

| Mesure | Résultat |
|---|---|
| Tests unitaires/API | 385 : 344 réussis, 41 échecs ANO sur cette version |
| Couverture (suite filtrée) | 338 réussis, 47 filtrés; 96,2 % lignes, 90,94 % branches; domaine 98,95 % lignes, services 94,14 % lignes |
| Score Stryker | 92,61 %; 336 tués, 40 expirés, 23 survivants, 7 sans couverture, 0 erreur; seuil 80 % atteint |
| E2E | 6/6 réussis contre le serveur local connecté à MongoDB avec Playwright 1.63 |
| Typecheck | Réussi |
| Build | Réussi (code 0); avertissement sur ESLint 6.4 ancien |
| Fuzzing ENF-PERF-04 | 6 cas réussis; 2 cas `ANO-` ignorés par le filtre de la suite sécurité |
| ESLint / typescript-eslint | Réussi sur `tests/securite/` |
| TLC | Réussi : 42 états distincts, 71 générés, profondeur 9 |
| npm audit | Échec : 15 vulnérabilités signalées (4 critiques, 1 élevée, 10 modérées) |
| MongoDB / intégration | Réussi : 13/13 étapes sur MongoDB 7 |
| Contrats Pact | Réussi : 2/2 contrats |
| Performance p95 / taux d'erreur | Non mesuré : image k6 non récupérable depuis le registre dans cet environnement |
| Endurance 30 min / mémoire | À mesurer et joindre la série temporelle |
| SAST/SCA/ZAP | npm audit exécuté; Semgrep non récupéré du registre; installation Trivy/ZAP bloquée par les permissions système |

## Risques résiduels et limites

Les résultats k6, le rapport ZAP, le profil CPU et l'endurance de 30 minutes restent à produire. L'audit SCA confirme 15 avis (4 critiques, 1 élevée, 10 modérées) dans les dépendances verrouillées; les versions n'ont pas été modifiées afin de préserver l'environnement de test. L'image Semgrep n'a pas fini d'être récupérée; l'installation de Trivy et ZAP a été bloquée par l'absence de privilèges système. La conformité complète à la loi n°2024/017 ne peut pas être conclue à partir des seuls tests de journal. Les tests `ANO-` échouent intentionnellement sur l'application défectueuse et restent isolés des mesures de couverture/mutation.

## Critères de clôture

Compléter les mesures ci-dessus, archiver les sorties sous `docs/rapports-outils/`, relier chaque anomalie à son test et confirmer les seuils de CI sur un runner propre. Ce rapport doit rester sous dix pages après finalisation.

