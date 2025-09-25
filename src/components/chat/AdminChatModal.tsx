import { useUserChat } from '@hooks/useUserChat'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import ChatLoading from './ChatLoading'
import ChatError from './ChatError'
import ChatHeader from './ChatHeader'
import { FaComments } from 'react-icons/fa'
import ChatModalWrapper from './ChatLayout'
import ChatList from './ChatList'
import { ChatListItem } from './ChatListItem'
import { useParams } from 'react-router-dom'
import { chatQueryKey } from './key/chatQueryKey'
import { useQueryClient } from '@tanstack/react-query'

export function AdminChatModal() {
  const { userId } = useParams()
  const [isOpen, setIsOpen] = useState(false)
  const [roomId, setRoomId] = useState<string | undefined>(undefined)
  const isMobile = window.innerWidth <= 768
  const queryClient = useQueryClient()
  const stompClientRef = useRef<Client | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  // 웹소켓 연결 설정
  useEffect(() => {
    if (!userId) return

    const url = import.meta.env.VITE_API_CHAT_WEBSOCKET_URL + `?userId=${userId}`
    const reconnectInterval = 5000
    let reconnectAttempts = 0
    const maxReconnectAttempts = 10

    const handleReconnect = (client: Client) => {
      if (!navigator.onLine) {
        console.error('인터넷 연결이 끊겼습니다.')
        return
      }

      if (reconnectAttempts < maxReconnectAttempts) {
        reconnectAttempts += 1
        setTimeout(() => {
          if (client && !client.connected) {
            client.activate()
          }
        }, reconnectInterval)
      } else {
        console.error('최대 재연결 시도 횟수를 초과했습니다.')
      }
    }

    const connectWebSocket = () => {
      const client = new Client({
        brokerURL: url,
        reconnectDelay: reconnectInterval,
        heartbeatIncoming: 15000, // 15초
        heartbeatOutgoing: 15000, // 15초
        onConnect: () => {
          setIsConnected(true)
          console.log('웹소켓 연결 성공')

          // 방 업데이트 이벤트 구독
          client.subscribe('/user/queue/room-updates', (message) => {
            const updatedRoom = JSON.parse(message.body)
            console.log('방 업데이트:', updatedRoom)
            queryClient.invalidateQueries({
              queryKey: [chatQueryKey.USER_TOTAL_CHAT_ROOM]
            })
          })
        },
        onStompError: (frame) => {
          console.error('Stomp 에러:', frame)
          setTimeout(() => client.activate(), 5000)
        },
        onWebSocketClose: (error) => {
          console.error('웹소켓 연결 종료:', error)
          handleReconnect(client)
          setIsConnected(false)
        },
        onWebSocketError: (error) => {
          console.error('웹소켓 에러:', error)
          handleReconnect(client)
          setIsConnected(false)
        },
        onDisconnect: () => {
          console.error('웹소켓 연결 해제')
          handleReconnect(client)
          setIsConnected(false)
        }
      })

      client.activate()
      stompClientRef.current = client
      return client
    }

    const client = connectWebSocket()

    // 15초마다 ping 메시지 전송
    // const pingInterval = setInterval(() => {
    //   if (client && client.connected) {
    //     client.publish({ destination: '/app/keepAlive', body: 'ping' })
    //   }
    // }, 15000)

    return () => {
      if (client && client.connected) {
        client.deactivate()
      }
      // clearInterval(pingInterval)
    }
  }, [userId, navigator.onLine])

  const {
    totalChatRoomData,
    totalChatRoomLoading,
    totalChatRoomError,
    totalChatRoomRefetch
  } = useUserChat(roomId)

  const findUnreadMessage = useMemo(() => {
    if (totalChatRoomData) {
      return totalChatRoomData.filter((item) => item.unreadCount > 0).length
    }
    return 0
  }, [totalChatRoomData])

  const hideChatModal = () => {
    setIsOpen(false)
    setRoomId(undefined)
    // 채팅방 닫을 때 api 호출해서 채팅방 목록 초기화
    queryClient.invalidateQueries({
      queryKey: [chatQueryKey.USER_TOTAL_CHAT_ROOM]
    })
  }

  const initChatRoomId = () => {
    setRoomId(undefined)
  }

  if (!isOpen) {
    return (
      <div
        className='fixed bottom-4 right-4 md:bottom-6 md:right-6 z-100 cursor-pointer'
        onClick={() => setIsOpen(true)}>
        <div className='bg-blue-500 hover:bg-blue-600 text-white rounded-full w-12 h-12 md:w-14 md:h-14 flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110'>
          <FaComments className='w-5 h-5 md:w-6 md:h-6' />
        </div>
        {/* 새 메시지 알림 */}
        {findUnreadMessage > 0 && (
          <div className='absolute -top-1 -right-1 bg-red-500 text-white text-sm rounded-full w-5 h-5 flex items-center justify-center'>
            {findUnreadMessage}
          </div>
        )}
      </div>
    )
  }

  if (totalChatRoomLoading) {
    return (
      <ChatModalWrapper isMobile={isMobile}>
        <ChatHeader
          title='관리자 채팅'
          subText={'로딩중'}
          onClose={hideChatModal}
        />
        <ChatLoading />
      </ChatModalWrapper>
    )
  }

  if (totalChatRoomError) {
    return (
      <ChatModalWrapper isMobile={isMobile}>
        <ChatHeader
          title='관리자 채팅'
          subText={'에러 발생'}
          onClose={hideChatModal}
        />
        <ChatError refetch={totalChatRoomRefetch} />
      </ChatModalWrapper>
    )
  }

  if (roomId) {
    return (
      <ChatModalWrapper isMobile={isMobile}>
        <ChatHeader
          title='사용자 문의'
          subText={'답변 진행 중'}
          onClose={hideChatModal}
        />
        <ChatList
          isAdmin={true}
          roomId={roomId}
          initChatRoomId={initChatRoomId}
          isMobile={isMobile}
          hideChatModal={hideChatModal}
          userId={userId ? parseInt(userId) : 0}
          stompClient={stompClientRef.current}
          isConnected={isConnected}
        />
      </ChatModalWrapper>
    )
  }

  // 문의 내역이 하나도 없는 경우
  if (totalChatRoomData && totalChatRoomData.length === 0) {
    return (
      <ChatModalWrapper isMobile={isMobile}>
        <ChatHeader
          title='관리자 채팅'
          subText={'관리자 채팅 관리'}
          onClose={hideChatModal}
        />
        <div className='flex-1 flex items-center justify-center'>
          <div className='text-center'>
            <p className='text-gray-600 text-sm mt-4 font-medium'>
              문의내역이 없습니다
            </p>
            <p className='text-gray-400 text-xs mt-1'>
              사용자 문의내역이 표시됩니다
            </p>
          </div>
        </div>
      </ChatModalWrapper>
    )
  }

  return (
    <ChatModalWrapper isMobile={isMobile}>
      {/* 헤더 */}
      <ChatHeader
        title='관리자 채팅'
        subText={'관리자 채팅 관리'}
        onClose={hideChatModal}
      />

      <div className='flex flex-col gap-2 p-3 md:p-4'>
        {totalChatRoomData?.map((item) => (
          <div key={item.chatRoomId}>
            <ChatListItem
              room={item}
              handleRoomClick={() => setRoomId(item.chatRoomId)}
            />
          </div>
        ))}
      </div>
    </ChatModalWrapper>
  )
}
