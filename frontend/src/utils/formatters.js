/**
 * Utilitaires de formatage pour l'application
 */

// Formater un nombre en devise FCFA
export const formatCurrency = (amount) => {
  if (!amount || isNaN(amount)) return '0 FCFA';
  return `${parseFloat(amount).toLocaleString('fr-FR')} FCFA`;
};

// Formater une date en format français
export const formatDate = (date, format = 'short') => {
  if (!date) return '—';
  
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return '—';
  
  const options = {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    long: { day: '2-digit', month: 'long', year: 'numeric' },
    full: { 
      weekday: 'long', 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    },
    time: { hour: '2-digit', minute: '2-digit' }
  };
  
  return dateObj.toLocaleDateString('fr-FR', options[format] || options.short);
};

// Formater le nom complet d'une personne
export const formatFullName = (person) => {
  if (!person) return '—';
  const parts = [person.prenom, person.nom].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : '—';
};

// Formater le statut avec couleur
export const formatStatus = (status, type = 'default') => {
  const statusConfig = {
    // États de matériel
    disponible: { label: 'Disponible', color: 'success' },
    en_service: { label: 'En service', color: 'info' },
    en_reparation: { label: 'En réparation', color: 'warning' },
    hors_service: { label: 'Hors service', color: 'error' },
    
    // Statuts d'affectation
    en_cours: { label: 'En cours', color: 'info' },
    retourne: { label: 'Retourné', color: 'success' },
    retard: { label: 'En retard', color: 'error' },
    
    // Statuts de projet
    actif: { label: 'Actif', color: 'success' },
    termine: { label: 'Terminé', color: 'default' },
    en_attente: { label: 'En attente', color: 'warning' },
    
    // Statuts utilisateur
    actif: { label: 'Actif', color: 'success' },
    inactif: { label: 'Inactif', color: 'error' },
  };
  
  return statusConfig[status] || { label: status, color: 'default' };
};

// Générer une couleur basée sur une chaîne
export const stringToColor = (str) => {
  if (!str) return '#667eea';
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 60%)`;
};

// Formater les initiales d'un nom
export const getInitials = (name, maxLength = 2) => {
  if (!name) return '';
  
  const parts = name.trim().split(' ');
  const initials = parts.map(part => part.charAt(0).toUpperCase()).join('');
  
  return initials.substring(0, maxLength);
};

// Formater une adresse complète
export const formatAddress = (address) => {
  if (!address) return '—';
  
  const parts = [
    address.rue,
    address.ville,
    address.code_postal,
    address.pays
  ].filter(Boolean);
  
  return parts.length > 0 ? parts.join(', ') : '—';
};

// Formater un numéro de téléphone
export const formatPhoneNumber = (phone) => {
  if (!phone) return '—';
  
  // Format pour les numéros burkinabé
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 8 && cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6)}`;
  }
  
  if (cleaned.length === 9 && cleaned.startsWith('+226')) {
    return `+226 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)} ${cleaned.slice(9)}`;
  }
  
  return phone;
};

// Formater une durée en heures/minutes
export const formatDuration = (minutes) => {
  if (!minutes || isNaN(minutes)) return '—';
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  }
  
  return `${mins}min`;
};

// Calculer le temps écoulé
export const getRelativeTime = (date) => {
  if (!date) return '—';
  
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaine(s)`;
  if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;
  
  return `Il y a ${Math.floor(diffDays / 365)} an(s)`;
};

// Tronquer un texte avec élipsis
export const truncateText = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

// Formater une taille de fichier
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 octets';
  
  const k = 1024;
  const sizes = ['octets', 'Ko', 'Mo', 'Go', 'To'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// Valider un email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Valider un numéro de téléphone burkinabé
export const isValidBurkinaPhone = (phone) => {
  const phoneRegex = /^(\+226)?0?[67]\d{7}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Générer un ID unique
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Formater un pourcentage
export const formatPercentage = (value, decimals = 1) => {
  if (!value || isNaN(value)) return '0%';
  return `${parseFloat(value).toFixed(decimals)}%`;
};

// Calculer l'âge
export const calculateAge = (birthDate) => {
  if (!birthDate) return '—';
  
  const today = new Date();
  const birth = new Date(birthDate);
  
  if (isNaN(birth.getTime())) return '—';
  
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

// Exporter toutes les fonctions
export default {
  formatCurrency,
  formatDate,
  formatFullName,
  formatStatus,
  stringToColor,
  getInitials,
  formatAddress,
  formatPhoneNumber,
  formatDuration,
  getRelativeTime,
  truncateText,
  formatFileSize,
  isValidEmail,
  isValidBurkinaPhone,
  generateId,
  formatPercentage,
  calculateAge
};
