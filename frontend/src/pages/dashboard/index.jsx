import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users as UsersIcon,
  FolderKanban as ProjetsIcon,
  Wrench as MaterielsIcon,
  ArrowRightLeft as AffectationsIcon,
  AlertTriangle as AlertIcon,
  Clock as TimeIcon,
  History as HistoryIcon,
  ClipboardList as AssignmentIcon,
  Folder as RetourIcon
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import dashboardService from '../../services/dashboardService';

const FLEET = '#0B7A43';
const PIE_COLORS = ['#0B7A43', '#1E9A5F', '#6FBF93', '#94A3B8'];

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAgents: 0,
    totalProjets: 0,
    totalMateriels: 0,
    totalAffectations: 0,
    alerts: { projets: [], retours: [] },
    activiteRecente: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Erreur chargement stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const statsCards = [
    { title: 'Agents', value: stats.totalAgents, icon: UsersIcon, chip: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
    { title: 'Projets actifs', value: stats.totalProjets, icon: ProjetsIcon, chip: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400' },
    { title: 'Matériels', value: stats.totalMateriels, icon: MaterielsIcon, chip: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400' },
    { title: 'Affectations', value: stats.totalAffectations, icon: AffectationsIcon, chip: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
  ];

  const pieData = [
    { name: 'Agents', value: stats.totalAgents || 0 },
    { name: 'Projets', value: stats.totalProjets || 0 },
    { name: 'Matériels', value: stats.totalMateriels || 0 },
    { name: 'Affectations', value: stats.totalAffectations || 0 },
  ];

  const activityMeta = {
    agent: { icon: UsersIcon, color: 'text-fleet' },
    materiel: { icon: MaterielsIcon, color: 'text-amber-600' },
    projet: { icon: ProjetsIcon, color: 'text-emerald-600' },
    affectation: { icon: AffectationsIcon, color: 'text-indigo-600' },
    retour: { icon: RetourIcon, color: 'text-rose-600' },
  };

  const getActivityMeta = (type) => activityMeta[type] || { icon: HistoryIcon, color: 'text-slate-400' };

  const daysUntil = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-fleet border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalAlerts = (stats.alerts?.projets?.length || 0) + (stats.alerts?.retours?.length || 0);
  const recentActivities = (stats.activiteRecente || []).slice(0, 5);

  return (
    <div className="h-[calc(100vh-56px)] overflow-y-auto space-y-4">
      {/* Cartes de statistiques */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                  {typeof stat.value === 'number' ? stat.value.toLocaleString('fr-FR') : stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.chip}`}>
                <Icon className="w-6 h-6" strokeWidth={1.5} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Alertes */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col min-h-[300px]">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <AlertIcon className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">Alertes</h2>
            {totalAlerts > 0 && (
              <span className="ml-auto text-sm font-semibold text-amber-600 dark:text-amber-500">
                {totalAlerts}
              </span>
            )}
          </div>

          {totalAlerts === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Aucune alerte pour le moment
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto">
              {stats.alerts?.projets?.map((projet, idx) => {
                const days = daysUntil(projet.date_fin);
                const isOverdue = days < 0;
                return (
                  <button
                    key={`p-${idx}`}
                    onClick={() => navigate('/projets')}
                    className="w-full flex items-center gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-1 transition-colors"
                  >
                    <AssignmentIcon className={`w-4 h-4 shrink-0 ${isOverdue ? 'text-rose-600' : 'text-amber-600'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{projet.nom}</p>
                      <p className={`text-xs ${isOverdue ? 'text-rose-600' : 'text-amber-700 dark:text-amber-500'}`}>
                        {isOverdue
                          ? `Échéance dépassée de ${Math.abs(days)} jour(s)`
                          : `Échéance dans ${days} jour(s) — ${new Date(projet.date_fin).toLocaleDateString('fr-FR')}`}
                      </p>
                    </div>
                  </button>
                );
              })}
              {stats.alerts?.retours?.map((retour, idx) => (
                <button
                  key={`r-${idx}`}
                  onClick={() => navigate('/affectations')}
                  className="w-full flex items-center gap-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-1 transition-colors"
                >
                  <TimeIcon className="w-4 h-4 text-rose-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-white truncate">
                      {retour.Materiel?.libelle} — {retour.Agent?.nom} {retour.Agent?.prenom}
                    </p>
                    <p className="text-xs text-rose-600">
                      Retour en retard de {Math.abs(daysUntil(retour.date_retour))} jour(s)
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Activité récente */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col min-h-[300px]">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <HistoryIcon className="w-4 h-4 text-fleet" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-white">Activité récente</h2>
          </div>

          {recentActivities.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Aucune activité récente
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto">
              {recentActivities.map((event, idx) => {
                const meta = getActivityMeta(event.type_mouvement);
                const Icon = meta.icon;
                return (
                  <div key={idx} className="flex items-center gap-3 py-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${meta.color}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 dark:text-slate-300 truncate">
                        {event.commentaire || event.type_mouvement}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(event.date_mouvement).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`text-xs font-medium ${meta.color}`}>
                      {event.type_mouvement}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Répartition globale */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col min-h-[300px]">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Répartition globale
          </h2>
          <div className="flex-1 min-h-[220px] relative">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="85%"
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 justify-center">
            {pieData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                <span className="text-xs text-slate-600 dark:text-slate-300">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
