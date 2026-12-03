/**
 * État et soumission d'un formulaire de saisie.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { messageErreur } from '../lib/api';

/** Erreur de saisie détectée avant l'envoi (message affiché tel quel). */
export class ErreurSaisie extends Error {}

/**
 * @param {object} valeursInitiales
 * @param {(valeurs) => Promise<any>} soumission Envoi à l'API
 */
export function useFormulaire(valeursInitiales, soumission) {
  const [valeurs, setValeurs] = useState(valeursInitiales);
  const [erreur, setErreur] = useState('');
  const [champsEnErreur, setChampsEnErreur] = useState([]);
  const [envoi, setEnvoi] = useState(false);

  /** Gestionnaire de changement d'un champ (événement ou valeur directe). */
  const champ = useCallback(
    (nom) => (evenement) => {
      const valeur =
        evenement && evenement.target
          ? evenement.target.type === 'checkbox'
            ? evenement.target.checked
            : evenement.target.value
          : evenement;
      setValeurs((precedentes) => ({ ...precedentes, [nom]: valeur }));
      setChampsEnErreur((liste) => liste.filter((c) => c !== nom));
    },
    []
  );

  const definir = useCallback((modifications) => setValeurs((v) => ({ ...v, ...modifications })), []);

  const reinitialiser = useCallback((nouvelles) => {
    setValeurs(nouvelles);
    setErreur('');
    setChampsEnErreur([]);
  }, []);

  const soumettre = useCallback(async () => {
    setErreur('');
    setEnvoi(true);
    try {
      return await soumission(valeurs);
    } catch (error) {
      setErreur(error instanceof ErreurSaisie ? error.message : messageErreur(error, 'L’enregistrement a échoué.'));
      const details = error.response && error.response.data && error.response.data.details;
      if (details && details.fields) setChampsEnErreur(details.fields);
      else if (details && details.field) setChampsEnErreur([details.field]);
      return undefined;
    } finally {
      setEnvoi(false);
    }
  }, [soumission, valeurs]);

  return {
    valeurs,
    champ,
    definir,
    reinitialiser,
    soumettre,
    erreur,
    setErreur,
    envoi,
    /** Indique si un champ a été signalé en erreur par l'API. */
    enErreur: (nom) => champsEnErreur.includes(nom),
  };
}

/**
 * Exécute `action` uniquement au moment où une fenêtre s'ouvre (passage de
 * fermée à ouverte), et non à chaque nouveau rendu : une saisie en cours
 * n'est jamais effacée par un rafraîchissement de la page parente.
 */
export function useALOuverture(ouvert, action) {
  const precedent = useRef(false);
  const actionCourante = useRef(action);
  actionCourante.current = action;

  useEffect(() => {
    if (ouvert && !precedent.current) actionCourante.current();
    precedent.current = ouvert;
  }, [ouvert]);
}
