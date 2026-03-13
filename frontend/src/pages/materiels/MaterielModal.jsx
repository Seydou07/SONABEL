// pages/materiels/MaterielModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Divider,
  Typography,
  Grid,
  Paper,
  Chip,
  Autocomplete
} from '@mui/material';
import ComputerIcon from '@mui/icons-material/Computer';
import BuildIcon from '@mui/icons-material/Build';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import EventIcon from '@mui/icons-material/Event';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LabelIcon from '@mui/icons-material/Label';
import BusinessIcon from '@mui/icons-material/Business';

const MaterielModal = ({ mode, initialData, types, etats, localisations, marques, projets }) => {
  const [formData, setFormData] = useState({
    libelle: '',
    numero_serie: '',
    type_id: '',
    etat_id: '',
    date_acquisition: '',
    valeur: '',
    localisation_id: '',
    marque_id: '',
    description: '',
    service: '',
    id_projet: ''
  });

  const [errors, setErrors] = useState({});

  // États pour les Autocomplete
  const [selectedType, setSelectedType] = useState(null);
  const [selectedMarque, setSelectedMarque] = useState(null);
  const [selectedLocalisation, setSelectedLocalisation] = useState(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        libelle: initialData.libelle || '',
        numero_serie: initialData.numero_serie || '',
        type_id: initialData.type_id || '',
        etat_id: initialData.etat_id || '',
        date_acquisition: initialData.date_acquisition ? initialData.date_acquisition.split('T')[0] : '',
        valeur: initialData.valeur || '',
        localisation_id: initialData.localisation_id || '',
        marque_id: initialData.marque_id || '',
        description: initialData.description || '',
        service: initialData.service || '',
        id_projet: initialData.id_projet || ''
      });

      // Initialiser les sélections Autocomplete
      if (initialData.type_id && types) {
        setSelectedType(types.find(t => t.id === initialData.type_id) || null);
      }
      if (initialData.marque_id && marques) {
        setSelectedMarque(marques.find(m => m.id === initialData.marque_id) || null);
      }
      if (initialData.localisation_id && localisations) {
        setSelectedLocalisation(localisations.find(l => l.id === initialData.localisation_id) || null);
      }
    } else {
      // Reset
      setFormData({
        libelle: '',
        numero_serie: '',
        type_id: '',
        etat_id: '',
        date_acquisition: '',
        valeur: '',
        localisation_id: '',
        marque_id: '',
        description: '',
        service: ''
      });
      setSelectedType(null);
      setSelectedMarque(null);
      setSelectedLocalisation(null);
    }
  }, [initialData, types, marques, localisations, projets]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const isReadOnly = mode === 'view';

  // Fonctions pour obtenir les labels à partir des IDs
  const getTypeLabel = (typeId) => {
    const type = types?.find(t => t.id === typeId);
    return type ? type.nom : 'Aucun';
  };

  const getEtatLabel = (etatId) => {
    const etat = etats?.find(e => e.id === etatId);
    return etat ? etat.libelle : 'Aucun';
  };

  const getMarqueLabel = (marqueId) => {
    const marque = marques?.find(m => m.id === marqueId);
    return marque ? marque.nom : 'Aucun';
  };

  const getLocalisationLabel = (localisationId) => {
    const localisation = localisations?.find(l => l.id === localisationId);
    return localisation ? localisation.nom : 'Aucun';
  };

  // Affichage "fiche" claire en mode view
  if (mode === 'view') {
    return (
      <Box sx={{ mt: 1 }}>
        <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <ComputerIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Informations générales
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary">Libellé</Typography>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {formData.libelle || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">Numéro de série</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.numero_serie || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">Service</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.service || '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Paper elevation={0} sx={{ p: 2, mb: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CategoryIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Classification
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary">Type</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {getTypeLabel(formData.type_id)}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary">Marque</Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {getMarqueLabel(formData.marque_id)}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary">État</Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={getEtatLabel(formData.etat_id)}
                  size="small"
                  sx={{
                    bgcolor: '#f0f0f0',
                    color: '#666',
                    fontWeight: 500,
                    fontSize: '0.75rem',
                    height: 24
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box sx={{ bgcolor: '#00640015', p: 1, borderRadius: 1, mr: 2, display: 'flex' }}>
              <LocationOnIcon sx={{ color: '#006400' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Localisation
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Détenteur actuel
              </Typography>
              <Box sx={{ p: 2, bgcolor: (initialData?.Affectations?.[0]?.Agent || initialData?.affectations?.[0]?.agent) ? '#f0fdf4' : '#f8fafc', borderRadius: 1, border: '1px solid', borderColor: (initialData?.Affectations?.[0]?.Agent || initialData?.affectations?.[0]?.agent) ? '#86efac' : '#e2e8f0' }}>
                <Typography variant="body1" sx={{ fontWeight: 600, color: (initialData?.Affectations?.[0]?.Agent || initialData?.affectations?.[0]?.agent) ? '#166534' : '#64748b' }}>
                  {(() => {
                    const aff = initialData?.Affectations?.[0] || initialData?.affectations?.[0];
                    const agent = aff?.Agent || aff?.agent;
                    if (agent) {
                      return `${agent.nom || ''} ${agent.prenom || ''} (${agent.matricule || 'Sans matricule'})`;
                    }
                    return 'Aucun';
                  })()}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Localisation / Magasin
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {initialData?.Localisation?.nom || 'Aucun'}
                {initialData?.Localisation?.ville ? ` (${initialData.Localisation.ville})` : ''}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <EventIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
              Informations d'acquisition
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">
                Date d'acquisition
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.date_acquisition ? new Date(formData.date_acquisition).toLocaleDateString('fr-FR') : '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">
                Valeur
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.valeur ? `${parseFloat(formData.valeur).toLocaleString('fr-FR')} FCFA` : '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          Fiche en lecture seule
        </Typography>
      </Box>
    );
  }

  // Mode ajout / édition (formulaire complet)
  return (
    <Box>
      {/* Section 1 - Informations générales */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ComputerIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations générales
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Libellé *"
              name="libelle"
              value={formData.libelle}
              onChange={handleChange}
              error={!!errors.libelle}
              helperText={errors.libelle}
              disabled={isReadOnly}
              required
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Numéro de série *"
              name="numero_serie"
              value={formData.numero_serie}
              onChange={handleChange}
              error={!!errors.numero_serie}
              helperText={errors.numero_serie}
              disabled={isReadOnly}
              required
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
              multiline
              rows={2}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Service"
              name="service"
              value={formData.service}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
              placeholder="ex: SONABEL, DRH..."
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 2 - Classification */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CategoryIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Classification
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />
        <Grid container spacing={2}>
          {/* Type - AUTOCOMPLETE */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="type_id" value={formData.type_id || ''} />
            <Autocomplete
              fullWidth
              options={types || []}
              getOptionLabel={(option) => option.nom || ''}
              value={types?.find(t => String(t.id) === String(formData.type_id)) || null}
              onInputChange={(event, newInputValue) => {
                const found = types.find(t => t.nom === newInputValue);
                if (found) {
                  setFormData(prev => ({ ...prev, type_id: found.id }));
                } else if (newInputValue === '') {
                  setFormData(prev => ({ ...prev, type_id: '' }));
                }
              }}
              onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, type_id: newValue ? newValue.id : '' }));
              }}
              disabled={isReadOnly}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Type *"
                  size="small"
                  error={!!errors.type_id}
                  helperText={errors.type_id}
                  required
                />
              )}
            />
          </Grid>

          {/* Marque - AUTOCOMPLETE */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="marque_id" value={formData.marque_id || ''} />
            <Autocomplete
              fullWidth
              options={marques || []}
              getOptionLabel={(option) => option.nom || ''}
              value={marques?.find(m => String(m.id) === String(formData.marque_id)) || null}
              onInputChange={(event, newInputValue) => {
                const found = marques.find(m => m.nom === newInputValue);
                if (found) {
                  setFormData(prev => ({ ...prev, marque_id: found.id }));
                } else if (newInputValue === '') {
                  setFormData(prev => ({ ...prev, marque_id: '' }));
                }
              }}
              onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, marque_id: newValue ? newValue.id : '' }));
              }}
              disabled={isReadOnly}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Marque"
                  size="small"
                />
              )}
            />
          </Grid>

          {/* État - SELECT */}
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth size="small" error={!!errors.etat_id}>
              <InputLabel>État *</InputLabel>
              <Select
                name="etat_id"
                value={formData.etat_id || ''}
                onChange={handleChange}
                label="État *"
                disabled={isReadOnly}
                required
              >
                <MenuItem value="">Sélectionnez un état</MenuItem>
                {etats && etats.map((e) => (
                  <MenuItem key={e.id} value={e.id}>{e.libelle}</MenuItem>
                ))}
              </Select>
              {errors.etat_id && <FormHelperText>{errors.etat_id}</FormHelperText>}
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3 - Localisation et projet */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LocationOnIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Localisation
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          {/* Localisation - AUTOCOMPLETE */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="localisation_id" value={formData.localisation_id || ''} />
            <Autocomplete
              fullWidth
              options={localisations || []}
              getOptionLabel={(option) => option.nom || ''}
              value={localisations?.find(l => String(l.id) === String(formData.localisation_id)) || null}
              onInputChange={(event, newInputValue) => {
                const found = localisations.find(l => l.nom === newInputValue);
                if (found) {
                  setFormData(prev => ({ ...prev, localisation_id: found.id }));
                } else if (newInputValue === '') {
                  setFormData(prev => ({ ...prev, localisation_id: '' }));
                }
              }}
              onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, localisation_id: newValue ? newValue.id : '' }));
              }}
              disabled={isReadOnly}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Localisation / Magasin"
                  size="small"
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Projet - AUTOCOMPLETE */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="id_projet" value={formData.id_projet || ''} />
            <Autocomplete
              fullWidth
              options={projets || []}
              getOptionLabel={(option) => option.nom || ''}
              value={projets?.find(p => String(p.id) === String(formData.id_projet)) || null}
              onInputChange={(event, newInputValue) => {
                const found = projets.find(p => p.nom === newInputValue);
                if (found) {
                  setFormData(prev => ({ ...prev, id_projet: found.id }));
                } else if (newInputValue === '') {
                  setFormData(prev => ({ ...prev, id_projet: '' }));
                }
              }}
              onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, id_projet: newValue ? newValue.id : '' }));
              }}
              disabled={isReadOnly}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Affecter à un projet"
                  size="small"
                  fullWidth
                />
              )}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 4 - Acquisition */}
      <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <EventIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations d'acquisition
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Date d'acquisition"
              name="date_acquisition"
              type="date"
              value={formData.date_acquisition}
              onChange={handleChange}
              disabled={isReadOnly}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Valeur (FCFA)"
              name="valeur"
              type="number"
              value={formData.valeur}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>
    </Box >
  );
};

export default MaterielModal;
