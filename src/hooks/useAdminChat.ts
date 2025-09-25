import {
  getChatMessage,
  getTotalChatRoomByStoreId,
  leaveChat,
  adminChangeAItoAdmin,
  adminEndChat
} from '@apis/chatApi/chat'
import { chatQueryKey } from '@/components/chat/key/chatQueryKey'
import { ChatMessage, ChatRoomItem } from '@dataTypes/chatTypes'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useCommonModal } from './commonModal/useCommonModal'
import { AxiosError } from 'axios'

export const useAdminChat = (
  storeId: number,
  chatRoomId: string | undefined
) => {
  const { showErrorModal } = useCommonModal()
  const {
    data: totalChatRoomData,
    isLoading: totalChatRoomLoading,
    isError: totalChatRoomError,
    refetch: totalChatRoomRefetch
  } = useQuery<ChatRoomItem[]>({
    queryKey: [chatQueryKey.ADMIN_TOTAL_CHAT_MESSAGE],
    queryFn: () => getTotalChatRoomByStoreId(storeId),
    enabled: !!storeId && !chatRoomId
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
    mutateAsync: adminChangeAItoAdminAsync,
    isPending: adminChangeAItoAdminLoading
  } = useMutation({
    mutationFn: ({ roomId }: { roomId: string }) =>
      adminChangeAItoAdmin(roomId),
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

  const { mutateAsync: adminEndChatAsync, isPending: adminEndChatLoading } =
    useMutation({
      mutationFn: (roomId: string) => adminEndChat(roomId),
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
    adminChangeAItoAdminLoading,
    adminChangeAItoAdminAsync,
    leaveChatLoading,
    leaveChatAsync,
    adminEndChatLoading,
    adminEndChatAsync
  }
}
