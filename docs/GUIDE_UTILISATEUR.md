# Guide utilisateur

## Connexion

Ouvrir l'adresse communiquée par la DSI et saisir son identifiant et son mot de passe.
Le mot de passe se change dans **Mon compte** (menu en haut à droite). En cas d'oubli,
contacter l'administrateur.

## Retrouver un matériel

Le champ **« Localiser un matériel »** en haut de chaque page accepte un n° d'inventaire,
un n° de série ou une désignation. La fiche du matériel indique en tête sa **position
actuelle** : détenteur, service, projet, lieu, date de remise et date de retour prévue.

## Inventaire

- **Nouveau matériel** : renseigner au minimum la désignation, le type et le n° de série.
  Le n° d'inventaire est attribué automatiquement s'il est laissé vide.
- Les onglets filtrent par statut ; les listes déroulantes par type, unité, emplacement, projet.
- **Exporter** produit un fichier Excel de la liste affichée (avec les filtres appliqués).

## Mouvements

| Opération | Où | Effet |
|---|---|---|
| Sortie | Inventaire, Mouvements, fiche matériel, fiche agent, fiche projet | Le matériel passe « Affecté ». Plusieurs matériels peuvent être remis au même bénéficiaire en une fois. |
| Retour | Fiche matériel, liste des mouvements, fiche agent | Le matériel revient « En stock » ou part « En réparation ». |
| Transfert | Mêmes écrans | Le matériel change de détenteur sans repasser par le magasin. |
| Annulation | Fiche de l'affectation (gestionnaire) | Corrige une sortie saisie par erreur ; le matériel revient en stock. |
| Changement de statut | Fiche matériel (gestionnaire) | Mise en réparation, réforme ou remise en stock d'un matériel non affecté. |

Joindre le **PV de remise signé** lors de la sortie est recommandé.

## Fiche de détention

Sur la fiche d'un agent, **Fiche de détention** imprime la liste du matériel qu'il détient,
avec les zones de signature de l'agent et du gestionnaire.

## Points d'attention du tableau de bord

- **Retours en retard** : date de retour prévue dépassée.
- **Projets arrivant à échéance** : fin prévue dans les 30 jours.
- **Projets clôturés à régulariser** : projet terminé ou annulé dont du matériel est encore affecté.

## Journal des opérations

Chaque création, modification, suppression et chaque mouvement y figure, avec l'auteur, la
date et le détail des valeurs modifiées. Le journal s'exporte au format CSV (ouvrable dans Excel).
