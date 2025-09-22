'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ChatList from '@/components/chat/ChatList';
import DocumentUpload from '@/components/chat/DocumentUpload';
import DocumentList from '@/components/chat/DocumentList';
import MessageList from '@/components/chat/MessageList';
import MessageInput from '@/components/chat/MessageInput';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function Home() {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen bg-gray-50">
        {/* Columna izquierda */}
        <div className="w-80 border-r border-gray-200 flex flex-col">
          {/* Sección de chats */}
          <div className="flex-1">
            <ChatList
              onSelectChat={setSelectedChatId}
              selectedChatId={selectedChatId || undefined}
            />
          </div>

          {/* Sección de documentos y subida de archivos */}
          {selectedChatId && (
            <>
              <DocumentList chatId={selectedChatId} />
              <DocumentUpload chatId={selectedChatId} />
            </>
          )}
        </div>

        {/* Área principal del chat */}
        <div className="flex-1 flex flex-col">
          {selectedChatId ? (
            <>
              {/* Header del chat */}
              <div className="p-4 border-b border-gray-200 bg-white">
                <h1 className="text-lg font-semibold text-gray-900">Chat</h1>
              </div>

              {/* Lista de mensajes */}
              <MessageList chatId={selectedChatId} />

              {/* Input para mensajes */}
              <MessageInput chatId={selectedChatId} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Selecciona una conversación
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed">
                  Elige una conversación de la lista lateral o crea una nueva para comenzar a interactuar con el asistente
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </QueryClientProvider>
  );
}