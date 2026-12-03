/**
 * Affichage de la position actuelle d'un matériel : qui le détient et où
 * il se trouve. C'est l'information centrale de l'application.
 */
import { Link } from 'react-router-dom';
import { nomAgent, sigleUnite } from '../../lib/format';

/**
 * Détermine la position d'un matériel à partir de son affectation en cours.
 * @returns {{detenteur: string|null, agent: object|null, service: string|null, projet: object|null, lieu: string|null}}
 */
export function positionMateriel(materiel) {
  const affectation = materiel.affectationEnCours;
  if (affectation) {
    return {
      agent: affectation.agent || null,
      detenteur: affectation.agent ? nomAgent(affectation.agent) : null,
      service: affectation.unite ? sigleUnite(affectation.unite) : null,
      projet: affectation.projet || null,
      lieu: affectation.localisation ? affectation.localisation.nom : null,
    };
  }
  return {
    agent: null,
    detenteur: null,
    service: null,
    projet: null,
    lieu: materiel.localisation ? materiel.localisation.nom : null,
  };
}

/** Cellule compacte « Détenteur / emplacement » des listes. */
export function CellulePosition({ materiel }) {
  const position = positionMateriel(materiel);

  if (position.detenteur || position.service || position.projet) {
    return (
      <div className="min-w-0 leading-tight">
        <p className="truncate font-medium text-slate-800">
          {position.detenteur || position.service || (position.projet && position.projet.nom)}
        </p>
        <p className="truncate text-xs text-slate-500">
          {[position.detenteur && position.service, position.projet && position.projet.nom, position.lieu]
            .filter(Boolean)
            .join(' | ') || ' '}
        </p>
      </div>
    );
  }

  return (
    <div className="leading-tight">
      <p className="text-slate-700">{position.lieu || 'Emplacement non renseigné'}</p>
      <p className="text-xs text-slate-500">Non affecté</p>
    </div>
  );
}

/** Lien vers la fiche d'un agent. */
export function LienAgent({ agent }) {
  if (!agent) return <span className="text-slate-400">—</span>;
  return (
    <Link to={`/agents/${agent.id}`} className="text-brand-700 hover:underline" onClick={(e) => e.stopPropagation()}>
      {nomAgent(agent)}
    </Link>
  );
}

/** Lien vers la fiche d'un matériel. */
export function LienMateriel({ materiel }) {
  if (!materiel) return <span className="text-slate-400">Matériel supprimé</span>;
  return (
    <Link to={`/materiels/${materiel.id}`} className="group block min-w-0" onClick={(e) => e.stopPropagation()}>
      <span className="block truncate font-medium text-slate-800 group-hover:text-brand-700 group-hover:underline">
        {materiel.libelle}
      </span>
      <span className="block truncate font-mono text-xs text-slate-500">
        {materiel.code_inventaire || `S/N ${materiel.numero_serie}`}
      </span>
    </Link>
  );
}
