// pages/projets/index.jsx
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
  Calendar as CalendarIcon,
  Monitor as ComputerIcon,
  Filter,
  ArrowUpRight,
  UserPlus
} from 'lucide-react';
import { Plus as AddIcon } from 'lucide-react';
import { DataTable } from '../../components';
import projetService from '../../services/projetService';
import agentService from '../../services/agentService';
import materielService from '../../services/materielService';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import ProjetModal from './ProjetModal';
import ProjetDetailModal from './ProjetDetailModal';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import AffectationModal from '../affectations/AffectationModal';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
    view: "text-fleet hover:bg-fleet",
    edit: "text-amber-500 hover:bg-amber-500",
    delete: "text-red-500 hover:bg-red-500",
    affecter: "text-emerald-600 hover:bg-emerald-600"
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

const ProjetsPage = ({ userRole }) => {
  const [projets, setProjets] = useState([]);
  const [filteredProjets, setFilteredProjets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProjet, setSelectedProjet] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [affModalOpen, setAffModalOpen] = useState(false);
  const [agents, setAgents] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [etats, setEtats] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadProjets = async () => {
    setLoading(true);
    try {
      const activeService = serviceFilter === 'ALL' ? null : serviceFilter;
      const [data, agentsData, materielsData, etatsData] = await Promise.all([
        projetService.getAll(activeService),
        agentService.getAll(),
        materielService.getAll(),
        materielService.getEtats()
      ]);
      console.log('Projets data reçue:', data);
      setProjets(data);
      setFilteredProjets(data);
      setAgents(agentsData);
      setMateriels(materielsData);
      setEtats(etatsData);
    } catch (error) {
      console.error('Erreur projets:', error);
      showSnackbar('Erreur lors du chargement', 'error');
      const demoData = [
        {
          id: 1,
          nom: 'Projet Test 1',
          description: 'Description du projet test',
          statut: 'en_cours',
          date_debut: '2024-01-01',
          date_fin: '2024-12-31',
          budget: 5000000
        },
        {
          id: 2,
          nom: 'Projet Test 2',
          description: 'Autre projet test',
          statut: 'termine',
          date_debut: '2023-01-01',
          date_fin: '2023-06-30',
          budget: 2500000
        }
      ];
      setProjets(demoData);
      setFilteredProjets(demoData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjets();
  }, [serviceFilter]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProjets(projets);
    } else {
      const filtered = projets.filter(projet =>
        projet.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        projet.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        projet.statut?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProjets(filtered);
      setPage(0);
    }
  }, [searchTerm, projets]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  // HANDLEOPENMODAL MODIFIÉ POUR CHARGER LE PROJET COMPLET EN MODE VIEW
  const handleOpenModal = async (mode, projet = null) => {
    setModalMode(mode);

    if (mode === 'view' && projet) {
      // Pour la vue détail, on charge les données complètes avec les agents
      try {
        setLoading(true);
        const projetComplet = await projetService.getById(projet.id);
        setSelectedProjet(projetComplet);
      } catch (error) {
        console.error('Erreur chargement détails projet:', error);
        showSnackbar('Erreur lors du chargement des détails', 'error');
        setSelectedProjet(projet);
      } finally {
        setLoading(false);
      }
    } else {
      setSelectedProjet(projet);
    }

    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProjet(null);
  };

  const handleOpenAssign = (projet) => {
    setSelectedProjet(projet);
    setAffModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await projetService.create(formData);
        showSnackbar('Projet ajouté avec succès');
      } else if (modalMode === 'edit') {
        await projetService.update(selectedProjet.id, formData);
        showSnackbar('Projet modifié avec succès');
      }
      handleCloseModal();
      loadProjets();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleDelete = (projet) => {
    // Calculer l'impact
    const agents = projet.agents || projet.Agents || [];
    const agentsCount = agents.length;
    
    let warning = `Voulez-vous vraiment supprimer le projet "${projet.nom}" ?`;
    
    if (agentsCount > 0) {
      const agentsList = agents.slice(0, 3).map(a => `${a.nom} ${a.prenom}`).join(', ');
      const more = agentsCount > 3 ? ` et ${agentsCount - 3} autres` : '';
      warning = `Attention : Le projet "${projet.nom}" est lié à ${agentsCount} agent(s) (dont ${agentsList}${more}). Si vous le supprimez, ils deviendront "Non affectés". Continuer ?`;
    } else if (projet.statut === 'en_cours') {
      warning = `Le projet "${projet.nom}" est actuellement EN COURS. Voulez-vous vraiment le supprimer ?`;
    }

    setConfirmDelete({ 
      open: true, 
      id: projet.id,
      message: warning
    });
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Projets');

      worksheet.columns = [
        { header: 'NOM DU PROJET', key: 'nom', width: 30 },
        { header: 'SERVICE', key: 'service', width: 20 },
        { header: 'STATUT', key: 'statut', width: 15 },
        { header: 'DATE DÉBUT', key: 'debut', width: 15 },
        { header: 'DATE FIN', key: 'fin', width: 15 },
        { header: 'BUDGET (FCFA)', key: 'budget', width: 20 },
        { header: 'AGENTS AFFECTÉS', key: 'agents', width: 50 },
        { header: 'DESCRIPTION', key: 'description', width: 40 }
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

      filteredProjets.forEach((projet, index) => {
        const agents = projet.agents || projet.Agents || [];
        const agentList = agents.map(a => `${a.nom} ${a.prenom} (${a.matricule || '—'})`).join(', ');

        const row = worksheet.addRow({
          nom: projet.nom || '—',
          service: projet.service || '—',
          statut: getStatutLabel(projet.statut),
          debut: projet.date_debut ? new Date(projet.date_debut).toLocaleDateString('fr-FR') : '—',
          fin: projet.date_fin ? new Date(projet.date_fin).toLocaleDateString('fr-FR') : '—',
          budget: projet.budget ? `${parseFloat(projet.budget).toLocaleString('fr-FR')} FCFA` : '—',
          agents: agentList || 'Aucun agent',
          description: projet.description || '—'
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
      saveAs(new Blob([buffer]), `Projets_${new Date().toISOString().split('T')[0]}.xlsx`);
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

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'en_cours': return '#3b82f6';
      case 'termine': return '#10b981';
      case 'suspendu': return '#f59e0b';
      case 'annule': return '#ef4444';
      default: return '#999';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'en_cours': return 'En cours';
      case 'termine': return 'Terminé';
      case 'suspendu': return 'Suspendu';
      case 'annule': return 'Annulé';
      default: return statut || '—';
    }
  };

  const columns = [
    {
      field: 'nom',
      headerName: 'Nom du projet',
      flex: 1.5,
      minWidth: 150,
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'statut',
      headerName: 'Statut',
      flex: 1,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const color = getStatutColor(params.row.statut);
        return (
          <Chip
            label={getStatutLabel(params.row.statut)}
            size="small"
            sx={{
              bgcolor: `${color}20`,
              color: color,
              fontWeight: 500,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
      }
    },
    {
      field: 'date_debut',
      headerName: 'Date début',
      flex: 1,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const dateVal = params.row.date_debut || params.row.DateDebut;
        if (!dateVal) return '—';
        return new Date(dateVal).toLocaleDateString('fr-FR');
      }
    },
    {
      field: 'date_fin',
      headerName: 'Date fin',
      flex: 1,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const dateVal = params.row.date_fin || params.row.DateFin;
        if (!dateVal) return '—';
        return new Date(dateVal).toLocaleDateString('fr-FR');
      }
    },
    {
      field: 'budget',
      headerName: 'Budget (FCFA)',
      flex: 1.2,
      minWidth: 130,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const budgetValue = params.row?.budget ?? params.row?.Budget;
        if (budgetValue === null || budgetValue === undefined || budgetValue === '') return '—';
        const budget = parseFloat(budgetValue);
        if (isNaN(budget)) return '—';
        return `${budget.toLocaleString('fr-FR')} FCFA`;
      }
    },
    {
      field: 'service',
      headerName: 'Service',
      flex: 1,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      minWidth: 130,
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
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh', width: '100%', overflow: 'auto' }}>
        <DataTable
          containerClassName="force-scrollbar"
          minWidth="1000px"
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un projet..."
          primaryAction={{
            label: "Nouveau Projet",
            onClick: () => handleOpenModal('add')
          }}
          secondaryAction={{
            label: "Export Excel",
            onClick: handleExport
          }}
          filters={userRole === 'admin' && (
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 px-3 h-11 shadow-sm">
              <Filter size={16} className="text-slate-400" />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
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
              field: 'projet',
              headerName: 'Projet',
              width: '160px',
              renderCell: ({ row }) => (
                <span className="font-bold text-slate-900 dark:text-white">
                  {row.nom || '—'}
                </span>
              )
            },
            {
              field: 'service',
              headerName: 'Service',
              width: '90px',
              renderCell: ({ row }) => (
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {row.service || '—'}
                </span>
              )
            },
            {
              field: 'agents',
              headerName: 'Agent(s)',
              width: '160px',
              renderCell: ({ row }) => {
                const agents = row.agents || row.Agents || [];
                if (agents.length === 0) return <span className="text-slate-300 italic text-[11px]">Aucun agent</span>;
                return (
                  <div className="flex flex-col gap-1.5">
                    {agents.map(a => (
                      <div key={a.id} className="flex flex-col leading-tight">
                        <span className="font-bold text-slate-900 dark:text-white uppercase text-[11px]">
                          {a.nom} {a.prenom}
                        </span>
                        <span className="text-[9px] text-fleet font-black uppercase tracking-widest">
                          {a.matricule || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }
            },
            {
              field: 'periode',
              headerName: 'Période',
              width: '150px',
              renderCell: ({ row }) => {
                const start = row.date_debut || row.DateDebut;
                const end = row.date_fin || row.DateFin;
                return (
                  <div className="flex items-center gap-2 text-[13px] font-medium text-slate-600 dark:text-slate-300">
                    <CalendarIcon size={14} className="text-slate-400" />
                    <span>{start ? new Date(start).toLocaleDateString('fr-FR') : '—'}</span>
                    <span className="text-slate-300">→</span>
                    <span>{end ? new Date(end).toLocaleDateString('fr-FR') : '—'}</span>
                  </div>
                );
              }
            },
            {
              field: 'statut',
              headerName: 'Statut',
              width: '90px',
              renderCell: ({ row }) => {
                const color = getStatutColor(row.statut);
                return (
                  <span 
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest leading-none"
                    style={{ backgroundColor: `${color}15`, color: color }}
                  >
                    {getStatutLabel(row.statut)}
                  </span>
                );
              }
            },
            {
              field: 'budget',
              headerName: 'Budget',
              width: '120px',
              renderCell: ({ row }) => {
                const budgetValue = row?.budget ?? row?.Budget;
                if (!budgetValue) return <span className="text-slate-300">—</span>;
                return (
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {parseFloat(budgetValue).toLocaleString('fr-FR')} 
                      <span className="text-[10px] text-slate-400 font-black ml-1">FCFA</span>
                    </span>
                  </div>
                );
              }
            },
            {
              field: 'actions',
              headerName: 'Actions',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              width: '100px',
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
          data={filteredProjets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredProjets.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredProjets.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </Box>

      {modalMode === 'view' ? (
        <ProjetDetailModal
          open={modalOpen}
          onClose={handleCloseModal}
          projet={selectedProjet}
        />
      ) : (
        <ProjetModal
          open={modalOpen}
          onClose={handleCloseModal}
          mode={modalMode}
          initialData={selectedProjet}
          onSave={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message={confirmDelete.message || "Voulez-vous vraiment supprimer ce projet ?"}
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await projetService.delete(confirmDelete.id);
            showSnackbar('Projet supprimé avec succès');
            loadProjets();
          } catch (error) {
            const errorMessage = error.response?.data?.message || 'Erreur lors de la suppression';
            showSnackbar(errorMessage, 'error');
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

export default ProjetsPage;
