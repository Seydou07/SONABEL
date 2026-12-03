/**
 * Listes de valeurs partagées par les formulaires et les filtres (types,
 * marques, états, fonctions, localisations, unités, projets).
 *
 * Elles sont chargées une seule fois après la connexion, puis rechargées
 * après toute modification d'un référentiel, de l'organigramme ou d'un projet.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const VIDE = { types: [], marques: [], etats: [], fonctions: [], localisations: [], unites: [], projets: [] };

const ReferentielsContext = createContext({ ...VIDE, recharger: () => {} });

export function ReferentielsProvider({ children }) {
  const [listes, setListes] = useState(VIDE);

  const recharger = useCallback(async () => {
    try {
      const { data } = await api.get('/referentiels');
      setListes(data);
    } catch {
      // Les formulaires restent utilisables ; l'erreur réseau est signalée ailleurs.
    }
  }, []);

  useEffect(() => {
    recharger();
  }, [recharger]);

  const valeur = useMemo(() => ({ ...listes, recharger }), [listes, recharger]);
  return <ReferentielsContext.Provider value={valeur}>{children}</ReferentielsContext.Provider>;
}

export function useReferentiels() {
  return useContext(ReferentielsContext);
}

/**
 * Options d'unités indentées selon l'organigramme (pour les listes déroulantes).
 * @returns {{value: number, label: string}[]}
 */
export function optionsUnites(unites) {
  const parParent = new Map();
  unites.forEach((u) => {
    const cle = u.parent_id || 0;
    if (!parParent.has(cle)) parParent.set(cle, []);
    parParent.get(cle).push(u);
  });

  const ids = new Set(unites.map((u) => u.id));
  const resultat = [];
  const parcourir = (parentId, niveau) => {
    (parParent.get(parentId) || []).forEach((u) => {
      const prefixe = niveau > 0 ? `${'   '.repeat(niveau)}` : '';
      resultat.push({ value: u.id, label: `${prefixe}${u.sigle ? `${u.sigle} - ` : ''}${u.nom}` });
      parcourir(u.id, niveau + 1);
    });
  };
  parcourir(0, 0);

  // Unités dont le parent n'existe plus : affichées à la racine.
  unites
    .filter((u) => u.parent_id && !ids.has(u.parent_id))
    .forEach((u) => {
      resultat.push({ value: u.id, label: `${u.sigle ? `${u.sigle} - ` : ''}${u.nom}` });
      parcourir(u.id, 1);
    });
  return resultat;
}
