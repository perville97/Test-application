# Sécurité, STRIDE et données personnelles

## Modèle de flux et analyse STRIDE

Flux simplifié : navigateur/app mobile → routes Next.js → services → dépôt mémoire ou MongoDB; les services contactent aussi la passerelle simulée. L'authentification transporte un JWT dans `Authorization`. Les routes `/api/test/*` sont réservées au mode test. Les journaux et profils de chauffeur sont des sorties vers opérateurs et visiteurs.

| STRIDE | Menace | Contrôle attendu / preuve |
|---|---|---|
| Spoofing | jeton forgé, expiré ou rôle usurpé | signature HS256 avec secret d'environnement et expiration 2 h; tests auth |
| Tampering | coordonnées, tarif, état ou opérateur manipulés | validations de domaine et autorisation sur chaque transition; tests API |
| Repudiation | contestation d'une action financière | journal d'événement sans données sensibles; vérifier débit et état après paiement |
| Information disclosure | accès à la course d'autrui, fuite téléphone/GPS/mot de passe | contrôle propriétaire (403), masquage des logs; tests d'accès/confidentialité |
| Denial of service | expressions régulières coûteuses / entrées géantes | validation <50 ms; `tests/securite/validation.fuzz.test.ts` |
| Elevation of privilege | passager appelant l'admin ou chauffeur démarrant une course tierce | rôle et propriétaire vérifiés côté serveur; tests 401/403 |

## Tests et outils

Tests actuels et ajoutés : contrôle d'accès à une course, validation JWT, absence de secrets codés en dur à analyser statiquement, contenu utilisateur non exécutable à vérifier en navigateur, fuzzing de tailles excessives. La règle Semgrep locale est dans `tests/securite/semgrep.yml`. Le workflow lance Semgrep, npm audit et Trivy. OWASP ZAP demeure une vérification dynamique manuelle à exécuter contre un serveur de test; ne pas lancer de scan sur une instance publique ou de production.

## Loi camerounaise n°2024/017 : vérifications projet

Le cahier fixe un critère directement testable : les journaux ne contiennent ni téléphone complet, ni mot de passe, ni position GPS (ENF-CONF-01). Le dépôt comporte déjà un test sur la fuite de mot de passe (`tests/api/auth.api.test.ts`); téléphone et GPS doivent être vérifiés sur chaque événement de journal et un test dédié ajouté si l'API expose des scénarios observables. Les données de démonstration et les journaux de test ne prouvent pas à eux seuls la conformité juridique globale. Il faut aussi documenter finalités, base légale, information des personnes, durée de conservation, droits, accès, sous-traitants et mesures de sécurité, puis faire valider ces points par l'équipe compétente. Cette revue n'est pas une conclusion juridique.

## Résultats de scans

Résultats locaux du 12/12/2026 : ESLint avec typescript-eslint a réussi sur `tests/securite/`; les tests fonctionnels passent 6/6 et 2 cas ANO sont filtrés. `npm audit --audit-level=high` a échoué avec 15 avis (4 critiques, 1 élevée, 10 modérées). Les avis concernent notamment `mongodb`, `next`/`postcss`, Vitest/`tinypool`, `cross-spawn`, `glob`/`minimatch` et `qs`. Les versions verrouillées n'ont pas été mises à jour afin de préserver l'environnement de test du kit. L'image Semgrep n'a pas fini d'être récupérée du registre Docker; l'installation de Trivy et ZAP requiert des privilèges système absents de cette session. Leur présence dans le pipeline ne remplace pas la collecte et le tri de leurs résultats.

