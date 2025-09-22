'use client';

import { useState, useMemo } from 'react';
import { useChats } from '@/hooks/useChats';
import { Chat } from '@/lib/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';

interface ChatListProps {
  onSelectChat: (chatId: string) => void;
  selectedChatId?: string;
}

export default function ChatList({ onSelectChat, selectedChatId }: ChatListProps) {
  const { chats, createChat, isLoading, isCreating, error } = useChats();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar chats por búsqueda
  const filteredChats = useMemo(() => {
    if (!searchTerm.trim()) return chats;
    return chats.filter((chat: Chat) =>
      chat.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [chats, searchTerm]);

  const handleCreateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatTitle.trim()) return;

    createChat(
      { title: newChatTitle.trim() },
      {
        onSuccess: (data) => {
          setNewChatTitle('');
          setIsCreateModalOpen(false);
          // Seleccionar automáticamente el chat recién creado
          if (data?.data?.id) {
            onSelectChat(data.data.id);
          }
        },
      }
    );
  };

  const openCreateModal = () => {
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setNewChatTitle('');
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-500">Cargando chats...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-red-500 mb-2">Error al cargar chats</div>
          <div className="text-sm text-gray-500">
            {error.message || 'Error de conexión con el servidor'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="h-full flex flex-col bg-gray-50">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-semibold text-gray-900">Conversaciones</h1>
            <button
              onClick={openCreateModal}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>

          {/* Barra de búsqueda */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Buscar conversaciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder-gray-500"
            />
          </div>
        </div>

        {/* Lista de chats */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.length === 0 && !isLoading ? (
            <div className="p-6 text-center">
              <div className="text-gray-400 mb-2">
                <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm">
                {searchTerm ? 'No se encontraron conversaciones' : 'Aún no tienes conversaciones'}
              </p>
              {!searchTerm && (
                <p className="text-gray-400 text-xs mt-1">
                  Crea una nueva para comenzar
                </p>
              )}
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {filteredChats.map((chat: Chat) => (
                <button
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full text-left p-3 rounded-lg transition-all duration-200 group ${
                    selectedChatId === chat.id
                      ? 'bg-gray-900 text-white shadow-sm'
                      : 'bg-white hover:bg-gray-50 border border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <div className={`font-medium truncate text-sm ${
                        selectedChatId === chat.id ? 'text-white' : 'text-gray-900'
                      }`}>
                        {chat.title}
                      </div>
                      <div className={`text-xs mt-1 ${
                        selectedChatId === chat.id ? 'text-gray-300' : 'text-gray-500'
                      }`}>
                        {new Date(chat.created_at).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short'
                        })}
                      </div>
                    </div>
                    <div className={`opacity-0 group-hover:opacity-100 transition-opacity ${
                      selectedChatId === chat.id ? 'opacity-100' : ''
                    }`}>
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear chat */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        title="Crear nuevo chat"
        size="md"
      >
        <form onSubmit={handleCreateChat} className="space-y-4">
          <Input
            label="Nombre del chat"
            value={newChatTitle}
            onChange={(e) => setNewChatTitle(e.target.value)}
            placeholder="Escribe el nombre del chat..."
            autoFocus
          />

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={closeCreateModal}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={isCreating}
              disabled={!newChatTitle.trim()}
            >
              Crear Chat
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}