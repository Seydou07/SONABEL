// pages/utilisateurs/index.jsx
import React, { useState, useEffect } from 'react';
import { Box, Snackbar, Alert } from '@mui/material';
import { 
    Eye as ViewIcon, 
    Edit2 as EditIcon, 
    Trash2 as DeleteIcon,
    User as PersonIcon,
    Shield as SecurityIcon,
    Search as SearchIcon
} from 'lucide-react';

import { DataTable } from '../../components';
import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import userService from '../../services/userService';
import projetService from '../../services/projetService';
import UserModal from './UserModal';

const ActionButton = ({ onClick, icon: Icon, variant, title }) => {
  const variants = {
    view: "text-fleet hover:bg-fleet/10 border-fleet/40",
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

const UtilisateursPage = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [modalMode, setModalMode] = useState('add');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [searchTerm, setSearchTerm] = useState('');
    const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
    const [projects, setProjects] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const loadData = async () => {
        setLoading(true);
        try {
            const [userData, projectData] = await Promise.all([
                userService.getAll(),
                projetService.getAll()
            ]);
            setUsers(userData);
            setFilteredUsers(userData);
            setProjects(projectData);
        } catch (error) {
            showSnackbar('Erreur lors du chargement', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredUsers(users);
        } else {
            const filtered = users.filter(u =>
                u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredUsers(filtered);
            setPage(0);
        }
    }, [searchTerm, users]);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleOpenModal = (mode, user = null) => {
        setModalMode(mode);
        setSelectedUser(user);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedUser(null);
    };

    const handleSubmit = async (data) => {
        try {
            if (modalMode === 'add') {
                await userService.create(data);
                showSnackbar('Utilisateur créé avec succès');
            } else if (modalMode === 'edit') {
                const dataToSend = { ...data };
                if (!dataToSend.password) delete dataToSend.password;
                await userService.update(selectedUser.id, dataToSend);
                showSnackbar('Utilisateur modifié avec succès');
            }
            handleCloseModal();
            loadData();
        } catch (error) {
            const msg = error.response?.data?.message || 'Une erreur est survenue';
            showSnackbar(msg, 'error');
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin': return '#e53935';
            case 'manager': return '#1e88e5';
            case 'user': return '#43a047';
            default: return '#999';
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'admin': return 'Administrateur';
            case 'manager': return 'Manager';
            case 'user': return 'Utilisateur';
            default: return role;
        }
    };

    const columns = [
        {
            field: 'nom_complet',
            headerName: 'Nom complet',
            flex: 1.5,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {params.row.nom} {params.row.prenom}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        @{params.row.username}
                    </Typography>
                </Box>
            )
        },
        {
            field: 'email',
            headerName: 'Email',
            flex: 1.2,
            sortable: false,
            disableColumnMenu: true
        },
        {
            field: 'role',
            headerName: 'Rôle',
            flex: 0.8,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <Chip
                    label={getRoleLabel(params.value)}
                    size="small"
                    sx={{
                        bgcolor: `${getRoleColor(params.value)}15`,
                        color: getRoleColor(params.value),
                        fontWeight: 600,
                        fontSize: '0.7rem',
                        border: `1px solid ${getRoleColor(params.value)}40`
                    }}
                />
            )
        },
        {
            field: 'projet',
            headerName: 'Projet',
            flex: 1,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => params.row.Projet?.nom || 'SONABEL'
        },
        {
            field: 'actions',
            headerName: 'Actions',
            flex: 0.8,
            sortable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
                <Stack direction="row" spacing={0.5} justifyContent="center">
                    <Tooltip title="Voir détails">
                        <IconButton color="info" size="small" onClick={() => handleOpenModal('view', params.row)}>
                            <ViewIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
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

    const isReadOnly = modalMode === 'view';

    return (
        <>
            <Box sx={{ p: 4, bgcolor: 'slate.50/30', minHeight: '100vh' }}>
                <DataTable
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Rechercher un utilisateur..."
                    primaryAction={{
                        label: "Nouvel Utilisateur",
                        onClick: () => handleOpenModal('add')
                    }}
                    columns={[
                        {
                            field: 'utilisateur',
                            headerName: 'Utilisateur',
                            renderCell: ({ row }) => (
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                        <PersonIcon size={20} />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-900 dark:text-white leading-tight">
                                            {row.nom} {row.prenom}
                                        </span>
                                        <span className="text-[11px] text-slate-400 font-medium">@{row.username}</span>
                                    </div>
                                </div>
                            )
                        },
                        {
                            field: 'email',
                            headerName: 'Contact',
                            renderCell: ({ row }) => (
                                <div className="flex flex-col">
                                    <span className="text-slate-600 dark:text-slate-300 font-medium">{row.email}</span>
                                    <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{row.Projet?.nom || 'SONABEL (Global)'}</span>
                                </div>
                            )
                        },
                        {
                            field: 'role',
                            headerName: 'Rôle / Accès',
                            renderCell: ({ row }) => {
                                const color = getRoleColor(row.role);
                                return (
                                    <span 
                                        className="inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider leading-none"
                                        style={{ backgroundColor: `${color}15`, color: color }}
                                    >
                                        {getRoleLabel(row.role)}
                                    </span>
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
                    data={filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
                    loading={loading}
                    pagination={true}
                    currentPage={page}
                    totalPages={Math.ceil(filteredUsers.length / rowsPerPage)}
                    rowsPerPage={rowsPerPage}
                    totalItems={filteredUsers.length}
                    onPageChange={setPage}
                    onRowsPerPageChange={(val) => { setRowsPerPage(val); setPage(0); }}
                />
            </Box>

            <UserModal
                open={modalOpen}
                onClose={handleCloseModal}
                initialData={selectedUser}
                mode={modalMode}
                onSave={handleSubmit}
                projets={projects}
            />

            <ConfirmDialog
                open={confirmDelete.open}
                title="Confirmation de suppression"
                message="Voulez-vous vraiment supprimer cet utilisateur ?"
                confirmText="Oui"
                cancelText="Non"
                onConfirm={async () => {
                    try {
                        await userService.delete(confirmDelete.id);
                        showSnackbar('Utilisateur supprimé avec succès');
                        loadData();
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

export default UtilisateursPage;
