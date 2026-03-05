// pages/pv/PvModal.jsx
import React, { useState, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import {
  Box,
  TextField,
  Divider,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  Stack,
  Autocomplete,
  LinearProgress
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import EventIcon from '@mui/icons-material/Event';
import WorkIcon from '@mui/icons-material/Work';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import pvService from '../../services/pvService';

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' o';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
  return (bytes / (1024 * 1024)).toFixed(1) + ' Mo';
};

const getFileIcon = (fileName) => {
  if (!fileName) return <InsertDriveFileIcon />;
  const ext = fileName.split('.').pop().toLowerCase();
  if (ext === 'pdf') return <PictureAsPdfIcon sx={{ color: '#d32f2f', fontSize: 40 }} />;
  return <InsertDriveFileIcon sx={{ color: '#1565c0', fontSize: 40 }} />;
};

const PvModal = forwardRef(({ mode, initialData, agents, projets, onSubmit }, ref) => {
  const [formData, setFormData] = useState({
    numero_marche: '',
    objet: '',
    date_reception: new Date().toISOString().split('T')[0],
    lieu: '',
    observations: '',
    projet_id: '',
    fichier: null
  });

  const [errors, setErrors] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        numero_marche: initialData.numero_marche || '',
        objet: initialData.objet || '',
        date_reception: initialData.date_reception || new Date().toISOString().split('T')[0],
        lieu: initialData.lieu || '',
        observations: initialData.observations || '',
        projet_id: initialData.projet_id || '',
        fichier: null
      });
      setSelectedFile(null);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileSelect = useCallback((file) => {
    if (file) {
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, fichier: 'Format non supporté. Utilisez PDF, DOC, DOCX, JPG ou PNG.' }));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, fichier: 'Le fichier ne doit pas dépasser 10 Mo.' }));
        return;
      }
      setSelectedFile(file);
      setFormData(prev => ({ ...prev, fichier: file }));
      setErrors(prev => ({ ...prev, fichier: '' }));
    }
  }, []);

  const handleFileChange = (e) => {
    handleFileSelect(e.target.files[0]);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFormData(prev => ({ ...prev, fichier: null }));
  };

  // Drag and Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.numero_marche.trim()) newErrors.numero_marche = 'Le numéro de marché est requis';
    if (!formData.objet.trim()) newErrors.objet = "L'objet est requis";
    if (!formData.date_reception) newErrors.date_reception = 'La date est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Exposer getData et validate au parent
  useImperativeHandle(ref, () => ({
    getData: () => formData,
    validate: () => validate(),
    getFile: () => selectedFile
  }));

  const isReadOnly = mode === 'view';

  // ─── MODE VUE (Fiche de consultation) ───
  if (isReadOnly) {
    return (
      <Box>
        {/* Informations du marché */}
        <Paper elevation={0} sx={{ p: 2.5, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <WorkIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Informations du marché
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">N° Marché</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{initialData?.numero_marche || '—'}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">Projet</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {initialData?.Projet?.nom || '—'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary">Objet</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{initialData?.objet || '—'}</Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Date et lieu */}
        <Paper elevation={0} sx={{ p: 2.5, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <EventIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Date et lieu de réception
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">Date de réception</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {initialData?.date_reception
                  ? new Date(initialData.date_reception).toLocaleDateString('fr-FR')
                  : '—'}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">Lieu</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>{initialData?.lieu || '—'}</Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Observations */}
        {initialData?.observations && (
          <Paper elevation={0} sx={{ p: 2.5, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <DescriptionIcon sx={{ color: '#006400', mr: 1 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
                Observations
              </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body2">{initialData.observations}</Typography>
          </Paper>
        )}

        {/* Document attaché */}
        <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <AttachFileIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Document attaché
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />

          {initialData?.fichier ? (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 2,
              bgcolor: '#fff',
              borderRadius: 2,
              border: '1px solid #e0e0e0'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {getFileIcon(initialData.fichier_original || initialData.fichier)}
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {initialData.fichier_original || initialData.fichier}
                  </Typography>
                  <Chip
                    icon={<CheckCircleIcon />}
                    label="Document disponible"
                    size="small"
                    color="success"
                    variant="outlined"
                    sx={{ mt: 0.5 }}
                  />
                </Box>
              </Box>
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<VisibilityIcon />}
                  onClick={() => window.open(pvService.getViewFileUrl(initialData.id), '_blank')}
                  sx={{ color: '#006400', borderColor: '#006400' }}
                >
                  Consulter
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={async () => {
                    try {
                      const blob = await pvService.downloadFile(initialData.id);
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = initialData.fichier_original || `pv-${initialData.id}.pdf`;
                      document.body.appendChild(a);
                      a.click();
                      window.URL.revokeObjectURL(url);
                      document.body.removeChild(a);
                    } catch (err) {
                      console.error('Erreur téléchargement:', err);
                    }
                  }}
                  sx={{ bgcolor: '#006400', '&:hover': { bgcolor: '#005000' } }}
                >
                  Télécharger
                </Button>
              </Stack>
            </Box>
          ) : (
            <Box sx={{
              p: 3,
              textAlign: 'center',
              bgcolor: '#fff',
              borderRadius: 2,
              border: '1px dashed #ccc'
            }}>
              <InsertDriveFileIcon sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Aucun document attaché à ce PV
              </Typography>
            </Box>
          )}
        </Paper>
      </Box>
    );
  }

  // ─── MODE ÉDITION / AJOUT ───
  return (
    <Box>
      {/* Section 1 - Informations du marché */}
      <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <WorkIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations du marché
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Numéro de marché *"
              name="numero_marche"
              value={formData.numero_marche}
              onChange={handleChange}
              error={!!errors.numero_marche}
              helperText={errors.numero_marche}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Autocomplete
              options={projets || []}
              getOptionLabel={(option) => option?.nom || ''}
              value={projets?.find(p => p.id === formData.projet_id) || null}
              onChange={(e, newValue) => {
                setFormData(prev => ({ ...prev, projet_id: newValue?.id || '' }));
              }}
              renderInput={(params) => (
                <TextField {...params} label="Projet (optionnel)" size="small" />
              )}
              isOptionEqualToValue={(option, value) => option.id === value.id}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Objet du marché *"
              name="objet"
              value={formData.objet}
              onChange={handleChange}
              error={!!errors.objet}
              helperText={errors.objet}
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 2 - Date et lieu */}
      <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <EventIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Date et lieu de réception
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Date de réception *"
              name="date_reception"
              type="date"
              value={formData.date_reception}
              onChange={handleChange}
              error={!!errors.date_reception}
              helperText={errors.date_reception}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Lieu de réception"
              name="lieu"
              value={formData.lieu}
              onChange={handleChange}
              size="small"
              placeholder="Ex: Magasin central, Site..."
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3 - Observations */}
      <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DescriptionIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Observations
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />
        <TextField
          fullWidth
          name="observations"
          value={formData.observations}
          onChange={handleChange}
          size="small"
          multiline
          rows={3}
          placeholder="Observations éventuelles..."
        />
      </Paper>

      {/* Section 4 - Upload de fichier (Drag & Drop) */}
      <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CloudUploadIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Document PV
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />

        {!selectedFile && !initialData?.fichier ? (
          // Zone de drag & drop
          <Box
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            sx={{
              border: isDragOver ? '2px dashed #006400' : '2px dashed #ccc',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              bgcolor: isDragOver ? 'rgba(0, 100, 0, 0.05)' : '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: '#006400',
                bgcolor: 'rgba(0, 100, 0, 0.02)'
              }
            }}
            component="label"
          >
            <input
              type="file"
              hidden
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={handleFileChange}
            />
            <CloudUploadIcon sx={{ fontSize: 48, color: isDragOver ? '#006400' : '#ccc', mb: 1 }} />
            <Typography variant="body1" sx={{ fontWeight: 500, color: '#333' }}>
              Glissez-déposez votre fichier ici
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              ou cliquez pour sélectionner un fichier
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              PDF, DOC, DOCX, JPG, PNG — Max 10 Mo
            </Typography>
          </Box>
        ) : (
          // Fichier sélectionné
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            bgcolor: '#fff',
            borderRadius: 2,
            border: '1px solid #e0e0e0'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {getFileIcon(selectedFile?.name || initialData?.fichier_original)}
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedFile?.name || initialData?.fichier_original || 'Document existant'}
                </Typography>
                {selectedFile && (
                  <Typography variant="caption" color="text.secondary">
                    {formatFileSize(selectedFile.size)}
                  </Typography>
                )}
                <Chip
                  icon={<CheckCircleIcon />}
                  label={selectedFile ? "Nouveau fichier prêt" : "Fichier existant"}
                  size="small"
                  color={selectedFile ? "success" : "info"}
                  variant="outlined"
                  sx={{ display: 'block', mt: 0.5, width: 'fit-content' }}
                />
              </Box>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                component="label"
                startIcon={<UploadFileIcon />}
                sx={{ color: '#006400', borderColor: '#006400' }}
              >
                Changer
                <input
                  type="file"
                  hidden
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
              </Button>
              {selectedFile && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  onClick={handleRemoveFile}
                >
                  Retirer
                </Button>
              )}
            </Stack>
          </Box>
        )}

        {errors.fichier && (
          <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
            {errors.fichier}
          </Typography>
        )}
      </Paper>
    </Box>
  );
});

PvModal.displayName = 'PvModal';

export default PvModal;