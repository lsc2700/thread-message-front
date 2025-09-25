import {
  getChatMessage,
  getTotalChatRoom,
  userChangeAItoAdmin,
  leaveChat
} from '@apis/chatApi/chat'
import { chatQueryKey } from '@/components/chat/key/chatQueryKey'
import { ChatMessage, ChatRoomItem } from '@dataTypes/chatTypes'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useCommonModal } from './commonModal/useCommonModal'
import { AxiosError } from 'axios'

export const useUserChat = (chatRoomId: string | undefined) => {
  const { showErrorModal } = useCommonModal()
  const {
    data: totalChatRoomData,
    isLoading: totalChatRoomLoading,
    isError: totalChatRoomError,
    refetch: totalChatRoomRefetch
  } = useQuery<ChatRoomItem[]>({
    queryKey: [chatQueryKey.USER_TOTAL_CHAT_ROOM],
    queryFn: () => getTotalChatRoom(),
    enabled: !chatRoomId
  })

  const {
    data: chatMessageData,
    isLoading: chatMessageLoading,
    isError: chatMessageError,
    refetch: chatMessageRefetch
  } = useQuery<ChatMessage[]>({
    queryKey: [chatQueryKey.CHAT_MESSAGE, chatRoomId],
    queryFn: ({ queryKey }) => getChatMessage(queryKey[1] as string),
    enabled: !!chatRoomId
  })

  const {
    mutateAsync: userChangeAItoAdminAsync,
    isPending: userChangeAItoAdminLoading
  } = useMutation({
    mutationFn: ({ roomId, adminId }: { roomId: string; adminId?: string }) =>
      userChangeAItoAdmin(roomId, adminId),
    onError: (error: AxiosError) => {
      showErrorModal(
        'AI 상담 중지에 실패했습니다.',
        error?.message || '잠시후 다시 시도해주세요'
      )
    }
  })

  const { mutateAsync: leaveChatAsync, isPending: leaveChatLoading } =
    useMutation({
      mutationFn: (roomId: string) => leaveChat(roomId),
      onError: (error: AxiosError) => {
        showErrorModal(
          '상담 종료에 실패했습니다.',
          error?.message || '잠시후 다시 시도해주세요'
        )
      }
    })

  return {
    totalChatRoomData,
    totalChatRoomLoading,
    totalChatRoomError,
    chatMessageData,
    chatMessageLoading,
    chatMessageError,
    totalChatRoomRefetch,
    chatMessageRefetch,
    userChangeAItoAdminLoading,
    userChangeAItoAdminAsync,
    leaveChatLoading,
    leaveChatAsync
  }
}
