// pages/materiels/types.jsx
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Category as CategoryIcon
} from '@mui/icons-material';

import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import api from '../../services/api';

const TypesPage = () => {
  const [types, setTypes] = useState([]);
  const [filteredTypes, setFilteredTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formData, setFormData] = useState({ nom: '' });
  const [errors, setErrors] = useState({});

  const loadTypes = async () => {
    setLoading(true);
    try {
      const response = await api.get('/config/types-materiel');
      setTypes(response.data);
      setFilteredTypes(response.data);
    } catch (error) {
      showSnackbar('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTypes();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredTypes(types);
    } else {
      const filtered = types.filter(t =>
        t.nom?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTypes(filtered);
      setPage(0);
    }
  }, [searchTerm, types]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, type = null) => {
    setModalMode(mode);
    setSelectedType(type);
    setFormData({ nom: type?.nom || '' });
    setErrors({});
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedType(null);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!formData.nom.trim()) {
      setErrors({ nom: 'Le nom est requis' });
      return;
    }
    try {
      if (modalMode === 'add') {
        await api.post('/config/types-materiel', formData);
        showSnackbar('Type ajouté avec succès');
      } else {
        await api.put(`/config/types-materiel/${selectedType.id}`, formData);
        showSnackbar('Type modifié avec succès');
      }
      handleCloseModal();
      loadTypes();
    } catch (error) {
      showSnackbar('Erreur', 'error');
    }
  };

  const columns = [
    {
      field: 'nom',
      headerName: 'Nom du type',
      flex: 1.5,
      sortable: false,
      disableColumnMenu: true
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} justifyContent="center">
          <Tooltip title="Modifier">
            <IconButton color="primary" size="small" onClick={() => handleOpenModal('edit', params.row)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Supprimer">
            <IconButton color="error" size="small" onClick={() => setConfirmDelete({ open: true, id: params.row.id })}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ maxWidth: 600, mx: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          variant="outlined"
          placeholder="Rechercher un type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#999' }} />
              </InputAdornment>
            ),
            sx: { borderRadius: 2, width: 250 }
          }}
          size="small"
        />

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenModal('add')}
          sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}
        >
          Nouveau type
        </Button>
      </Box>

      {/* Tableau compact centré */}
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <DataGrid
            rows={filteredTypes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
            columns={columns}
            rowCount={filteredTypes.length}
            loading={loading}
            getRowId={(row) => row.id}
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
              count={filteredTypes.length}
              page={page}
              onPageChange={(e, p) => setPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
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

      {/* Modal simple pour ajouter/modifier un type */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ bgcolor: '#006400', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
          <CategoryIcon />
          {modalMode === 'add' ? 'Nouveau type' : 'Modifier le type'}
        </DialogTitle>
        <DialogContent sx={{ mt: 2, pt: 2 }}>
          <TextField
            fullWidth label="Nom du type *" name="nom"
            value={formData.nom}
            onChange={(e) => { setFormData({ nom: e.target.value }); setErrors({}); }}
            error={!!errors.nom} helperText={errors.nom}
            size="small"
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseModal} color="inherit">Annuler</Button>
          <Button onClick={handleSubmit} variant="contained"
            sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}>
            {modalMode === 'add' ? 'Ajouter' : 'Modifier'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer ce type ?"
        confirmText="Oui" cancelText="Non"
        onConfirm={async () => {
          try {
            await api.delete(`/config/types-materiel/${confirmDelete.id}`);
            showSnackbar('Type supprimé avec succès');
            loadTypes();
          } catch (error) {
            showSnackbar('Erreur lors de la suppression', 'error');
          } finally {
            setConfirmDelete({ open: false, id: null });
          }
        }}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <Snackbar
        open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TypesPage;