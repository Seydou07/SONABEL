// pages/magasins/index.jsx
import React, { useState, useEffect } from 'react';
import {
  Plus as AddIcon,
  Edit2 as EditIcon,
  Trash2 as DeleteIcon,
  Eye as ViewIcon,
  MapPin as LocationIcon,
  Filter
} from 'lucide-react';

import MagasinModal from './MagasinModal';
import magasinService from '../../services/magasinService';
import materielService from '../../services/materielService';
import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import Toast from '../../components/Toast';
import api from '../../services/api';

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

const MagasinsPage = ({ userRole }) => {
  const [magasins, setMagasins] = useState([]);
  const [filteredMagasins, setFilteredMagasins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMagasin, setSelectedMagasin] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [unites, setUnites] = useState([]);
  const [uniteFilter, setUniteFilter] = useState('ALL');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadData = async () => {
    setLoading(true);
    try {
      const activeUnite = uniteFilter === 'ALL' ? null : uniteFilter;
      const response = await magasinService.getAll({ unite_id: activeUnite });
      const data = Array.isArray(response) ? response : [];
      setMagasins(data);
    } catch (error) {
      console.error('Erreur magasins:', error);
      showSnackbar('Erreur lors du chargement', 'error');
      setMagasins([]);
    } finally {
      setLoading(false);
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

  useEffect(() => {
    loadData();
    loadUnites();
  }, [uniteFilter]);

  useEffect(() => {
    let result = [...magasins];

    // 1. Filtrer par Recherche (SearchTerm)
    if (searchTerm.trim() !== '') {
      const s = searchTerm.toLowerCase();
      result = result.filter(m =>
        m.nom?.toLowerCase().includes(s) ||
        m.adresse?.toLowerCase().includes(s) ||
        m.ville?.toLowerCase().includes(s) ||
        m.pays?.toLowerCase().includes(s)
      );
    }

    setFilteredMagasins(result);
    setPage(0);
  }, [searchTerm, magasins]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenModal = (mode, magasin = null) => {
    setModalMode(mode);
    setSelectedMagasin(magasin);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedMagasin(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === 'add') {
        await magasinService.create(formData);
        showSnackbar('Magasin ajouté avec succès');
      } else if (modalMode === 'edit') {
        await magasinService.update(selectedMagasin.id, formData);
        showSnackbar('Magasin modifié avec succès');
      }
      handleCloseModal();
      loadData();
    } catch (error) {
      showSnackbar('Une erreur est survenue', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
  };

  return (
    <>
      <div className="min-h-full">
        <DataTable
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher un magasin (nom, ville...)"
          primaryAction={{
            label: "Nouveau Magasin",
            onClick: () => handleOpenModal('add')
          }}
          filters={userRole === 'admin' && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-600 px-3 h-9">
                <Filter size={16} className="text-slate-400" />
                <select value={uniteFilter} onChange={(e) => setUniteFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-600 dark:text-slate-300 outline-none cursor-pointer pr-4">
                  <option value="ALL">Toutes les unités</option>
                  {unites.map(u => (
                    <option key={u.id} value={u.id}>{u.sigle || u.nom}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
          columns={[
            {
              field: 'nom',
              headerName: 'Magasin',
              renderCell: ({ row }) => (
                <span className="font-bold text-slate-900 dark:text-white">
                  {row.nom}
                </span>
              )
            },
            {
              field: 'adresse',
              headerName: 'Adresse',
              renderCell: ({ row }) => (
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {row.adresse || '—'}
                </span>
              )
            },
            {
              field: 'ville',
              headerName: 'Ville',
              renderCell: ({ row }) => (
                <span className="text-sm text-slate-600">
                  {row.ville || '—'}
                </span>
              )
            },
            {
              field: 'localisation',
              headerName: 'Localisation',
              renderCell: ({ row }) => (
                <div className="flex items-center gap-2">
                  <LocationIcon size={14} className="text-slate-400" />
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {row.pays || '—'}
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
                    onClick={() => handleOpenModal('view', row)}
                    icon={ViewIcon}
                    variant="view"
                    title="Voir détails"
                  />
                  <ActionButton 
                    onClick={() => handleOpenModal('edit', row)}
                    icon={EditIcon}
                    variant="edit"
                    title="Modifier"
                  />
                  {userRole === 'admin' && (
                    <ActionButton 
                      onClick={() => handleDelete(row.id)}
                      icon={DeleteIcon}
                      variant="delete"
                      title="Supprimer"
                    />
                  )}
                </div>
              )
            }
          ]}
          data={filteredMagasins.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filteredMagasins.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filteredMagasins.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </div>

      <MagasinModal
        open={modalOpen}
        onClose={handleCloseModal}
        mode={modalMode}
        initialData={selectedMagasin}
        onSave={modalMode !== 'view' ? handleSubmit : null}
        unites={unites}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Confirmation de suppression"
        message="Voulez-vous vraiment supprimer ce magasin ?"
        confirmText="Oui"
        cancelText="Non"
        onConfirm={async () => {
          try {
            await magasinService.delete(confirmDelete.id);
            showSnackbar('Magasin supprimé avec succès');
            loadData();
          } catch (error) {
            showSnackbar('Erreur lors de la suppression', 'error');
          } finally {
            setConfirmDelete({ open: false, id: null });
          }
        }}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <Toast snackbar={snackbar} onClose={() => setSnackbar({ ...snackbar, open: false })} />
    </>
  );
};

export default MagasinsPage;
