import { createTheme } from '@mui/material/styles';

// Thème moderne pour l'application
const modernTheme = createTheme({
  palette: {
    primary: {
      main: '#667eea',
      light: '#8b9dc3',
      dark: '#4a5f9e',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#764ba2',
      light: '#9b6fb8',
      dark: '#5a3a7a',
      contrastText: '#ffffff',
    },
    success: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c',
    },
    warning: {
      main: '#ffc107',
      light: '#ffd54f',
      dark: '#f57c00',
    },
    error: {
      main: '#f44336',
      light: '#e57373',
      dark: '#d32f2f',
    },
    info: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2c3e50',
      secondary: '#7f8c8d',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.2,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      color: '#2c3e50',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      color: '#34495e',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: '#34495e',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: '#2c3e50',
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      color: '#2c3e50',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 1px -1px rgba(0,0,0,0.06),0px 1px 1px 0px rgba(0,0,0,0.04),0px 1px 3px 0px rgba(0,0,0,0.04)',
    '0px 3px 1px -2px rgba(0,0,0,0.06),0px 2px 2px 0px rgba(0,0,0,0.04),0px 1px 5px 0px rgba(0,0,0,0.04)',
    '0px 3px 3px -2px rgba(0,0,0,0.06),0px 3px 4px 0px rgba(0,0,0,0.04),0px 1px 8px 0px rgba(0,0,0,0.04)',
    '0px 2px 4px -1px rgba(0,0,0,0.06),0px 4px 5px 0px rgba(0,0,0,0.04),0px 1px 10px 0px rgba(0,0,0,0.04)',
    '0px 3px 5px -1px rgba(0,0,0,0.06),0px 5px 8px 0px rgba(0,0,0,0.04),0px 1px 14px 0px rgba(0,0,0,0.04)',
    '0px 3px 5px -1px rgba(0,0,0,0.06),0px 6px 10px 0px rgba(0,0,0,0.04),0px 1px 18px 0px rgba(0,0,0,0.04)',
    '0px 4px 8px -2px rgba(0,0,0,0.06),0px 7px 12px 0px rgba(0,0,0,0.04),0px 2px 20px 0px rgba(0,0,0,0.04)',
    '0px 5px 10px -3px rgba(0,0,0,0.06),0px 8px 16px 0px rgba(0,0,0,0.04),0px 3px 24px 0px rgba(0,0,0,0.04)',
    '0px 5px 15px -3px rgba(0,0,0,0.08),0px 9px 20px 0px rgba(0,0,0,0.04),0px 3px 28px 0px rgba(0,0,0,0.04)',
    '0px 7px 16px -4px rgba(0,0,0,0.08),0px 11px 24px 0px rgba(0,0,0,0.04),0px 4px 32px 0px rgba(0,0,0,0.04)',
    '0px 7px 20px -5px rgba(0,0,0,0.08),0px 13px 28px 0px rgba(0,0,0,0.04),0px 5px 36px 0px rgba(0,0,0,0.04)',
    '0px 8px 24px -6px rgba(0,0,0,0.08),0px 15px 32px 0px rgba(0,0,0,0.04),0px 6px 40px 0px rgba(0,0,0,0.04)',
    '0px 9px 28px -7px rgba(0,0,0,0.08),0px 17px 36px 0px rgba(0,0,0,0.04),0px 7px 44px 0px rgba(0,0,0,0.04)',
    '0px 10px 32px -8px rgba(0,0,0,0.08),0px 19px 40px 0px rgba(0,0,0,0.04),0px 8px 48px 0px rgba(0,0,0,0.04)',
    '0px 11px 36px -9px rgba(0,0,0,0.08),0px 21px 44px 0px rgba(0,0,0,0.04),0px 9px 52px 0px rgba(0,0,0,0.04)',
    '0px 12px 40px -10px rgba(0,0,0,0.08),0px 23px 48px 0px rgba(0,0,0,0.04),0px 10px 56px 0px rgba(0,0,0,0.04)',
    '0px 13px 44px -11px rgba(0,0,0,0.08),0px 25px 52px 0px rgba(0,0,0,0.04),0px 11px 60px 0px rgba(0,0,0,0.04)',
    '0px 14px 48px -12px rgba(0,0,0,0.08),0px 27px 56px 0px rgba(0,0,0,0.04),0px 12px 64px 0px rgba(0,0,0,0.04)',
    '0px 15px 52px -13px rgba(0,0,0,0.08),0px 29px 60px 0px rgba(0,0,0,0.04),0px 13px 68px 0px rgba(0,0,0,0.04)',
    '0px 16px 56px -14px rgba(0,0,0,0.08),0px 31px 64px 0px rgba(0,0,0,0.04),0px 14px 72px 0px rgba(0,0,0,0.04)',
    '0px 17px 60px -15px rgba(0,0,0,0.08),0px 33px 68px 0px rgba(0,0,0,0.04),0px 15px 76px 0px rgba(0,0,0,0.04)',
    '0px 18px 64px -16px rgba(0,0,0,0.08),0px 35px 72px 0px rgba(0,0,0,0.04),0px 16px 80px 0px rgba(0,0,0,0.04)',
    '0px 19px 68px -17px rgba(0,0,0,0.08),0px 37px 76px 0px rgba(0,0,0,0.04),0px 17px 84px 0px rgba(0,0,0,0.04)',
    '0px 20px 72px -18px rgba(0,0,0,0.08),0px 39px 80px 0px rgba(0,0,0,0.04),0px 18px 88px 0px rgba(0,0,0,0.04)',
    '0px 20px 40px rgba(0,0,0,0.15)', // Ombre moderne pour les modaux
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
          },
        },
        outlined: {
          borderWidth: 2,
          '&:hover': {
            borderWidth: 2,
            backgroundColor: 'rgba(103, 126, 234, 0.04)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s ease',
            '&:hover': {
              '& fieldset': {
                borderWidth: 2,
                borderColor: 'rgba(103, 126, 234, 0.5)',
              },
            },
            '&.Mui-focused': {
              '& fieldset': {
                borderWidth: 2,
                borderColor: '#667eea',
                boxShadow: '0 0 0 3px rgba(103, 126, 234, 0.1)',
              },
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        },
        elevation2: {
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        },
        elevation3: {
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
        colorPrimary: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

export default modernTheme;
