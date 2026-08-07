import React, { useState, useEffect } from 'react';
import { Box, Snackbar, Alert } from '@mui/material';
import {
  Plus, Edit2, Trash2, Eye, ChevronRight, Users, Hash
} from 'lucide-react';
import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import UniteModal from './UniteModal';
import uniteService from '../../services/uniteService';

const UnitesPage = ({ userRole }) => {
  const [unites, setUnites] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUnite, setSelectedUnite] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadUnites = async () => {
    setLoading(true);
    try {
      const data = await uniteService.getAll();
      setUnites(data);
      setFiltered(data);
    } catch {
      showSnackbar('Erreur de chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUnites(); }, []);

  useEffect(() => {
    if (!searchTerm.trim()) return setFiltered(unites);
    const q = searchTerm.toLowerCase();
    setFiltered(unites.filter(u =>
      u.nom?.toLowerCase().includes(q) ||
      u.code?.toLowerCase().includes(q) ||
      u.sigle?.toLowerCase().includes(q) ||
      u.type_unite?.toLowerCase().includes(q)
    ));
  }, [searchTerm, unites]);

  const showSnackbar = (msg, severity = 'success') => setSnackbar({ open: true, message: msg, severity });

  const openModal = (mode, unite = null) => {
    setModalMode(mode);
    setSelectedUnite(unite);
    setModalOpen(true);
  };

  const handleCloseModal = () => { setModalOpen(false); setSelectedUnite(null); };

  const handleSubmit = async (formData) => {
    try {
      const d = { ...formData, sous_unites_ids: formData.sous_unites_ids || [] };
      if (modalMode === 'add') await uniteService.create(d);
      else await uniteService.update(selectedUnite.id, d);
      showSnackbar(modalMode === 'add' ? 'Unité créée' : 'Unité modifiée');
      handleCloseModal();
      loadUnites();
    } catch (e) {
      showSnackbar(e.response?.data?.message || 'Erreur', 'error');
    }
  };

  const handleDelete = (id) => setConfirmDelete({ open: true, id });

  const columns = [
    {
      field: 'code',
      headerName: 'Code',
      renderCell: ({ row }) => (
        <span className="text-[11px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
          {row.code || '—'}
        </span>
      )
    },
    {
      field: 'nom',
      headerName: 'Nom',
      renderCell: ({ row }) => (
        <span className="font-bold text-slate-900 dark:text-white uppercase text-[11px]">{row.nom}</span>
      )
    },
    {
      field: 'sigle',
      headerName: 'Sigle',
      renderCell: ({ row }) => (
        <span className="text-[11px] font-bold text-slate-700 uppercase">{row.sigle || '—'}</span>
      )
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ row }) => (
        <span className="text-[11px] text-slate-600 dark:text-slate-400 italic leading-tight line-clamp-2">
          {row.description || '—'}
        </span>
      )
    },
    {
      field: 'type',
      headerName: 'Type unité',
      renderCell: ({ row }) => (
        <span className="text-[11px] font-bold text-slate-700 uppercase">{row.type_unite || '—'}</span>
      )
    },
    {
      field: 'sous_unites',
      headerName: 'Sous-unités',
      renderCell: ({ row }) => {
        const subs = row.sousUnites || [];
        if (!subs.length) return <span className="text-slate-300 italic text-[11px]">—</span>;
        return (
          <div className="flex flex-col gap-1.5">
            {subs.map(u => (
              <div key={u.id} className="flex flex-col leading-tight border-b border-slate-50 pb-1 last:border-0">
                <span className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px]">{u.nom}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{u.code} {u.sigle ? `| ${u.sigle}` : ''}</span>
              </div>
            ))}
          </div>
        );
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      renderCell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <button onClick={() => openModal('view', row)}
            className="p-2 rounded-lg text-fleet hover:bg-fleet/10 transition-all" title="Voir">
            <Eye size={18} />
          </button>
          {userRole !== 'user' && (
            <>
              <button onClick={() => openModal('edit', row)}
                className="p-2 rounded-lg text-amber-500 hover:bg-amber-500/10 transition-all" title="Modifier">
                <Edit2 size={18} />
              </button>
              <button onClick={() => handleDelete(row.id)}
                className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-all" title="Supprimer">
                <Trash2 size={18} />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <>
      <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh' }}>
        <DataTable
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher une unité (nom, code, sigle, type...)"
          primaryAction={{
            label: "Nouvelle Unité",
            onClick: () => openModal('add')
          }}
          columns={columns}
          data={filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          loading={loading}
          pagination={true}
          currentPage={page}
          totalPages={Math.ceil(filtered.length / rowsPerPage)}
          rowsPerPage={rowsPerPage}
          totalItems={filtered.length}
          onPageChange={setPage}
          onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
        />
      </Box>

      <UniteModal open={modalOpen} onClose={handleCloseModal} mode={modalMode}
        initialData={selectedUnite} unites={unites}
        onSave={modalMode !== 'view' ? handleSubmit : null} />

      <ConfirmDialog open={confirmDelete.open} title="Confirmation"
        message="Supprimer cette unité ?" confirmText="Oui" cancelText="Non"
        onConfirm={async () => {
          try {
            await uniteService.delete(confirmDelete.id);
            showSnackbar('Unité supprimée');
            loadUnites();
          } catch {
            showSnackbar('Erreur de suppression', 'error');
          } finally {
            setConfirmDelete({ open: false, id: null });
          }
        }}
        onCancel={() => setConfirmDelete({ open: false, id: null })} />

      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </>
  );
};

export default UnitesPage;
