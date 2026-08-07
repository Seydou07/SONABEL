// pages/agents/index.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
  InputAdornment,
  TextField,
  TablePagination,
  Stack,
  Chip
} from '@mui/material';
import { 
  Eye as ViewIcon, 
  Edit2 as EditIcon, 
  Trash2 as DeleteIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  Plus as AddIcon,
  User as UserIcon,
  Filter
} from 'lucide-react';
import { DataTable } from '../../components';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
    view: "text-fleet hover:bg-fleet",
    edit: "text-amber-500 hover:bg-amber-500",
    delete: "text-red-500 hover:bg-red-500"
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

import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';



import FormModal from '../../components/Modals/FormModal';

import ConfirmDialog from '../../components/Modals/ConfirmDialog';

import AgentModalModernV2 from './AgentModalModernV2';
import AgentDetailModal from './AgentDetailModal';

import agentService from '../../services/agentService';

import api from '../../services/api';



const AgentsPage = ({ userRole }) => {

  const [agents, setAgents] = useState([]);

  const [filteredAgents, setFilteredAgents] = useState([]);

  const [fonctions, setFonctions] = useState([]);

  const [unites, setUnites] = useState([]);

  const [projets, setProjets] = useState([]);

  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedAgent, setSelectedAgent] = useState(null);

  const [modalMode, setModalMode] = useState('add');

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [searchTerm, setSearchTerm] = useState('');
  const [uniteFilter, setUniteFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });



  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);



  const loadAgents = async () => {

    setLoading(true);

    try {
      const activeUnite = uniteFilter === 'ALL' ? null : uniteFilter;
      const data = await agentService.getAll(null, activeUnite);

      setAgents(data);

      setFilteredAgents(data);

    } catch (error) {

      showSnackbar('Erreur lors du chargement', 'error');

    } finally {

      setLoading(false);

    }

  };



  const loadFonctions = async () => {

    try {

      const response = await api.get('/config/fonctions');

      setFonctions(response.data);

    } catch (error) {

      console.error('Erreur chargement fonctions:', error);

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



  const loadProjets = async () => {

    try {

      const data = await agentService.getProjets();

      setProjets(data);

    } catch (error) {

      console.error('Erreur chargement projets:', error);

    }

  };



  useEffect(() => {
    loadAgents();
    loadFonctions();
    loadUnites();
    loadProjets();
  }, [uniteFilter]);



  useEffect(() => {

    if (searchTerm.trim() === '') {

      setFilteredAgents(agents);

    } else {

      const filtered = agents.filter(agent =>

        agent.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.telephone?.includes(searchTerm) ||

        agent.email?.toLowerCase().includes(searchTerm.toLowerCase())

      );

      setFilteredAgents(filtered);

      setPage(0);

    }

  }, [searchTerm, agents]);



  const showSnackbar = (message, severity = 'success') => {

    setSnackbar({ open: true, message, severity });

  };



  const handleOpenModal = (mode, agent = null) => {

    setModalMode(mode);

    setSelectedAgent(agent);

    setModalOpen(true);

  };



  const handleCloseModal = () => {

    setModalOpen(false);

    setSelectedAgent(null);

  };



  const handleSubmit = async (formData) => {

    try {

      const dataToSend = {

        ...formData,

        fonction: formData.fonction || ''

      };



      if (modalMode === 'add') {

        await agentService.create(dataToSend);

        showSnackbar('Agent ajouté avec succès');

      } else if (modalMode === 'edit') {

        await agentService.update(selectedAgent.id, dataToSend);

        showSnackbar('Agent modifié avec succès');

      }

      handleCloseModal();

      loadAgents();

      loadFonctions();

    } catch (error) {

      console.error('Erreur soumission:', error);

      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';

      showSnackbar(errorMessage, 'error');

    }

  };



  const handleDelete = (agent) => {
    const nomComplet = `${agent.nom || ''} ${agent.prenom || ''}`.trim();
    const matricule = agent.matricule ? ` [Matricule: ${agent.matricule}]` : '';
    
    let warning = `Voulez-vous vraiment supprimer l'agent ${nomComplet}${matricule} ?`;
    
    // Vérifier les impacts
    const hasProject = agent.projet?.nom;
    const hasMaterial = (agent.Affectations || []).some(a => a.statut === 'en_cours');

    if (hasProject || hasMaterial) {
      warning = `Attention : L'agent ${nomComplet}${matricule} est ${hasProject ? `affecté au projet "${agent.projet.nom}"` : ""}${hasProject && hasMaterial ? " et " : ""}${hasMaterial ? "possède du matériel en sa possession" : ""}. Sa suppression le détachera de ces données. Continuer ?`;
    }

    setConfirmDelete({ open: true, id: agent.id, message: warning });
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Agents');

      worksheet.columns = [
        { header: 'MATRICULE', key: 'matricule', width: 15 },
        { header: 'NOM', key: 'nom', width: 20 },
        { header: 'PRÉNOM', key: 'prenom', width: 20 },
        { header: 'FONCTION', key: 'fonction', width: 25 },
        { header: 'PROJET ACTUEL', key: 'projet', width: 25 },
        { header: 'TÉLÉPHONE', key: 'telephone', width: 15 },
        { header: 'EMAIL', key: 'email', width: 30 },
        { header: 'UNITÉ', key: 'unite', width: 20 },
        { header: 'MATÉRIEL EN POSSESSION', key: 'materiel', width: 40 }
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '006400' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin' }, left: { style: 'thin' }, 
          bottom: { style: 'thin' }, right: { style: 'thin' }
        };
      });

      filteredAgents.forEach((agent, index) => {
        const matList = (agent.Affectations || [])
          .filter(a => a.statut === 'en_cours' && a.Materiel)
          .map(a => `${a.Materiel.libelle} (${a.Materiel.numero_serie})`)
          .join(', ');

        const row = worksheet.addRow({
          matricule: agent.matricule || '—',
          nom: agent.nom || '—',
          prenom: agent.prenom || '—',
          unite: agent.unite?.sigle || agent.unite?.nom || '—',
          fonction: agent.Fonction?.nom || agent.fonction || '—',
          projet: (agent.projetsAffectes && agent.projetsAffectes.length > 0) 
            ? agent.projetsAffectes.map(p => p.nom).join(', ') 
            : (agent.projet?.nom || '—'),
          telephone: agent.telephone || '—',
          email: agent.email || '—',
          materiel: matList || 'Aucun'
        });
        row.height = 25;
        row.alignment = { vertical: 'middle' };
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
      saveAs(new Blob([buffer]), `Agents_${new Date().toISOString().split('T')[0]}.xlsx`);
      showSnackbar('Export Excel réussi');
    } catch (error) {
      console.error('Export Error:', error);
      showSnackbar('Erreur lors de l\'export', 'error');
    } finally {
      setLoading(false);
    }
  };



  const handleChangePage = (event, newPage) => {

    setPage(newPage);

  };



  const handleChangeRowsPerPage = (event) => {

    setRowsPerPage(parseInt(event.target.value, 10));

    setPage(0);

  };



  // pages/agents/index.jsx - Colonnes CORRIGÉES
  const columns = [
    {
      field: 'matricule',
      headerName: 'Matricule',
      width: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.matricule || '—'
    },
    {
      field: 'nom',
      headerName: 'Nom',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.nom || '—'
    },
    {
      field: 'prenom',
      headerName: 'Prénom',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.prenom || '—'
    },
    {
      field: 'fonction',
      headerName: 'Fonction',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const directFonction = params?.row?.fonction;
        if (directFonction) return directFonction;
        const fonctionObj = params?.row?.Fonction;
        return fonctionObj?.nom || '—';
      }
    },
    {
      field: 'projet',
      headerName: 'Projet Actuel',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const projetNom = params?.row?.projet?.nom || params?.row?.projet_nom;
        if (!projetNom) {
          return (
            <Typography variant="body2" sx={{ color: '#94a3b8', fontStyle: 'italic' }}>
              Non affecté
            </Typography>
          );
        }
        return projetNom;
      }
    },
    {
      field: 'telephone',
      headerName: 'Téléphone',
      width: 130,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.telephone || '—'
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 200,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.email || '—'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Voir détails">
            <IconButton color="info" size="small" onClick={() => handleOpenModal('view', params.row)}>
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {userRole !== 'user' && (
            <Tooltip title="Modifier">
              <IconButton color="primary" size="small" onClick={() => handleOpenModal('edit', params.row)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {userRole !== 'user' && (
            <Tooltip title="Supprimer">
              <IconButton color="error" size="small" onClick={() => handleDelete(params.row)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      )
    }
  ];



  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh' }}>
        <DataTable
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un agent (nom, matricule, tel...)"
          primaryAction={{
            label: "Nouvel Agent",
            onClick: () => handleOpenModal('add')
          }}
          secondaryAction={{
            label: "Export Excel",
            onClick: handleExport
          }}
          filters={userRole === 'admin' && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl border-2 border-slate-900 dark:border-slate-600 px-3 h-11 shadow-sm">
                <Filter size={16} className="text-slate-400" />
                <select value={uniteFilter} onChange={(e) => setUniteFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 outline-none cursor-pointer">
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
              field: 'matricule',
              headerName: 'Matricule',
              renderCell: ({ row }) => (
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {row.matricule || '—'}
                </span>
              )
            },
            {
              field: 'agent',
              headerName: 'Agent',
              renderCell: ({ row }) => (
                <span className="font-bold text-slate-900 dark:text-white">
                  {row.nom} {row.prenom}
                </span>
              )
            },
            {
              field: 'fonction',
              headerName: 'Fonction',
              renderCell: ({ row }) => (
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {row.Fonction?.nom || row.fonction || '—'}
                </span>
              )
            },
            {
              field: 'unite',
              headerName: 'Unité',
              renderCell: ({ row }) => (
                <span className="text-[11px] font-bold text-slate-800 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md uppercase tracking-tight">
                  {row.unite?.sigle || row.unite?.nom || '—'}
                </span>
              )
            },
            {
              field: 'projet',
              headerName: 'Projets',
              renderCell: ({ row }) => {
                const projetsAffectes = row.projetsAffectes || [];
                const projetLegacy = row.projet?.nom || row.projet_nom;
                
                if (projetsAffectes.length > 0) {
                  return (
                    <div className="flex flex-col gap-1.5 max-h-[120px] overflow-y-auto no-scrollbar">
                      {projetsAffectes.map(p => (
                        <div key={p.id} className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px] leading-tight border-b border-slate-50 pb-1 last:border-0">
                          {p.nom}
                        </div>
                      ))}
                    </div>
                  );
                }
                
                return projetLegacy ? (
                  <span className="text-slate-800 dark:text-slate-200 font-bold text-[11px] uppercase">{projetLegacy}</span>
                ) : (
                  <span className="text-slate-300 italic text-[11px]">Non affecté</span>
                );
              }
            },
            {
              field: 'contact',
              headerName: 'Contact',
              renderCell: ({ row }) => (
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{row.telephone || '—'}</span>
                  {row.email && <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{row.email}</span>}
                </div>
              )
            },
            {
              field: 'actions',
              headerName: 'Actions',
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
                  {userRole !== 'user' && (
                    <>
                      <ActionButton 
                        onClick={() => handleOpenModal('edit', row)}
                        icon={EditIcon}
                        variant="edit"
                        title="Modifier"
                      />
                      {userRole === 'admin' && (
                        <ActionButton 
                          onClick={() => handleDelete(row)}
                          icon={DeleteIcon}
                          variant="delete"
                          title="Supprimer"
                        />
                      )}
                    </>
                  )}
                </div>
              )
            }
          ]}
          data={filteredAgents.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredAgents.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredAgents.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </Box>

      {modalMode === 'view' ? (
        <AgentDetailModal
          open={modalOpen}
          onClose={handleCloseModal}
          agent={selectedAgent}
        />
      ) : (
        <AgentModalModernV2
          open={modalOpen}
          onClose={handleCloseModal}
          mode={modalMode}
          initialData={selectedAgent}
          fonctions={fonctions}
          unites={unites}
          projets={projets}
          onSave={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message={confirmDelete.message || "Voulez-vous vraiment supprimer cet agent ?"}
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await agentService.delete(confirmDelete.id);
            showSnackbar('Agent supprimé avec succès');
            loadAgents();
          } catch (error) {
            showSnackbar('Erreur lors de la suppression', 'error');
          } finally {
            setConfirmDelete({ open: false, id: null, message: '' });
          }
        }}
        onCancel={() => setConfirmDelete({ open: false, id: null, message: '' })}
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



export default AgentsPage;
