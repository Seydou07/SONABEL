// pages/projets/ProjetModal.jsx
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
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  CircularProgress
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DateRangeIcon from '@mui/icons-material/DateRange';
import DescriptionIcon from '@mui/icons-material/Description';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BadgeIcon from '@mui/icons-material/Badge';
import BusinessIcon from '@mui/icons-material/Business';
import projetService from '../../services/projetService';

const ProjetModal = ({ mode, initialData }) => {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    date_debut: '',
    date_fin: '',
    statut: 'en_cours',
    budget: '',
    service: ''
  });
  const [projetComplet, setProjetComplet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (mode === 'view' && initialData?.id) {
      // Charger les détails complets du projet (avec les agents)
      const loadProjetDetails = async () => {
        setLoading(true);
        try {
          const data = await projetService.getById(initialData.id);
          setProjetComplet(data);
          setFormData({
            nom: data.nom || '',
            description: data.description || '',
            date_debut: data.date_debut ? data.date_debut.split('T')[0] : '',
            date_fin: data.date_fin ? data.date_fin.split('T')[0] : '',
            statut: data.statut || 'en_cours',
            budget: data.budget || '',
            service: data.service || ''
          });
        } catch (error) {
          console.error('Erreur chargement projet:', error);
        } finally {
          setLoading(false);
        }
      };
      loadProjetDetails();
    } else if (initialData) {
      setFormData({
        nom: initialData.nom || '',
        description: initialData.description || '',
        date_debut: initialData.date_debut ? initialData.date_debut.split('T')[0] : '',
        date_fin: initialData.date_fin ? initialData.date_fin.split('T')[0] : '',
        statut: initialData.statut || 'en_cours',
        budget: initialData.budget || '',
        service: initialData.service || ''
      });
    }
  }, [mode, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const isReadOnly = mode === 'view';

  const statuts = [
    { value: 'en_cours', label: 'En cours', color: '#3b82f6' },
    { value: 'termine', label: 'Terminé', color: '#10b981' },
    { value: 'suspendu', label: 'Suspendu', color: '#f59e0b' },
    { value: 'annule', label: 'Annulé', color: '#ef4444' }
  ];

  const handleStatutChange = (e) => {
    const newStatut = e.target.value;
    const updates = { statut: newStatut };

    // Si on passe à 'termine', on met la date de fin à aujourd'hui si elle n'est pas déjà renseignée
    if (newStatut === 'termine' && !formData.date_fin) {
      updates.date_fin = new Date().toISOString().split('T')[0];
    }

    setFormData(prev => ({ ...prev, ...updates }));
  };

  const getStatutInfo = (statut) => {
    const statutInfo = statuts.find(s => s.value === statut);
    return statutInfo || { label: statut || '—', color: '#999' };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Mode AFFICHAGE (vue détaillée)
  if (mode === 'view') {
    const statutInfo = getStatutInfo(formData.statut);
    const agents = projetComplet?.agents || [];

    return (
      <Box sx={{ mt: 1 }}>
        {/* Informations générales */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <AssignmentIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Détails du projet
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b' }}>
                {formData.nom || '—'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                {formData.description || 'Aucune description'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Statut
              </Typography>
              <Chip
                label={statutInfo.label}
                size="small"
                sx={{
                  bgcolor: `${statutInfo.color}20`,
                  color: statutInfo.color,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  height: 28
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Budget
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AttachMoneyIcon sx={{ fontSize: 20, color: '#006400' }} />
                {formData.budget ? `${parseFloat(formData.budget).toLocaleString('fr-FR')} FCFA` : '—'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Service
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <BusinessIcon sx={{ fontSize: 20, color: '#006400' }} />
                {formData.service || '—'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Période
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {formData.date_debut ? new Date(formData.date_debut).toLocaleDateString('fr-FR') : '—'} au {formData.date_fin ? new Date(formData.date_fin).toLocaleDateString('fr-FR') : '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Liste des agents affectés */}
        <Paper elevation={0} sx={{ p: 3, bgcolor: '#f9f9f9', borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <PersonIcon sx={{ color: '#006400', fontSize: 28, mr: 1.5 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Agents affectés ({agents.length})
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          {agents.length > 0 ? (
            <List sx={{ width: '100%' }}>
              {agents.map((agent, index) => (
                <React.Fragment key={agent.id}>
                  <ListItem alignItems="flex-start" sx={{ px: 0, py: 2 }}>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: '#006400', width: 40, height: 40 }}>
                        {agent.nom?.charAt(0)}{agent.prenom?.charAt(0)}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={agent.nom + " " + agent.prenom}
                      secondary={
                        <Box component="div" sx={{ mt: 1, display: 'block' }}>
                          <Box component="div" sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                            <Box component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <BadgeIcon sx={{ fontSize: 16, color: '#666' }} />
                              {agent.matricule || '—'}
                            </Box>
                            <Box component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <EmailIcon sx={{ fontSize: 16, color: '#666' }} />
                              {agent.email || '—'}
                            </Box>
                            <Box component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <PhoneIcon sx={{ fontSize: 16, color: '#666' }} />
                              {agent.telephone || '—'}
                            </Box>
                          </Box>
                        </Box>
                      }
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                  </ListItem>
                  {index < agents.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              Aucun agent affecté à ce projet
            </Typography>
          )}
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
          <AssignmentIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations générales
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Nom du projet *"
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
            />
          </Grid>
          <Grid item xs={12}>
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

      {/* Section 2 - Dates */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DateRangeIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Période du projet
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Date de début *"
              name="date_debut"
              type="date"
              value={formData.date_debut}
              onChange={handleChange}
              error={!!errors.date_debut}
              helperText={errors.date_debut}
              disabled={isReadOnly}
              required
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Date de fin *"
              name="date_fin"
              type="date"
              value={formData.date_fin}
              onChange={handleChange}
              error={!!errors.date_fin}
              helperText={errors.date_fin}
              disabled={isReadOnly}
              required
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3 - Statut et budget */}
      <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AttachMoneyIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations financières
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select
                name="statut"
                value={formData.statut}
                onChange={handleStatutChange}
                label="Statut"
                disabled={isReadOnly}
              >
                {statuts.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Budget (FCFA)"
              name="budget"
              type="number"
              value={formData.budget}
              onChange={handleChange}
              disabled={isReadOnly}
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ProjetModal;