/**
 * Gestion d'une liste paginée côté serveur : filtres, recherche différée,
 * tri, pagination et rechargement.
 *
 * Les filtres sont synchronisés avec l'adresse de la page, ce qui permet
 * de partager un lien vers une liste filtrée et de revenir en arrière.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { messageErreur, nettoyerParametres } from '../lib/api';

/** Délai avant le lancement d'une recherche saisie au clavier. */
const DELAI_RECHERCHE = 350;

/**
 * @param {string} url              Ressource de l'API (ex : "/materiels")
 * @param {object} [options]
 * @param {object} [options.filtresInitiaux] Valeurs par défaut des filtres
 * @param {number} [options.limite]          Lignes par page
 */
export function useListe(url, { filtresInitiaux = {}, limite = 25 } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const defauts = useRef(filtresInitiaux);

  // Les filtres actifs sont lus dans l'adresse de la page.
  const filtres = useMemo(() => {
    const valeurs = { ...defauts.current };
    searchParams.forEach((valeur, cle) => {
      valeurs[cle] = valeur;
    });
    return valeurs;
  }, [searchParams]);

  const [recherche, setRecherche] = useState(filtres.q || '');
  const [etat, setEtat] = useState({ data: [], total: 0, pages: 1, chargement: true, erreur: null });
  const [version, setVersion] = useState(0);

  /** Met à jour un ou plusieurs filtres (et revient à la première page). */
  const filtrer = useCallback(
    (modifications, { garderPage = false } = {}) => {
      setSearchParams(
        (precedents) => {
          const suivants = new URLSearchParams(precedents);
          Object.entries(modifications).forEach(([cle, valeur]) => {
            const vide = valeur === '' || valeur === null || valeur === undefined;
            const defaut = defauts.current[cle];
            if (valeur === defaut || (vide && !defaut)) {
              suivants.delete(cle);
            } else {
              // Une valeur vide est conservée dans l'adresse lorsqu'elle remplace un filtre par défaut.
              suivants.set(cle, vide ? '' : valeur);
            }
          });
          if (!garderPage) suivants.delete('page');
          return suivants;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Dernière recherche transmise par la saisie, pour distinguer un changement
  // d'adresse venu d'ailleurs (recherche globale, lien) d'une frappe en cours.
  const derniereEnvoyee = useRef(filtres.q || '');

  useEffect(() => {
    const qAdresse = filtres.q || '';
    if (qAdresse !== derniereEnvoyee.current) {
      derniereEnvoyee.current = qAdresse;
      setRecherche(qAdresse);
    }
  }, [filtres.q]);

  // Recherche différée pendant la saisie.
  useEffect(() => {
    if ((filtres.q || '') === recherche) return undefined;
    const minuterie = setTimeout(() => {
      derniereEnvoyee.current = recherche;
      filtrer({ q: recherche });
    }, DELAI_RECHERCHE);
    return () => clearTimeout(minuterie);
  }, [recherche, filtres.q, filtrer]);

  const page = Number(filtres.page) || 1;
  const parPage = Number(filtres.limit) || limite;
  const cleRequete = JSON.stringify(filtres);

  useEffect(() => {
    let annule = false;
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: null }));
    api
      .get(url, { params: nettoyerParametres({ ...JSON.parse(cleRequete), page, limit: parPage }) })
      .then(({ data }) => {
        if (!annule) setEtat({ data: data.data, total: data.total, pages: data.pages, chargement: false, erreur: null });
      })
      .catch((error) => {
        if (!annule) {
          setEtat((precedent) => ({
            ...precedent,
            chargement: false,
            erreur: messageErreur(error, 'Impossible de charger la liste.'),
          }));
        }
      });
    return () => {
      annule = true;
    };
  }, [url, cleRequete, page, parPage, version]);

  return {
    ...etat,
    filtres,
    filtrer,
    recherche,
    setRecherche,
    page,
    parPage,
    allerPage: (numero) => filtrer({ page: numero > 1 ? numero : '' }, { garderPage: true }),
    changerParPage: (valeur) => filtrer({ limit: valeur === limite ? '' : valeur }),
    trier: (colonne) => {
      const memeColonne = filtres.sort === colonne;
      filtrer({ sort: colonne, order: memeColonne && filtres.order === 'asc' ? 'desc' : 'asc' });
    },
    recharger: () => setVersion((v) => v + 1),
  };
}
