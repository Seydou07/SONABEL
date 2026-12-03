/**
 * Client HTTP de l'API.
 *
 * - ajoute automatiquement le jeton de session ;
 * - redirige vers l'écran de connexion lorsque la session a expiré ;
 * - fournit des messages d'erreur lisibles par l'utilisateur.
 */
import axios from 'axios';
import { saveAs } from 'file-saver';
import { session } from './session';

const BASE_URL = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = session.token();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const estConnexion = error.config && error.config.url === '/auth/connexion';
    if (error.response && error.response.status === 401 && !estConnexion) {
      session.effacer();
      if (!window.location.pathname.startsWith('/connexion')) {
        window.location.assign('/connexion?expiree=1');
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Message d'erreur à afficher à l'utilisateur.
 * @param {unknown} error   Erreur axios
 * @param {string} [defaut] Message par défaut
 */
export function messageErreur(error, defaut = 'Une erreur est survenue.') {
  if (error && error.response) {
    return (error.response.data && error.response.data.message) || defaut;
  }
  if (error && error.code === 'ECONNABORTED') {
    return 'Le serveur met trop de temps à répondre. Vérifiez votre connexion et réessayez.';
  }
  if (error && error.request) return 'Serveur injoignable. Vérifiez votre connexion réseau.';
  return defaut;
}

/** Supprime les paramètres vides avant l'envoi d'une requête. */
export function nettoyerParametres(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, valeur]) => valeur !== '' && valeur !== null && valeur !== undefined)
  );
}

/**
 * Convertit un objet en FormData (envoi avec un fichier joint).
 * Les tableaux sont transmis sous forme de liste séparée par des virgules.
 */
export function versFormData(donnees, champFichier, fichier) {
  const formData = new FormData();
  Object.entries(donnees).forEach(([cle, valeur]) => {
    if (valeur === null || valeur === undefined || valeur === '') return;
    formData.append(cle, Array.isArray(valeur) ? valeur.join(',') : valeur);
  });
  if (fichier) formData.append(champFichier, fichier);
  return formData;
}

/** Télécharge un fichier servi par l'API (route authentifiée). */
export async function telecharger(url, params, nomParDefaut) {
  const response = await api.get(url, { params: nettoyerParametres(params), responseType: 'blob' });
  const disposition = response.headers['content-disposition'] || '';
  const correspondance = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(disposition);
  const nom = correspondance ? decodeURIComponent(correspondance[1] || correspondance[2]) : nomParDefaut;
  saveAs(response.data, nom);
}

/** Ouvre un document servi par l'API dans un nouvel onglet. */
export async function ouvrirDocument(url) {
  // L'onglet est ouvert immédiatement pour ne pas être bloqué par le navigateur.
  const onglet = window.open('', '_blank');
  try {
    const response = await api.get(url, { params: { inline: 1 }, responseType: 'blob' });
    const lien = URL.createObjectURL(response.data);
    if (onglet) onglet.location.href = lien;
    else window.location.assign(lien);
    setTimeout(() => URL.revokeObjectURL(lien), 60000);
  } catch (error) {
    if (onglet) onglet.close();
    throw error;
  }
}

export default api;
