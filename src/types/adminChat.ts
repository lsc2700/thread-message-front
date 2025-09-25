export interface AdminChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'USER' | 'ADMIN' | 'GROUP_ADMIN' | 'MASTER' | 'AI';
  content: string;
  timestamp: Date;
  isRead: boolean;
}

export interface AdminChatRoom {
  id: string;
  participants: {
    id: string;
    name: string;
    role: 'USER' | 'ADMIN' | 'GROUP_ADMIN' | 'MASTER' | 'AI';
  }[];
  lastMessage?: AdminChatMessage;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminChatState {
  isOpen: boolean;
  currentRoomId?: string;
  rooms: AdminChatRoom[];
  messages: Record<string, AdminChatMessage[]>;
  isLoading: boolean;
  error?: string;
} 