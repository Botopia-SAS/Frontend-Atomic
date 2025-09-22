import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatAPI } from '@/lib/api';

export const useDocuments = (chatId: string) => {
  const queryClient = useQueryClient();

  const documentsQuery = useQuery({
    queryKey: ['documents', chatId],
    queryFn: () => chatAPI.getChatDocuments(chatId),
    enabled: !!chatId,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const addDocumentMutation = useMutation({
    mutationFn: chatAPI.addDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', chatId] });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: chatAPI.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', chatId] });
    },
  });

  return {
    documents: documentsQuery.data?.data || [],
    isLoading: documentsQuery.isLoading,
    error: documentsQuery.error,
    addDocument: addDocumentMutation.mutate,
    deleteDocument: deleteDocumentMutation.mutate,
    isAdding: addDocumentMutation.isPending,
  };
};