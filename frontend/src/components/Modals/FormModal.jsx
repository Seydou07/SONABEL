// components/Modals/FormModal.jsx
import React from 'react';
import ReactDOM from 'react-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Box,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const FormModal = ({
  open,
  onClose,
  title,
  children,
  onSubmit,
  submitText = 'Enregistrer',
  maxWidth = 'sm',
  fullWidth = true
}) => {
  if (!open) return null;

  return ReactDOM.createPortal(
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      sx={{
        '& .MuiDialog-container': {
          marginLeft: { sm: 'var(--sidebar-width, 260px)', xs: 0 },
          width: { sm: 'calc(100% - var(--sidebar-width, 260px))', xs: '100%' },
          transition: 'all 0.2s ease-in-out',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }
      }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          margin: 2,
          maxHeight: 'calc(100% - 64px)',
          width: '100%'
        }
      }}
    >
      <DialogTitle sx={{
        m: 0,
        p: 2.5,
        bgcolor: '#006400',
        borderBottom: '1px solid #005000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 600, color: '#fff' }}>
          {title}
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: '#fff',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' }
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <form onSubmit={(e) => {
        e.preventDefault();
        if (onSubmit) {
          const formData = new FormData(e.currentTarget);
          const data = Object.fromEntries(formData.entries());

          console.log('--- FORMMODAL SUBMISSION ---');
          console.log('Title:', title);
          console.log('Captured Data:', data);
          console.log('----------------------------');

          // Si le formulaire contient des champs natifs, on passe les données
          // Sinon (cas des composants React contrôlés), on appelle sans args
          if (Object.keys(data).length > 0) {
            onSubmit(data);
          } else {
            onSubmit();
          }
        }
      }}>
        <DialogContent sx={{ p: 3 }}>
          {children}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 0, gap: 2 }}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              borderColor: '#e2e8f0',
              color: '#64748b',
              '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' }
            }}
          >
            Annuler
          </Button>
          {onSubmit && (
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: '#006400',
                '&:hover': { bgcolor: '#005000' }
              }}
            >
              {submitText}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>,
    document.getElementById('modal-root')
  );
};

export default FormModal;