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
import MaterielModal from './MaterielModal';
import materielService from '../../services/materielService';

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
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [materielsData, typesData, etatsData, localisationsData, marquesData, projetsData] = await Promise.all([
        materielService.getAll(),
        materielService.getTypes(),
        materielService.getEtats(),
        materielService.getLocalisations(),
        materielService.getMarques(),
        materielService.getProjets()
      ]);

      console.log('--- DATA LOADED ---');
      console.log('Materiels:', materielsData.length);
      console.log('Types:', typesData.map(t => t.nom));
      console.log('-------------------');

      setMateriels(materielsData);
      setFilteredMateriels(materielsData);
      setTypes(typesData);
      setEtats(etatsData);
      setLocalisations(localisationsData);
      setMarques(marquesData);
      setProjets(projetsData);
    } catch (error) {
      showSnackbar('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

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

  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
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
        { header: 'STATUT', key: 'statut', width: 15 }
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '006400' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });

      filteredMateriels.forEach((m, index) => {
        const isAffecte = m.Affectations && m.Affectations.length > 0;
        const row = worksheet.addRow({
          libelle: m.libelle || '—',
          serie: m.numero_serie || '—',
          type: m.TypeMateriel?.nom || '—',
          marque: m.Marque?.nom || '—',
          etat: m.EtatMateriel?.libelle || '—',
          loc: m.Localisation?.nom || '—',
          statut: isAffecte ? 'Affecté' : 'Disponible'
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
              <IconButton color="error" size="small" onClick={() => handleDelete(params.row.id)}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      )
    }
  ];

  return (
    <Box sx={{ p: 3 }}>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          variant="outlined"
          placeholder="Rechercher un matériel..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#2196f3' }} />
              </InputAdornment>
            ),
            sx: {
              borderRadius: 2,
              width: 300,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: '#2196f3',
                  borderWidth: '1px'
                },
                '&:hover fieldset': {
                  borderColor: '#1976d2',
                  borderWidth: '1px'
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1976d2',
                  borderWidth: '2px'
                }
              }
            }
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
            sx={{
              bgcolor: '#006400',
              '&:hover': { bgcolor: '#005000' },
              boxShadow: '0 2px 4px rgba(0,100,0,0.2)',
              fontWeight: 600,
              px: 2
            }}
          >
            Nouveau matériel
          </Button>
        </Stack>
      </Box>

      <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
        <DataGrid
          rows={filteredMateriels.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          columns={columns}
          getRowId={(row) => row.id}
          loading={loading}
          disableSelectionOnClick
          disableColumnMenu={true}
          disableColumnFilter={true}
          disableColumnSelector={true}
          disableDensitySelector={true}
          hideFooter={true}
          autoHeight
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
            }
          }}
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
            count={filteredMateriels.length}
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
          modalMode === 'add' ? 'Ajouter un matériel' :
            modalMode === 'edit' ? 'Modifier le matériel' :
              'Détails du matériel'
        }
        onSubmit={modalMode !== 'view' ? handleSubmit : null}
        submitText={modalMode === 'add' ? 'Ajouter' : modalMode === 'edit' ? 'Modifier' : ''}
        maxWidth="md"
      >
        <MaterielModal
          mode={modalMode}
          initialData={selectedMateriel}
          types={types}
          etats={etats}
          localisations={localisations}
          marques={marques}
          projets={projets}
        />
      </FormModal>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer ce matériel ?"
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

export default MaterielsPage;
