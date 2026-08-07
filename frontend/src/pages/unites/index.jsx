import React, { useState, useEffect } from 'react';
import {
  Plus, Edit2, Trash2, Eye, ChevronRight, Users, Hash, Filter, Download
} from 'lucide-react';
import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import UniteModal from './UniteModal';
import Toast from '../../components/Toast';
import uniteService from '../../services/uniteService';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { wrapRowHeight } from '../../utils/excel';

const UnitesPage = ({ userRole }) => {
  const [unites, setUnites] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUnite, setSelectedUnite] = useState(null);
  const [modalMode, setModalMode] = useState('add');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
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
    let result = unites;
    if (typeFilter !== 'ALL') {
      result = result.filter(u => u.type_unite === typeFilter);
    }
    if (!searchTerm.trim()) return setFiltered(result);
    const q = searchTerm.toLowerCase();
    setFiltered(result.filter(u =>
      u.nom?.toLowerCase().includes(q) ||
      u.code?.toLowerCase().includes(q) ||
      u.sigle?.toLowerCase().includes(q) ||
      u.type_unite?.toLowerCase().includes(q)
    ));
  }, [searchTerm, typeFilter, unites]);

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

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Unités');
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];
      worksheet.columns = [
        { header: 'CODE', key: 'code', width: 12 },
        { header: 'NOM', key: 'nom', width: 30 },
        { header: 'SIGLE', key: 'sigle', width: 12 },
        { header: 'TYPE UNITÉ', key: 'type', width: 20 },
        { header: 'SOUS-UNITÉS', key: 'sous_unites', width: 45 },
        { header: 'DESCRIPTION', key: 'description', width: 45 }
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

      filtered.forEach((unite, index) => {
        const subs = unite.sousUnites || [];
        const subList = subs.length
          ? subs.map(s => `${s.nom}${s.code ? ` (${s.code})` : ''}`).join('\n')
          : '—';

        const dataRow = {
          code: unite.code || '—',
          nom: unite.nom || '—',
          sigle: unite.sigle || '—',
          type: unite.type_unite || '—',
          sous_unites: subList,
          description: unite.description || '—'
        };

        const row = worksheet.addRow(dataRow);
        row.height = wrapRowHeight(
          worksheet.columns.map(c => dataRow[c.key]),
          worksheet.columns.map(c => c.width)
        );
        row.alignment = { vertical: 'middle', wrapText: true };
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
      saveAs(new Blob([buffer]), `Unites_${new Date().toISOString().split('T')[0]}.xlsx`);
      showSnackbar('Export Excel réussi');
    } catch (error) {
      console.error('Export Error:', error);
      showSnackbar('Erreur lors de l\'export', 'error');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      field: 'code',
      headerName: 'Code',
      renderCell: ({ row }) => (
        <span className="text-xs font-semibold text-slate-500">
          {row.code || '—'}
        </span>
      )
    },
    {
      field: 'nom',
      headerName: 'Nom',
      renderCell: ({ row }) => (
        <span className="font-semibold text-slate-900 dark:text-white text-xs">{row.nom}</span>
      )
    },
    {
      field: 'sigle',
      headerName: 'Sigle',
      renderCell: ({ row }) => (
        <span className="text-sm text-slate-700">{row.sigle || '—'}</span>
      )
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ row }) => (
        <span className="text-xs text-slate-600 dark:text-slate-400 italic leading-tight line-clamp-2">
          {row.description || '—'}
        </span>
      )
    },
    {
      field: 'type',
      headerName: 'Type unité',
      renderCell: ({ row }) => (
        <span className="text-sm text-slate-700">{row.type_unite || '—'}</span>
      )
    },
    {
      field: 'sous_unites',
      headerName: 'Sous-unités',
      renderCell: ({ row }) => {
        const subs = row.sousUnites || [];
        if (!subs.length) return <span className="text-slate-300 italic text-xs">—</span>;
        return (
          <div className="flex flex-col gap-1.5">
            {subs.map(u => (
              <div key={u.id} className="flex flex-col leading-tight border-b border-slate-50 pb-1 last:border-0">
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{u.nom}</span>
                <span className="text-xs text-slate-400">{u.code} {u.sigle ? `| ${u.sigle}` : ''}</span>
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
      <div className="min-h-full">
        <DataTable
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Rechercher une unité (nom, code, sigle, type...)"
          filters={
            <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-600 px-3 h-9">
              <Filter size={16} className="text-slate-400" />
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent text-sm text-slate-600 dark:text-slate-300 outline-none cursor-pointer pr-4">
                <option value="ALL">TOUS LES TYPES</option>
                {[...new Set(unites.map(u => u.type_unite).filter(Boolean))].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          }
          primaryAction={{
            label: "Nouvelle Unité",
            onClick: () => openModal('add')
          }}
          secondaryAction={{
            label: "Export Excel",
            onClick: handleExport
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
      </div>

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

      <Toast snackbar={snackbar} onClose={() => setSnackbar({ ...snackbar, open: false })} />
    </>
  );
};

export default UnitesPage;
