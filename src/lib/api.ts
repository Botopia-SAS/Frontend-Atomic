import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para requests
api.interceptors.request.use(
  (config) => {
    console.log('🌐 API REQUEST: Enviando petición');
    console.log('📤 API REQUEST: Detalles:', {
      url: config.url,
      method: config.method?.toUpperCase(),
      baseURL: config.baseURL,
      data: config.data,
      params: config.params,
      headers: config.headers
    });
    return config;
  },
  (error) => {
    console.error('❌ API REQUEST: Error en configuración de request:', error);
    return Promise.reject(error);
  }
);

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => {
    console.log('✅ API RESPONSE: Respuesta exitosa');
    console.log('📥 API RESPONSE: Detalles:', {
      url: response.config?.url,
      method: response.config?.method?.toUpperCase(),
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data: response.data
    });
    return response.data;
  },
  (error) => {
    console.error('❌ API ERROR: Error en respuesta');
    console.error('❌ API ERROR: Error completo:', error);

    if (error.config) {
      console.error('❌ API ERROR: Configuración de la request:', {
        url: error.config.url,
        method: error.config.method?.toUpperCase(),
        baseURL: error.config.baseURL,
        data: error.config.data,
        headers: error.config.headers
      });
    }

    if (error.response) {
      console.error('❌ API ERROR: Respuesta del servidor:', {
        status: error.response.status,
        statusText: error.response.statusText,
        headers: error.response.headers,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('❌ API ERROR: Request enviado pero sin respuesta:', error.request);
    }

    const errorDetails = {
      url: error.config?.url || 'Unknown URL',
      method: error.config?.method || 'Unknown method',
      status: error.response?.status || 'No status',
      statusText: error.response?.statusText || 'No status text',
      data: error.response?.data || 'No data',
      message: error.message || 'No message',
      code: error.code || 'No error code'
    };

    console.error('❌ API ERROR: Resumen del error:', errorDetails);
    throw error;
  }
);

// Funciones de API
export const chatAPI = {
  // Chats
  getChats: () => api.get('/chats'),
  getChat: (id: string) => api.get(`/chats/${id}`),
  createChat: (data: { title: string; metadata?: Record<string, unknown> }) =>
    api.post('/chats', data),
  updateChat: (id: string, data: Record<string, unknown>) =>
    api.put(`/chats/${id}`, data),
  deleteChat: (id: string) =>
    api.delete(`/chats/${id}`),

  // Messages
  getMessages: (chatId: string, limit?: number) =>
    api.get(`/chats/${chatId}/messages${limit ? `?limit=${limit}` : ''}`),
  createMessage: (data: {
    chat_id: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    tool_name?: string;
    metadata?: Record<string, unknown>;
    tokens?: number;
  }) => api.post('/messages', data),
  deleteMessage: (id: string) =>
    api.delete(`/messages/${id}`),

  // Documents
  getChatDocuments: (chatId: string) => {
    console.log('📋 API DOCUMENTS: Obteniendo documentos del chat:', chatId);
    return api.get(`/chats/${chatId}/documents`);
  },
  addDocument: (data: {
    conversation_id: string;
    url: string;
    description: string;
  }) => {
    console.log('📄 API DOCUMENTS: Agregando documento');
    console.log('📄 API DOCUMENTS: Datos del documento:', data);
    console.log('📄 API DOCUMENTS: Endpoint: POST /documents');
    return api.post('/documents', data);
  },
  deleteDocument: (id: string) => {
    console.log('🗑️ API DOCUMENTS: Eliminando documento:', id);
    return api.delete(`/documents/${id}`);
  },
};