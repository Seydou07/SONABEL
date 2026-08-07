// pages/marques/index.jsx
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
  Eye as ViewIcon,
  Tag as TagIcon
} from 'lucide-react';

import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import MarqueModal from './MarqueModal';
import marqueService from '../../services/marqueService';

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
      setMarques([]);
      setFilteredMarques([]);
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
        m.nom?.toLowerCase().includes(searchTerm.toLowerCase())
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

  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh' }}>
        <div className="max-w-4xl mx-auto">
          <DataTable
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher une marque..."
            primaryAction={{
              label: "Nouvelle Marque",
              onClick: () => handleOpenModal('add')
            }}
            columns={[
              {
                field: 'nom',
                headerName: 'Marque',
                renderCell: ({ row }) => (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-fleet transition-colors">
                      <TagIcon size={20} />
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {row.nom}
                    </span>
                  </div>
                )
              },
              {
                field: 'type',
                headerName: 'Type',
                renderCell: ({ row }) => (
                  <span className="text-[10px] font-bold text-slate-800 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg uppercase tracking-tight">
                    {row.type || '—'}
                  </span>
                )
              },
              {
                field: 'actions',
                  headerName: 'Actions',
                  headerClassName: 'text-right',
                  cellClassName: 'text-right',
                  renderCell: ({ row }) => (
                    <div className="flex items-center justify-end gap-1">
                      {userRole !== 'user' && (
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
              data={filteredMarques.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
              loading={loading}
              pagination={true}
              currentPage={page}
              totalPages={Math.ceil(filteredMarques.length / rowsPerPage)}
              rowsPerPage={rowsPerPage}
              totalItems={filteredMarques.length}
              onPageChange={setPage}
              onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
          />
        </div>
      </Box>

      <MarqueModal
        open={modalOpen}
        onClose={handleCloseModal}
        mode={modalMode}
        initialData={selectedMarque}
        onSave={modalMode !== 'view' ? handleSubmit : null}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer cette marque ?"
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
    </>
  );
};

export default MarquesPage;
