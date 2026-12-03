/**
 * Fonctions de recherche utilisées par les sélecteurs (SearchSelect).
 */
import api from '../../lib/api';
import { nomAgent } from '../../lib/format';

/** Agents actifs correspondant à la saisie. */
export async function rechercherAgents(q) {
  const { data } = await api.get('/agents', { params: { q: q || undefined, actif: 'true', limit: 15 } });
  return data.data;
}

/**
 * Matériels correspondant à la saisie.
 * @param {string} q
 * @param {string} [statut] Restreint à un statut (ex : "en_stock" pour une sortie)
 */
export async function rechercherMateriels(q, statut) {
  const { data } = await api.get('/materiels', { params: { q: q || undefined, statut, limit: 15, sort: 'libelle', order: 'asc' } });
  return data.data;
}

/** Libellés des options de sélecteur. */
export const libelleAgent = (agent) => nomAgent(agent);
export const detailAgent = (agent) =>
  [agent.matricule, agent.fonction && agent.fonction.nom, agent.unite && (agent.unite.sigle || agent.unite.nom)]
    .filter(Boolean)
    .join(' | ');

export const libelleMateriel = (materiel) => `${materiel.code_inventaire ? `${materiel.code_inventaire} - ` : ''}${materiel.libelle}`;
export const detailMateriel = (materiel) =>
  [materiel.type && materiel.type.nom, materiel.marque && materiel.marque.nom, `S/N ${materiel.numero_serie}`]
    .filter(Boolean)
    .join(' | ');
