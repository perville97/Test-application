# Analyse de la campagne Stryker

Exécution locale : `npm run test:mutation`, Stryker 9.6.1, configuration sans ANO. Résultat final après les tests complémentaires : **92,61 %**, au-dessus du seuil bloquant de 80 %; 406 mutants créés, 336 tués, 23 survivants, 40 expirés, 7 sans couverture, 0 erreur. Le rapport HTML détaillé local est sous `reports/mutation/` (répertoire généré/ignoré par Git).

Les tests complémentaires ont été pris en compte dans cette mesure. Les survivants restants et les mutants expirés nécessitent encore une revue; ils sont distincts et aucun expiré n'est déclaré équivalent.

| Fichier / mutants survivants | Analyse et test de traitement |
|---|---|
| `regles.ts` | 2 survivants, 10 expirés, 4 sans couverture. Les tests de sélection ajoutés couvrent la proximité et le départage; inspecter les survivants précis dans le rapport HTML. |
| `temps.ts` | 15 survivants. Revoir les formats Intl et les composantes horaires; les cas de temps et de calendrier ajoutés n'ont pas tué tous les mutants. |
| `constantes.ts` | 1 survivant, 2 expirés. Vérifier si le mutant change un résultat observable ou est équivalent. |
| `validation.ts` | 5 survivants, 2 expirés, 1 sans couverture. Les tests de type, format de plaque et messages réduisent les survivants, mais une revue reste nécessaire. |
| `geo.ts` | Aucun survivant; 18 mutants expirés. |
| `tarif.ts` | Aucun survivant; 8 mutants expirés et 2 sans couverture. |

Les 40 mutants expirés sont conservés comme résultat distinct : leur comportement n'a pas été déterminé avant le timeout, ils ne sont pas qualifiés d'équivalents. Les 7 mutants sans couverture sont également à revoir.

