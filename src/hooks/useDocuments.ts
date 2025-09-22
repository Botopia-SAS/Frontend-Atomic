import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { chatAPI } from '@/lib/api';

export const useDocuments = (chatId: string) => {
  const queryClient = useQueryClient();

  const documentsQuery = useQuery({
    queryKey: ['documents', chatId],
    queryFn: () => {
      console.log('📋 HOOK: useDocuments - Cargando documentos para chatId:', chatId);
      return chatAPI.getChatDocuments(chatId);
    },
    enabled: !!chatId,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Efecto para logs cuando cambia el estado de la query
  useEffect(() => {
    if (documentsQuery.isSuccess && documentsQuery.data) {
      console.log('✅ HOOK: Documentos cargados exitosamente');
      console.log('📋 HOOK: Documentos recibidos:', documentsQuery.data);
      console.log('📊 HOOK: Cantidad de documentos:', documentsQuery.data?.data?.length || 0);
    }

    if (documentsQuery.isError) {
      console.error('❌ HOOK: Error al cargar documentos');
      console.error('❌ HOOK: Error detallado:', documentsQuery.error);
    }
  }, [documentsQuery.isSuccess, documentsQuery.isError, documentsQuery.data, documentsQuery.error]);

  const addDocumentMutation = useMutation({
    mutationFn: (documentData: {
      conversation_id: string;
      url: string;
      description: string;
    }) => {
      console.log('🔄 HOOK: useDocuments - Iniciando mutación addDocument');
      console.log('📤 HOOK: Datos enviados a chatAPI.addDocument:', documentData);
      return chatAPI.addDocument(documentData);
    },
    onSuccess: (data, variables) => {
      console.log('✅ HOOK: addDocument exitoso');
      console.log('📥 HOOK: Respuesta del servidor:', data);
      console.log('📋 HOOK: Variables enviadas:', variables);
      console.log('🔄 HOOK: Invalidando queries de documentos para chatId:', chatId);
      queryClient.invalidateQueries({ queryKey: ['documents', chatId] });
    },
    onError: (error, variables) => {
      console.error('❌ HOOK: Error en addDocument');
      console.error('❌ HOOK: Error detallado:', error);
      console.error('❌ HOOK: Variables que causaron el error:', variables);
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: chatAPI.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', chatId] });
    },
  });

  const documents = documentsQuery.data?.data || [];

  // Log del estado actual (solo cuando hay cambios significativos)
  useEffect(() => {
    console.log('📊 HOOK: useDocuments - Estado actual:', {
      chatId,
      documentCount: documents.length,
      isLoading: documentsQuery.isLoading,
      isAdding: addDocumentMutation.isPending,
      hasError: !!documentsQuery.error,
      documents: documents.map((doc: { id?: string; url?: string; context?: string }) => ({
        id: doc?.id || 'unknown',
        url: doc?.url || 'unknown',
        context: doc?.context || 'sin contexto'
      }))
    });
  }, [chatId, documents.length, documentsQuery.isLoading, addDocumentMutation.isPending, documentsQuery.error]);

  return {
    documents,
    isLoading: documentsQuery.isLoading,
    error: documentsQuery.error,
    addDocument: addDocumentMutation.mutate,
    deleteDocument: deleteDocumentMutation.mutate,
    isAdding: addDocumentMutation.isPending,
  };
};