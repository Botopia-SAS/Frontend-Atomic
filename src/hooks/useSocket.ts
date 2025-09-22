import { useEffect, useCallback } from 'react';
import { socketManager } from '@/lib/socket';
import { Message, Chat } from '@/lib/types';

export const useSocket = () => {
  useEffect(() => {
    socketManager.connect();

    return () => {
      socketManager.disconnect();
    };
  }, []);

  const joinChat = useCallback((chatId: string) => {
    socketManager.joinChat(chatId);
  }, []);

  const leaveChat = useCallback(() => {
    socketManager.leaveChat();
  }, []);

  const onNewMessage = useCallback((callback: (message: Message) => void) => {
    socketManager.onNewMessage(callback);
  }, []);

  const onMessageDeleted = useCallback((callback: (messageId: string) => void) => {
    socketManager.onMessageDeleted(callback);
  }, []);

  const onNewChat = useCallback((callback: (chat: Chat) => void) => {
    socketManager.onNewChat(callback);
  }, []);

  const onChatUpdated = useCallback((callback: (chat: Chat) => void) => {
    socketManager.onChatUpdated(callback);
  }, []);

  return {
    joinChat,
    leaveChat,
    onNewMessage,
    onMessageDeleted,
    onNewChat,
    onChatUpdated,
  };
};