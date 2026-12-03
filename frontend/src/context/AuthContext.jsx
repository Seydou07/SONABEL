/**
 * Session de l'utilisateur connecté.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { session } from '../lib/session';
import { peut } from '../lib/permissions';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (session.token() ? session.profil() : null));

  // Rafraîchit le profil au chargement (rôle ou rattachement modifiés entre-temps).
  useEffect(() => {
    if (!session.token()) return;
    api
      .get('/auth/moi')
      .then(({ data }) => {
        session.mettreAJourProfil(data);
        setUser(data);
      })
      .catch(() => {
        // En cas d'expiration, l'intercepteur de l'API redirige vers la connexion.
      });
  }, []);

  const connexion = useCallback(async (username, password) => {
    const { data } = await api.post('/auth/connexion', { username, password });
    session.enregistrer(data.token, data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const deconnexion = useCallback(() => {
    session.effacer();
    setUser(null);
  }, []);

  const valeur = useMemo(
    () => ({
      user,
      connexion,
      deconnexion,
      /** @param {'saisie'|'modification'|'administration'} droit */
      peut: (droit) => peut(user, droit),
    }),
    [user, connexion, deconnexion]
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
