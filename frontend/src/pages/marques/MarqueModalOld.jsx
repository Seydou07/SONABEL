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

  const validate = () => {
    const newErrors = {};
    if (!formData.nom) newErrors.nom = 'Le nom de la marque est requis';
    
    if (formData.site_web && !/^https?:\/\/.+/.test(formData.site_web)) {
      newErrors.site_web = 'URL invalide (doit commencer par http:// ou https://)';
    }

    return newErrors;
  };

  const isReadOnly = mode === 'view';

  const statuts = [
    { value: 'active', label: 'Active', color: '#10b981' },
    { value: 'inactive', label: 'Inactive', color: '#ef4444' }
  ];

  // Affichage fiche en mode view
  if (mode === 'view') {
    const statutInfo = statuts.find(s => s.value === formData.statut);

    return (
      <Box sx={{ mt: 1 }}>
        {/* En-tête de la fiche */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <BusinessIcon sx={{ color: '#006400', mr: 2, fontSize: 32 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b', mb: 0.5 }}>
                {formData.nom || 'Marque sans nom'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={statutInfo ? statutInfo.label : 'Inconnu'}
                  size="small"
                  sx={{
                    bgcolor: `${statutInfo ? statutInfo.color : '#999'}20`,
                    color: statutInfo ? statutInfo.color : '#999',
                    fontWeight: 500,
                    fontSize: '0.75rem'
                  }}
                />
                {formData.pays_origine && (
                  <Typography variant="body2" color="text.secondary">
                    📍 {formData.pays_origine}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Section Description */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <DescriptionIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Description
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
            {formData.description || 'Aucune description disponible'}
          </Typography>
        </Paper>

        {/* Section Informations techniques */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <InfoIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Informations techniques
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Site web
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LinkIcon sx={{ color: '#999', mr: 1, fontSize: 18 }} />
                {formData.site_web ? (
                  <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                    {formData.site_web}
                  </Typography>
                ) : (
                  <Typography variant="body1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    Non spécifié
                  </Typography>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Pays d'origine
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LanguageIcon sx={{ color: '#999', mr: 1, fontSize: 18 }} />
                {formData.pays_origine ? (
                  <Typography variant="body1">
                    {formData.pays_origine}
                  </Typography>
                ) : (
                  <Typography variant="body1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    Non spécifié
                  </Typography>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Statut
              </Typography>
              <Chip
                label={statutInfo ? statutInfo.label : 'Inconnu'}
                size="small"
                sx={{
                  bgcolor: `${statutInfo ? statutInfo.color : '#999'}20`,
                  color: statutInfo ? statutInfo.color : '#999',
                  fontWeight: 500
                }}
              />
            </Grid>
          </Grid>
        </Paper>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center', fontStyle: 'italic' }}>
          Fiche en lecture seule
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Section 1 - Informations principales */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <BrandingWatermarkIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations principales
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="Nom de la marque *"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              error={!!errors.nom}
              helperText={errors.nom}
              disabled={isReadOnly}
              required
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select
                name="statut"
                value={formData.statut}
                onChange={handleChange}
                label="Statut"
                disabled={isReadOnly}
              >
                {statuts.map((s) => (
                  <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Section 2 - Description */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DescriptionIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Description
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
              multiline
              rows={3}
              placeholder="Description de la marque..."
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3 - Informations complémentaires */}
      <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LanguageIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations complémentaires
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Site web"
              name="site_web"
              value={formData.site_web}
              onChange={handleChange}
              error={!!errors.site_web}
              helperText={errors.site_web}
              disabled={isReadOnly}
              size="small"
              placeholder="https://www.example.com"
              InputProps={{
                startAdornment: <LinkIcon sx={{ color: '#999', mr: 1, fontSize: 18 }} />
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Pays d'origine"
              name="pays_origine"
              value={formData.pays_origine}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
              placeholder="Ex: France, Chine, USA..."
            />
          </Grid>
        </Grid>
      </Paper>

      {mode === 'view' && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          Mode consultation - Les informations ne peuvent pas être modifiées
        </Typography>
      )}
    </Box>
  );
};

export default MarqueModal;
