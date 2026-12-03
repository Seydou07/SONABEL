/**
 * Organisation du menu principal.
 *
 * Les rubriques suivent le cycle de gestion du parc :
 *  1. Parc matériel : ce qui est possédé, où il se trouve, comment il est entré ;
 *  2. Organisation  : qui le détient (agents, projets, services) ;
 *  3. Contrôle      : traçabilité des opérations ;
 *  4. Administration : paramétrage et comptes (administrateurs).
 */
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  FileCheck2,
  Users,
  FolderKanban,
  Network,
  ScrollText,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';

export const NAVIGATION = [
  {
    titre: null,
    liens: [{ libelle: 'Tableau de bord', chemin: '/', icone: LayoutDashboard, exact: true }],
  },
  {
    titre: 'Parc matériel',
    liens: [
      { libelle: 'Inventaire', chemin: '/materiels', icone: Package },
      { libelle: 'Mouvements', chemin: '/mouvements', icone: ArrowLeftRight },
      { libelle: 'PV de réception', chemin: '/pv', icone: FileCheck2 },
    ],
  },
  {
    titre: 'Organisation',
    liens: [
      { libelle: 'Agents', chemin: '/agents', icone: Users },
      { libelle: 'Projets', chemin: '/projets', icone: FolderKanban },
      { libelle: 'Organigramme', chemin: '/organigramme', icone: Network },
    ],
  },
  {
    titre: 'Contrôle',
    liens: [{ libelle: 'Journal des opérations', chemin: '/journal', icone: ScrollText }],
  },
  {
    titre: 'Administration',
    droit: 'administration',
    liens: [
      { libelle: 'Référentiels', chemin: '/referentiels', icone: ListChecks },
      { libelle: 'Utilisateurs', chemin: '/utilisateurs', icone: ShieldCheck },
    ],
  },
];
