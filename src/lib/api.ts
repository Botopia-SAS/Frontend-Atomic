import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejo de errores
api.interceptors.response.use(
  (response) => {
    console.log('API Success:', {
      url: response.config?.url,
      method: response.config?.method,
      status: response.status,
      data: response.data
    });
    return response.data;
  },
  (error) => {
    console.error('API Error Full:', error);
    console.error('Error config:', error.config);
    console.error('Error response:', error.response);
    console.error('Error request:', error.request);

    const errorDetails = {
      url: error.config?.url || 'Unknown URL',
      method: error.config?.method || 'Unknown method',
      status: error.response?.status || 'No status',
      statusText: error.response?.statusText || 'No status text',
      data: error.response?.data || 'No data',
      message: error.message || 'No message',
      code: error.code || 'No error code'
    };

    console.error('Parsed Error details:', errorDetails);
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
  getChatDocuments: (chatId: string) =>
    api.get(`/chats/${chatId}/documents`),
  addDocument: (data: {
    chat_id: string;
    url: string;
    row_titles?: number;
    columns_explication?: Record<string, unknown>;
    context?: string;
  }) => api.post('/documents', data),
  deleteDocument: (id: string) =>
    api.delete(`/documents/${id}`),
};