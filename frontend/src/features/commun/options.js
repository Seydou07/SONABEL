/**
 * Conversion des listes de valeurs en options de listes déroulantes.
 */
import { STATUTS_PROJET } from '../../lib/constantes';

export const optionsDepuis = (liste, champ = 'nom') =>
  liste.map((element) => ({ value: element.id, label: element[champ] }));

export const optionsProjets = (projets) =>
  projets.map((p) => ({
    value: p.id,
    label: p.statut && p.statut !== 'en_cours' ? `${p.nom} (${STATUTS_PROJET[p.statut].libelle.toLowerCase()})` : p.nom,
  }));

export const optionsLocalisations = (localisations) =>
  localisations.map((l) => ({ value: l.id, label: l.ville ? `${l.nom} - ${l.ville}` : l.nom }));

export const optionsDictionnaire = (dictionnaire) =>
  Object.entries(dictionnaire).map(([value, entree]) => ({
    value,
    label: typeof entree === 'string' ? entree : entree.libelle,
  }));
