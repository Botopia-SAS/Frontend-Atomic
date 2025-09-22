'use client';

import { useState, useRef, useEffect } from 'react';
import { useMessages } from '@/hooks/useMessages';
import { useDocuments } from '@/hooks/useDocuments';
import Button from '@/components/ui/Button';
import WarningModal from '@/components/ui/WarningModal';

interface MessageInputProps {
  chatId: string;
}

export default function MessageInput({ chatId }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [showDocumentWarning, setShowDocumentWarning] = useState(false);
  const [showQueryLimitWarning, setShowQueryLimitWarning] = useState(false);
  const { sendMessage, isSending, hasUserMessage } = useMessages(chatId);
  const { documents } = useDocuments(chatId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending) return;

    // Verificar si ya existe una consulta del usuario
    if (hasUserMessage) {
      setShowQueryLimitWarning(true);
      return;
    }

    // Verificar si hay documentos cargados
    if (documents.length === 0) {
      setShowDocumentWarning(true);
      return;
    }

    sendMessage(
      {
        chat_id: chatId,
        role: 'user',
        content: message.trim(),
      },
      {
        onSuccess: () => {
          setMessage('');
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const isDisabled = isSending || hasUserMessage || documents.length === 0;

  return (
    <>
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form onSubmit={handleSubmit} className="flex items-end gap-3">
            <div className="flex-1">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    hasUserMessage
                      ? "Solo puedes enviar una consulta por chat"
                      : documents.length === 0
                      ? "Primero debes subir documentos para usar el chat"
                      : "Escribe tu mensaje..."
                  }
                  className={`w-full p-4 pr-12 bg-gray-50 border rounded-2xl focus:outline-none resize-none min-h-[52px] max-h-32 text-sm transition-all ${
                    isDisabled
                      ? 'border-gray-200 text-gray-400 cursor-not-allowed bg-gray-100'
                      : 'border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-transparent'
                  }`}
                  disabled={isDisabled}
                  rows={1}
                />
                <button
                  type="submit"
                  disabled={isDisabled || !message.trim()}
                  className={`absolute right-2 bottom-2 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                    message.trim() && !isDisabled
                      ? 'bg-gray-900 text-white hover:bg-gray-800'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isSending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </form>
          <div className="text-xs text-gray-400 mt-2 text-center">
            {hasUserMessage
              ? "Este chat ya tiene una consulta activa"
              : documents.length === 0
              ? "Sube documentos en la barra lateral para comenzar"
              : "Presiona Enter para enviar • Shift+Enter para nueva línea"}
          </div>
        </div>
      </div>

      {/* Modal de advertencia por falta de documentos */}
      <WarningModal
        isOpen={showDocumentWarning}
        onClose={() => setShowDocumentWarning(false)}
        title="Documentos requeridos"
        message="Para usar el chat, primero debes subir al menos un documento. Los documentos proporcionan el contexto necesario para que el asistente pueda ayudarte de manera efectiva."
        type="warning"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        }
        primaryButtonText="Entendido"
      />

      {/* Modal de advertencia por límite de consultas */}
      <WarningModal
        isOpen={showQueryLimitWarning}
        onClose={() => setShowQueryLimitWarning(false)}
        title="Límite de consultas alcanzado"
        message="Este chat ya tiene una consulta activa. Para hacer una nueva pregunta, crea un nuevo chat desde la barra lateral."
        type="info"
        icon={
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        }
        primaryButtonText="Entendido"
      />
    </>
  );
}