export enum ChatRoomCreatedBy {
  USER = 'USER',
  ADMIN = 'ADMIN',
  GROUP_ADMIN = 'GROUP_ADMIN',
  MASTER = 'MASTER',
  AI = 'AI'
}

export enum ChatRoomStatus {
  OPEN = 'OPEN',
  CLOSE = 'CLOSE'
}

export interface CreateChatRoomRequest {
  storeId: number
  createdBy: ChatRoomCreatedBy
  aiOnly: boolean
}

export interface ChatRoomItem {
  chatRoomId: string
  roomName: string
  preview: string
  lastMessageAt: string
  unreadCount: number
  status: ChatRoomStatus
  aiOnly: boolean
}

export interface UpdatedChatRoom extends ChatRoomItem {
  participantIds: number[]
  senderId: number
  storeId: number
  senderType: ChatRoomCreatedBy
  aiPending: boolean
}

export interface ChatMessage {
  id?: string
  chatRoomId: string
  senderType: ChatRoomCreatedBy
  senderId: number
  content: string
  seq: number
  createdAt: string
}

export interface SendChatMessageRequest {
  chatRoomId?: string //새로운 채팅방인 경우 불필요
  storeId: number
  content: string
  clientMsgId: string //새로운 채팅방인 경우 불필요
}

export interface ReceiveChatMessageResponse {
  chatRoomId: string
  senderType: ChatRoomCreatedBy
  senderId: number
  receiverId: number
  storeId: number
  content: string
  seq: number
  createdAt: string
  clientMsgId: string
}

export interface ReadChatMessage {
  chatRoomId: string
  userId: number
  lastReadSeq: number
}
