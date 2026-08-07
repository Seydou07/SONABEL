import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from './ui/Button';
import { cn } from '../utils/cn';
import { X } from 'lucide-react';

const ModernModal = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = '2xl', // Using Tailwind max-w classes: md, lg, xl, 2xl, etc.
  status, // Optional status for the badge
  icon,
  showClose = true,
  className,
  ...props
}) => {
  if (!open) return null;

  const maxWidthClass = {
    'sm': 'max-w-sm',
    'md': 'max-w-md',
    'lg': 'max-w-lg',
    'xl': 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    'full': 'max-w-full',
  }[maxWidth] || maxWidth;

  return (
    <Dialog.Root open={open} onOpenChange={(val) => !val && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/50 z-[99999]" />
        <Dialog.Content 
          className={cn(
            "fixed top-1/2 left-[calc((100vw+var(--sidebar-width,0px))/2)] transform -translate-x-1/2 -translate-y-1/2",
            "max-h-[90vh] w-[95vw] lg:w-full bg-white dark:bg-slate-950 rounded-xl shadow-xl overflow-hidden z-[100000] flex flex-col border border-slate-200 dark:border-slate-800 outline-none",
            maxWidthClass,
            className
          )}
        >
          {/* Header */}
          <div className="bg-fleet h-12 px-6 text-white flex justify-between items-center shrink-0">
            <Dialog.Title className="text-sm font-semibold">
              {title}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              {title} details and actions
            </Dialog.Description>
            
            <div className="flex items-center gap-3">
              {status && (
                <span className="text-sm font-medium text-white/85">
                  {status}
                </span>
              )}
              {showClose && (
                <button 
                  onClick={onClose}
                  className="p-1 hover:bg-white/15 rounded-md transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 space-y-6 overflow-y-auto no-scrollbar relative flex-1">
            {children}
          </div>

          {/* Footer / Actions */}
          <div className="h-14 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-6 shrink-0 bg-slate-50/60 dark:bg-slate-900 gap-3">
            {actions ? actions : (
              <Button 
                onClick={onClose} 
                variant="outline"
                className="text-sm font-medium rounded-lg"
              >
                Fermer
              </Button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ModernModal;
