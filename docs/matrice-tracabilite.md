# Matrice de traçabilité

| Exigences | Risque | Technique / cas de test | Statut des preuves | Anomalie(s) associée(s) |
|---|---|---|---|---|
| EF-CHF-01..08, EF-CHF-11 | R4 | partitions et limites; `tests/unit/inscription.test.ts`, `tests/api/chauffeurs.api.test.ts` | suite complète exécutée; cas d'âge documenté en ANO | ANO-DN-I1 |
| EF-CHF-09, EF-AUT-01 | R4, R12 | champs invalides et saisies longues; API + `tests/securite/validation.fuzz.test.ts` | test fuzz ajouté; latence à mesurer | — |
| EF-AUT-02..04 | R2 | connexion, token absent/invalide/expiration; `tests/api/auth.api.test.ts` | tests présents | ANO-JWT-EXP, ANO-JWT-SECRET |
| EF-TAR-01..09 | R3, R5 | propriétés géométriques, limites, valeurs manufacturées; `tests/unit/geo.proprietes.test.ts`, `tarif.test.ts`, `tests/api/estimations.api.test.ts` | tests présents | ANO-TAR-04, ANO-H5 |
| EF-ATT-01..04 | R6 | MC/DC, choix du plus proche, aucune disponibilité; `tests/unit/eligibilite.test.ts`, `tests/api/courses.api.test.ts` | tests présents | ANO-ATT-01 |
| EF-CYC-01..02 | R2, R7 | transitions, accès ressource et modèle TLA+ | TLC réussi (42 états distincts); suite API exécutée | ANO-SEC-01 |
| F6 R1..R5 | R8 | table de décision et limites; `tests/unit/annulation.test.ts`, `tests/api/courses.api.test.ts` | tests présents | ANO-ANN-R4 |
| EF-PAI-01..07, ENF-ROB-01 | R1, R3 | trace, refus, délai, concurrence et invariant comptable; `tests/api/paiement.api.test.ts`, intégration, TLA+ | intégration MongoDB 13/13; propriétés TLC réussies; scénarios défectueux isolés en ANO | ANO-PAI-DELAI, ANO-PAI-DOUBLE |
| EF-NOT-01..03, ENF-SEC-03 | R10 | limites de saisie et rendu textuel navigateur; tests avis/API et E2E | E2E 6/6 réussis contre MongoDB | — |
| EF-ADM-01..03 | R11 | filtres, exactitude et nombre de lectures; `tests/api/admin.api.test.ts`, `tests/perf/admin-stats.k6.js` | tests ordinaires présents; test de grand ordre de grandeur et mesure à faire | — |
| ENF-PERF-01..04 | R11, R12 | k6 VU, données 10k, endurance, fuzzing | fuzzing 6 réussis/2 ANO filtrés; k6 non mesuré, outil non récupérable dans l'environnement | — |
| ENF-SEC-01..04 | R2, R9, R10 | tests d'accès, jetons, XSS; Semgrep, npm audit, Trivy, ZAP | fuzzing 6 réussis; audit npm 15 avis; Semgrep/Trivy/ZAP à produire | ANO-SEC-01, ANO-JWT-EXP, ANO-JWT-SECRET |
| ENF-CONF-01, loi n°2024/017 | R9 | inspection des journaux et minimisation des données; tests API existants | fuite téléphone/mot de passe reproduite; scénario GPS testé sans fuite; ne vaut pas avis juridique | ANO-CONF |
| ENF-HOR-01 | R5 | cas limites heure locale Douala | tests unitaires/API présents | ANO-H5 |

