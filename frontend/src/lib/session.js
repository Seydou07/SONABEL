/**
 * Stockage local de la session (jeton et profil de l'utilisateur).
 * Les accès sont protégés : certains navigateurs bloquent le stockage local.
 */
const CLE_JETON = 'sonabel.jeton';
const CLE_PROFIL = 'sonabel.profil';

function lire(cle) {
  try {
    return window.localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle, valeur) {
  try {
    if (valeur === null) window.localStorage.removeItem(cle);
    else window.localStorage.setItem(cle, valeur);
  } catch {
    // Stockage indisponible : la session sera perdue au rechargement de la page.
  }
}

export const session = {
  token: () => lire(CLE_JETON),

  profil() {
    const brut = lire(CLE_PROFIL);
    if (!brut) return null;
    try {
      return JSON.parse(brut);
    } catch {
      return null;
    }
  },

  enregistrer(token, profil) {
    ecrire(CLE_JETON, token);
    ecrire(CLE_PROFIL, JSON.stringify(profil));
  },

  mettreAJourProfil(profil) {
    ecrire(CLE_PROFIL, JSON.stringify(profil));
  },

  effacer() {
    ecrire(CLE_JETON, null);
    ecrire(CLE_PROFIL, null);
  },
};
