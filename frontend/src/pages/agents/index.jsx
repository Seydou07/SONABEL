// pages/agents/index.jsx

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

  Stack

} from '@mui/material';

import { DataGrid } from '@mui/x-data-grid';

import { frFR } from '@mui/x-data-grid/locales';

import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Download as DownloadIcon
} from '@mui/icons-material';

import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';



import FormModal from '../../components/Modals/FormModal';

import ConfirmDialog from '../../components/Modals/ConfirmDialog';

import AgentModal from './AgentModal';

import agentService from '../../services/agentService';

import api from '../../services/api';



const AgentsPage = ({ userRole }) => {

  const [agents, setAgents] = useState([]);

  const [filteredAgents, setFilteredAgents] = useState([]);

  const [fonctions, setFonctions] = useState([]);

  const [projets, setProjets] = useState([]);

  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedAgent, setSelectedAgent] = useState(null);

  const [modalMode, setModalMode] = useState('add');

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [searchTerm, setSearchTerm] = useState('');

  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });



  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] = useState(10);



  const loadAgents = async () => {

    setLoading(true);

    try {

      const data = await agentService.getAll();

      setAgents(data);

      setFilteredAgents(data);

    } catch (error) {

      showSnackbar('Erreur lors du chargement', 'error');

    } finally {

      setLoading(false);

    }

  };



  const loadFonctions = async () => {

    try {

      const response = await api.get('/config/fonctions');

      setFonctions(response.data);

    } catch (error) {

      console.error('Erreur chargement fonctions:', error);

    }

  };



  const loadProjets = async () => {

    try {

      const data = await agentService.getProjets();

      setProjets(data);

    } catch (error) {

      console.error('Erreur chargement projets:', error);

    }

  };



  useEffect(() => {

    loadAgents();

    loadFonctions();

    loadProjets();

  }, []);



  useEffect(() => {

    if (searchTerm.trim() === '') {

      setFilteredAgents(agents);

    } else {

      const filtered = agents.filter(agent =>

        agent.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        agent.telephone?.includes(searchTerm) ||

        agent.email?.toLowerCase().includes(searchTerm.toLowerCase())

      );

      setFilteredAgents(filtered);

      setPage(0);

    }

  }, [searchTerm, agents]);



  const showSnackbar = (message, severity = 'success') => {

    setSnackbar({ open: true, message, severity });

  };



  const handleOpenModal = (mode, agent = null) => {

    setModalMode(mode);

    setSelectedAgent(agent);

    setModalOpen(true);

  };



  const handleCloseModal = () => {

    setModalOpen(false);

    setSelectedAgent(null);

  };



  const handleSubmit = async (formData) => {

    try {

      const dataToSend = {

        ...formData,

        fonction: formData.fonction || ''

      };



      if (modalMode === 'add') {

        await agentService.create(dataToSend);

        showSnackbar('Agent ajouté avec succès');

      } else if (modalMode === 'edit') {

        await agentService.update(selectedAgent.id, dataToSend);

        showSnackbar('Agent modifié avec succès');

      }

      handleCloseModal();

      loadAgents();

      loadFonctions();

    } catch (error) {

      console.error('Erreur soumission:', error);

      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';

      showSnackbar(errorMessage, 'error');

    }

  };



  const handleDelete = (id) => {
    setConfirmDelete({ open: true, id });
  };

  const handleExport = async () => {
    try {
      setLoading(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Agents');

      worksheet.columns = [
        { header: 'MATRICULE', key: 'matricule', width: 15 },
        { header: 'NOM', key: 'nom', width: 20 },
        { header: 'PRÉNOM', key: 'prenom', width: 20 },
        { header: 'SERVICE', key: 'service', width: 20 },
        { header: 'FONCTION', key: 'fonction', width: 25 },
        { header: 'PROJET', key: 'projet', width: 25 },
        { header: 'TÉLÉPHONE', key: 'telephone', width: 15 },
        { header: 'EMAIL', key: 'email', width: 30 }
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '006400' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });

      filteredAgents.forEach((agent, index) => {
        const row = worksheet.addRow({
          matricule: agent.matricule || '—',
          nom: agent.nom || '—',
          prenom: agent.prenom || '—',
          service: agent.service || '—',
          fonction: agent.Fonction?.nom || agent.fonction || '—',
          projet: agent.projet?.nom || '—',
          telephone: agent.telephone || '—',
          email: agent.email || '—'
        });
        row.height = 25;
        row.alignment = { vertical: 'middle' };
        if (index % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F2F2F2' } };
          });
        }
      });

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Agents_${new Date().toISOString().split('T')[0]}.xlsx`);
      showSnackbar('Export Excel réussi');
    } catch (error) {
      console.error('Export Error:', error);
      showSnackbar('Erreur lors de l\'export', 'error');
    } finally {
      setLoading(false);
    }
  };



  const handleChangePage = (event, newPage) => {

    setPage(newPage);

  };



  const handleChangeRowsPerPage = (event) => {

    setRowsPerPage(parseInt(event.target.value, 10));

    setPage(0);

  };



  // pages/agents/index.jsx - Colonnes CORRIGÉES
  const columns = [
    {
      field: 'matricule',
      headerName: 'Matricule',
      width: 120,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.matricule || '—'
    },
    {
      field: 'nom',
      headerName: 'Nom',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.nom || '—'
    },
    {
      field: 'prenom',
      headerName: 'Prénom',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.prenom || '—'
    },
    {
      field: 'fonction',
      headerName: 'Fonction',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const directFonction = params?.row?.fonction;
        if (directFonction) return directFonction;
        const fonctionObj = params?.row?.Fonction;
        return fonctionObj?.nom || '—';
      }
    },
    {
      field: 'projet',
      headerName: 'Projet',
      width: 180,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const projetNom = params?.row?.projet?.nom || params?.row?.projet_nom;
        if (!projetNom) {
          return (
            <Typography variant="body2" sx={{ color: '#94a3b8', fontStyle: 'italic' }}>
              Non affecté
            </Typography>
          );
        }
        return projetNom;
      }
    },
    {
      field: 'service',
      headerName: 'Service',
      width: 150,
      renderCell: (params) => params.row.service || '—'
    },
    {
      field: 'telephone',
      headerName: 'Téléphone',
      width: 130,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.telephone || '—'
    },
    {
      field: 'email',
      headerName: 'Email',
      width: 200,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => params?.row?.email || '—'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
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



      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>

        <TextField

          variant="outlined"

          placeholder="Rechercher un agent..."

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
              width: 300,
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



        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ color: '#006400', borderColor: '#006400' }}
          >
            Export Excel
          </Button>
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
            Nouvel agent
          </Button>
        </Stack>

      </Box>



      <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>

        <DataGrid

          rows={filteredAgents}

          columns={columns}

          rowCount={filteredAgents.length}

          loading={loading}

          disableSelectionOnClick

          disableColumnMenu={true}

          disableColumnFilter={true}

          disableColumnSelector={true}

          disableDensitySelector={true}

          hideFooter={true}

          getRowId={(row) => row.id}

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

            count={filteredAgents.length}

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



      <FormModal
        open={modalOpen}
        onClose={handleCloseModal}
        title={
          modalMode === 'add' ? 'Ajouter un agent' :
            modalMode === 'edit' ? 'Modifier un agent' :
              'Détails de l\'agent'
        }
        onSubmit={modalMode !== 'view' ? handleSubmit : null}
        submitText={modalMode === 'add' ? 'Ajouter' : modalMode === 'edit' ? 'Modifier' : ''}
        maxWidth="md"
      >

        <AgentModal

          mode={modalMode}

          initialData={selectedAgent}

          fonctions={fonctions}

          projets={projets}

        />

      </FormModal>



      <ConfirmDialog

        open={confirmDelete.open}

        title="Confirmation de suppression"

        message="Voulez-vous vraiment supprimer cet agent ?"

        confirmText="Oui"

        cancelText="Non"

        onConfirm={async () => {

          try {

            await agentService.delete(confirmDelete.id);

            showSnackbar('Agent supprimé avec succès');

            loadAgents();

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



export default AgentsPage;