export interface UserInquiryMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'admin';
  content: string;
  timestamp: Date;
  isRead: boolean;
}

export interface UserInquiryChat {
  id: string;
  userId: string;
  adminId?: string;
  messages: UserInquiryMessage[];
  status: 'waiting' | 'active' | 'closed';
  createdAt: Date;
  updatedAt: Date;
  lastMessageAt?: Date;
}

export interface UserChatState {
  isOpen: boolean;
  currentChatId?: string;
  chats: UserInquiryChat[];
  isLoading: boolean;
  error?: string;
}
