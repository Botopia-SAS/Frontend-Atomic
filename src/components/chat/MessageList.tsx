'use client';

import { useMessages } from '@/hooks/useMessages';
import { Message } from '@/lib/types';
import { useEffect, useRef } from 'react';
import ChatMessageWithDropdowns from './ChatMessageWithDropdowns';

interface MessageListProps {
  chatId: string;
}

export default function MessageList({ chatId }: MessageListProps) {
  const { messages, isLoading } = useMessages(chatId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 🚨 LOG PARA VER TODOS LOS MENSAJES QUE LLEGAN
  console.log('=== TODOS LOS MENSAJES ===');
  console.log('Total mensajes:', messages.length);
  messages.forEach((msg, index) => {
    console.log(`Mensaje ${index + 1}:`, {
      id: msg.id,
      role: msg.role,
      content: msg.content.substring(0, 100) + '...',
      metadata: msg.metadata,
      hasMetadata: !!msg.metadata && Object.keys(msg.metadata).length > 0
    });
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-500">Cargando mensajes...</div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Comienza una conversación</h3>
          <p className="text-gray-500 text-sm">
            Escribe un mensaje para iniciar tu conversación con el asistente
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {messages.map((message: Message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div className={`flex max-w-[80%] ${
              message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}>
              {/* Avatar */}
              <div className={`flex-shrink-0 ${
                message.role === 'user' ? 'ml-3' : 'mr-3'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  message.role === 'user'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {message.role === 'user' ? 'U' : 'AI'}
                </div>
              </div>

              {/* Message content */}
              <div className="flex-1">
                {message.role === 'assistant' ? (
                  <ChatMessageWithDropdowns message={message} />
                ) : (
                  <div
                    className={`px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-gray-900 text-white'
                        : message.role === 'system'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-blue-50 text-blue-800 border border-blue-200'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {message.content}
                    </div>
                  </div>
                )}

                {/* Timestamp and metadata */}
                <div className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-right' : 'text-left'
                } text-gray-500`}>
                  {new Date(message.created_at).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  {message.tool_name && (
                    <span className="ml-2">• {message.tool_name}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}