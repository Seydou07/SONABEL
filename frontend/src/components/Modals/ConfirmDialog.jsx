import React from 'react';
import ModernModal from '../ModernModal';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  open,
  title = 'Confirmation',
  message = 'Voulez-vous confirmer cette action ?',
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  onConfirm,
  onCancel,
  variant = 'danger' // 'danger', 'info', 'warning'
}) => {
  const icon = AlertTriangle;

  const actions = (
    <>
      <Button
        onClick={onCancel}
        variant="outline"
        className="font-medium text-sm rounded-lg"
      >
        {cancelText}
      </Button>
      <Button
        onClick={onConfirm}
        variant={variant === 'danger' ? 'destructive' : 'fleet'}
        className="font-medium text-sm rounded-lg"
      >
        {confirmText}
      </Button>
    </>
  );

  return (
    <ModernModal
      open={open}
      onClose={onCancel}
      title={title}
      icon={icon}
      status={variant}
      maxWidth="md"
      actions={actions}
    >
      <div className="py-4">
        <p className="text-slate-600 font-bold text-sm">
          {message}
        </p>
      </div>
    </ModernModal>
  );
};

export default ConfirmDialog;
