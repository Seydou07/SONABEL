import React, { useState, useEffect } from 'react';
import {
  Search as SearchIcon,
  Download as DownloadIcon,
  ArrowLeftRight as SwapIcon,
  User as PersonIcon,
  Monitor as ComputerIcon,
  FileText as AssignmentIcon,
  History as HistoryIcon,
  ArrowRight as ArrowForwardIcon,
  Filter
} from 'lucide-react';

import { DataTable } from '../../components';
import Toast from '../../components/Toast';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { wrapRowHeight } from '../../utils/excel';

import historiqueService from '../../services/historiqueService';
import api from '../../services/api';
import HistoriqueDetailModal from './HistoriqueDetailModal';

const HistoriquePage = () => {
  const [historique, setHistorique] = useState([]);
  const [filteredHistorique, setFilteredHistorique] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('tous');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [unites, setUnites] = useState([]);
  const [uniteFilter, setUniteFilter] = useState('ALL');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadHistorique = async () => {
    setLoading(true);
    try {
      const activeUnite = uniteFilter === 'ALL' ? null : uniteFilter;
      const data = await historiqueService.getAll({ unite_id: activeUnite });
      const sortedData = data.sort((a, b) => new Date(b.date_mouvement) - new Date(a.date_mouvement));
      setHistorique(sortedData);
      setFilteredHistorique(sortedData);
    } catch (error) {
      showSnackbar('Erreur lors du chargement', 'error');
      setHistorique([]);
      setFilteredHistorique([]);
    } finally {
      setLoading(false);
    }
  };

  const loadUnites = async () => {
    try {
      const response = await api.get('/config/unites');
      setUnites(response.data);
    } catch (error) {
      console.error('Erreur chargement unités:', error);
    }
  };

  useEffect(() => {
    loadHistorique();
    loadUnites();
  }, [uniteFilter]);

  useEffect(() => {
    let filtered = historique;

    if (typeFilter !== 'tous') {
      filtered = filtered.filter(item => item.type_mouvement === typeFilter);
    }

    if (dateDebut) {
      filtered = filtered.filter(item => new Date(item.date_mouvement) >= new Date(dateDebut));
    }
    if (dateFin) {
      filtered = filtered.filter(item => new Date(item.date_mouvement) <= new Date(dateFin));
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        item.ancienAgent?.nom?.toLowerCase().includes(term) ||
        item.ancienAgent?.prenom?.toLowerCase().includes(term) ||
        item.nouvelAgent?.nom?.toLowerCase().includes(term) ||
        item.nouvelAgent?.prenom?.toLowerCase().includes(term) ||
        item.Materiel?.libelle?.toLowerCase().includes(term) ||
        item.Materiel?.numero_serie?.toLowerCase().includes(term) ||
        buildDescription(item).toLowerCase().includes(term)
      );
    }

    setFilteredHistorique(filtered);
    setPage(0);
  }, [searchTerm, typeFilter, dateDebut, dateFin, historique]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const generateExcelExport = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Historique');
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];
      worksheet.columns = [
        { header: 'DATE', key: 'date', width: 15 },
        { header: 'TYPE', key: 'type', width: 15 },
        { header: 'DESCRIPTION', key: 'description', width: 50 },
        { header: 'MATÉRIEL', key: 'materiel', width: 25 },
        { header: 'AGENT', key: 'agent', width: 25 },
        { header: 'COMMENTAIRE', key: 'commentaire', width: 35 }
      ];
      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '003366' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin' }, left: { style: 'thin' },
          bottom: { style: 'thin' }, right: { style: 'thin' }
        };
      });
      data.forEach((item, index) => {
        const dataRow = {
          date: new Date(item.date_mouvement).toLocaleString('fr-FR'),
          type: getTypeLabel(item.type_mouvement).toUpperCase(),
          description: buildDescription(item),
          materiel: item.Materiel?.libelle || '—',
          agent: item.nouvelAgent ? `${item.nouvelAgent.nom} ${item.nouvelAgent.prenom}` : (item.ancienAgent ? `${item.ancienAgent.nom} ${item.ancienAgent.prenom}` : '—'),
          commentaire: item.commentaire || '—'
        };
        const row = worksheet.addRow(dataRow);
        row.height = wrapRowHeight(
          worksheet.columns.map(c => dataRow[c.key]),
          worksheet.columns.map(c => c.width)
        );
        row.alignment = { vertical: 'middle', wrapText: true };
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin', color: { argb: 'E2E8F0' } },
            left: { style: 'thin', color: { argb: 'E2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
            right: { style: 'thin', color: { argb: 'E2E8F0' } }
          };
          if (index % 2 === 0) {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
          }
        });
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Historique_${new Date().toISOString().split('T')[0]}.xlsx`);
      showSnackbar('Export réussi');
    } catch (error) {
      showSnackbar('Erreur export', 'error');
    }
  };

  const handleExport = async (format) => {
    if (format === 'excel') {
      await generateExcelExport(filteredHistorique);
      return;
    }
    try {
      const blob = await historiqueService.export(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `historique.${format}`;
      document.body.appendChild(a); a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      showSnackbar('Erreur export', 'error');
    }
  };

  const buildDescription = (item) => {
    const materiel = item.Materiel?.libelle || item.Materiel?.numero_serie || 'Équipement';
    const nouveau = item.nouvelAgent ? `${item.nouvelAgent.nom} ${item.nouvelAgent.prenom || ''}`.trim() : null;
    
    switch (item.type_mouvement) {
      case 'affectation': 
        return nouveau ? `AFFECTATION : ${materiel} attribué à ${nouveau}` : `Détachement de ${materiel} pour mise en service`;
      case 'desaffectation': 
        return `RESTITUTION : ${materiel} retourné au stock central`;
      case 'transfert_projet': 
        return `TRANSFERT : ${materiel} déplacé vers un nouveau projet`;
      case 'agent': 
        return `MISE À JOUR : Profil de l'agent ${nouveau || 'enregistré'}`;
      case 'projet': 
        return `SYSTÈME : Modification des paramètres projet`;
      case 'localisation': 
        return `LOGISTIQUE : Changement de site pour le matériel`;
      case 'materiel': 
        return `CONFIG : Mise à jour technique de ${materiel}`;
      default: 
        return item.commentaire || `OPÉRATION : Action enregistrée sur ${item.type_mouvement || 'le système'}`;
    }
  };

  const handleOpenDetail = (event) => {
    setSelectedEvent(event);
    setDetailModalOpen(true);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'affectation': return <SwapIcon size={14} />;
      case 'desaffectation': return <SwapIcon size={14} />;
      case 'agent': return <PersonIcon size={14} />;
      case 'materiel': return <ComputerIcon size={14} />;
      default: return <HistoryIcon size={14} />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'agent': return '#3b82f6';
      case 'materiel': return '#f59e0b';
      case 'affectation': return '#10b981';
      case 'desaffectation': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'agent': return 'Agent';
      case 'materiel': return 'Matériel';
      case 'affectation': return 'Affectation';
      case 'desaffectation': return 'Retour';
      default: return type || 'Action';
    }
  };

  const columns = [
    {
      field: 'date_mouvement',
      headerName: 'Date / Heure',
      width: '150px',
      renderCell: ({ row }) => {
        const date = new Date(row.date_mouvement);
        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{date.toLocaleDateString('fr-FR')}</span>
            <span className="text-xs text-slate-400">{date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        );
      }
    },
    {
      field: 'type_mouvement',
      headerName: "Type d'Opération",
      width: '180px',
      renderCell: ({ row }) => {
        const color = getTypeColor(row.type_mouvement);
        return (
          <span className="text-sm font-medium" style={{ color }}>
            {getTypeLabel(row.type_mouvement)}
          </span>
        );
      }
    },
    {
      field: 'description',
      headerName: "Détails de l'Action",
      width: '400px',
      renderCell: ({ row }) => (
        <div className="flex flex-col py-1 overflow-hidden">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-tight truncate max-w-[400px]">{buildDescription(row)}</span>
          {row.commentaire && <span className="text-xs text-slate-400 truncate max-w-[400px]">{row.commentaire}</span>}
        </div>
      )
    }
  ];

  return (
    <>
      <div className="min-h-full">
        <DataTable
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un événement..."
          filters={
            <div className="flex flex-wrap gap-2">
                <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm focus:border-fleet focus:ring-2 focus:ring-fleet/15 outline-none transition-colors"
                >
                <option value="tous">Tous les types</option>
                <option value="agent">Agents</option>
                <option value="materiel">Matériels</option>
                <option value="affectation">Affectations</option>
                <option value="desaffectation">Retours</option>
                </select>
                <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-600 px-3 h-9">
                  <Filter size={16} className="text-slate-400" />
                  <select value={uniteFilter} onChange={(e) => setUniteFilter(e.target.value)}
                    className="bg-transparent text-sm text-slate-600 dark:text-slate-300 outline-none cursor-pointer">
                    <option value="ALL">Toutes les unités</option>
                    {unites.map(u => (
                      <option key={u.id} value={u.id}>{u.sigle || u.nom}</option>
                    ))}
                  </select>
                </div>
                <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm focus:border-fleet focus:ring-2 focus:ring-fleet/15 outline-none transition-colors" />
                <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm focus:border-fleet focus:ring-2 focus:ring-fleet/15 outline-none transition-colors" />
            </div>
          }
          primaryAction={{
            label: "Export Excel",
            onClick: () => handleExport('excel'),
            icon: <DownloadIcon size={14} />
          }}
          columns={columns}
          onRowClick={(row) => handleOpenDetail(row)}
          data={filteredHistorique.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredHistorique.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </div>

      <HistoriqueDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        event={selectedEvent}
        buildDescription={buildDescription}
        getTypeLabel={getTypeLabel}
        getTypeColor={getTypeColor}
        getTypeIcon={getTypeIcon}
      />

      <Toast snackbar={snackbar} onClose={() => setSnackbar({ ...snackbar, open: false })} />
    </>
  );
};

export default HistoriquePage;
