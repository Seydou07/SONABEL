/**
 * Routage de l'application.
 *
 * Chaque écran est chargé à la demande afin de réduire le volume
 * téléchargé à l'ouverture (connexions à faible débit).
 */
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ReferentielsProvider } from './context/ReferentielsContext';
import { AppShell } from './components/layout/AppShell';
import { Chargement } from './components/ui';

const Connexion = lazy(() => import('./features/auth/ConnexionPage'));
const TableauDeBord = lazy(() => import('./features/tableau-de-bord/TableauDeBordPage'));
const Materiels = lazy(() => import('./features/materiels/MaterielsPage'));
const MaterielDetail = lazy(() => import('./features/materiels/MaterielDetailPage'));
const Mouvements = lazy(() => import('./features/mouvements/MouvementsPage'));
const Pv = lazy(() => import('./features/pv/PvPage'));
const Agents = lazy(() => import('./features/agents/AgentsPage'));
const AgentDetail = lazy(() => import('./features/agents/AgentDetailPage'));
const Projets = lazy(() => import('./features/projets/ProjetsPage'));
const ProjetDetail = lazy(() => import('./features/projets/ProjetDetailPage'));
const Organigramme = lazy(() => import('./features/organigramme/OrganigrammePage'));
const Journal = lazy(() => import('./features/journal/JournalPage'));
const Referentiels = lazy(() => import('./features/referentiels/ReferentielsPage'));
const Utilisateurs = lazy(() => import('./features/utilisateurs/UtilisateursPage'));
const MonCompte = lazy(() => import('./features/compte/MonComptePage'));
const PageIntrouvable = lazy(() => import('./features/PageIntrouvable'));

/** Accès réservé aux utilisateurs connectés. */
function Protege({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/connexion" replace state={{ depuis: location }} />;
  return children;
}

/** Accès réservé aux administrateurs. */
function Administration({ children }) {
  const { peut } = useAuth();
  return peut('administration') ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Suspense fallback={<Chargement className="min-h-screen" />}>
      <Routes>
        <Route path="/connexion" element={<Connexion />} />
        <Route
          element={
            <Protege>
              <ReferentielsProvider>
                <AppShell />
              </ReferentielsProvider>
            </Protege>
          }
        >
          <Route index element={<TableauDeBord />} />
          <Route path="materiels" element={<Materiels />} />
          <Route path="materiels/:id" element={<MaterielDetail />} />
          <Route path="mouvements" element={<Mouvements />} />
          <Route path="pv" element={<Pv />} />
          <Route path="agents" element={<Agents />} />
          <Route path="agents/:id" element={<AgentDetail />} />
          <Route path="projets" element={<Projets />} />
          <Route path="projets/:id" element={<ProjetDetail />} />
          <Route path="organigramme" element={<Organigramme />} />
          <Route path="journal" element={<Journal />} />
          <Route
            path="referentiels"
            element={
              <Administration>
                <Referentiels />
              </Administration>
            }
          />
          <Route
            path="utilisateurs"
            element={
              <Administration>
                <Utilisateurs />
              </Administration>
            }
          />
          <Route path="mon-compte" element={<MonCompte />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
