import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  Tooltip,
  Snackbar,
  Alert,
  InputAdornment,
  TextField,
  TablePagination,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  SwapHoriz as SwapIcon,
  Person as PersonIcon,
  Computer as ComputerIcon,
  Assignment as AssignmentIcon,
  History as HistoryIcon,
  ArrowForward as ArrowForwardIcon,
  Edit as EditIcon
} from '@mui/icons-material';

import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

import historiqueService from '../../services/historiqueService';
import FormModal from '../../components/Modals/FormModal';

const HistoriquePage = () => {
  const [historique, setHistorique] = useState([]);
  const [filteredHistorique, setFilteredHistorique] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('tous');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadHistorique = async () => {
    setLoading(true);
    try {
      const data = await historiqueService.getAll();
      // Trier par date la plus récente
      const sortedData = data.sort((a, b) => new Date(b.date_mouvement) - new Date(a.date_mouvement));
      setHistorique(sortedData);
      setFilteredHistorique(sortedData);
    } catch (error) {
      showSnackbar('Erreur lors du chargement de l\'historique', 'error');
      setHistorique([]);
      setFilteredHistorique([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistorique();
  }, []);

  useEffect(() => {
    let filtered = historique;

    if (typeFilter !== 'tous') {
      filtered = filtered.filter(item => item.type_mouvement === typeFilter);
    }

    if (dateDebut) {
      filtered = filtered.filter(item => new Date(item.date_mouvement) >= new Date(dateDebut));
    }
    if (dateFin) {
      filtered = filtered.filter(item => new Date(item.date_mouvement) <= new Date(dateFin));
    }

    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(item =>
        item.ancienAgent?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.ancienAgent?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.ancienAgent?.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nouvelAgent?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nouvelAgent?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nouvelAgent?.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type_mouvement?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.commentaire?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.Materiel?.libelle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.Materiel?.numero_serie?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        buildDescription(item).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredHistorique(filtered);
    setPage(0);
  }, [searchTerm, typeFilter, dateDebut, dateFin, historique]);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const generateExcelExport = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Historique');

      // Configuration des colonnes
      worksheet.columns = [
        { header: 'DATE', key: 'date', width: 15 },
        { header: 'HEURE', key: 'heure', width: 10 },
        { header: 'TYPE', key: 'type', width: 15 },
        { header: 'DESCRIPTION', key: 'description', width: 50 },
        { header: 'MATÉRIEL', key: 'materiel', width: 25 },
        { header: 'N° SÉRIE', key: 'serie', width: 20 },
        { header: 'AGENT', key: 'agent', width: 25 },
        { header: 'PROJET', key: 'projet', width: 20 },
        { header: 'COMMENTAIRE', key: 'commentaire', width: 35 }
      ];

      // Style de l'en-tête
      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '006400' } // Vert SONABEL
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });

      // Ajout des données avec style
      data.forEach((item, index) => {
        const dateObj = new Date(item.date_mouvement);
        const agent = item.nouvelAgent ?
          `${item.nouvelAgent.nom} ${item.nouvelAgent.prenom || ''}` :
          (item.ancienAgent ? `${item.ancienAgent.nom} ${item.ancienAgent.prenom || ''}` : '—');

        const projet = item.nouvelProjet?.nom || item.ancienProjet?.nom || '—';

        const row = worksheet.addRow({
          date: dateObj.toLocaleDateString('fr-FR'),
          heure: dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
          type: getTypeLabel(item.type_mouvement).toUpperCase(),
          description: buildDescription(item),
          materiel: item.Materiel?.libelle || '—',
          serie: item.Materiel?.numero_serie || '—',
          agent: agent,
          projet: projet,
          commentaire: item.commentaire || '—'
        });

        // Style des lignes
        row.height = 25;
        row.alignment = { vertical: 'middle', wrapText: true };

        // Alternance de couleur pour la lisibilité
        if (index % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'F2F2F2' }
            };
          });
        }

        // Bordures pour toutes les cellules
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin', color: { argb: 'E0E0E0' } },
            left: { style: 'thin', color: { argb: 'E0E0E0' } },
            bottom: { style: 'thin', color: { argb: 'E0E0E0' } },
            right: { style: 'thin', color: { argb: 'E0E0E0' } }
          };
        });
      });

      // Filtres automatiques
      worksheet.autoFilter = {
        from: 'A1',
        to: 'I1',
      };

      // Figer la ligne d'en-tête
      worksheet.views = [
        { state: 'frozen', ySplit: 1 }
      ];

      // Génération et téléchargement
      const buffer = await workbook.xlsx.writeBuffer();
      const filename = `Historique_Materiel_${new Date().toISOString().split('T')[0]}.xlsx`;
      saveAs(new Blob([buffer]), filename);
      showSnackbar('Export Excel réussi');
    } catch (error) {
      console.error('Excel Export Error:', error);
      showSnackbar('Erreur lors de l\'export Excel', 'error');
    }
  };

  const handleExport = async (format) => {
    if (format === 'excel') {
      await generateExcelExport(filteredHistorique);
      return;
    }

    try {
      const blob = await historiqueService.export(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `historique.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showSnackbar(`Export ${format.toUpperCase()} réussi`);
    } catch (error) {
      showSnackbar('Erreur lors de l\'export', 'error');
    }
  };

  const handleRefresh = () => {
    loadHistorique();
    showSnackbar('Historique actualisé');
  };

  // Construire une description lisible en français
  const buildDescription = (item) => {
    const materiel = item.Materiel?.libelle || item.Materiel?.numero_serie || 'Matériel inconnu';
    const ancien = item.ancienAgent ? `${item.ancienAgent.nom} ${item.ancienAgent.prenom || ''}`.trim() : null;
    const nouveau = item.nouvelAgent ? `${item.nouvelAgent.nom} ${item.nouvelAgent.prenom || ''}`.trim() : null;
    const ancienProjet = item.ancienProjet?.nom || null;
    const nouveauProjet = item.nouvelProjet?.nom || null;

    switch (item.type_mouvement) {
      case 'affectation':
        if (ancien && nouveau) {
          return `${materiel} transféré de ${ancien} à ${nouveau}`;
        } else if (nouveau) {
          return `${materiel} affecté à ${nouveau}`;
        } else if (ancien) {
          return `${materiel} retiré de ${ancien}`;
        }
        return `Affectation de ${materiel}`;

      case 'desaffectation':
        if (ancien) {
          return `${materiel} désaffecté de ${ancien}`;
        }
        return `Désaffectation de ${materiel}`;

      case 'transfert_projet':
        if (ancienProjet && nouveauProjet) {
          return `${materiel} transféré du projet ${ancienProjet} au projet ${nouveauProjet}`;
        }
        return `Transfert de projet pour ${materiel}`;

      case 'agent':
        return item.commentaire || 'Modification d\'agent';

      case 'materiel':
        return item.commentaire || `Modification du matériel ${materiel}`;

      case 'projet':
        return item.commentaire || 'Modification de projet';

      default:
        return item.commentaire || `Action sur ${materiel}`;
    }
  };

  const handleOpenDetail = (event) => {
    setSelectedEvent(event);
    setDetailModalOpen(true);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'affectation': return <SwapIcon fontSize="small" />;
      case 'desaffectation': return <SwapIcon fontSize="small" />;
      case 'agent': return <PersonIcon fontSize="small" />;
      case 'materiel': return <ComputerIcon fontSize="small" />;
      case 'projet': return <AssignmentIcon fontSize="small" />;
      case 'retour': return <SwapIcon fontSize="small" />;
      default: return <HistoryIcon fontSize="small" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'agent': return '#3b82f6';
      case 'materiel': return '#f59e0b';
      case 'projet': return '#10b981';
      case 'affectation': return '#8b5cf6';
      case 'retour': return '#ef4444';
      default: return '#999';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'agent': return 'Agent';
      case 'materiel': return 'Matériel';
      case 'projet': return 'Projet';
      case 'affectation': return 'Affectation';
      case 'retour': return 'Retour';
      default: return type || '—';
    }
  };

  const columns = [
    {
      field: 'date_mouvement',
      headerName: 'Date',
      width: 160,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        if (!params.value) return '—';
        const date = new Date(params.value);
        return (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {date.toLocaleDateString('fr-FR')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Box>
        );
      }
    },
    {
      field: 'type_mouvement',
      headerName: 'Type',
      width: 140,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Chip
          icon={getTypeIcon(params.value)}
          label={getTypeLabel(params.value)}
          size="small"
          sx={{
            bgcolor: `${getTypeColor(params.value)}15`,
            color: getTypeColor(params.value),
            fontWeight: 600,
            fontSize: '0.7rem',
            border: `1px solid ${getTypeColor(params.value)}30`,
            '& .MuiChip-icon': {
              color: getTypeColor(params.value)
            }
          }}
        />
      )
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 2,
      minWidth: 300,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const desc = buildDescription(params.row);
        return (
          <Box sx={{ py: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.4 }}>
              {desc}
            </Typography>
            {params.row.commentaire && params.row.commentaire !== desc && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3 }}>
                {params.row.commentaire}
              </Typography>
            )}
          </Box>
        );
      }
    },
    {
      field: 'Materiel',
      headerName: 'Matériel',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        if (!params.value) return <Typography variant="body2" color="text.secondary">—</Typography>;
        return (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {params.value.libelle || '—'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {params.value.numero_serie || ''}
            </Typography>
          </Box>
        );
      }
    }
  ];

  const typeOptions = [
    { value: 'tous', label: 'Tous les types' },
    { value: 'agent', label: 'Agents' },
    { value: 'materiel', label: 'Matériels' },
    { value: 'projet', label: 'Projets' },
    { value: 'affectation', label: 'Affectations' },
    { value: 'retour', label: 'Retours' }
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* Filtres */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Rechercher..."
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
          </Grid>

          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                label="Type"
                sx={{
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
                }}
              >
                {typeOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Date début"
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Date fin"
              type="date"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Tooltip title="Actualiser">
                <Button
                  variant="outlined"
                  onClick={handleRefresh}
                  startIcon={<RefreshIcon />}
                  size="small"
                >
                  Actualiser
                </Button>
              </Tooltip>
              <Tooltip title="Export Excel (Pro)">
                <Button
                  variant="contained"
                  onClick={() => handleExport('excel')}
                  startIcon={<DownloadIcon />}
                  size="small"
                  sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005500' } }}
                >
                  Excel
                </Button>
              </Tooltip>
              <Tooltip title="Exporter en CSV">
                <Button
                  variant="outlined"
                  onClick={() => handleExport('csv')}
                  startIcon={<DownloadIcon />}
                  size="small"
                >
                  CSV
                </Button>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Compteur */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <HistoryIcon sx={{ color: '#006400', fontSize: 20 }} />
        <Typography variant="body2" color="text.secondary">
          {filteredHistorique.length} événement{filteredHistorique.length > 1 ? 's' : ''} dans l'historique
        </Typography>
      </Box>

      {/* Tableau */}
      <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
        <DataGrid
          rows={filteredHistorique.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
          columns={columns}
          rowCount={filteredHistorique.length}
          loading={loading}
          disableSelectionOnClick
          disableColumnMenu={true}
          disableColumnFilter={true}
          disableColumnSelector={true}
          disableDensitySelector={true}
          hideFooter={true}
          getRowId={(row) => row.id || Math.random()}
          rowHeight={65}
          onRowClick={(params) => handleOpenDetail(params.row)}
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
              bgcolor: '#f5f5f5',
              cursor: 'pointer'
            },
            '& .MuiDataGrid-row': {
              cursor: 'pointer'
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
            count={filteredHistorique.length}
            page={page}
            onPageChange={(e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[10, 25, 50, 100]}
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

      {/* Snackbar */}
      {/* Modal Détails */}
      <FormModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="Détails de l'événement"
        maxWidth="sm"
      >
        {selectedEvent && (
          <Box>
            <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <HistoryIcon sx={{ color: '#006400', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                  Informations de l'événement
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">Date et Heure</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {new Date(selectedEvent.date_mouvement).toLocaleString('fr-FR')}
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">Type de mouvement</Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    icon={getTypeIcon(selectedEvent.type_mouvement)}
                    label={getTypeLabel(selectedEvent.type_mouvement)}
                    size="small"
                    sx={{
                      bgcolor: `${getTypeColor(selectedEvent.type_mouvement)}15`,
                      color: getTypeColor(selectedEvent.type_mouvement),
                      fontWeight: 600
                    }}
                  />
                </Box>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Description complète</Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mt: 0.5 }}>
                  {buildDescription(selectedEvent)}
                </Typography>
              </Box>
            </Paper>

            <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ComputerIcon sx={{ color: '#006400', mr: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                  Matériel concerné
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Libellé</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{selectedEvent.Materiel?.libelle || '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">N° de série</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{selectedEvent.Materiel?.numero_serie || '—'}</Typography>
                </Grid>
              </Grid>
            </Paper>

            {(selectedEvent.ancienAgent || selectedEvent.nouvelAgent) && (
              <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PersonIcon sx={{ color: '#006400', mr: 1 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                    Agents concernés
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  {selectedEvent.ancienAgent && (
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Ancien Agent</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selectedEvent.ancienAgent.nom} {selectedEvent.ancienAgent.prenom}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {selectedEvent.ancienAgent.matricule}
                      </Typography>
                    </Grid>
                  )}
                  {selectedEvent.nouvelAgent && (
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Nouvel Agent</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {selectedEvent.nouvelAgent.nom} {selectedEvent.nouvelAgent.prenom}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {selectedEvent.nouvelAgent.matricule}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            )}

            {(selectedEvent.ancienProjet || selectedEvent.nouvelProjet) && (
              <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AssignmentIcon sx={{ color: '#006400', mr: 1 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                    Projets concernés
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  {selectedEvent.ancienProjet && (
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Ancien Projet</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{selectedEvent.ancienProjet.nom}</Typography>
                    </Grid>
                  )}
                  {selectedEvent.nouvelProjet && (
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Nouveau Projet</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{selectedEvent.nouvelProjet.nom}</Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            )}

            {selectedEvent.commentaire && (
              <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#fff9c4', borderRadius: 2, border: '1px solid #fff176' }}>
                <Typography variant="caption" color="text.secondary">Commentaire / Notes</Typography>
                <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
                  {selectedEvent.commentaire}
                </Typography>
              </Paper>
            )}

            {/* Détails des modifications (ancien → nouveau) */}
            {selectedEvent.details && typeof selectedEvent.details === 'object' && Object.keys(selectedEvent.details).length > 0 && (
              <Paper elevation={0} sx={{ p: 2, bgcolor: '#f0f7ff', borderRadius: 2, border: '1px solid #bfdbfe' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EditIcon sx={{ color: '#3b82f6', mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#3b82f6' }}>
                    Détails des modifications
                  </Typography>
                </Box>
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                  <Box component="thead">
                    <Box component="tr" sx={{ bgcolor: '#e0ecff' }}>
                      <Box component="th" sx={{ p: 1, textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, borderBottom: '1px solid #bfdbfe' }}>Champ</Box>
                      <Box component="th" sx={{ p: 1, textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, borderBottom: '1px solid #bfdbfe' }}>Ancien</Box>
                      <Box component="th" sx={{ p: 1, textAlign: 'center', fontSize: '0.75rem', borderBottom: '1px solid #bfdbfe' }}>→</Box>
                      <Box component="th" sx={{ p: 1, textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, borderBottom: '1px solid #bfdbfe' }}>Nouveau</Box>
                    </Box>
                  </Box>
                  <Box component="tbody">
                    {Object.entries(selectedEvent.details).map(([field, vals]) => (
                      <Box component="tr" key={field} sx={{ '&:hover': { bgcolor: '#f8fafc' } }}>
                        <Box component="td" sx={{ p: 1, fontSize: '0.8rem', fontWeight: 500, borderBottom: '1px solid #e0ecff' }}>
                          {field.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase())}
                        </Box>
                        <Box component="td" sx={{ p: 1, fontSize: '0.8rem', color: '#ef4444', borderBottom: '1px solid #e0ecff' }}>
                          {vals.ancien || '—'}
                        </Box>
                        <Box component="td" sx={{ p: 1, textAlign: 'center', fontSize: '0.8rem', borderBottom: '1px solid #e0ecff' }}>
                          →
                        </Box>
                        <Box component="td" sx={{ p: 1, fontSize: '0.8rem', color: '#10b981', fontWeight: 500, borderBottom: '1px solid #e0ecff' }}>
                          {vals.nouveau || '—'}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Paper>
            )}
          </Box>
        )}
      </FormModal>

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

export default HistoriquePage;
