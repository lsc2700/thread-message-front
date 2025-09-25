import {
  ReceiveChatMessageResponse,
  SendChatMessageRequest
} from '@dataTypes/chatTypes'
import ChatSend from './ChatSend'
import { useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { scrollToBottom } from '@lib/scrollToBottom'
import { debounce } from 'lodash'
import ChatItem from './ChatItem'
import ChatBackBtnWithShareBtn from './ChatBackBtnWithShareBtn'
import { detectAttachmentFromContent } from '@lib/attachment'
import AttachmentRenderer from './AttachmentRenderer'
import ChatEtcButtons from './ChatEtcButtons'
import { ICurrentStoreInfo } from '@/types/storeInfoTypes'
import { useQueryClient } from '@tanstack/react-query'
import { chatQueryKey } from './key/chatQueryKey'

interface NewChatProps {
  showNewChat: boolean
  closeNewChat: () => void
  userId: number
  stompClient: Client | null
  isConnected: boolean
  storeId: number
  isFullScreen: boolean
  currentStoreInfo?: ICurrentStoreInfo | null
  onStoreSelect?: (store: ICurrentStoreInfo) => void
  sendNewChatMessage: React.MutableRefObject<boolean>
  isAdmin: boolean
}

function NewChat({
  showNewChat,
  closeNewChat,
  userId,
  stompClient,
  isConnected,
  storeId,
  isFullScreen,
  currentStoreInfo,
  onStoreSelect,
  sendNewChatMessage,
  isAdmin
}: NewChatProps) {
  const [newMessage, setNewMessage] = useState('')
  const [chatMessageList, setChatMessageList] = useState<
    ReceiveChatMessageResponse[]
  >([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const handleSendMessage = debounce((imageUrl?: string) => {
    if (
      stompClient &&
      isConnected &&
      (newMessage.length > 0 || (imageUrl && imageUrl.length > 0)) &&
      storeId
    ) {
      const chatMessage: SendChatMessageRequest = {
        content: imageUrl ? imageUrl : newMessage,
        clientMsgId: crypto.randomUUID(),
        storeId: storeId
      }

      stompClient.publish({
        destination: `/gosca/chat/send`,
        body: JSON.stringify(chatMessage)
      })

      setNewMessage('')
      scrollToBottom(messagesEndRef)
      // closeNewChat()
      sendNewChatMessage.current = true
    } else {
      console.error('메시지를 전송할 수 없습니다. 연결 상태를 확인해주세요.')
    }
  }, 300)

  return (
    <div className='h-inherit flex-1 flex flex-col'>
      <div className='flex-1 overflow-y-auto p-3 md:p-4 bg-gray-50'>
        <div className='space-y-2 md:space-y-3'>
          {isFullScreen && (
            <div className='w-full flex justify-end items-end'>
              <ChatEtcButtons
                isAdmin={isAdmin}
                showNewChat={showNewChat}
                isFullScreen={isFullScreen}
                currentStoreInfo={currentStoreInfo}
                onStoreSelect={onStoreSelect}
              />
            </div>
          )}
          {chatMessageList &&
            chatMessageList.length > 0 &&
            chatMessageList?.map((message) => {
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
                  />
                )
              }
            })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 메시지 입력 영역 - 새로 작성 */}
      <ChatSend
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        handleSendMessage={handleSendMessage}
        userId={userId}
        isFullScreen={isFullScreen}
        isFirstMessage={chatMessageList?.length === 1}
      />

      {showNewChat && !isFullScreen && (
        <ChatBackBtnWithShareBtn
          backHandler={() => {
            setChatMessageList([])
            closeNewChat()
          }}
        />
      )}
    </div>
  )
}

export default NewChat
