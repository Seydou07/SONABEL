// pages/materiels/index.jsx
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
  Plus as AddIcon,
  Edit2 as EditIcon,
  Trash2 as DeleteIcon,
  Eye as ViewIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  Monitor as ComputerIcon,
  Filter,
  ArrowUpRight
} from 'lucide-react';

import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import MaterielModal from './MaterielModal';
import MaterielDetailModal from './MaterielDetailModal';
import materielService from '../../services/materielService';
import agentService from '../../services/agentService';
import { DataTable } from '../../components';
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

const MaterielsPage = ({ userRole }) => {
  const [materiels, setMateriels] = useState([]);
  const [filteredMateriels, setFilteredMateriels] = useState([]);
  const [types, setTypes] = useState([]);
  const [etats, setEtats] = useState([]);
  const [localisations, setLocalisations] = useState([]);
  const [marques, setMarques] = useState([]);
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMateriel, setSelectedMateriel] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [affModalOpen, setAffModalOpen] = useState(false);
  const [agents, setAgents] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const activeService = serviceFilter === 'ALL' ? null : serviceFilter;
      const [materielsData, typesData, etatsData, localisationsData, marquesData, projetsData, agentsData] = await Promise.all([
        materielService.getAll(activeService),
        materielService.getTypes(),
        materielService.getEtats(),
        materielService.getLocalisations(),
        materielService.getMarques(),
        materielService.getProjets(),
        agentService.getAll()
      ]);

      setMateriels(materielsData);
      setFilteredMateriels(materielsData);
      setTypes(typesData);
      setEtats(etatsData);
      setLocalisations(localisationsData);
      setMarques(marquesData);
      setProjets(projetsData);
      setAgents(agentsData);
    } catch (error) {
      showSnackbar('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [serviceFilter]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMateriels(materiels);
    } else {
      const filtered = materiels.filter(m =>
        m.libelle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.numero_serie?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMateriels(filtered);
      setPage(0);
    }
  }, [searchTerm, materiels]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, materiel = null) => {
    setModalMode(mode);
    setSelectedMateriel(materiel);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedMateriel(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await materielService.create(formData);
        showSnackbar('Matériel ajouté avec succès');
      } else if (modalMode === 'edit') {
        await materielService.update(selectedMateriel.id, formData);
        showSnackbar('Matériel modifié avec succès');
      }
      handleCloseModal();
      loadAllData();
    } catch (error) {
      console.error('Erreur handleSubmit:', error);
      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';
      const errorDetails = error.response?.data?.details ? ` : ${error.response.data.details}` : '';
      showSnackbar(errorMessage + errorDetails, 'error');
    }
  };

  const handleDelete = (materiel) => {
    const activeAff = (materiel.Affectations || []).find(a => a.statut === 'en_cours');
    
    let warning = `Voulez-vous vraiment supprimer le matériel "${materiel.libelle}" ?`;
    
    if (activeAff && activeAff.Agent) {
      const agent = activeAff.Agent;
      warning = `Attention : Ce matériel est actuellement affecté à ${agent.nom} ${agent.prenom} [Matricule: ${agent.matricule || '—'}]. Voulez-vous vraiment le supprimer ?`;
    }

    setConfirmDelete({ 
      open: true, 
      id: materiel.id,
      message: warning
    });
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Matériels');

      worksheet.columns = [
        { header: 'LIBELLÉ', key: 'libelle', width: 25 },
        { header: 'N° SÉRIE', key: 'serie', width: 20 },
        { header: 'TYPE', key: 'type', width: 15 },
        { header: 'MARQUE', key: 'marque', width: 15 },
        { header: 'ÉTAT', key: 'etat', width: 15 },
        { header: 'LOCALISATION', key: 'loc', width: 20 },
        { header: 'SERVICE', key: 'service', width: 15 },
        { header: 'VALEUR (FCFA)', key: 'valeur', width: 15 },
        { header: 'DATE ACQUISITION', key: 'date_acq', width: 18 },
        { header: 'STATUT', key: 'statut', width: 15 },
        { header: 'AGENT ACTUEL', key: 'agent', width: 25 },
        { header: 'MATRICULE AGENT', key: 'agent_mat', width: 15 },
        { header: 'PROJET ACTUEL', key: 'projet_act', width: 25 },
        { header: 'DESCRIPTION', key: 'desc', width: 40 }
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

      filteredMateriels.forEach((m, index) => {
        const activeAff = m.Affectations && m.Affectations.length > 0 ? m.Affectations[0] : null;
        const row = worksheet.addRow({
          libelle: m.libelle || '—',
          serie: m.numero_serie || '—',
          type: m.TypeMateriel?.nom || '—',
          marque: m.Marque?.nom || '—',
          etat: m.EtatMateriel?.libelle || '—',
          loc: m.Localisation?.nom || '—',
          service: m.service || 'Magasin',
          valeur: m.valeur ? `${parseFloat(m.valeur).toLocaleString('fr-FR')} FCFA` : '—',
          date_acq: m.date_acquisition ? new Date(m.date_acquisition).toLocaleDateString('fr-FR') : '—',
          statut: activeAff ? 'Affecté' : 'Disponible',
          agent: activeAff?.Agent ? `${activeAff.Agent.nom} ${activeAff.Agent.prenom}` : '—',
          agent_mat: activeAff?.Agent?.matricule || '—',
          projet_act: activeAff?.projet?.nom || '—',
          desc: m.description || '—'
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
      saveAs(new Blob([buffer]), `Materiels_${new Date().toISOString().split('T')[0]}.xlsx`);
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

  const columns = [
    {
      field: 'libelle',
      headerName: 'Libellé',
      flex: 1.5,
      minWidth: 150,
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'numero_serie',
      headerName: 'N° Série',
      flex: 1,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'type_id',
      headerName: 'Type',
      flex: 1,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        // Priorité aux données incluses du backend
        const includedType = params?.row?.TypeMateriel?.nom;
        if (includedType) return includedType;
        // Fallback via liste des types
        const type = types.find(t => String(t.id) === String(params.row.type_id));
        return type?.nom || '—';
      }
    },
    {
      field: 'etat_id',
      headerName: 'État',
      flex: 1,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        // Priorité aux données incluses du backend
        const includedEtat = params?.row?.EtatMateriel;
        const etat = includedEtat || etats.find(e => String(e.id) === String(params.row.etat_id));
        const color = etat?.couleur || '#999';
        return (
          <Chip
            label={etat?.libelle || '—'}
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
      field: 'localisation_id',
      headerName: 'Localisation',
      flex: 1,
      minWidth: 130,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        // Priorité aux données incluses du backend
        const includedLoc = params?.row?.Localisation?.nom;
        if (includedLoc) return includedLoc;
        // Fallback via liste des localisations
        const loc = localisations.find(l => String(l.id) === String(params.row.localisation_id));
        return loc?.nom || '—';
      }
    },
    {
      field: 'marque_id',
      headerName: 'Marque',
      flex: 1,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        // Priorité aux données incluses du backend
        const includedMarque = params?.row?.Marque?.nom;
        if (includedMarque) return includedMarque;
        // Fallback via liste des marques
        const marque = marques.find(m => String(m.id) === String(params.row.marque_id));
        return marque?.nom || '—';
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
      field: 'statut_affectation',
      headerName: 'Statut',
      width: 100,
      renderCell: (params) => {
        const isAffecte = params.row.Affectations?.length > 0 || params.row.affectations?.length > 0;
        const color = isAffecte ? '#ef4444' : '#10b981';
        return (
          <Chip
            label={isAffecte ? 'Affecté' : 'Disponible'}
            size="small"
            sx={{
              bgcolor: `${color}20`,
              color: color,
              fontWeight: 600,
              fontSize: '0.7rem',
              height: 22
            }}
          />
        );
      }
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
          minWidth="1300px"
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un matériel (nom, série...)"
          primaryAction={{
            label: "Nouveau Matériel",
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
              field: 'libelle',
              headerName: 'Matériel',
              width: '150px',
              renderCell: ({ row }) => (
                <span className="font-bold text-slate-900 dark:text-white">
                  {row.libelle}
                </span>
              )
            },
            {
              field: 'numero_serie',
              headerName: 'N° Série',
              width: '110px',
              renderCell: ({ row }) => (
                <span className="text-[11px] font-black text-slate-500 bg-slate-100 dark:bg-slate-800/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {row.numero_serie || '—'}
                </span>
              )
            },
            {
              field: 'type',
              headerName: 'Type',
              width: '90px',
              renderCell: ({ row }) => {
                const includedType = row?.TypeMateriel?.nom;
                if (includedType) return <span className="text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px] tracking-widest">{includedType}</span>;
                const type = types?.find(t => String(t.id) === String(row.type_id));
                return <span className="text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px] tracking-widest">{type?.nom || '—'}</span>;
              }
            },
            {
              field: 'marque',
              headerName: 'Marque',
              width: '100px',
              renderCell: ({ row }) => (
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {row.Marque?.nom || '—'}
                </span>
              )
            },
            {
              field: 'agent',
              headerName: 'Agent',
              width: '150px',
              renderCell: ({ row }) => {
                const activeAff = row.Affectations?.[0];
                if (!activeAff || !activeAff.Agent) {
                  return <span className="text-slate-400 italic text-xs">Non affecté</span>;
                }
                return (
                  <div className="flex flex-col">
                    <span className="text-slate-900 dark:text-white font-bold">
                      {activeAff.Agent.nom} {activeAff.Agent.prenom}
                    </span>
                    <span className="text-[10px] text-fleet font-black uppercase tracking-wider">
                      {activeAff.Agent.matricule}
                    </span>
                  </div>
                );
              }
            },
            {
              field: 'projet',
              headerName: 'Projet',
              width: '150px',
              renderCell: ({ row }) => {
                const activeAff = row.Affectations?.[0];
                const projet = activeAff?.projet || row.projet;
                if (!projet) {
                  return <span className="text-slate-400 italic text-xs">Non affecté</span>;
                }
                return (
                  <span className="text-slate-900 dark:text-white font-bold uppercase italic">
                    {projet.nom}
                  </span>
                );
              }
            },
            {
              field: 'service',
              headerName: 'Service',
              width: '90px',
              renderCell: ({ row }) => (
                <span className="text-slate-500 dark:text-slate-400 font-medium text-xs">
                  {row.service || 'Magasin'}
                </span>
              )
            },
            {
              field: 'status',
              headerName: 'Statut',
              width: '80px',
              renderCell: ({ row }) => {
                const isAffecte = row.Affectations?.length > 0 || row.affectations?.length > 0;
                return isAffecte ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-rose-50 text-rose-600 border border-rose-100">
                    Affecté
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-emerald-50 text-emerald-600 border border-emerald-100">
                    Disponible
                  </span>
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
          data={filteredMateriels.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredMateriels.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredMateriels.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </Box>

      {modalMode === 'view' ? (
        <MaterielDetailModal
          open={modalOpen}
          onClose={handleCloseModal}
          materiel={selectedMateriel}
        />
      ) : (
        <MaterielModal
          open={modalOpen}
          onClose={handleCloseModal}
          mode={modalMode}
          initialData={selectedMateriel}
          onSave={handleSubmit}
          types={types}
          etats={etats}
          localisations={localisations}
          marques={marques}
          projets={projets}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message={confirmDelete.message || "Voulez-vous vraiment supprimer ce matériel ?"}
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await materielService.delete(confirmDelete.id);
            showSnackbar('Matériel supprimé avec succès');
            loadAllData();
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

export default MaterielsPage;
