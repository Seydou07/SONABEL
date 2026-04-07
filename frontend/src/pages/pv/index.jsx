// pages/pv/index.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Eye as ViewIcon,
  Edit2 as EditIcon,
  Trash2 as DeleteIcon,
  Plus as AddIcon,
  Download as DownloadIcon,
  FileCheck as CheckIcon,
  XCircle as NoFileIcon,
  MapPin as PinIcon,
  File as FileIcon,
  Filter
} from 'lucide-react';

import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import PvModal from './PvModal';
import PvDetailModal from './PvDetailModal';
import pvService from '../../services/pvService';
import { cn } from '../../utils/cn';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
    view: "text-fleet hover:bg-fleet",
    edit: "text-amber-500 hover:bg-amber-500",
    delete: "text-red-500 hover:bg-red-500",
    download: "text-emerald-600 hover:bg-emerald-600"
  };
  
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 hover:text-white ${variants[variant] || 'text-slate-400 hover:bg-slate-100'}`}
      title={title}
    >
      <Icon size={18} />
    </button>
  );
};

const PvPage = ({ user }) => {
  const [pvs, setPvs] = useState([]);
  const [filteredPvs, setFilteredPvs] = useState([]);
  const [projets, setProjets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPv, setSelectedPv] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const serviceToFetch = user?.role === 'admin' ? selectedService : (user?.service || 'ALL');
      const [pvsData, projetsData, agentsData] = await Promise.all([
        pvService.getAll(serviceToFetch),
        pvService.getProjets(),
        pvService.getAgents()
      ]);
      
      // On garde les données telles quelles car le backend inclut déjà les relations
      setPvs(pvsData);
      setFilteredPvs(pvsData);
      setProjets(projetsData);
      setAgents(agentsData);
    } catch (error) {
      console.error('Erreur chargement PV:', error);
      showSnackbar('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [selectedService]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredPvs(pvs);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = pvs.filter(pv => {
        const searchStr = `${pv.numero_marche || ''} ${pv.objet || ''} ${pv.lieu || ''} ${pv.projet?.nom || pv.projet_nom || ''} ${pv.Agent?.nom || pv.agent_nom || ''} ${pv.Agent?.prenom || ''}`.toLowerCase();
        return searchStr.includes(term);
      });
      setFilteredPvs(filtered);
      setPage(0);
    }
  }, [searchTerm, pvs]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, pv = null) => {
    setModalMode(mode);
    setSelectedPv(pv);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedPv(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await pvService.create(formData);
        showSnackbar('PV créé avec succès');
      } else if (modalMode === 'edit') {
        await pvService.update(selectedPv.id, formData);
        showSnackbar('PV modifié avec succès');
      }
      handleCloseModal();
      setPage(0);
      loadAllData();
    } catch (error) {
      showSnackbar('Erreur', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
  };

  const handleConfirmDelete = async () => {
    try {
      await pvService.delete(confirmDelete.id);
      showSnackbar('PV supprimé avec succès');
      loadAllData();
    } catch (error) {
      showSnackbar('Erreur lors de la suppression', 'error');
    } finally {
      setConfirmDelete({ open: false, id: null });
    }
  };

  const handleDownload = async (pv) => {
    try {
      const blob = await pvService.downloadFile(pv.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pv.fichier_original || `pv-${pv.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      showSnackbar('Erreur lors du téléchargement', 'error');
    }
  };

  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh', width: '100%', overflow: 'auto' }}>
        <DataTable
          containerClassName="force-scrollbar"
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un PV (numéro, objet, lieu...)"
          primaryAction={{
            label: "Nouveau PV",
            onClick: () => handleOpenModal('add'),
            icon: <AddIcon size={18} />
          }}
          filters={user?.role === 'admin' && (
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 px-3 h-11 shadow-sm">
              <Filter size={16} className="text-slate-400" />
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="bg-transparent text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 outline-none cursor-pointer"
              >
                <option value="ALL">TOUS LES SERVICES</option>
                <option value="SONABEL">SONABEL</option>
                <option value="PEDCEL">PEDCEL</option>
              </select>
            </div>
          )}
          columns={[
            {
              field: 'numero_marche',
              headerName: 'PV / Marché',
              width: '280px',
              renderCell: ({ row }) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-fleet border border-slate-100 shadow-sm">
                    <FileIcon size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-white leading-tight uppercase">
                      {row.numero_marche || '—'}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 truncate max-w-[200px]">
                      {row.objet}
                    </span>
                  </div>
                </div>
              )
            },
            {
              field: 'date_reception',
              headerName: 'Réception',
              width: '160px',
              renderCell: ({ row }) => (
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {row.date_reception ? new Date(row.date_reception).toLocaleDateString('fr-FR') : '—'}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 truncate max-w-[130px]">
                    {row.lieu || 'Non spécifié'}
                  </span>
                </div>
              )
            },
            {
              field: 'service',
              headerName: 'Service',
              width: '110px',
              renderCell: ({ row }) => (
                <span className="text-slate-500 dark:text-slate-400 font-medium text-xs">
                  {row.service || 'SONABEL'}
                </span>
              )
            },
            {
              field: 'agent',
              headerName: 'Agent Responsable',
              width: '220px',
              renderCell: ({ row }) => {
                const agent = row.Agent;
                const agentName = agent ? `${agent.nom} ${agent.prenom}` : (row.agent_nom || '—');
                return (
                  <span className="font-bold text-slate-900 dark:text-white">
                    {agentName}
                  </span>
                );
              }
            },
            {
              field: 'projet',
              headerName: 'Projet',
              width: '200px',
              renderCell: ({ row }) => {
                const projetNom = row.projet?.nom || row.projet_nom;
                return projetNom ? (
                  <span className="text-slate-900 dark:text-white font-bold truncate max-w-[180px]">
                    {projetNom}
                  </span>
                ) : (
                  <span className="text-slate-300 italic text-sm">Non affecté</span>
                );
              }
            },
            {
              field: 'actions',
              headerName: 'Actions',
              width: '120px',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              renderCell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                  <ActionButton 
                    onClick={() => handleOpenModal('view', row)}
                    icon={ViewIcon}
                    variant="view"
                    title="Voir détails"
                  />
                  {user?.role !== 'user' && (
                    <>
                      <ActionButton 
                        onClick={() => handleOpenModal('edit', row)}
                        icon={EditIcon}
                        variant="edit"
                        title="Modifier"
                      />
                      <ActionButton 
                        onClick={() => handleDelete(row.id)}
                        icon={DeleteIcon}
                        variant="delete"
                        title="Supprimer"
                      />
                    </>
                  )}
                </div>
              )
            }
          ]}
          data={filteredPvs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredPvs.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredPvs.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
          minWidth="1080px"
        />
      </Box>

      {modalMode === 'view' ? (
        <PvDetailModal
          open={modalOpen}
          onClose={handleCloseModal}
          initialData={selectedPv}
          agents={agents}
          projets={projets}
        />
      ) : (
        <PvModal
          open={modalOpen}
          onClose={handleCloseModal}
          initialData={selectedPv}
          onSave={handleSubmit}
          agents={agents}
          projets={projets}
          user={user}
          defaultService={selectedService}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer ce PV ? Le fichier associé sera également supprimé."
        confirmText="Oui"
        cancelText="Non"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default PvPage;
