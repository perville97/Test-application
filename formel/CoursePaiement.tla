---------------- MODULE CoursePaiement ----------------
EXTENDS Naturals, FiniteSets, TLC

CONSTANTS P1, P2
Passagers == {P1, P2}
Etats == {"DEMANDEE", "ACCEPTEE", "ARRIVEE", "EN_COURS", "TERMINEE",
          "PAIEMENT_EN_COURS", "PAYEE", "ANNULEE"}
Demandes == {"jamais", "enAttente", "acceptee", "refusee", "terminee"}

VARIABLES etat, demande, titulaire, debits, demarrages
vars == <<etat, demande, titulaire, debits, demarrages>>

Init ==
  /\ etat = "DEMANDEE"
  /\ demande = [p \in Passagers |-> "jamais"]
  /\ titulaire = "aucun"
  /\ debits = 0
  /\ demarrages = 0

Attribuer == etat = "DEMANDEE" /\ etat' = "ACCEPTEE"
  /\ UNCHANGED <<demande, titulaire, debits, demarrages>>
Arriver == etat = "ACCEPTEE" /\ etat' = "ARRIVEE"
  /\ UNCHANGED <<demande, titulaire, debits, demarrages>>
Demarrer == etat = "ARRIVEE" /\ etat' = "EN_COURS" /\ demarrages' = demarrages + 1
  /\ UNCHANGED <<demande, titulaire, debits>>
Terminer == etat = "EN_COURS" /\ etat' = "TERMINEE"
  /\ UNCHANGED <<demande, titulaire, debits, demarrages>>
Annuler == etat \in {"DEMANDEE", "ACCEPTEE", "ARRIVEE"} /\ etat' = "ANNULEE"
  /\ UNCHANGED <<demande, titulaire, debits, demarrages>>

Soumettre(p) ==
  /\ p \in Passagers
  /\ demande[p] = "jamais"
  /\ IF etat = "TERMINEE"
       THEN /\ etat' = "PAIEMENT_EN_COURS"
            /\ titulaire' = p
            /\ demande' = [demande EXCEPT ![p] = "acceptee"]
       ELSE /\ etat' = etat
            /\ titulaire' = titulaire
            /\ demande' = [demande EXCEPT ![p] = "refusee"]
  /\ UNCHANGED <<debits, demarrages>>

PaiementAccepte ==
  /\ etat = "PAIEMENT_EN_COURS"
  /\ etat' = "PAYEE"
  /\ debits' = debits + 1
  /\ demande' = [demande EXCEPT ![titulaire] = "terminee"]
  /\ UNCHANGED <<titulaire, demarrages>>

PaiementRefuse ==
  /\ etat = "PAIEMENT_EN_COURS"
  /\ etat' = "TERMINEE"
  /\ demande' = [demande EXCEPT ![titulaire] = "terminee"]
  /\ UNCHANGED <<titulaire, debits, demarrages>>

TerminerPaiement == PaiementAccepte \/ PaiementRefuse

Next ==
  Attribuer \/ Arriver \/ Demarrer \/ Terminer \/ Annuler \/
  (\E p \in Passagers : Soumettre(p)) \/ TerminerPaiement

Spec == Init /\ [][Next]_vars /\ WF_vars(TerminerPaiement)

PasDeDoubleDebit == debits <= 1
AnnuleeNeDemarreJamais == etat = "ANNULEE" => demarrages = 0
PaiementTermine == (etat = "PAIEMENT_EN_COURS") ~> (etat # "PAIEMENT_EN_COURS")

=============================================================
