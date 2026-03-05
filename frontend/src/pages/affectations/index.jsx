import React, { useState, useEffect, useMemo } from 'react';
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
import { DataGrid } from '@mui/x-data-grid';
import { frFR } from '@mui/x-data-grid/locales';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

import FormModal from '../../components/Modals/FormModal';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import AffectationModal from './AffectationModal';
import affectationService from '../../services/affectationService';

const AffectationsPage = ({ userRole }) => {
  const [affectations, setAffectations] = useState([]);
  const [filteredAffectations, setFilteredAffectations] = useState([]);
  const [agents, setAgents] = useState([]);
  const [materiels, setMateriels] = useState([]);
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAffectation, setSelectedAffectation] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [affectationsData, agentsData, materielsData, projetsData] = await Promise.all([
        affectationService.getAll(),
        affectationService.getAgents(),
        affectationService.getMateriels(),
        affectationService.getProjets()
      ]);

      setAffectations(affectationsData);
      setFilteredAffectations(affectationsData);
      setAgents(agentsData);
      setMateriels(materielsData);
      setProjets(projetsData);

    } catch (error) {
      console.error('Erreur chargement données:', error);
      showSnackbar('Erreur lors du chargement', 'error');

      const demoAgents = [
        { id: 1, nom: 'Dupont', prenom: 'Jean', matricule: 'AG001' },
        { id: 2, nom: 'Martin', prenom: 'Marie', matricule: 'AG002' },
        { id: 3, nom: 'Bernard', prenom: 'Pierre', matricule: 'AG003' }
      ];

      const demoMateriels = [
        { id: 1, libelle: 'Ordinateur Portable', numero_serie: 'LP001' },
        { id: 2, libelle: 'Imprimante HP', numero_serie: 'HP002' },
        { id: 3, libelle: 'Serveur Dell', numero_serie: 'SV003' }
      ];

      const demoProjets = [
        { id: 1, nom: 'Projet Alpha' },
        { id: 2, nom: 'Projet Beta' }
      ];

      const demoAffectations = [
        {
          id: 1,
          materiel_id: 1,
          agent_id: 1,
          projet_id: 1,
          date_affectation: '2024-01-15',
          statut: 'en_cours',
          Materiel: { id: 1, libelle: 'Ordinateur Portable', numero_serie: 'LP001' },
          Agent: { id: 1, nom: 'Dupont', prenom: 'Jean', matricule: 'AG001' },
          Projet: { id: 1, nom: 'Projet Alpha' }
        },
        {
          id: 2,
          materiel_id: 2,
          agent_id: 2,
          projet_id: 2,
          date_affectation: '2024-01-20',
          statut: 'termine',
          Materiel: { id: 2, libelle: 'Imprimante HP', numero_serie: 'HP002' },
          Agent: { id: 2, nom: 'Martin', prenom: 'Marie', matricule: 'AG002' },
          Projet: { id: 2, nom: 'Projet Beta' }
        }
      ];

      setAffectations(demoAffectations);
      setFilteredAffectations(demoAffectations);
      setAgents(demoAgents);
      setMateriels(demoMateriels);
      setProjets(demoProjets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredAffectations(affectations);
    } else {
      const filtered = affectations.filter(a => {
        const agent = agents.find(ag => ag.id === a.agent_id);
        const materiel = materiels.find(m => m.id === a.materiel_id);
        return (
          agent?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          agent?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          agent?.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          materiel?.libelle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          materiel?.numero_serie?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
      setFilteredAffectations(filtered);
      setPage(0);
    }
  }, [searchTerm, affectations, agents, materiels]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, affectation = null) => {
    setModalMode(mode);
    setSelectedAffectation(affectation);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedAffectation(null);
  };

  const handleSubmit = async (formData) => {
    try {
      const cleanedFormData = {
        ...formData,
        projet_id: formData.projet_id || null
      };

      if (modalMode === 'add') {
        await affectationService.create(cleanedFormData);
        showSnackbar('Affectation créée avec succès');
      } else if (modalMode === 'edit') {
        await affectationService.update(selectedAffectation.id, cleanedFormData);
        showSnackbar('Affectation modifiée avec succès');
      }
      handleCloseModal();
      loadAllData();
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Une erreur est survenue';
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Affectations');

      worksheet.columns = [
        { header: 'MATÉRIEL', key: 'materiel', width: 25 },
        { header: 'N° SÉRIE', key: 'serie', width: 20 },
        { header: 'AGENT', key: 'agent', width: 25 },
        { header: 'MATRICULE', key: 'matricule', width: 15 },
        { header: 'SERVICE', key: 'service', width: 20 },
        { header: 'PROJET', key: 'projet', width: 20 },
        { header: 'DATE', key: 'date', width: 15 },
        { header: 'STATUT', key: 'statut', width: 15 }
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '006400' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });

      filteredAffectations.forEach((aff, index) => {
        const row = worksheet.addRow({
          materiel: aff.Materiel?.libelle || '—',
          serie: aff.Materiel?.numero_serie || '—',
          agent: aff.Agent ? `${aff.Agent.nom} ${aff.Agent.prenom}` : '—',
          matricule: aff.Agent?.matricule || '—',
          service: aff.Agent?.service || '—',
          projet: aff.Projet?.nom || aff.Agent?.projet?.nom || '—',
          date: aff.date_affectation ? new Date(aff.date_affectation).toLocaleDateString('fr-FR') : '—',
          statut: getStatutLabel(aff.statut)
        });
        row.height = 25;
        row.alignment = { vertical: 'middle' };
        if (index % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F2F2F2' } };
          });
        }
      });

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Affectations_${new Date().toISOString().split('T')[0]}.xlsx`);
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

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'en_cours': return 'En cours';
      case 'termine': return 'Terminé';
      case 'annule': return 'Annulé';
      default: return statut;
    }
  };

  const getStatutColor = (statut) => {
    switch (statut) {
      case 'en_cours': return '#3b82f6';
      case 'termine': return '#10b981';
      case 'annule': return '#ef4444';
      default: return '#999';
    }
  };

  const columns = useMemo(() => [
    {
      field: 'Materiel',
      headerName: 'Matériel',
      flex: 1,
      minWidth: 160,
      sortable: false,
      disableColumnMenu: true,
      valueGetter: (value, row) => {
        if (!row) return '—';
        if (row.Materiel) {
          return `${row.Materiel.libelle} (${row.Materiel.numero_serie})`;
        }
        const materiel = materiels.find(m => m.id === row.materiel_id);
        return materiel ? `${materiel.libelle} (${materiel.numero_serie})` : '—';
      }
    },
    {
      field: 'Agent',
      headerName: 'Agent',
      flex: 1,
      minWidth: 140,
      sortable: false,
      disableColumnMenu: true,
      valueGetter: (value, row) => {
        if (!row || !row.Agent) return '—';
        return `${row.Agent.nom} ${row.Agent.prenom}`;
      }
    },
    {
      field: 'service',
      headerName: 'Service',
      width: 120,
      renderCell: (params) => {
        const service = params.row?.Agent?.service || '—';
        return (
          <Chip
            label={service}
            size="small"
            sx={{
              bgcolor: '#f1f5f9',
              color: '#475569',
              fontWeight: 500,
              fontSize: '0.75rem'
            }}
          />
        );
      }
    },
    {
      field: 'service',
      headerName: 'Service',
      width: 150,
      renderCell: (params) => params.row.Agent?.service || '—'
    },
    {
      field: 'Projet',
      headerName: 'Projet',
      flex: 1,
      minWidth: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const row = params.row;
        if (!row) return '—';

        // 1. Essayer Projet direct (si inclus dans l'affectation)
        if (row.Projet?.nom) return row.Projet.nom;

        // 2. Essayer Projet de l'Agent (le plus probable ici)
        if (row.Agent?.projet?.nom) return row.Agent.projet.nom;

        // 3. Fallback sur les données locales si chargées
        const pId = row.projet_id || row.id_projet || row.Agent?.projet_id;
        if (pId && projets?.length > 0) {
          const p = projets.find(item => item.id === pId);
          if (p) return p.nom;
        }

        return '—';
      }
    },
    {
      field: 'date_affectation',
      headerName: 'Date',
      flex: 1,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      valueGetter: (value, row) => {
        if (!row || !row.date_affectation) return '—';
        return new Date(row.date_affectation).toLocaleDateString('fr-FR');
      }
    },
    {
      field: 'statut',
      headerName: 'Statut',
      flex: 1,
      minWidth: 90,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const color = getStatutColor(params.value);
        return (
          <Chip
            label={getStatutLabel(params.value)}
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
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      minWidth: 130,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} justifyContent="center">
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
              <IconButton color="error" size="small" onClick={() => handleDelete(params.row.id)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      )
    }
  ], [materiels, agents, projets]);

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          variant="outlined"
          placeholder="Rechercher une affectation..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#999' }} />
              </InputAdornment>
            ),
            sx: { borderRadius: 2, width: 300 }
          }}
          size="small"
        />

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ color: '#006400', borderColor: '#006400' }}
          >
            Export Excel
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal('add')}
            sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}
          >
            Nouvelle affectation
          </Button>
        </Stack>
      </Box>

      <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
        <DataGrid
          rows={filteredAffectations}
          columns={columns}
          rowCount={filteredAffectations.length}
          loading={loading}
          disableSelectionOnClick
          disableColumnMenu={true}
          disableColumnFilter={true}
          disableColumnSelector={true}
          disableDensitySelector={true}
          hideFooter={true}
          disableRowSelectionOnClick={true}
          checkboxSelection={false}
          hideFooterSelectedRowCount={true}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              bgcolor: '#f8f9fa',
              borderBottom: '2px solid #e0e0e0',
              minHeight: '48px !important'
            },
            '& .MuiDataGrid-columnHeader': {
              '&:focus': { outline: 'none' },
              '&:focus-within': { outline: 'none' }
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #f0f0f0',
              '&:focus': { outline: 'none' }
            },
            '& .MuiDataGrid-row:hover': {
              bgcolor: '#f5f5f5'
            },
            '& .MuiDataGrid-virtualScroller': {
              overflowX: 'hidden'
            }
          }}
          autoHeight
        />

        <Box sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          p: 2,
          borderTop: '1px solid #e0e0e0',
          bgcolor: '#f8f9fa'
        }}>
          <TablePagination
            component="div"
            count={filteredAffectations.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage=""
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            sx={{
              '& .MuiTablePagination-select': { borderRadius: 1 },
              '& .MuiTablePagination-selectLabel': { display: 'none' },
              '& .MuiTablePagination-displayedRows': { mb: 0 }
            }}
          />
        </Box>
      </Paper>

      <FormModal
        open={modalOpen}
        onClose={handleCloseModal}
        title={
          modalMode === 'add' ? 'Nouvelle affectation' :
            modalMode === 'edit' ? 'Modifier l\'affectation' :
              'Détails de l\'affectation'
        }
        onSubmit={modalMode !== 'view' ? handleSubmit : null}
        submitText={modalMode === 'add' ? 'Créer' : modalMode === 'edit' ? 'Modifier' : ''}
        maxWidth="md"
      >
        <AffectationModal
          mode={modalMode}
          initialData={selectedAffectation}
          agents={agents}
          materiels={materiels}
          projets={projets}
        />
      </FormModal>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer cette affectation ?"
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await affectationService.delete(confirmDelete.id);
            showSnackbar('Affectation supprimée avec succès');
            loadAllData();
          } catch (error) {
            showSnackbar('Erreur lors de la suppression', 'error');
          } finally {
            setConfirmDelete({ open: false, id: null });
          }
        }}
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
    </Box>
  );
};

export default AffectationsPage;