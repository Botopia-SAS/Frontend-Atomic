'use client';

import { ReactNode } from 'react';
import Modal from './Modal';

interface WarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  icon?: ReactNode;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  type?: 'warning' | 'error' | 'info';
}

export default function WarningModal({
  isOpen,
  onClose,
  title,
  message,
  icon,
  primaryButtonText = 'Entendido',
  secondaryButtonText,
  onPrimaryAction,
  onSecondaryAction,
  type = 'warning',
}: WarningModalProps) {
  const handlePrimaryAction = () => {
    onPrimaryAction?.();
    onClose();
  };

  const handleSecondaryAction = () => {
    onSecondaryAction?.();
    onClose();
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'error':
        return {
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          primaryButton: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
        };
      case 'info':
        return {
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          primaryButton: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
        };
      default:
        return {
          iconBg: 'bg-amber-100',
          iconColor: 'text-amber-600',
          primaryButton: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
        };
    }
  };

  const styles = getTypeStyles();

  const defaultIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {type === 'error' ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      ) : type === 'info' ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      )}
    </svg>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          <div className={`flex-shrink-0 w-12 h-12 ${styles.iconBg} rounded-full flex items-center justify-center`}>
            <div className={styles.iconColor}>
              {icon || defaultIcon}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {title}
            </h3>
            <div className="text-sm text-gray-600 leading-relaxed">
              {message}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-8">
          {secondaryButtonText && (
            <button
              onClick={handleSecondaryAction}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
            >
              {secondaryButtonText}
            </button>
          )}
          <button
            onClick={handlePrimaryAction}
            className={`px-6 py-2 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${styles.primaryButton}`}
          >
            {primaryButtonText}
          </button>
        </div>
      </div>
    </Modal>
  );
}