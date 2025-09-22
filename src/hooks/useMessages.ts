import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { chatAPI } from '@/lib/api';
import { useSocket } from './useSocket';
import { Message } from '@/lib/types';

export const useMessages = (chatId: string) => {
  const queryClient = useQueryClient();
  const { onNewMessage, onMessageDeleted, joinChat } = useSocket();

  const messagesQuery = useQuery({
    queryKey: ['messages', chatId],
    queryFn: async () => {
      console.log('🔥 FETCHING MESSAGES FOR CHAT:', chatId);
      const response = await chatAPI.getMessages(chatId);
      console.log('🔥 RAW RESPONSE FROM BACKEND:', response);
      console.log('🔥 MESSAGES DATA:', response?.data);
      if (response?.data) {
        response.data.forEach((msg: Message, index: number) => {
          console.log(`🔥 MESSAGE ${index + 1}:`, {
            id: msg.id,
            role: msg.role,
            content: msg.content.substring(0, 100) + '...',
            metadata: msg.metadata,
            full_message: msg
          });
        });
      }
      return response;
    },
    enabled: !!chatId,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const createMessageMutation = useMutation({
    mutationFn: chatAPI.createMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: chatAPI.deleteMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', chatId] });
    },
  });

  // Setup WebSocket listeners
  useEffect(() => {
    if (!chatId) return;

    joinChat(chatId);

    const handleNewMessage = (message: Message) => {
      console.log('\n🔥🔥🔥 NUEVO MENSAJE DEL BACKEND 🔥🔥🔥');
      console.log('📝 CONTENIDO:', message.content);
      console.log('🗂️ METADATA COMPLETA:', JSON.stringify(message.metadata, null, 2));

      const metadata = message.metadata as any;
      const chatApiResponse = metadata?.chatApiResponse || metadata;

      if (metadata) {
        console.log('📊 RESPONSE TYPE:', metadata.response_type);
        console.log('🔧 ESTRUCTURA CHATAGPIRESPONSE:', !!metadata.chatApiResponse);
        console.log('💻 CÓDIGO EN generate_code:', chatApiResponse?.generate_code ? 'SÍ' : 'NO');
        console.log('🎨 CÓDIGO EN generated_code:', chatApiResponse?.generated_code ? 'SÍ' : 'NO');

        // Buscar código en las ubicaciones correctas
        const code = chatApiResponse?.generate_code || chatApiResponse?.generated_code;
        if (code) {
          console.log('🔍 CÓDIGO ENCONTRADO:', code.substring(0, 100) + '...');
        }

        console.log('📚 CITATIONS:', chatApiResponse?.citations ? chatApiResponse.citations.length : 0);
        console.log('🧠 AI EXPLANATION:', chatApiResponse?.ai_explanation ? 'SÍ' : 'NO');
        console.log('🔬 PANDAS EXPLANATION:', chatApiResponse?.pandasai_explanation ? 'SÍ' : 'NO');
      }
      console.log('🔥🔥🔥 FIN MENSAJE DEL BACKEND 🔥🔥🔥\n');

      if (message.chat_id === chatId) {
        queryClient.setQueryData(['messages', chatId], (old: { data?: Message[] } | undefined) => {
          if (!old) return old;
          const existingMessage = old.data?.find((msg: Message) => msg.id === message.id);
          if (existingMessage) return old;

          return {
            ...old,
            data: [...(old.data || []), message]
          };
        });
      }
    };

    const handleMessageDeleted = (messageId: string) => {
      queryClient.setQueryData(['messages', chatId], (old: { data?: Message[] } | undefined) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data?.filter((msg: Message) => msg.id !== messageId) || []
        };
      });
    };

    onNewMessage(handleNewMessage);
    onMessageDeleted(handleMessageDeleted);

  }, [chatId, joinChat, onNewMessage, onMessageDeleted, queryClient]);

  const hasUserMessage = (messagesQuery.data?.data || []).some((msg: Message) => msg.role === 'user');

  return {
    messages: messagesQuery.data?.data || [],
    isLoading: messagesQuery.isLoading,
    error: messagesQuery.error,
    sendMessage: createMessageMutation.mutate,
    deleteMessage: deleteMessageMutation.mutate,
    isSending: createMessageMutation.isPending,
    hasUserMessage,
  };
};