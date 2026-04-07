// pages/marques/MarqueModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Divider,
  Typography,
  Grid,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Chip
} from '@mui/material';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import DescriptionIcon from '@mui/icons-material/Description';
import LanguageIcon from '@mui/icons-material/Language';
import LinkIcon from '@mui/icons-material/Link';
import BusinessIcon from '@mui/icons-material/Business';
import InfoIcon from '@mui/icons-material/Info';
import { applyGlobalStyles } from '../../styles/globalStyles';

const MarqueModal = ({ mode, initialData }) => {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    site_web: '',
    pays_origine: '',
    statut: 'active'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nom: initialData.nom || '',
        description: initialData.description || '',
        site_web: initialData.site_web || '',
        pays_origine: initialData.pays_origine || '',
        statut: initialData.statut || 'active'
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Section Informations générales */}
        <Paper sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <BrandingWatermarkIcon sx={{ color: '#006400', mr: 2, fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#006400', fontSize: '1.125rem' }}>
              Informations générales
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Nom de la marque
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.nom || 'Non défini'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Pays d'origine
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.pays_origine || 'Non défini'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Description
              </Typography>
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.description || 'Aucune description'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Section Contact et web */}
        <Paper sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <LanguageIcon sx={{ color: '#006400', mr: 2, fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#006400', fontSize: '1.125rem' }}>
              Informations web
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Site web
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.site_web || 'Non défini'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Statut
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={formData.statut === 'active' ? 'Actif' : 'Inactif'}
                  size="small"
                  sx={{
                    bgcolor: formData.statut === 'active' ? '#f0fdf4' : '#fef2f2',
                    color: formData.statut === 'active' ? '#166534' : '#dc2626',
                    fontWeight: 'medium',
                    fontSize: '0.75rem',
                    height: 24
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    );
  }

  // Mode AJOUT / MODIFICATION
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Section Informations générales */}
      <Paper sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 3 }}>
          Informations générales
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
              Nom de la marque *
            </Typography>
            <TextField
              fullWidth
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              error={!!errors.nom}
              helperText={errors.nom}
              placeholder="Ex: Dell, HP, Lenovo"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'white',
                  fontSize: '1rem',
                  fontWeight: 'medium'
                }
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
              Pays d'origine
            </Typography>
            <TextField
              fullWidth
              name="pays_origine"
              value={formData.pays_origine}
              onChange={handleChange}
              placeholder="Ex: États-Unis, Chine, France"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'white',
                  fontSize: '1rem',
                  fontWeight: 'medium'
                }
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
              Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Description détaillée de la marque..."
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'white',
                  fontSize: '1rem',
                  fontWeight: 'medium'
                }
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section Contact et web */}
      <Paper sx={{ p: 3, bgcolor: '#f8fafc', borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 3 }}>
          Informations web
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
              Site web
            </Typography>
            <TextField
              fullWidth
              name="site_web"
              value={formData.site_web}
              onChange={handleChange}
              placeholder="Ex: https://www.dell.com"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'white',
                  fontSize: '1rem',
                  fontWeight: 'medium'
                }
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
              Statut
            </Typography>
            <FormControl fullWidth error={!!errors.statut}>
              <Select
                name="statut"
                value={formData.statut}
                onChange={handleChange}
                sx={{
                  borderRadius: 2,
                  bgcolor: 'white',
                  fontSize: '1rem',
                  fontWeight: 'medium'
                }}
              >
                <MenuItem value="active">Actif</MenuItem>
                <MenuItem value="inactive">Inactif</MenuItem>
              </Select>
              {errors.statut && <FormHelperText>{errors.statut}</FormHelperText>}
            </FormControl>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default MarqueModal;
