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
    queryFn: () => chatAPI.getMessages(chatId),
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

  return {
    messages: messagesQuery.data?.data || [],
    isLoading: messagesQuery.isLoading,
    error: messagesQuery.error,
    sendMessage: createMessageMutation.mutate,
    deleteMessage: deleteMessageMutation.mutate,
    isSending: createMessageMutation.isPending,
  };
};