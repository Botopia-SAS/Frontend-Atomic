import { io, Socket } from 'socket.io-client';
import { Message, Chat } from './types';

class SocketManager {
  private socket: Socket | null = null;
  private chatId: string | null = null;

  connect() {
    if (this.socket?.connected) return this.socket;

    this.socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000', {
      path: '/api/socket',
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return this.socket;
  }

  joinChat(chatId: string) {
    if (!this.socket) return;

    // Salir del chat anterior
    if (this.chatId) {
      this.socket.emit('leave-chat', this.chatId);
    }

    // Unirse al nuevo chat
    this.socket.emit('join-chat', chatId);
    this.chatId = chatId;
    console.log('Joined chat:', chatId);
  }

  leaveChat() {
    if (!this.socket || !this.chatId) return;

    this.socket.emit('leave-chat', this.chatId);
    this.chatId = null;
  }

  onNewMessage(callback: (message: Message) => void) {
    this.socket?.on('new-message', callback);
  }

  onMessageDeleted(callback: (messageId: string) => void) {
    this.socket?.on('message-deleted', callback);
  }

  onNewChat(callback: (chat: Chat) => void) {
    this.socket?.on('new-chat', callback);
  }

  onChatUpdated(callback: (chat: Chat) => void) {
    this.socket?.on('chat-updated', callback);
  }

  disconnect() {
    this.leaveChat();
    this.socket?.disconnect();
    this.socket = null;
  }

  getSocket() {
    return this.socket;
  }
}

export const socketManager = new SocketManager();