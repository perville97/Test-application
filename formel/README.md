# Modèle TLA+ du cycle et du paiement

Fichier : `CoursePaiement.tla`; configuration finie : `CoursePaiement.cfg`.

Le modèle représente deux demandes possibles (`P1`, `P2`). L'une peut gagner la transition atomique de TERMINEE à PAIEMENT_EN_COURS; l'autre est refusée tant que l'état n'est plus TERMINEE. Le modèle contient un succès et un refus opérateur.

Propriétés vérifiées par TLC :

- `PasDeDoubleDebit` : compteur de débit inférieur ou égal à un.
- `AnnuleeNeDemarreJamais` : si l'état est ANNULEE, aucun démarrage n'a eu lieu.
- `PaiementTermine` : chaque état de paiement en cours est éventuellement quitté, sous l'hypothèse de faible équité sur la réponse de la passerelle.

Exécution avec TLA+ Toolbox ou `tlc2` : `java -cp tla2tools.jar tlc2.TLC -config formel/CoursePaiement.cfg formel/CoursePaiement.tla`. Le résumé de l'exécution TLC 2.19 est archivé dans `formel/resultat-tlc.txt`. Un contre-exemple doit être transformé en test API reproductible.

