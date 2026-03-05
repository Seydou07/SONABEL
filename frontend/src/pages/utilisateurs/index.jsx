// pages/utilisateurs/index.jsx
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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Divider,
    FormHelperText
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Search as SearchIcon,
    Person as PersonIcon,
    Security as SecurityIcon
} from '@mui/icons-material';

import ConfirmDialog from '../../components/Modals/ConfirmDialog';
import userService from '../../services/userService';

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
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        nom: '',
        prenom: '',
        role: 'user',
        service: ''
    });

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await userService.getAll();
            setUsers(data);
            setFilteredUsers(data);
        } catch (error) {
            showSnackbar('Erreur lors du chargement', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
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
        setErrors({});
        if (user && mode !== 'add') {
            setFormData({
                username: user.username || '',
                password: '',
                email: user.email || '',
                nom: user.nom || '',
                prenom: user.prenom || '',
                role: user.role || 'user',
                service: user.service || ''
            });
        } else {
            setFormData({
                username: '',
                password: '',
                email: '',
                nom: '',
                prenom: '',
                role: 'user',
                service: ''
            });
        }
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedUser(null);
        setErrors({});
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.username) newErrors.username = "Nom d'utilisateur requis";
        if (modalMode === 'add' && !formData.password) newErrors.password = 'Mot de passe requis';
        if (!formData.email) newErrors.email = 'Email requis';
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
        if (!formData.nom) newErrors.nom = 'Nom requis';
        return newErrors;
    };

    const handleSubmit = async () => {
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            if (modalMode === 'add') {
                await userService.create(formData);
                showSnackbar('Utilisateur créé avec succès');
            } else if (modalMode === 'edit') {
                const dataToSend = { ...formData };
                if (!dataToSend.password) delete dataToSend.password;
                await userService.update(selectedUser.id, dataToSend);
                showSnackbar('Utilisateur modifié avec succès');
            }
            handleCloseModal();
            loadUsers();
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
            field: 'service',
            headerName: 'Service',
            flex: 1,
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
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <TextField
                    variant="outlined"
                    placeholder="Rechercher un utilisateur..."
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

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenModal('add')}
                    sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}
                >
                    Nouvel utilisateur
                </Button>
            </Box>

            <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
                <DataGrid
                    rows={filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
                    columns={columns}
                    rowCount={filteredUsers.length}
                    loading={loading}
                    getRowId={(row) => row.id}
                    disableSelectionOnClick
                    disableColumnMenu={true}
                    disableColumnFilter={true}
                    disableColumnSelector={true}
                    disableDensitySelector={true}
                    hideFooter={true}
                    autoHeight
                    rowHeight={60}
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
                        count={filteredUsers.length}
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

            {/* Modal Utilisateur */}
            <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: '#006400', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon />
                    {modalMode === 'add' ? 'Nouvel utilisateur' : modalMode === 'edit' ? 'Modifier l\'utilisateur' : 'Détails de l\'utilisateur'}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Box sx={{ pt: 1 }}>
                        {isReadOnly ? (
                            <Box>
                                <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 3 }}>
                                    <Box sx={{ bgcolor: '#00640015', p: 2, borderRadius: '50%' }}>
                                        <PersonIcon sx={{ fontSize: 40, color: '#006400' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b' }}>
                                            {formData.nom} {formData.prenom}
                                        </Typography>
                                        <Typography variant="body1" color="text.secondary">
                                            @{formData.username}
                                        </Typography>
                                    </Box>
                                </Paper>

                                <Grid container spacing={2}>
                                    <Grid item xs={12} md={6}>
                                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2, height: '100%' }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                Contact
                                            </Typography>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary">Email</Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>{formData.email}</Typography>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2, height: '100%' }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                                                Accès
                                            </Typography>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" color="text.secondary">Rôle</Typography>
                                                <Chip
                                                    label={getRoleLabel(formData.role)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: `${getRoleColor(formData.role)}15`,
                                                        color: getRoleColor(formData.role),
                                                        fontWeight: 600,
                                                        mt: 0.5
                                                    }}
                                                />
                                            </Box>
                                            <Box>
                                                <Typography variant="body2" color="text.secondary">Service</Typography>
                                                <Typography variant="body1" sx={{ fontWeight: 500 }}>{formData.service || '—'}</Typography>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                </Grid>

                                <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center', fontStyle: 'italic' }}>
                                    Fiche utilisateur en lecture seule
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <PersonIcon sx={{ color: '#006400', mr: 1 }} />
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                                            Informations personnelles
                                        </Typography>
                                    </Box>
                                    <Divider sx={{ mb: 2 }} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth label="Nom *" name="nom"
                                                value={formData.nom} onChange={handleChange}
                                                error={!!errors.nom} helperText={errors.nom}
                                                disabled={isReadOnly} size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth label="Prénom" name="prenom"
                                                value={formData.prenom} onChange={handleChange}
                                                disabled={isReadOnly} size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth label="Email *" name="email" type="email"
                                                value={formData.email} onChange={handleChange}
                                                error={!!errors.email} helperText={errors.email}
                                                disabled={isReadOnly} size="small"
                                            />
                                        </Grid>
                                    </Grid>
                                </Paper>

                                <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                        <SecurityIcon sx={{ color: '#006400', mr: 1 }} />
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                                            Compte et accès
                                        </Typography>
                                    </Box>
                                    <Divider sx={{ mb: 2 }} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth label="Nom d'utilisateur *" name="username"
                                                value={formData.username} onChange={handleChange}
                                                error={!!errors.username} helperText={errors.username}
                                                disabled={isReadOnly} size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <FormControl fullWidth size="small" disabled={isReadOnly}>
                                                <InputLabel>Rôle</InputLabel>
                                                <Select name="role" value={formData.role} onChange={handleChange} label="Rôle">
                                                    <MenuItem value="admin">Administrateur</MenuItem>
                                                    <MenuItem value="manager">Manager</MenuItem>
                                                    <MenuItem value="user">Utilisateur</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} md={8}>
                                            <TextField
                                                fullWidth label="Service" name="service"
                                                value={formData.service} onChange={handleChange}
                                                placeholder="ex: SONABEL, DRH"
                                                disabled={isReadOnly} size="small"
                                            />
                                        </Grid>
                                        {!isReadOnly && (
                                            <Grid item xs={12}>
                                                <TextField
                                                    fullWidth
                                                    label={modalMode === 'add' ? 'Mot de passe *' : 'Nouveau mot de passe (laisser vide pour ne pas changer)'}
                                                    name="password" type="password"
                                                    value={formData.password} onChange={handleChange}
                                                    error={!!errors.password} helperText={errors.password}
                                                    size="small"
                                                />
                                            </Grid>
                                        )}
                                    </Grid>
                                </Paper>
                            </>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseModal} color="inherit">
                        {isReadOnly ? 'Fermer' : 'Annuler'}
                    </Button>
                    {!isReadOnly && (
                        <Button onClick={handleSubmit} variant="contained"
                            sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}>
                            {modalMode === 'add' ? 'Créer' : 'Modifier'}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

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
                        loadUsers();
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

export default UtilisateursPage;
