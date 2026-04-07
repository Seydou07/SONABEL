// pages/magasins/MagasinModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Divider,
  Typography,
  Grid,
  Paper
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DescriptionIcon from '@mui/icons-material/Description';
import { applyGlobalStyles } from '../../styles/globalStyles';

const MagasinModal = ({ mode, initialData }) => {
  const [formData, setFormData] = useState({
    nom: '',
    adresse: '',
    ville: '',
    pays: '',
    description: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nom: initialData.nom || '',
        adresse: initialData.adresse || '',
        ville: initialData.ville || '',
        pays: initialData.pays || '',
        description: initialData.description || ''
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
            <LocationOnIcon sx={{ color: '#006400', mr: 2, fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#006400', fontSize: '1.125rem' }}>
              Informations générales
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Nom du magasin
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.nom || 'Non défini'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Ville
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.ville || 'Non définie'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Pays
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.pays || 'Non défini'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.625rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#64748b', mb: 1 }}>
                Adresse
              </Typography>
              <Typography sx={{ fontSize: '1rem', fontWeight: 'medium', color: '#0f172a' }}>
                {formData.adresse || 'Non définie'}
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
              Nom du magasin *
            </Typography>
            <TextField
              fullWidth
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              error={!!errors.nom}
              helperText={errors.nom}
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
              Ville
            </Typography>
            <TextField
              fullWidth
              name="ville"
              value={formData.ville}
              onChange={handleChange}
              placeholder="Ex: Ouagadougou"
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
              Pays
            </Typography>
            <TextField
              fullWidth
              name="pays"
              value={formData.pays}
              onChange={handleChange}
              placeholder="Ex: Burkina Faso"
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
              Adresse
            </Typography>
            <TextField
              fullWidth
              name="adresse"
              value={formData.adresse}
              onChange={handleChange}
              placeholder="Ex: Rue 123, Secteur 10"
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
              placeholder="Description détaillée du magasin..."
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
    </Box>
  );
};

export default MagasinModal;
