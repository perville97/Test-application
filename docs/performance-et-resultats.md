# Performance : protocole et résultats à compléter

## Scénarios versionnés

- `tests/perf/estimation.k6.js` : 20 utilisateurs virtuels, montée puis palier d'une minute; p95 <300 ms et erreurs <1 % (ENF-PERF-01).
- `tests/perf/admin-stats.k6.js` : 20 utilisateurs virtuels pendant une minute; p95 <500 ms et erreurs <1 % (ENF-PERF-02). Sur une base MongoDB locale isolée, lancer le serveur avec `MONGODB_URI` pointant vers une base de performance dédiée puis exécuter `ALLOW_DEMO_RESET=1 node tests/perf/precharger-stats.mjs`. Le script remet la base à zéro via l'API et crée 10 000 courses PAYEE en suivant le parcours public. Obtenir ensuite un JWT admin et lancer `TOKEN=... k6 run tests/perf/admin-stats.k6.js`.
- `tests/perf/endurance.k6.js` : charge constante pendant 30 minutes. En parallèle, relever périodiquement le RSS du processus Node (par exemple `ps -o pid,rss,etime -C node`) et conserver horodatage, charge, durée et RSS. Une série stable après échauffement est attendue; une seule mesure finale ne démontre pas l'absence de croissance continue.
- ENF-PERF-04 : `tests/securite/validation.fuzz.test.ts` mesure la durée des requêtes rejetées contenant des chaînes anormalement longues. Le résultat dépend du runner et sera produit par Vitest.

## Profil CPU

Lancer un environnement de test représentatif, identifier un endpoint lent par une mesure, puis reproduire sous `node --cpu-prof` ou Chrome DevTools. Archiver le `.cpuprofile`, le flame graph et une explication reliant les fonctions dominantes aux mesures. Aucun profil n'a été généré dans cette mise à jour.

## Résultats

Tentative du 12/12/2026 : les scénarios k6 n'ont pas pu être lancés, car le binaire n'est pas installé et la récupération de l'image `grafana/k6` a expiré lors de l'accès au registre Docker. Aucun chiffre de charge n'est donc déclaré.

| Cas | Environnement / commit | P95 | Erreurs | Mémoire | Conclusion |
|---|---|---:|---:|---|---|
| Estimation, 20 VU, 1 min | À renseigner | — | — | — | Non mesuré |
| Stats, 10 000 courses PAYEE, 20 VU, 1 min | À renseigner | — | — | — | Non mesuré |
| Endurance, 20 VU, 30 min | À renseigner | — | — | série RSS à joindre | Non mesuré |

