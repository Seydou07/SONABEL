/**
 * Chargement d'une ressource unique (fiche détaillée) avec rechargement.
 */
import { useCallback, useEffect, useState } from 'react';
import api, { messageErreur } from '../lib/api';

/**
 * @param {string|null} url Adresse de la ressource ; null = ne rien charger
 */
export function useRessource(url) {
  const [etat, setEtat] = useState({ data: null, chargement: Boolean(url), erreur: null, introuvable: false });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!url) return undefined;
    let annule = false;
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: null }));
    api
      .get(url)
      .then(({ data }) => {
        if (!annule) setEtat({ data, chargement: false, erreur: null, introuvable: false });
      })
      .catch((error) => {
        if (annule) return;
        setEtat({
          data: null,
          chargement: false,
          introuvable: error.response && error.response.status === 404,
          erreur: messageErreur(error, 'Impossible de charger les informations.'),
        });
      });
    return () => {
      annule = true;
    };
  }, [url, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);
  return { ...etat, recharger };
}
