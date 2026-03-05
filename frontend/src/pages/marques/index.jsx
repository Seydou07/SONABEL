// pages/marques/index.jsx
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
  Chip,
  Divider,
  Grid
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { frFR } from '@mui/x-data-grid/locales';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Business as BusinessIcon,
  Info as InfoIcon
} from '@mui/icons-material';

import FormModal from '../../components/Modals/FormModal';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import MarqueModal from './MarqueModal';
import marqueService from '../../services/marqueService';

const MarquesPage = ({ userRole }) => {
  const [marques, setMarques] = useState([]);
  const [filteredMarques, setFilteredMarques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMarque, setSelectedMarque] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadMarques = async () => {
    setLoading(true);
    try {
      const data = await marqueService.getAll();
      setMarques(data);
      setFilteredMarques(data);
    } catch (error) {
      showSnackbar('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarques();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMarques(marques);
    } else {
      const filtered = marques.filter(m =>
        m.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.pays_origine?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMarques(filtered);
      setPage(0);
    }
  }, [searchTerm, marques]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, marque = null) => {
    setModalMode(mode);
    setSelectedMarque(marque);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedMarque(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await marqueService.create(formData);
        showSnackbar('Marque ajoutée avec succès');
      } else if (modalMode === 'edit') {
        await marqueService.update(selectedMarque.id, formData);
        showSnackbar('Marque modifiée avec succès');
      }
      handleCloseModal();
      loadMarques();
    } catch (error) {
      showSnackbar('Une erreur est survenue', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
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
      case 'active': return '#10b981';
      case 'inactive': return '#ef4444';
      default: return '#999';
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case 'active': return 'Active';
      case 'inactive': return 'Inactive';
      default: return statut;
    }
  };

  const columns = [
    {
      field: 'nom',
      headerName: 'Nom de la marque',
      flex: 1.5,  // ← Réduit de 2 à 1.5
      minWidth: 200, // ← Ajout d'une largeur minimale
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,  // ← Réduit de 1 à 0.8
      minWidth: 140, // ← Largeur minimale pour les actions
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
  ];
  return (
    <Box sx={{ p: 3 }}>

      <Box sx={{ maxWidth: 600, mx: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          variant="outlined"
          placeholder="Rechercher une marque..."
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
              width: 250,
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
          Nouvelle marque
        </Button>
      </Box>

      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <DataGrid
            rows={filteredMarques}
            columns={columns}
            rowCount={filteredMarques.length}
            loading={loading}
            disableSelectionOnClick
            disableColumnMenu={true}
            disableColumnFilter={true}
            disableColumnSelector={true}
            disableDensitySelector={true}
            hideFooter={true}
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
              count={filteredMarques.length}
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
      </Box>

      <FormModal
        open={modalOpen}
        onClose={handleCloseModal}
        title={
          modalMode === 'add' ? 'Ajouter une marque' :
            modalMode === 'edit' ? 'Modifier la marque' :
              'Détails de la marque'
        }
        onSubmit={modalMode !== 'view' ? handleSubmit : null}
        submitText={modalMode === 'add' ? 'Ajouter' : modalMode === 'edit' ? 'Modifier' : ''}
        maxWidth="sm"
      >
        <MarqueModal
          mode={modalMode}
          initialData={selectedMarque}
        />
      </FormModal>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer cette marque ? Cette action est irréversible."
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await marqueService.delete(confirmDelete.id);
            showSnackbar('Marque supprimée avec succès');
            loadMarques();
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

export default MarquesPage;