import chatInstance from '.'
import { ChatMessage, ChatRoomItem } from '@dataTypes/chatTypes'

export const getTotalChatRoom = async (): Promise<ChatRoomItem[]> => {
  const response = await chatInstance.get(`/chat/api/chatrooms/user/me`)
  return response.data
}

export const getChatMessage = async (
  chatRoomId: string
): Promise<ChatMessage[]> => {
  const response = await chatInstance.get(
    `/chat/api/chatrooms/${chatRoomId}/messages/me`
  )
  return response.data
}

export const userChangeAItoAdmin = async (roomId: string, adminId?: string) => {
  const url = adminId
    ? `/chat/api/chatrooms/${roomId}/switch-to-human?adminId=${adminId}`
    : `/chat/api/chatrooms/${roomId}/switch-to-human`

  const response = await chatInstance.post(url)
  return response.data
}

export const leaveChat = async (roomId: string) => {
  const response = await chatInstance.delete(
    `/chat/api/chatrooms/${roomId}/leave`
  )
  return response.data
}

export const getTotalChatRoomByStoreId = async (
  storeId: number
): Promise<ChatRoomItem[]> => {
  const response = await chatInstance.get(
    `/chat/api/chatrooms/store/${storeId}`
  )
  return response.data
}

export const adminChangeAItoAdmin = async (roomId: string) => {
  const response = await chatInstance.post(
    `/chat/api/chatrooms/${roomId}/claim`
  )
  return response.data
}

export const adminEndChat = async (roomId: string) => {
  const response = await chatInstance.post(
    `/chat/api/chatrooms/${roomId}/close`
  )
  return response.data
}
