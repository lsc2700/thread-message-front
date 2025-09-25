import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import {
  ChatRoomItem,
  SendChatMessageRequest,
  UpdatedChatRoom
} from '@/types/chatTypes'
import { ChatMessage, ReadChatMessage } from '@dataTypes/chatTypes'
import { debounce } from 'lodash'
import ChatItem from './ChatItem'
import { scrollToBottom } from '@lib/scrollToBottom'
import ChatSend from './ChatSend'
import ChatBackBtnWithShareBtn from './ChatBackBtnWithShareBtn'
import AttachmentRenderer from './AttachmentRenderer'
import { detectAttachmentFromContent } from '@lib/attachment'
import ChatEtcButtons from './ChatEtcButtons'
import TypingIndicator from './TypingIndicator'

interface ChatListProps {
  isAdmin: boolean
  roomId: string | undefined
  initChatRoomId?: () => void
  hideChatModal: () => void
  userId: number
  stompClient: Client | null
  isConnected: boolean
  storeId: number
  isFullScreen: boolean
  changeAItoAdminAsyncHandler: () => void
  leaveChatAsyncHandler: () => void
  chatMessageList: ChatMessage[] | undefined
  adminEndChatAsyncHandler?: () => void
  adminEndChatLoading?: boolean
  selectedChatRoom: UpdatedChatRoom | ChatRoomItem | undefined
}

export default function ChatList({
  isAdmin,
  roomId,
  initChatRoomId,
  userId,
  stompClient,
  isConnected,
  storeId,
  isFullScreen,
  changeAItoAdminAsyncHandler,
  leaveChatAsyncHandler,
  chatMessageList,
  adminEndChatAsyncHandler,
  adminEndChatLoading,
  selectedChatRoom
}: ChatListProps) {
  const [newMessage, setNewMessage] = useState('')
  // const [chatMessageList, setChatMessageList] = useState<ChatMessage[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const prevMessageLength = useRef(0)

  useLayoutEffect(() => {
    if (!messagesEndRef.current) return
    requestAnimationFrame(() => scrollToBottom(messagesEndRef))
  }, [roomId, chatMessageList])

  useEffect(() => {
    if (chatMessageList && chatMessageList.length > 0) {
      prevMessageLength.current = chatMessageList.length
    }
  }, [chatMessageList])

  // 페이지 진입 시 마지막 메세지가 userId가 사용자가 아니면 읽음처리
  useEffect(() => {
    if (chatMessageList && chatMessageList.length > 0 && isConnected) {
      const lastMessage = chatMessageList[chatMessageList.length - 1]
      if (lastMessage?.senderId !== userId) {
        const readMessage: ReadChatMessage = {
          chatRoomId: lastMessage.chatRoomId,
          userId: userId,
          lastReadSeq: lastMessage.seq
        }
        try {
          // 메세지 읽음 처리 (백엔드에서 처리해서 별도 처리필요 X)
          stompClient?.publish({
            destination: `/gosca/chat/read`,
            body: JSON.stringify(readMessage)
          })
        } catch (error) {
          console.error('Failed to send read message:', error)
        }
      }
    }
  }, [chatMessageList, isConnected])

  // 페이지 언마운트 시 채팅방 읽음처리 (채팅방 길이가 다를 경우만 계산)
  useEffect(() => {
    return () => {
      if (
        chatMessageList &&
        chatMessageList.length > 0 &&
        chatMessageList.length !== prevMessageLength.current &&
        isConnected &&
        chatMessageList.length > 0
      ) {
        const lastMessage = chatMessageList[chatMessageList.length - 1]
        if (lastMessage?.senderId && lastMessage.senderId !== userId) {
          const readMessage: ReadChatMessage = {
            chatRoomId: lastMessage.chatRoomId,
            userId: userId,
            lastReadSeq: lastMessage.seq
          }
          try {
            // 메세지 읽음 처리 (백엔드에서 처리해서 별도 처리필요 X)
            stompClient?.publish({
              destination: `/gosca/chat/read`,
              body: JSON.stringify(readMessage)
            })
          } catch (error) {
            console.error('Failed to send read message:', error)
          }
        }
      }
    }
  }, [])

  const handleSendMessage = debounce((imageUrl?: string) => {
    if (
      stompClient &&
      isConnected &&
      (newMessage.length > 0 || (imageUrl && imageUrl.length > 0)) &&
      roomId
    ) {
      const chatMessage: SendChatMessageRequest = {
        chatRoomId: roomId,
        content: imageUrl ? imageUrl : newMessage,
        storeId: storeId,
        clientMsgId: crypto.randomUUID()
      }

      stompClient.publish({
        destination: `/gosca/chat/send`,
        body: JSON.stringify(chatMessage)
      })
      setNewMessage('')
      scrollToBottom(messagesEndRef)
    } else {
      console.error('메시지를 전송할 수 없습니다. 연결 상태를 확인해주세요.')
    }
  }, 300)

  const backHandler = () => {
    initChatRoomId?.()
  }

  const isUpdatedChatRoom = (
    room: ChatRoomItem | UpdatedChatRoom | undefined
  ): room is UpdatedChatRoom => {
    if (!room) return false
    return 'aiPending' in room
  }

  return (
    <div className='flex-1 flex flex-col'>
      <div className='flex-1 overflow-y-auto p-3 md:p-4 bg-gray-50'>
        <div className='space-y-2 md:space-y-3'>
          {isFullScreen && roomId && (
            <div className='w-full flex justify-end items-end'>
              <ChatEtcButtons
                showNewChat={false}
                isAdmin={isAdmin}
                isFullScreen={isFullScreen}
                changeAItoAdminAsyncHandler={changeAItoAdminAsyncHandler}
                leaveChatAsyncHandler={leaveChatAsyncHandler}
                adminEndChatAsyncHandler={adminEndChatAsyncHandler}
                adminEndChatLoading={adminEndChatLoading}
                isAiOnly={selectedChatRoom?.aiOnly ?? false}
              />
            </div>
          )}

          {/* 기존 메시지 리스트 */}
          {chatMessageList &&
            chatMessageList.length > 0 &&
            chatMessageList.map((message) => {
              const parts = detectAttachmentFromContent(message.content)

              if (!parts.ok) {
                return (
                  <ChatItem
                    key={message.createdAt + message.senderId + Math.random()}
                    message={message}
                    userId={userId}
                    isAdmin={isAdmin}
                  />
                )
              } else {
                return (
                  <AttachmentRenderer
                    key={message.createdAt + message.senderId + Math.random()}
                    item={{ url: parts.url }}
                    maxWidth={300}
                    isOwner={message.senderId === userId}
                  />
                )
              }
            })}

          {/* AI 타이핑 인디케이터를 메시지 리스트 뒤에 추가 */}
          {isUpdatedChatRoom(selectedChatRoom) &&
            selectedChatRoom.aiPending && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 메시지 입력 영역 - 새로 작성 */}
      <ChatSend
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        handleSendMessage={handleSendMessage}
        chatRoomId={roomId}
        userId={userId}
        isFullScreen={isFullScreen}
        isFirstMessage={chatMessageList?.length === 1}
      />

      {initChatRoomId && !isFullScreen && (
        <ChatBackBtnWithShareBtn
          currentRoomId={roomId}
          backHandler={backHandler}
        />
      )}
    </div>
  )
}
