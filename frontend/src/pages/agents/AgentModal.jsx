// pages/agents/AgentModal.jsx - Version avec champs longs
import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Typography,
  Paper,
  Grid,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  CircularProgress
} from '@mui/material';
import {
  Person as PersonIcon,
  Work as WorkIcon,
  ContactPhone as ContactPhoneIcon,
  Business as BusinessIcon,
  Computer as ComputerIcon
} from '@mui/icons-material';
import { Autocomplete } from '@mui/material';

const AgentModal = ({ open, onClose, initialData, mode, onSave, fonctions, projets }) => {
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    date_naissance: '',
    fonction: '',
    telephone: '',
    email: '',
    service: '',
    projet_id: ''
  });

  const [errors, setErrors] = useState({});
  const [selectedFonction, setSelectedFonction] = useState(null);
  const [selectedProjet, setSelectedProjet] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData && mode !== 'add') {
      console.log('Agent reçu dans le modal:', initialData);

      setFormData({
        matricule: initialData.matricule || '',
        nom: initialData.nom || '',
        prenom: initialData.prenom || '',
        date_naissance: initialData.date_naissance || '',
        fonction: initialData.fonction || (initialData.Fonction ? initialData.Fonction.nom : ''),
        telephone: initialData.telephone || '',
        email: initialData.email || '',
        service: initialData.service || '',
        projet_id: initialData.projet_id || ''
      });

      setSelectedFonction(initialData.fonction || (initialData.Fonction ? initialData.Fonction.nom : null));

      // Projet sélectionné
      if (initialData.projet_id && projets) {
        const projet = projets.find(p => p.id === initialData.projet_id);
        setSelectedProjet(projet || null);
      } else {
        setSelectedProjet(null);
      }
    } else {
      setFormData({
        matricule: '',
        nom: '',
        prenom: '',
        date_naissance: '',
        fonction: '',
        telephone: '',
        email: '',
        service: '',
        projet_id: ''
      });
      setSelectedFonction(null);
      setSelectedProjet(null);
    }
  }, [initialData, mode, projets]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFonctionChange = (event, newValue) => {
    if (newValue) {
      if (typeof newValue === 'object') {
        setFormData(prev => ({ ...prev, fonction: newValue.nom }));
        setSelectedFonction(newValue);
      } else {
        setFormData(prev => ({ ...prev, fonction: newValue }));
        setSelectedFonction(newValue);
      }
    } else {
      setFormData(prev => ({ ...prev, fonction: '' }));
      setSelectedFonction(null);
    }
  };

  const handleProjetChange = (event, newValue) => {
    if (newValue) {
      if (typeof newValue === 'object') {
        setFormData(prev => ({
          ...prev,
          projet_id: newValue.id
        }));
        setSelectedProjet(newValue);
      } else {
        setFormData(prev => ({
          ...prev,
          projet_id: ''
        }));
        setSelectedProjet(null);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        projet_id: ''
      }));
      setSelectedProjet(null);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.matricule) newErrors.matricule = 'Le matricule est requis';
    if (!formData.nom) newErrors.nom = 'Le nom est requis';

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    return newErrors;
  };

  const isReadOnly = mode === 'view';

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    return (
      <Box sx={{ mt: 1 }}>
        {/* Section Identité */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <PersonIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Fiche de l'agent
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b' }}>
                {formData.nom} {formData.prenom}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                Matricule : <strong>{formData.matricule || '—'}</strong>
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Date de naissance
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.date_naissance ? new Date(formData.date_naissance).toLocaleDateString('fr-FR') : '—'}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Fonction
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.fonction || '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Section Coordonnées */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <ContactPhoneIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Coordonnées
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Téléphone
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.telephone || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Email
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.email || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Service
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.service || '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Section Projet */}
        <Paper elevation={0} sx={{ p: 3, mb: 2, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <BusinessIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Projet affecté
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          {selectedProjet ? (
            <Box sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 2,
              bgcolor: '#ffffff'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#006400' }}>
                {selectedProjet.nom}
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Statut
                  </Typography>
                  <Chip
                    label={selectedProjet.statut === 'en_cours' ? 'En cours' :
                      selectedProjet.statut === 'termine' ? 'Terminé' :
                        selectedProjet.statut === 'suspendu' ? 'Suspendu' :
                          selectedProjet.statut === 'annule' ? 'Annulé' : 'Non défini'}
                    size="small"
                    sx={{
                      mt: 0.5,
                      bgcolor: selectedProjet.statut === 'en_cours' ? '#2e7d3220' :
                        selectedProjet.statut === 'termine' ? '#c6282820' :
                          selectedProjet.statut === 'suspendu' ? '#f59e0b20' :
                            selectedProjet.statut === 'annule' ? '#6b728020' : '#6b728020',
                      color: selectedProjet.statut === 'en_cours' ? '#2e7d32' :
                        selectedProjet.statut === 'termine' ? '#c62828' :
                          selectedProjet.statut === 'suspendu' ? '#f59e0b' :
                            selectedProjet.statut === 'annule' ? '#6b7280' : '#6b7280'
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Date début
                  </Typography>
                  <Typography variant="body1">
                    {selectedProjet.date_debut ? new Date(selectedProjet.date_debut).toLocaleDateString('fr-FR') : 'Non définie'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Date fin
                  </Typography>
                  <Typography variant="body1">
                    {selectedProjet.date_fin ? new Date(selectedProjet.date_fin).toLocaleDateString('fr-FR') : 'Non définie'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          ) : (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
              Aucun projet affecté
            </Typography>
          )}
        </Paper>

        {/* Section Matériels Affectés */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <ComputerIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Matériels à disposition
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          {initialData?.Affectations?.length > 0 ? (
            <List sx={{ pt: 0 }}>
              {initialData.Affectations.map((aff) => (
                <ListItem key={aff.id} sx={{ px: 2, py: 1.5, bgcolor: '#fff', borderRadius: 2, mb: 1, border: '1px solid #f0f0f0' }}>
                  <Box sx={{ mr: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, bgcolor: '#00640010', borderRadius: 1 }}>
                    <ComputerIcon sx={{ color: '#006400' }} />
                  </Box>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {aff.Materiel?.libelle || 'Matériel inconnu'}
                      </Typography>
                    }
                    secondary={
                      <Box component="div" sx={{ mt: 0.5 }}>
                        <Typography variant="body2" component="div" sx={{ color: 'text.secondary', display: 'block' }}>
                          N° Série: <strong>{aff.Materiel?.numero_serie || '—'}</strong>
                        </Typography>
                        <Typography variant="caption" component="div" sx={{ color: '#006400', fontWeight: 500 }}>
                          Affecté le : {new Date(aff.date_affectation).toLocaleDateString('fr-FR')}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Box sx={{ textAlign: 'center', py: 3, bgcolor: '#fff', borderRadius: 2, border: '1px dashed #ccc' }}>
              <Typography variant="body1" color="text.secondary">
                Aucun matériel affecté actuellement
              </Typography>
            </Box>
          )}
        </Paper>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          Fiche en lecture seule
        </Typography>
      </Box>
    );
  }

  // Mode AJOUT / MODIFICATION
  return (
    <Box>
      {/* Section Identité */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <PersonIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations personnelles
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Matricule *"
              name="matricule"
              value={formData.matricule}
              onChange={handleChange}
              error={!!errors.matricule}
              helperText={errors.matricule}
              required
              size="medium"
              variant="outlined"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Nom *"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              error={!!errors.nom}
              helperText={errors.nom}
              required
              size="medium"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Prénom"
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              size="medium"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Date de naissance"
              name="date_naissance"
              type="date"
              value={formData.date_naissance}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              size="medium"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section Contact */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ContactPhoneIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Coordonnées
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Téléphone"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              size="medium"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              size="medium"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Service"
              name="service"
              value={formData.service}
              onChange={handleChange}
              placeholder='ex: SONABEL, DRH'
              size="medium"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section Fonction et Projet - CHAMPS LONGS */}
      <Paper elevation={0} sx={{ p: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <WorkIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations professionnelles
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          {/* Champ Fonction - LONG */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="fonction" value={formData.fonction || ''} />
            <Autocomplete
              freeSolo
              options={fonctions}
              getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                return option.nom || '';
              }}
              value={formData.fonction}
              onChange={handleFonctionChange}
              onInputChange={(event, newInputValue) => {
                setFormData(prev => ({ ...prev, fonction: newInputValue }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Fonction *"
                  placeholder="Rechercher ou saisir une fonction..."
                  size="medium"
                  fullWidth
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: '1rem',
                      minWidth: '400px',
                    }
                  }}
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps} style={{ padding: '12px 16px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <WorkIcon sx={{ fontSize: 20, color: '#006400' }} />
                      <Typography variant="body1">{option.nom}</Typography>
                    </Box>
                  </li>
                );
              }}
              ListboxProps={{
                style: {
                  maxHeight: 320,
                  minWidth: 400,
                }
              }}
            />
          </Grid>

          {/* Champ Projet - LONG */}
          <Grid size={{ xs: 12 }}>
            <input type="hidden" name="projet_id" value={formData.projet_id || ''} />
            <Autocomplete
              options={projets || []}
              getOptionLabel={(option) => {
                if (typeof option === 'string') return option;
                return option.nom || '';
              }}
              value={selectedProjet}
              onChange={handleProjetChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Projet affecté"
                  placeholder="Sélectionner un projet..."
                  size="medium"
                  fullWidth
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: '1rem',
                      minWidth: '400px',
                    }
                  }}
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps} style={{ padding: '12px 16px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <BusinessIcon sx={{ fontSize: 20, color: '#006400' }} />
                      <Typography variant="body1">{option.nom}</Typography>
                    </Box>
                  </li>
                );
              }}
              ListboxProps={{
                style: {
                  maxHeight: 320,
                  minWidth: 400,
                }
              }}
            />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default AgentModal;