/**
 * Tableau de bord : indicateurs du parc, répartitions et points d'attention.
 */
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, Package, PackageCheck, Users, Wrench } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { date, dateHeure, joursDepuis, montant, nombre, nomAgent } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useRessource } from '../../hooks/useRessource';
import { ActionJournal, Card, Chargement, Erreur, PageHeader, StatCard, StatutProjet, Vide } from '../../components/ui';

/** Couleur unique des graphiques (vert institutionnel). */
const COULEUR_SERIE = '#23923D';

/** Info-bulle des graphiques, dans les encres de texte de l'interface. */
function InfoBulle({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-overlay">
      <p className="font-medium text-slate-800">{label}</p>
      <p className="text-slate-600">{nombre(payload[0].value)} matériel(s)</p>
    </div>
  );
}

/** Barres horizontales d'une répartition (une seule série). */
function Repartition({ donnees }) {
  if (donnees.length === 0) return <Vide titre="Aucune donnée" />;
  return (
    <div style={{ height: Math.max(160, donnees.length * 34) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={donnees} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke="#E2E8F0" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="libelle" width={150} tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
          <Tooltip content={<InfoBulle />} cursor={{ fill: '#F1F5F9' }} />
          <Bar dataKey="total" fill={COULEUR_SERIE} radius={[0, 4, 4, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Liste compacte d'un point d'attention. */
function ListeAlerte({ titre, lien, elements, vide, rendu }) {
  return (
    <Card
      titre={titre}
      flush
      actions={
        lien && (
          <Link to={lien} className="text-xs text-brand-700 hover:underline">
            Tout voir
          </Link>
        )
      }
    >
      {elements.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-500">{vide}</p>
      ) : (
        <ul className="divide-y divide-slate-100">{elements.map(rendu)}</ul>
      )}
    </Card>
  );
}

export default function TableauDeBordPage() {
  const { user } = useAuth();
  const { data, chargement, erreur, recharger } = useRessource('/tableau-de-bord');

  if (chargement && !data) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!data) return null;

  const { indicateurs: i, repartition, alertes, activite } = data;
  const perimetre =
    user && user.role !== 'admin' && user.unite ? `Périmètre : ${user.unite.nom} et ses sous-unités` : 'Ensemble du parc';

  return (
    <>
      <PageHeader titre="Tableau de bord" description={perimetre} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          libelle="Parc total"
          valeur={nombre(i.total_materiels)}
          detail={`Valeur en service : ${montant(i.valeur_parc)}`}
          icone={Package}
          lien="/materiels"
        />
        <StatCard
          libelle="Matériels affectés"
          valeur={nombre(i.affecte)}
          detail={`Taux d'utilisation : ${i.taux_utilisation} %`}
          icone={PackageCheck}
          lien="/materiels?statut=affecte"
        />
        <StatCard
          libelle="Disponibles en stock"
          valeur={nombre(i.en_stock)}
          detail={`${nombre(i.en_reparation)} en réparation | ${nombre(i.reforme)} réformé(s)`}
          ton="info"
          icone={Wrench}
          lien="/materiels?statut=en_stock"
        />
        <StatCard
          libelle="Retours en retard"
          valeur={nombre(i.retours_en_retard)}
          detail={i.garanties_a_echeance > 0 ? `${i.garanties_a_echeance} garantie(s) expirant sous 60 jours` : 'Date de retour prévue dépassée'}
          ton={i.retours_en_retard > 0 ? 'danger' : 'neutre'}
          icone={AlertTriangle}
          lien="/mouvements?en_retard=1&statut="
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card titre="Matériel par type" description="Huit types les plus représentés">
          <Repartition donnees={repartition.par_type} />
        </Card>
        <Card titre="Matériel par unité propriétaire" description="Huit unités les mieux dotées">
          <Repartition donnees={repartition.par_unite} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <ListeAlerte
          titre="Retours en retard"
          lien="/mouvements?en_retard=1&statut="
          elements={alertes.retards}
          vide="Aucun retour en retard."
          rendu={(a) => (
            <li key={a.id} className="px-5 py-2.5 text-sm">
              <Link to={a.materiel ? `/materiels/${a.materiel.id}` : '/mouvements'} className="block hover:text-brand-700">
                <span className="block truncate font-medium text-slate-800">{a.materiel ? a.materiel.libelle : 'Matériel'}</span>
                <span className="block text-xs text-slate-500">
                  {a.agent ? nomAgent(a.agent) : a.unite ? a.unite.sigle || a.unite.nom : ''} | prévu le {date(a.date_retour)}
                  <span className="text-danger-600"> ({joursDepuis(a.date_retour)} j de retard)</span>
                </span>
              </Link>
            </li>
          )}
        />
        <ListeAlerte
          titre="Projets arrivant à échéance"
          lien="/projets?statut=en_cours"
          elements={alertes.projets_echeance}
          vide="Aucun projet n'arrive à échéance dans les 30 jours."
          rendu={(p) => (
            <li key={p.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
              <CalendarClock className="h-4 w-4 shrink-0 text-slate-400" />
              <Link to={`/projets/${p.id}`} className="min-w-0 flex-1 truncate text-slate-800 hover:text-brand-700">
                {p.nom}
              </Link>
              <span className="whitespace-nowrap text-xs text-slate-500">{date(p.date_fin)}</span>
            </li>
          )}
        />
        <ListeAlerte
          titre="Projets clôturés à régulariser"
          elements={alertes.projets_clos_avec_materiel}
          vide="Aucun projet clôturé ne détient encore de matériel."
          rendu={(p) => (
            <li key={p.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
              <Link to={`/projets/${p.id}`} className="min-w-0 flex-1 truncate text-slate-800 hover:text-brand-700">
                {p.nom}
              </Link>
              <StatutProjet valeur={p.statut} />
              <span className="whitespace-nowrap text-xs text-slate-500">{p.nb_materiels} matériel(s)</span>
            </li>
          )}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card titre="Activité récente" className="xl:col-span-2" flush actions={<Link to="/journal" className="text-xs text-brand-700 hover:underline">Journal complet</Link>}>
          {activite.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">Aucune opération récente.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activite.map((e) => (
                <li key={e.id} className="flex items-start gap-3 px-5 py-2.5 text-sm">
                  <ActionJournal valeur={e.action} />
                  <span className="min-w-0 flex-1 text-slate-700">{e.commentaire}</span>
                  <span className="whitespace-nowrap text-xs text-slate-500">{dateHeure(e.date_mouvement)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card titre="Effectifs">
          <div className="space-y-4">
            <Link to="/agents" className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Users className="h-4 w-4 text-slate-400" /> Agents actifs
              </span>
              <span className="text-lg font-semibold tabular-nums text-slate-900">{nombre(i.agents_actifs)}</span>
            </Link>
            <Link to="/projets?statut=en_cours" className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3 hover:bg-slate-50">
              <span className="text-sm text-slate-600">Projets en cours</span>
              <span className="text-lg font-semibold tabular-nums text-slate-900">{nombre(i.projets_en_cours)}</span>
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}
