import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { cn } from '../utils/cn';
import { X, Info } from 'lucide-react';

const ModernModal = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = '2xl', // Using Tailwind max-w classes: md, lg, xl, 2xl, etc.
  status, // Optional status for the badge
  statusVariant = 'fleet',
  icon: Icon = Info,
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
        <Dialog.Overlay className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-[99999]" />
        <Dialog.Content 
          className={cn(
            "fixed top-1/2 left-[calc(50%+144px)] transform -translate-x-1/2 -translate-y-1/2",
            "w-[90%] md:w-full bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden z-[100000] flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-800",
            maxWidthClass,
            className
          )}
        >
          {/* Header */}
          <div className="bg-fleet h-14 px-8 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 rounded-xl hidden">
                <Icon size={24} className="text-white" />
              </div>
              <div>
                <Dialog.Title className="text-[11px] font-black uppercase tracking-[0.25em]">
                  {title}
                </Dialog.Title>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {status && (
                <Badge variant={statusVariant} className="bg-white/10 text-white border-white/20 font-black uppercase text-[10px]">
                  {status}
                </Badge>
              )}
              {showClose && (
                <button 
                  onClick={onClose}
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="p-6 space-y-6 overflow-y-auto no-scrollbar relative flex-1">
            {children}
          </div>

          {/* Footer / Actions */}
          <div className="h-16 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end px-8 shrink-0 bg-white dark:bg-slate-950 gap-3 rounded-b-[2.5rem]">
            {actions ? actions : (
              <Button 
                onClick={onClose} 
                variant="outline"
                className="font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-slate-50"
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
