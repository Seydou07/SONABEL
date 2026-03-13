// pages/affectations/AffectationModal.jsx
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
  Autocomplete,
  Button,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PersonIcon from '@mui/icons-material/Person';
import ComputerIcon from '@mui/icons-material/Computer';
import DateRangeIcon from '@mui/icons-material/DateRange';
import CommentIcon from '@mui/icons-material/Comment';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import WorkIcon from '@mui/icons-material/Work';

const AffectationModal = ({ mode, initialData, agents, materiels, projets }) => {
  const [formData, setFormData] = useState({
    agent_id: '',
    materiel_id: '',
    projet_id: '',
    date_affectation: new Date().toISOString().split('T')[0],
    date_retour: '',
    commentaire: '',
    statut: 'en_cours',
    pv_reception: null
  });

  const [errors, setErrors] = useState({});
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [selectedMateriel, setSelectedMateriel] = useState(null);
  const [selectedProjet, setSelectedProjet] = useState(null);
  const [filteredMateriels, setFilteredMateriels] = useState([]);

  // Logique de filtrage des matériels par service
  useEffect(() => {
    if (selectedAgent?.service && materiels) {
      const filtered = materiels.filter(m => m.service === selectedAgent.service && (m.etat_id === 1 || m.etat_id === "1" || initialData?.materiel_id === m.id));
      setFilteredMateriels(filtered);
    } else {
      setFilteredMateriels(materiels || []);
    }
  }, [selectedAgent, materiels, initialData]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        agent_id: initialData.agent_id || '',
        materiel_id: initialData.materiel_id || '',
        date_affectation: initialData.date_affectation || new Date().toISOString().split('T')[0],
        date_retour: initialData.date_retour || '',
        commentaire: initialData.commentaire || '',
        statut: initialData.statut || 'en_cours',
        pv_reception: initialData.pv_reception || null,
        projet_id: initialData.projet_id || ''
      });

      // Trouver l'agent et le matériel sélectionnés pour l'autocomplete
      if (initialData.agent_id && agents) {
        const agent = agents.find(a => a.id === initialData.agent_id);
        setSelectedAgent(agent || null);
      }
      if (initialData.materiel_id && materiels) {
        const materiel = materiels.find(m => m.id === initialData.materiel_id);
        setSelectedMateriel(materiel || null);
      }
      if (initialData.projet_id && projets) {
        const projet = projets.find(p => p.id === initialData.projet_id);
        setSelectedProjet(projet || null);
      }
    }
  }, [initialData, agents, materiels]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      setFormData(prev => ({ ...prev, pv_reception: file }));
    } else if (file) {
      alert('Veuillez sélectionner un fichier PDF');
    }
  };

  const isReadOnly = mode === 'view';

  // Options de statut
  const statuts = [
    { value: 'en_cours', label: 'En cours', color: '#3b82f6' },
    { value: 'termine', label: 'Terminé', color: '#10b981' },
    { value: 'annule', label: 'Annulé', color: '#ef4444' }
  ];

  // Affichage "fiche" claire en mode view
  if (mode === 'view') {
    const agent = agents?.find(a => a.id === formData.agent_id);
    const materiel = materiels?.find(m => m.id === formData.materiel_id);
    const statutInfo = statuts.find(s => s.value === formData.statut);

    return (
      <Box sx={{ mt: 1 }}>
        {/* En-tête de la fiche */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f8fafc', borderRadius: 2, border: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <SwapHorizIcon sx={{ color: '#006400', mr: 2, fontSize: 32 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b', mb: 0.5 }}>
                Affectation #{initialData?.id || 'Nouvelle'}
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
                <Typography variant="body2" color="text.secondary">
                  {formData.date_affectation || 'Date non spécifiée'}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Section Affectation */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <SwapHorizIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Détails de l'affectation
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Agent
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ color: '#999', mr: 1, fontSize: 18 }} />
                <Typography variant="body1">
                  {agent ? `${agent.nom} ${agent.prenom} (${agent.matricule})` : '—'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Matériel
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <ComputerIcon sx={{ color: '#999', mr: 1, fontSize: 18 }} />
                <Typography variant="body1">
                  {materiel ? `${materiel.libelle} (${materiel.numero_serie})` : '—'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Projet (via l'agent)
              </Typography>
              <Typography variant="body1">
                {agent?.projet?.nom || 'Aucun projet affecté à cet agent'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Section Période */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <DateRangeIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Période
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Date d'affectation
              </Typography>
              <Typography variant="body1">
                {formData.date_affectation || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Date de retour
              </Typography>
              <Typography variant="body1">
                {formData.date_retour || '—'}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Section Informations complémentaires */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CommentIcon sx={{ color: '#006400', mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#006400' }}>
              Informations complémentaires
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Statut
              </Typography>
              <Chip
                label={statutInfo ? statutInfo.label : '—'}
                size="small"
                sx={{
                  bgcolor: `${statutInfo ? statutInfo.color : '#999'}20`,
                  color: statutInfo ? statutInfo.color : '#999',
                  fontWeight: 500
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">
                Matricule
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {initialData.Agent?.matricule || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="body2" color="text.secondary">
                Service
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {initialData.Agent?.service || '—'}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Commentaire
              </Typography>
              <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                {formData.commentaire || 'Aucun commentaire'}
              </Typography>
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
      {/* Section 1 - Agent et Matériel */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <SwapHorizIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Affectation
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              fullWidth
              options={agents || []}
              getOptionLabel={(option) => option ? `${option.nom} ${option.prenom} (${option.matricule})` : ''}
              value={selectedAgent}
              onChange={(event, newValue) => {
                setSelectedAgent(newValue);
                setFormData(prev => ({ ...prev, agent_id: newValue?.id || '' }));
                if (errors.agent_id) setErrors(prev => ({ ...prev, agent_id: '' }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Agent *"
                  placeholder="Rechercher un agent..."
                  error={!!errors.agent_id}
                  helperText={errors.agent_id}
                  required
                  fullWidth
                  size="small"
                  sx={{ '& .MuiOutlinedInput-root': { minWidth: '400px' } }}
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps} style={{ padding: '12px 16px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <PersonIcon sx={{ fontSize: 20, color: '#006400' }} />
                      <Box>
                        <Typography variant="body1">{option.nom} {option.prenom}</Typography>
                        <Typography variant="caption" color="text.secondary">Matricule: {option.matricule}</Typography>
                      </Box>
                    </Box>
                  </li>
                );
              }}
              ListboxProps={{
                style: {
                  maxHeight: '400px',
                  minWidth: '400px'
                }
              }}
              disabled={isReadOnly}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Autocomplete
              fullWidth
              options={filteredMateriels}
              getOptionLabel={(option) => option ? `${option.libelle} (${option.numero_serie})` : ''}
              value={selectedMateriel}
              onChange={(event, newValue) => {
                setSelectedMateriel(newValue);
                setFormData(prev => ({ ...prev, materiel_id: newValue?.id || '' }));
                if (errors.materiel_id) setErrors(prev => ({ ...prev, materiel_id: '' }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Matériel *"
                  placeholder="Rechercher un matériel..."
                  error={!!errors.materiel_id}
                  helperText={errors.materiel_id}
                  required
                  fullWidth
                  size="small"
                  sx={{ '& .MuiOutlinedInput-root': { minWidth: '400px' } }}
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <li key={key} {...otherProps} style={{ padding: '12px 16px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <ComputerIcon sx={{ fontSize: 20, color: '#006400' }} />
                      <Box>
                        <Typography variant="body1">{option.libelle}</Typography>
                        <Typography variant="caption" color="text.secondary">Série: {option.numero_serie}</Typography>
                      </Box>
                    </Box>
                  </li>
                );
              }}
              ListboxProps={{
                style: {
                  maxHeight: '400px',
                  minWidth: '400px'
                }
              }}
              disabled={isReadOnly}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 2 - Projet (info via l'agent) */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <WorkIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Projet (via l'agent)
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: 1, border: '1px solid #e2e8f0' }}>
              <Autocomplete
                fullWidth
                options={projets || []}
                getOptionLabel={(option) => option.nom || ''}
                value={selectedProjet}
                onChange={(event, newValue) => {
                  setSelectedProjet(newValue);
                  setFormData(prev => ({ ...prev, projet_id: newValue?.id || '' }));
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Projet"
                    placeholder="Choisir un projet..."
                    size="small"
                    fullWidth
                  />
                )}
                disabled={isReadOnly}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {selectedAgent?.projet?.nom ? `Projet par défaut de l'agent : ${selectedAgent.projet.nom}` : "L'agent n'a pas de projet par défaut."}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3 - Dates */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DateRangeIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Période
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              name="date_affectation"
              label="Date d'affectation"
              type="date"
              value={formData.date_affectation}
              onChange={handleChange}
              error={!!errors.date_affectation}
              helperText={errors.date_affectation}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
              disabled={isReadOnly}
              sx={{ '& .MuiOutlinedInput-root': { minWidth: '400px' } }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              name="date_retour"
              label="Date de retour"
              type="date"
              value={formData.date_retour}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              fullWidth
              size="small"
              disabled={isReadOnly}
              sx={{ '& .MuiOutlinedInput-root': { minWidth: '400px' } }}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 4 - Commentaire */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CommentIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            Informations complémentaires
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select
                name="statut"
                value={formData.statut}
                onChange={handleChange}
                label="Statut"
                disabled={isReadOnly}
                sx={{ minWidth: '400px' }}
              >
                {statuts.map(statut => (
                  <MenuItem key={statut.value} value={statut.value}>
                    {statut.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              name="commentaire"
              label="Commentaire"
              multiline
              rows={2}
              value={formData.commentaire}
              onChange={handleChange}
              fullWidth
              size="small"
              disabled={isReadOnly}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Section 5 - PV de réception */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#f9f9f9', borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DescriptionIcon sx={{ color: '#006400', mr: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#006400' }}>
            PV de réception
          </Typography>
        </Box>
        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <Box>
              <input
                type="file"
                id="pv_reception"
                accept=".pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="pv_reception">
                <Button
                  variant="outlined"
                  size="small"
                  component="span"
                  startIcon={<UploadFileIcon />}
                  sx={{
                    borderColor: '#006400',
                    color: '#006400',
                    mb: 1,
                    '&:hover': {
                      borderColor: '#005000',
                      bgcolor: '#00640010'
                    }
                  }}
                >
                  {formData.pv_reception ? 'Changer le PV' : 'Télécharger le PV'}
                </Button>
              </label>

              {formData.pv_reception && (
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  p: 1.5,
                  bgcolor: '#f0fdf4',
                  borderRadius: 1,
                  border: '1px solid #86efac'
                }}>
                  <DescriptionIcon sx={{ color: '#16a34a', fontSize: 24 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {formData.pv_reception instanceof File ? formData.pv_reception.name : 'Document PDF'}
                    </Typography>
                  </Box>
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => setFormData(prev => ({ ...prev, pv_reception: null }))}
                    sx={{ color: '#dc2626' }}
                  >
                    Supprimer
                  </Button>
                </Box>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Hidden inputs to ensure FormData captures agent_id and materiel_id */}
      <input type="hidden" name="agent_id" value={formData.agent_id} />
      <input type="hidden" name="materiel_id" value={formData.materiel_id} />
      <input type="hidden" name="projet_id" value={formData.projet_id} />
    </Box>
  );
};

export default AffectationModal;
