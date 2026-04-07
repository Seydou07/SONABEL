// pages/types/index.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Plus as AddIcon,
  Edit2 as EditIcon,
  Trash2 as DeleteIcon,
  Layers as CategoryIcon
} from 'lucide-react';

import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import TypeModal from './TypeModal';
import api from '../../services/api';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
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
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedType(null);
  };

  const handleSubmit = async (formData) => {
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

  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh' }}>
        <div className="max-w-4xl mx-auto">
          <DataTable
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un type..."
            primaryAction={{
              label: "Nouveau Type",
              onClick: () => handleOpenModal('add')
            }}
            columns={[
              {
                field: 'nom',
                headerName: 'Type de matériel',
                renderCell: ({ row }) => (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-fleet transition-colors">
                      <CategoryIcon size={20} />
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {row.nom}
                    </span>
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
                        onClick={() => handleOpenModal('edit', row)}
                        icon={EditIcon}
                        variant="edit"
                        title="Modifier"
                      />
                      <ActionButton 
                        onClick={() => setConfirmDelete({ open: true, id: row.id })}
                        icon={DeleteIcon}
                        variant="delete"
                        title="Supprimer"
                      />
                    </div>
                  )
                }
              ]}
              data={filteredTypes.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
              loading={loading}
              pagination={true}
              currentPage={page}
              totalPages={Math.ceil(filteredTypes.length / rowsPerPage)}
              rowsPerPage={rowsPerPage}
              totalItems={filteredTypes.length}
              onPageChange={setPage}
              onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
          />
        </div>
      </Box>

      <TypeModal
        open={modalOpen}
        onClose={handleCloseModal}
        mode={modalMode}
        initialData={selectedType}
        onSave={modalMode !== 'view' ? handleSubmit : null}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer ce type ?"
        confirmText="Oui"
        cancelText="Non"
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

export default TypesPage;
