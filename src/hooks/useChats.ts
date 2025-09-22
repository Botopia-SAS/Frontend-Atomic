import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatAPI } from '@/lib/api';

export const useChats = () => {
  const queryClient = useQueryClient();

  const chatsQuery = useQuery({
    queryKey: ['chats'],
    queryFn: chatAPI.getChats,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const createChatMutation = useMutation({
    mutationFn: chatAPI.createChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });

  const updateChatMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      chatAPI.updateChat(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });

  const deleteChatMutation = useMutation({
    mutationFn: chatAPI.deleteChat,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });

  return {
    chats: chatsQuery.data?.data || [],
    isLoading: chatsQuery.isLoading,
    error: chatsQuery.error,
    createChat: createChatMutation.mutate,
    updateChat: updateChatMutation.mutate,
    deleteChat: deleteChatMutation.mutate,
    isCreating: createChatMutation.isPending,
  };
};

export const useChat = (id: string) => {
  return useQuery({
    queryKey: ['chat', id],
    queryFn: () => chatAPI.getChat(id),
    enabled: !!id,
    retry: 1,
  });
};