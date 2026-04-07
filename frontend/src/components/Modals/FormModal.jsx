import React from 'react';
import ModernModal from '../ModernModal';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { Save } from 'lucide-react';

const FormModal = ({
  open,
  onClose,
  title,
  children,
  onSubmit,
  submitText = 'Enregistrer',
  maxWidth = '2xl',
  icon,
  status,
  loading = false
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      const formData = new FormData(e.currentTarget);
      const data = Object.fromEntries(formData.entries());
      
      // If the form has native fields, pass data, otherwise just call original onSubmit
      if (Object.keys(data).length > 0) {
        onSubmit(data);
      } else {
        onSubmit();
      }
    }
  };

  const actions = (
    <>
      <Button
        onClick={onClose}
        variant="outline"
        disabled={loading}
        className="font-black uppercase tracking-widest text-[10px] rounded-xl"
      >
        Annuler
      </Button>
      {onSubmit && (
        <Button
          onClick={() => {
            // Trigger form submission manually if needed, 
            // but we'll use type="submit" in the form
          }}
          type="submit"
          form="modal-form"
          variant="fleet"
          disabled={loading}
          className="font-black uppercase tracking-widest text-[10px] rounded-[2rem]"
        >
          {loading ? 'Traitement...' : submitText}
          {!loading && <Save size={14} className="ml-2" />}
        </Button>
      )}
    </>
  );

  return (
    <ModernModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      icon={icon}
      status={status}
      actions={actions}
    >
      <form id="modal-form" onSubmit={handleSubmit} className="space-y-6">
        {children}
      </form>
    </ModernModal>
  );
};

export default FormModal;
