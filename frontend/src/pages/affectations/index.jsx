import React, { useState, useEffect, useMemo } from 'react';
import { Box, Snackbar, Alert } from '@mui/material';
import {
  Trash2 as DeleteIcon, Monitor as ComputerIcon, ArrowDownLeft as CheckinIcon,
  Clock, Filter, Eye as ViewIcon, Edit2 as EditIcon, Warehouse as WarehouseIcon
} from 'lucide-react';
import { DataTable } from '../../components';
import affectationService from '../../services/affectationService';
import materielService from '../../services/materielService';
import AffectationModal from './AffectationModal';
import AffectationDetailModal from './AffectationDetailModal';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import api from '../../services/api';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
    view: "text-fleet hover:bg-fleet",
    edit: "text-amber-500 hover:bg-amber-500",
    delete: "text-red-500 hover:bg-red-500",
    checkin: "text-fleet hover:bg-fleet"
  };
  return (
    <button onClick={onClick} title={title}
      className={`p-2 rounded-lg transition-all duration-200 hover:text-white ${variants[variant] || 'text-slate-400 hover:bg-slate-100'}`}>
      <Icon size={18} />
    </button>
  );
};

const AffectationsPage = ({ userRole }) => {
  const [affectations, setAffectations] = useState([]);
  const [filteredAffectations, setFilteredAffectations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [projets, setProjets] = useState([]);
  const [etats, setEtats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAffectation, setSelectedAffectation] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [unites, setUnites] = useState([]);
  const [uniteFilter, setUniteFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const activeUnite = uniteFilter === 'ALL' ? null : uniteFilter;
      const [affData, agData, matData, projData, etatsData] = await Promise.all([
        affectationService.getAll({ unite_id: activeUnite }),
        affectationService.getAgents(),
        affectationService.getMateriels(),
        affectationService.getProjets(),
        affectationService.getEtats()
      ]);
      setAffectations(affData);
      setFilteredAffectations(affData);
      setAgents(agData);
      setMateriels(matData);
      setProjets(projData);
      setEtats(etatsData);
    } catch (error) {
      console.error('Erreur chargement:', error);
      showSnackbar('Erreur lors du chargement des données', 'error');
    } finally { setLoading(false); }
  };

  const loadUnites = async () => {
    try {
      const response = await api.get('/config/unites');
      setUnites(response.data);
    } catch (error) {
      console.error('Erreur chargement unités:', error);
    }
  };

  useEffect(() => { loadAllData(); loadUnites(); }, [uniteFilter]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredAffectations(affectations);
    } else {
      const s = searchTerm.toLowerCase();
      setFilteredAffectations(affectations.filter(a =>
        a.Materiel?.libelle?.toLowerCase().includes(s) ||
        a.Materiel?.numero_serie?.toLowerCase().includes(s) ||
        a.Agent?.nom?.toLowerCase().includes(s) ||
        a.Agent?.prenom?.toLowerCase().includes(s) ||
        a.Agent?.matricule?.toLowerCase().includes(s) ||
        a.projet?.nom?.toLowerCase().includes(s)
      ));
      setPage(0);
    }
  }, [searchTerm, affectations]);

  const showSnackbar = (message, severity = 'success') => setSnackbar({ open: true, message, severity });

  const handleOpenModal = (mode, aff = null) => {
    setModalMode(mode);
    setSelectedAffectation(aff);
    setModalOpen(true);
  };

  const handleCloseModal = () => { setModalOpen(false); setSelectedAffectation(null); };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await affectationService.create(formData);
        showSnackbar('Affectation créée avec succès (Check-out)');
      } else if (modalMode === 'edit') {
        await affectationService.update(selectedAffectation.id, formData);
        showSnackbar('Affectation modifiée avec succès');
      }
      handleCloseModal();
      loadAllData();
    } catch (error) {
      const msg = error.response?.data?.message || 'Erreur';
      showSnackbar(msg, 'error');
    }
  };

  const handleCheckin = async (id, data) => {
    try {
      await affectationService.checkin(id, data);
      showSnackbar('Check-in validé ! Matériel retourné avec succès.');
      handleCloseModal();
      loadAllData();
    } catch (error) {
      const msg = error.response?.data?.message || 'Erreur lors du check-in';
      showSnackbar(msg, 'error');
    }
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Affectations');
      ws.columns = [
        { header: 'MATÉRIEL', key: 'materiel', width: 25 },
        { header: 'N° SÉRIE', key: 'serie', width: 20 },
        { header: 'TYPE', key: 'type', width: 15 },
        { header: 'MARQUE', key: 'marque', width: 15 },
        { header: 'AGENT', key: 'agent', width: 25 },
        { header: 'MATRICULE', key: 'matricule', width: 15 },
        { header: 'PROJET', key: 'projet', width: 20 },
        { header: 'DATE AFFECTATION', key: 'date', width: 18 },
        { header: 'DATE RETOUR PRÉVUE', key: 'date_ret', width: 18 },
        { header: 'STATUT', key: 'statut', width: 15 },
        { header: 'ÉTAT SORTIE', key: 'etat_sortie', width: 18 },
        { header: 'ÉTAT RETOUR', key: 'etat_retour', width: 18 },
        { header: 'DATE RETOUR RÉELLE', key: 'date_eff', width: 18 },
        { header: 'DESTINATION RETOUR', key: 'dest', width: 20 },
        { header: 'COMMENTAIRE RETOUR', key: 'comm_ret', width: 30 },
        { header: 'COMMENTAIRE SORTIE', key: 'comm', width: 30 },
        { header: 'PV RÉCEPTION', key: 'pv', width: 20 }
      ];
      const hdr = ws.getRow(1);
      hdr.height = 30;
      hdr.eachCell(c => {
        c.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '16a34a' } };
        c.alignment = { vertical: 'middle', horizontal: 'center' };
        c.border = {
          top: { style: 'thin' }, left: { style: 'thin' }, 
          bottom: { style: 'thin' }, right: { style: 'thin' }
        };
      });
      filteredAffectations.forEach((aff, i) => {
        const row = ws.addRow({
          materiel: aff.Materiel?.libelle || 'Non affecté',
          serie: aff.Materiel?.numero_serie || '—',
          type: aff.Materiel?.TypeMateriel?.nom || '—',
          marque: aff.Materiel?.Marque?.nom || '—',
          agent: aff.Agent ? `${aff.Agent.nom} ${aff.Agent.prenom}` : '—',
          matricule: aff.Agent?.matricule || '—',
          projet: aff.projet?.nom || '—',
          date: aff.date_affectation ? new Date(aff.date_affectation).toLocaleDateString('fr-FR') : '—',
          date_ret: aff.date_retour ? new Date(aff.date_retour).toLocaleDateString('fr-FR') : '—',
          statut: aff.statut === 'en_cours' ? 'En cours' : aff.statut === 'termine' ? 'Terminé' : 'Annulé',
          etat_sortie: aff.etatSortie?.libelle || '—',
          etat_retour: aff.etatRetour?.libelle || '—',
          date_eff: aff.date_retour_effective ? new Date(aff.date_retour_effective).toLocaleDateString('fr-FR') : '—',
          dest: aff.destination_retour || '—',
          comm_ret: aff.commentaire_retour || '—',
          comm: aff.commentaire || '—',
          pv: aff.pv_reception || '—'
        });
        row.height = 25;
        row.alignment = { vertical: 'middle' };
        row.eachCell(c => {
          c.border = {
            top: { style: 'thin', color: { argb: 'E2E8F0' } },
            left: { style: 'thin', color: { argb: 'E2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
            right: { style: 'thin', color: { argb: 'E2E8F0' } }
          };
          if (i % 2 === 0) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8FAFC' } };
        });
      });
      const buf = await wb.xlsx.writeBuffer();
      saveAs(new Blob([buf]), `Affectations_${new Date().toISOString().split('T')[0]}.xlsx`);
      showSnackbar('Export Excel réussi');
    } catch (e) { showSnackbar('Erreur export', 'error'); }
    finally { setLoading(false); }
  };

  const getStatutColor = (s) => s === 'en_cours' ? '#3b82f6' : s === 'termine' ? '#10b981' : '#ef4444';
  const getStatutLabel = (s) => s === 'en_cours' ? 'En cours' : s === 'termine' ? 'Terminé' : 'Annulé';

  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh', width: '100%', overflow: 'auto' }}>
        <DataTable
          containerClassName="force-scrollbar"
          minWidth="880px"
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher une affectation..."
          primaryAction={{ label: "Nouvelle Affectation", onClick: () => handleOpenModal('add') }}
          secondaryAction={{ label: "Export Excel", onClick: handleExport }}
          filters={userRole === 'admin' && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-900 dark:border-slate-600 px-3 h-11 shadow-sm">
                <Filter size={16} className="text-slate-400" />
                <select value={uniteFilter} onChange={(e) => setUniteFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 outline-none cursor-pointer pr-4">
                  <option value="ALL">TOUTES LES UNITÉS</option>
                  {unites.map(u => (
                    <option key={u.id} value={u.id}>{u.sigle || u.nom}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
          columns={[
            {
              field: 'materiel', headerName: 'Équipement',
              width: '140px',
              renderCell: ({ row }) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <ComputerIcon size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className={row.Materiel ? "font-bold text-slate-900 leading-tight" : "text-slate-300 italic text-sm"}>
                      {row.Materiel?.libelle || 'Non affecté'}
                    </span>
                    {row.Materiel && (
                      <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                        {row.Materiel.numero_serie}
                      </span>
                    )}
                  </div>
                </div>
              )
            },
            {
              field: 'agent', headerName: 'Responsable',
              width: '140px',
              renderCell: ({ row }) => (
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800 leading-tight">{row.Agent ? `${row.Agent.nom} ${row.Agent.prenom}` : '—'}</span>
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{row.Agent?.matricule || '—'}</span>
                </div>
              )
            },
            {
              field: 'projet', headerName: 'Projet',
              width: '120px',
              renderCell: ({ row }) => (
                <span className="text-[13px] font-bold text-slate-900 uppercase tracking-widest leading-none">
                  {row.projet?.nom || '—'}
                </span>
              )
            },
            {
              field: 'etat', headerName: 'État Sortie',
              width: '100px',
              renderCell: ({ row }) => {
                const es = row.etatSortie;
                return es ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase"
                    style={{ backgroundColor: `${es.couleur || '#999'}20`, color: es.couleur || '#999' }}>
                    {es.libelle}
                  </span>
                ) : <span className="text-slate-400 text-xs">—</span>;
              }
            },
            {
              field: 'date', headerName: 'Date Affectation',
              width: '110px',
              renderCell: ({ row }) => {
                const d = row.date_affectation ? new Date(row.date_affectation).toLocaleDateString('fr-FR') : '—';
                return <span className="text-xs font-bold text-slate-600">{d}</span>;
              }
            },
            {
              field: 'statut', headerName: 'Statut',
              width: '90px',
              renderCell: ({ row }) => {
                const c = getStatutColor(row.statut);
                const isOverdue = row.statut === 'en_cours' && row.date_retour && new Date(row.date_retour) < new Date();
                return (
                  <div className="flex items-center gap-1">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider leading-none"
                      style={{ backgroundColor: `${c}15`, color: c }}>
                      {getStatutLabel(row.statut)}
                    </span>
                    {isOverdue && <Clock size={14} className="text-red-500" title="Retour en retard" />}
                  </div>
                );
              }
            },
            {
              field: 'actions', headerName: 'Actions', headerClassName: 'text-right', cellClassName: 'text-right',
              width: '100px',
              renderCell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                  <ActionButton onClick={() => handleOpenModal('view', row)} icon={ViewIcon} variant="view" title="Détails" />
                  {row.statut === 'en_cours' && (
                    <ActionButton onClick={() => handleOpenModal('view', row)} icon={CheckinIcon} variant="checkin" title="Check-in" />
                  )}
                  {userRole !== 'user' && (
                    <>
                      <ActionButton onClick={() => handleOpenModal('edit', row)} icon={EditIcon} variant="edit" title="Modifier" />
                      {userRole === 'admin' && (
                        <ActionButton onClick={() => setConfirmDelete({ open: true, id: row.id })} icon={DeleteIcon} variant="delete" title="Supprimer" />
                      )}
                    </>
                  )}
                </div>
              )
            }
          ]}
          data={filteredAffectations.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredAffectations.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredAffectations.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </Box>

      {modalMode === 'view' ? (
        <AffectationDetailModal
          open={modalOpen}
          onClose={handleCloseModal}
          affectation={selectedAffectation}
          onCheckin={handleCheckin}
          etats={etats}
        />
      ) : (
        <AffectationModal
          open={modalOpen}
          onClose={handleCloseModal}
          mode={modalMode}
          initialData={selectedAffectation}
          onSave={handleSubmit}
          agents={agents}
          materiels={materiels}
          projets={projets}
          unites={unites}
          etats={etats}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer cette affectation ?"
        confirmText="Oui" cancelText="Non"
        onConfirm={async () => {
          try {
            await affectationService.delete(confirmDelete.id);
            showSnackbar('Affectation supprimée avec succès');
            loadAllData();
          } catch (e) { showSnackbar('Erreur lors de la suppression', 'error'); }
          finally { setConfirmDelete({ open: false, id: null }); }
        }}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AffectationsPage;
