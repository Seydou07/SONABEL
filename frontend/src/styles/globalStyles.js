// Styles globaux pour une typographie cohérente sur toute l'application
// Basé sur le design du modal AgentModalModernV2

export const globalStyles = {
  // Typographie
  typography: {
    // Titres principaux (headers, titres de modaux)
    h1: 'text-2xl font-bold tracking-tight',
    h2: 'text-xl font-bold tracking-tight', 
    h3: 'text-lg font-bold tracking-tight',
    
    // Sous-titres de sections
    sectionTitle: 'text-[10px] font-black uppercase tracking-widest text-slate-400',
    
    // Labels de champs
    label: 'text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block',
    
    // Valeurs et textes principaux
    value: 'text-base font-medium text-slate-900',
    valueSecondary: 'text-sm font-medium text-slate-600',
    valueSmall: 'text-xs font-medium text-slate-500',
    
    // Textes descriptifs
    description: 'text-sm text-slate-500',
    
    // Texte d'espace réservé
    placeholder: 'text-slate-400',
    
    // Texte d'erreur
    error: 'text-red-500 text-xs mt-1',
    
    // Success text
    success: 'text-fleet text-xs',
    
    // Boutons
    button: {
      primary: 'px-6 py-2.5 bg-fleet text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-fleet/90 transition-all',
      secondary: 'px-6 py-2.5 bg-slate-200 text-slate-700 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-300 transition-all',
      danger: 'px-6 py-2.5 bg-red-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-700 transition-all',
      small: 'px-4 py-2 bg-fleet text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-fleet/90 transition-all'
    },
    
    // Input fields
    input: 'w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-fleet/20 focus:border-fleet',
    
    // Cards et conteneurs
    card: 'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4',
    cardSection: 'bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4',
    section: 'bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4'
  },
  
  // Couleurs
  colors: {
    primary: '#16a34a', // Vert Principal (green-600)
    primaryHover: '#15803d', // green-700
    secondary: '#64748b', // Slate
    background: '#ffffff',
    surface: '#f8fafc',
    border: '#e2e8f0',
    text: '#0f172a',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',
    error: '#ef4444',
    success: '#16a34a',
    warning: '#f59e0b'
  },
  
  // Espacements
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem', 
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    section: 'space-y-4',
    card: 'space-y-3',
    form: 'space-y-4'
  },
  
  // Modal styles
  modal: {
    overlay: 'fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[99999]',
    content: 'fixed top-1/2 left-[calc(50%+var(--sidebar-width,0px)/2)] transform -translate-x-1/2 -translate-y-1/2 max-w-3xl w-full bg-white dark:bg-slate-950 rounded-[2rem] shadow-2xl overflow-hidden z-[100000]',
    header: 'sticky top-0 z-50 bg-fleet text-white px-6 py-5',
    body: 'overflow-y-auto max-h-[60vh] scrollbar-hide p-6 space-y-6',
    footer: 'bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-6 py-4'
  },
  
  // Sidebar styles
  sidebar: {
    container: 'w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700',
    logo: 'text-xl font-bold tracking-tight text-slate-900 dark:text-white',
    item: 'flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors',
    itemActive: 'flex items-center gap-3 px-3 py-2 text-sm font-black bg-fleet/10 text-fleet rounded-lg italic uppercase tracking-tight',
    sectionTitle: 'text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block'
  },
  
  // Header styles
  header: {
    container: 'bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-4',
    title: 'text-xl font-bold tracking-tight text-slate-900 dark:text-white',
    subtitle: 'text-sm font-medium text-slate-600 dark:text-slate-400'
  }
};

// Classes CSS utilitaires pour Tailwind
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

// Fonction pour appliquer les styles de manière cohérente
export const applyGlobalStyles = {
  // Titres
  h1: (className = '') => cn(globalStyles.typography.h1, className),
  h2: (className = '') => cn(globalStyles.typography.h2, className),
  h3: (className = '') => cn(globalStyles.typography.h3, className),
  
  // Sections
  sectionTitle: (className = '') => cn(globalStyles.typography.sectionTitle, className),
  label: (className = '') => cn(globalStyles.typography.label, className),
  
  // Valeurs
  value: (className = '') => cn(globalStyles.typography.value, className),
  valueSecondary: (className = '') => cn(globalStyles.typography.valueSecondary, className),
  valueSmall: (className = '') => cn(globalStyles.typography.valueSmall, className),
  
  // Boutons
  buttonPrimary: (className = '') => cn(globalStyles.typography.button.primary, className),
  buttonSecondary: (className = '') => cn(globalStyles.typography.button.secondary, className),
  buttonDanger: (className = '') => cn(globalStyles.typography.button.danger, className),
  buttonSmall: (className = '') => cn(globalStyles.typography.button.small, className),
  
  // Inputs
  input: (className = '') => cn(globalStyles.typography.input, className),
  
  // Cards
  card: (className = '') => cn(globalStyles.typography.card, className),
  cardSection: (className = '') => cn(globalStyles.typography.cardSection, className),
  
  // Modal
  modalOverlay: (className = '') => cn(globalStyles.modal.overlay, className),
  modalContent: (className = '') => cn(globalStyles.modal.content, className),
  modalHeader: (className = '') => cn(globalStyles.modal.header, className),
  modalBody: (className = '') => cn(globalStyles.modal.body, className),
  modalFooter: (className = '') => cn(globalStyles.modal.footer, className)
};
