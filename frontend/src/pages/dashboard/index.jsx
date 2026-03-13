import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  PeopleAlt as PeopleIcon,
  Work as WorkIcon,
  Build as BuildIcon,
  SwapHoriz as SwapIcon,
  Warning as WarningIcon,
  AccessTime as TimeIcon,
  History as HistoryIcon,
  Replay as RetourIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import dashboardService from '../../services/dashboardService';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAgents: 0,
    totalProjets: 0,
    totalMateriels: 0,
    totalAffectations: 0,
    alerts: { projets: [], retours: [] },
    activiteRecente: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Erreur chargement stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const statsCards = [
    { title: 'Total Agents', value: stats.totalAgents, icon: <PeopleIcon sx={{ fontSize: 48 }} />, color: '#3b82f6', bgColor: '#dbeafe' },
    { title: 'Projets Actifs', value: stats.totalProjets, icon: <WorkIcon sx={{ fontSize: 48 }} />, color: '#10b981', bgColor: '#d1fae5' },
    { title: 'Matériels', value: stats.totalMateriels, icon: <BuildIcon sx={{ fontSize: 48 }} />, color: '#f59e0b', bgColor: '#fef3c7' },
    { title: 'Affectations', value: stats.totalAffectations, icon: <SwapIcon sx={{ fontSize: 48 }} />, color: '#8b5cf6', bgColor: '#ede9fe' },
  ];

  const pieData = [
    { name: 'Agents', value: stats.totalAgents || 0, color: '#3b82f6' },
    { name: 'Projets', value: stats.totalProjets || 0, color: '#10b981' },
    { name: 'Matériels', value: stats.totalMateriels || 0, color: '#f59e0b' },
    { name: 'Affectations', value: stats.totalAffectations || 0, color: '#8b5cf6' },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'agent': return <PeopleIcon sx={{ fontSize: 18, color: '#3b82f6' }} />;
      case 'materiel': return <BuildIcon sx={{ fontSize: 18, color: '#f59e0b' }} />;
      case 'projet': return <WorkIcon sx={{ fontSize: 18, color: '#10b981' }} />;
      case 'affectation': return <SwapIcon sx={{ fontSize: 18, color: '#8b5cf6' }} />;
      case 'retour': return <RetourIcon sx={{ fontSize: 18, color: '#ef4444' }} />;
      default: return <HistoryIcon sx={{ fontSize: 18, color: '#999' }} />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'agent': return '#3b82f6';
      case 'materiel': return '#f59e0b';
      case 'projet': return '#10b981';
      case 'affectation': return '#8b5cf6';
      case 'retour': return '#ef4444';
      default: return '#999';
    }
  };

  const daysUntil = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const totalAlerts = (stats.alerts?.projets?.length || 0) + (stats.alerts?.retours?.length || 0);
  const recentActivities = (stats.activiteRecente || []).slice(0, 5);

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 64px)',
      overflow: 'hidden',
      p: 3,
      boxSizing: 'border-box',
    }}>
      {/* Stats Cards */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, width: '100%' }}>
        {statsCards.map((stat, index) => (
          <Card key={index} sx={{
            flex: 1,
            height: 140,
            borderRadius: 3,
            boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'translateY(-4px)' }
          }}>
            <CardContent sx={{
              height: '100%',
              py: 2,
              px: 2,
              '&:last-child': { pb: 2 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1, fontWeight: 500 }}>{stat.title}</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>
                    {typeof stat.value === 'number' ? stat.value.toLocaleString('fr-FR') : stat.value}
                  </Typography>
                </Box>
                <Box sx={{ bgcolor: stat.bgColor, p: 1.5, borderRadius: 3, ml: 2 }}>
                  <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Alertes + Activité Récente + Camembert */}
      <Box sx={{ display: 'flex', gap: 3, width: '100%', flex: 1, minHeight: 0 }}>

        {/* Alertes */}
        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Paper sx={{ p: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexShrink: 0 }}>
              <WarningIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Alertes</Typography>
              {totalAlerts > 0 && (
                <Chip label={totalAlerts} size="small" color="warning" sx={{ fontWeight: 700 }} />
              )}
            </Box>
            {totalAlerts === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <Typography color="text.secondary">Aucune alerte pour le moment ✓</Typography>
              </Box>
            ) : (
              <List dense disablePadding>
                {stats.alerts?.projets?.map((projet, idx) => {
                  const days = daysUntil(projet.date_fin);
                  const isOverdue = days < 0;
                  return (
                    <ListItem key={`p-${idx}`} sx={{
                      mb: 0.5, borderRadius: 1,
                      bgcolor: isOverdue ? '#fef2f2' : '#fffbeb',
                      border: `1px solid ${isOverdue ? '#fecaca' : '#fef3c7'}`,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: isOverdue ? '#fee2e2' : '#fef9c3' }
                    }} onClick={() => navigate('/projets')}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <AssignmentIcon sx={{ fontSize: 18, color: isOverdue ? '#ef4444' : '#f59e0b' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={<Typography variant="body2" sx={{ fontWeight: 600 }}>{projet.nom}</Typography>}
                        secondary={
                          <Typography variant="caption" sx={{ color: isOverdue ? '#ef4444' : '#92400e' }}>
                            {isOverdue
                              ? `⚠ Échéance dépassée de ${Math.abs(days)} jour(s)`
                              : `Échéance dans ${days} jour(s) — ${new Date(projet.date_fin).toLocaleDateString('fr-FR')}`}
                          </Typography>
                        }
                      />
                    </ListItem>
                  );
                })}
                {stats.alerts?.retours?.map((retour, idx) => (
                  <ListItem key={`r-${idx}`} sx={{
                    mb: 0.5, borderRadius: 1,
                    bgcolor: '#fef2f2', border: '1px solid #fecaca'
                  }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <TimeIcon sx={{ fontSize: 18, color: '#ef4444' }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={<Typography variant="body2" sx={{ fontWeight: 600 }}>{retour.Materiel?.libelle} — {retour.Agent?.nom} {retour.Agent?.prenom}</Typography>}
                      secondary={
                        <Typography variant="caption" sx={{ color: '#ef4444' }}>
                          ⚠ Retour en retard de {Math.abs(daysUntil(retour.date_retour))} jour(s)
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Box>

        {/* Activité Récente — 5 lignes simples */}
        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Paper sx={{ p: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexShrink: 0 }}>
              <HistoryIcon sx={{ color: '#006400' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Activité Récente</Typography>
            </Box>
            {recentActivities.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <Typography color="text.secondary">Aucune activité récente</Typography>
              </Box>
            ) : (
              <Box>
                {recentActivities.map((event, idx) => (
                  <Box key={idx} sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    py: 1.2,
                    borderBottom: idx < recentActivities.length - 1 ? '1px solid #f0f0f0' : 'none'
                  }}>
                    <Box sx={{
                      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                      bgcolor: `${getActivityColor(event.type_mouvement)}15`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {getActivityIcon(event.type_mouvement)}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {event.commentaire || event.type_mouvement}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(event.date_mouvement).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </Typography>
                    </Box>
                    <Chip
                      label={event.type_mouvement}
                      size="small"
                      sx={{
                        height: 20, fontSize: '0.65rem', flexShrink: 0,
                        bgcolor: `${getActivityColor(event.type_mouvement)}15`,
                        color: getActivityColor(event.type_mouvement),
                        fontWeight: 600
                      }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Box>

        {/* Camembert */}
        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Paper sx={{ p: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, flexShrink: 0 }}>Répartition globale</Typography>
            <Box sx={{ flexGrow: 1, minHeight: 300, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius="30%"
                    outerRadius="80%"
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, pt: 2, borderTop: '1px solid #e0e0e0', justifyContent: 'center', flexShrink: 0 }}>
              {pieData.map((item) => (
                <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, bgcolor: item.color, borderRadius: '50%' }} />
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{item.name} ({item.value})</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardPage;
