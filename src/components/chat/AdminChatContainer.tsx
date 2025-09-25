import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Client, IMessage } from '@stomp/stompjs'
import ChatLoading from './ChatLoading'
import ChatError from './ChatError'
import ChatHeader from './ChatHeader'
import NewChat from './NewChat'
import ChatList from './ChatList'
import { FaComments } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { chatQueryKey } from './key/chatQueryKey'
import { useQueryClient } from '@tanstack/react-query'
import { useRecoilValue } from 'recoil'
import { ADMIN_PATH_INFO } from '@/constants/storeInfoConstants'
import ChatLayout from './ChatLayout'
import FullScreenChatListSection from './FullScreenChatListSection'
import { useCommonModal } from '@/hooks/commonModal/useCommonModal'
import {
  ChatMessage,
  ChatRoomItem,
  ReceiveChatMessageResponse
} from '@/types/chatTypes'
import { adminInfoState } from '@/recoil/adminAuth/atom'
import { useAdminLogin } from '@/hooks/admin/useAdminLogin'
import { useAdminChat } from '@/hooks/useAdminChat'

interface AdminChatContainerProps {
  isFullScreen?: boolean
}
export function AdminChatContainer({ isFullScreen }: AdminChatContainerProps) {
  const queryClient = useQueryClient()
  const stompClientRef = useRef<Client | null>(null)
  const navigate = useNavigate()
  const adminInfo = useRecoilValue(adminInfoState)
  const adminInfoData = adminInfo?.data
  const [roomId, setRoomId] = useState<string | undefined>(undefined)
  const [showNewChat, setShowNewChat] = useState(false)
  const [isOpen, setIsOpen] = useState(isFullScreen ? true : false)
  const [isConnected, setIsConnected] = useState(false)
  const [currentChatRoomList, setCurrentChatRoomList] = useState<
    ChatRoomItem[] | undefined
  >(undefined)
  const [chatMessageList, setChatMessageList] = useState<ChatMessage[]>([])
  const { refetchAdminInfo } = useAdminLogin()
  const { showErrorModal } = useCommonModal()
  const sendNewChatMessage = useRef(false)
  const {
    totalChatRoomData,
    totalChatRoomLoading,
    totalChatRoomError,
    totalChatRoomRefetch,
    adminChangeAItoAdminAsync,
    leaveChatAsync,
    chatMessageData,
    adminEndChatAsync,
    adminEndChatLoading
  } = useAdminChat(
    adminInfoData?.storetbl_id ?? 0,
    roomId ?? currentChatRoomList?.[0].chatRoomId ?? undefined
  )

  useEffect(() => {
    setCurrentChatRoomList(totalChatRoomData)
  }, [totalChatRoomData])

  useEffect(() => {
    refetchAdminInfo()
  }, [])

  // 웹소켓 연결 설정
  useEffect(() => {
    console.log('adminInfoData', adminInfoData)
    if (!adminInfoData?.aid || adminInfoData.aid === 0) return

    const url =
      import.meta.env.VITE_API_CHAT_WEBSOCKET_URL +
      `?userId=${adminInfoData?.aid}`

    console.log('url', url)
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
          console.log('웹소켓 연결 성공')
          setIsConnected(true)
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

    return () => {
      if (client && client.connected) {
        client.deactivate()
      }
    }
  }, [adminInfoData?.aid, navigator.onLine])

  useEffect(() => {
    if (!stompClientRef.current || !isConnected || !totalChatRoomData) return

    // 방 업데이트 이벤트 구독
    const subscription = stompClientRef.current.subscribe(
      '/user/queue/room-updates',
      (message) => {
        const updatedRoom = JSON.parse(message.body)
        console.log('방 업데이트:', updatedRoom)

        if (sendNewChatMessage.current) {
          setCurrentChatRoomList(() => {
            const currentList = totalChatRoomData // 초기 데이터는 totalChatRoomData 사용

            const existingRoomIndex = currentList.findIndex(
              (room) => room.chatRoomId === updatedRoom.chatRoomId
            )

            if (existingRoomIndex >= 0) {
              const newList = [...currentList]
              newList[existingRoomIndex] = updatedRoom
              return newList
            } else {
              return [...currentList, updatedRoom]
            }
          })

          setShowNewChat(false)
          setRoomId(updatedRoom.chatRoomId)
          sendNewChatMessage.current = false
        } else {
          setCurrentChatRoomList(() => {
            const currentList = totalChatRoomData // 초기 데이터는 totalChatRoomData 사용

            const existingRoomIndex = currentList.findIndex(
              (room) => room.chatRoomId === updatedRoom.chatRoomId
            )

            if (existingRoomIndex >= 0) {
              const newList = [...currentList]
              newList[existingRoomIndex] = updatedRoom
              return newList
            } else {
              return [...currentList, updatedRoom]
            }
          })
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [stompClientRef.current, isConnected, totalChatRoomData])

  useEffect(() => {
    if (
      !stompClientRef.current ||
      !isConnected ||
      (!roomId && !currentChatRoomList?.[0].chatRoomId)
    )
      return

    // 채팅방 메시지 구독
    const messageSubscription = stompClientRef.current.subscribe(
      `/gosca/topic/room/${roomId ?? currentChatRoomList?.[0].chatRoomId}`,
      (message: IMessage) => {
        const msg = JSON.parse(message.body) as ReceiveChatMessageResponse
        console.log('topic/room msg', msg)
        if (msg && msg.content && msg.content.length > 0) {
          setChatMessageList((prevState) => [
            ...prevState,
            {
              chatRoomId: msg.chatRoomId,
              senderType: msg.senderType,
              senderId: msg.senderId,
              content: msg.content,
              seq: msg.seq,
              createdAt: msg.createdAt
            }
          ])
        } else {
          console.error('topic/room socket makeEnd Error')
        }
      }
    )

    return () => {
      messageSubscription.unsubscribe()
    }
  }, [roomId, isConnected, currentChatRoomList])

  useEffect(() => {
    if (chatMessageData && chatMessageData.length > 0) {
      setChatMessageList(chatMessageData)
    }
  }, [chatMessageData])

  const hideChatModal = () => {
    setRoomId(undefined)
    // 채팅방 닫을 때 api 호출해서 채팅방 목록 초기화
    queryClient.invalidateQueries({
      queryKey: [chatQueryKey.ADMIN_TOTAL_CHAT_MESSAGE]
    })
    setIsOpen(false)
  }

  const findUnreadMessage = useMemo(() => {
    if (currentChatRoomList) {
      return currentChatRoomList.filter((item) => item.unreadCount > 0).length
    }
    return 0
  }, [currentChatRoomList])

  const initChatRoomId = () => {
    setRoomId(undefined)
  }

  const adminChangeAItoAdminAsyncHandler = async () => {
    if (!roomId && !currentChatRoomList?.[0].chatRoomId) {
      showErrorModal(
        '채팅방이 선택되지 않았습니다.',
        '잠시후 다시 시도해주세요'
      )
      return
    }

    await adminChangeAItoAdminAsync({
      roomId: roomId ?? currentChatRoomList?.[0].chatRoomId ?? ''
    })
    queryClient.invalidateQueries({
      queryKey: [chatQueryKey.ADMIN_TOTAL_CHAT_MESSAGE]
    })
  }

  const leaveChatAsyncHandler = async () => {
    if (!roomId && !currentChatRoomList?.[0].chatRoomId) {
      showErrorModal(
        '채팅방이 선택되지 않았습니다.',
        '잠시후 다시 시도해주세요'
      )
      return
    }

    await leaveChatAsync(roomId ?? currentChatRoomList?.[0].chatRoomId ?? '')
    const deleteRoomId = roomId ?? currentChatRoomList?.[0].chatRoomId

    setCurrentChatRoomList(
      currentChatRoomList?.filter((item) => item.chatRoomId !== deleteRoomId)
    )
    setRoomId(undefined)
  }

  const adminEndChatAsyncHandler = async () => {
    if (!roomId && !currentChatRoomList?.[0].chatRoomId) {
      showErrorModal(
        '채팅방이 선택되지 않았습니다.',
        '잠시후 다시 시도해주세요'
      )
      return
    }

    await adminEndChatAsync(roomId ?? currentChatRoomList?.[0].chatRoomId ?? '')
  }

  const showNewChatHandler = () => {
    setShowNewChat(true)
    setRoomId(undefined)
  }

  const selectRoomHandler = (roomId: string) => {
    setRoomId(roomId)
    setShowNewChat(false)

    setCurrentChatRoomList(
      currentChatRoomList?.map((item) => {
        if (item.chatRoomId === roomId) {
          item.unreadCount = 0
        }
        return item
      })
    )
  }

  if (!isOpen && !isFullScreen) {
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
      <ChatLayout isFullScreen={isFullScreen ?? false}>
        {!isFullScreen && (
          <ChatHeader
            title='1:1 문의'
            subText={'로딩중'}
            onClose={hideChatModal}
          />
        )}
        <ChatLoading />
      </ChatLayout>
    )
  }

  if (!adminInfoData?.aid || adminInfoData.aid === 0) {
    return (
      <ChatLayout isFullScreen={isFullScreen ?? false}>
        {!isFullScreen && (
          <ChatHeader
            title='로그인 에러'
            subText={'로그인 후 이용해주세요'}
            onClose={hideChatModal}
            isLogin={false}
          />
        )}
        <ChatError
          text='로그인 후 이용해주세요'
          buttonText='로그인'
          refetch={() => navigate(ADMIN_PATH_INFO.ADMIN_SIGNIN)}
        />
      </ChatLayout>
    )
  }

  if (totalChatRoomError) {
    return (
      <ChatLayout isFullScreen={isFullScreen ?? false}>
        {!isFullScreen && (
          <ChatHeader
            title='1:1 문의'
            subText={'에러 발생'}
            onClose={hideChatModal}
          />
        )}
        <ChatError
          text='에러 발생'
          buttonText='다시 시도'
          refetch={totalChatRoomRefetch}
        />
      </ChatLayout>
    )
  }

  // 문의 내역이 하나도 없는 경우
  if (
    (currentChatRoomList && currentChatRoomList.length === 0) ||
    showNewChat
  ) {
    return (
      <ChatLayout isFullScreen={isFullScreen ?? false}>
        {!isFullScreen ? (
          <ChatHeader
            title='1:1 문의'
            subText={`새로운 문의`}
            onClose={hideChatModal}
          />
        ) : (
          <FullScreenChatListSection
            currentChatRoomList={currentChatRoomList}
            selectRoomHandler={selectRoomHandler}
            showNewChatHandler={showNewChatHandler}
            roomId={undefined}
            isAdmin={true}
          />
        )}
        <NewChat
          showNewChat={showNewChat}
          closeNewChat={() => setShowNewChat(false)}
          userId={adminInfoData?.aid ?? 0}
          stompClient={stompClientRef.current}
          isConnected={isConnected}
          storeId={adminInfoData?.storetbl_id ?? 0}
          isFullScreen={isFullScreen ?? false}
          sendNewChatMessage={sendNewChatMessage}
          isAdmin={true}
        />
      </ChatLayout>
    )
  }

  // 문의 내역 상세 페이지
  if (roomId) {
    return (
      <ChatLayout isFullScreen={isFullScreen ?? false}>
        {!isFullScreen ? (
          <ChatHeader
            title='1:1 문의'
            subText={`상담 진행 중`}
            onClose={hideChatModal}
          />
        ) : (
          <FullScreenChatListSection
            currentChatRoomList={currentChatRoomList}
            selectRoomHandler={selectRoomHandler}
            showNewChatHandler={showNewChatHandler}
            roomId={roomId ?? currentChatRoomList?.[0].chatRoomId}
            isAdmin={true}
          />
        )}
        <ChatList
          isAdmin={true}
          roomId={roomId ?? currentChatRoomList?.[0].chatRoomId}
          initChatRoomId={initChatRoomId}
          hideChatModal={hideChatModal}
          userId={adminInfoData?.aid ?? 0}
          stompClient={stompClientRef.current}
          isConnected={isConnected}
          storeId={adminInfoData?.storetbl_id ?? 0}
          isFullScreen={isFullScreen ?? false}
          changeAItoAdminAsyncHandler={adminChangeAItoAdminAsyncHandler}
          leaveChatAsyncHandler={leaveChatAsyncHandler}
          chatMessageList={chatMessageList}
        />
      </ChatLayout>
    )
  }

  // 문의 내역 리스트
  return (
    <ChatLayout isFullScreen={isFullScreen ?? false}>
      {!isFullScreen ? (
        <ChatHeader
          title='1:1 문의'
          subText={`최근 문의내역`}
          onClose={hideChatModal}
        />
      ) : (
        <FullScreenChatListSection
          currentChatRoomList={currentChatRoomList}
          selectRoomHandler={selectRoomHandler}
          showNewChatHandler={showNewChatHandler}
          roomId={roomId ?? currentChatRoomList?.[0].chatRoomId}
          isAdmin={true}
        />
      )}
      <ChatList
        isAdmin={true}
        roomId={roomId ?? currentChatRoomList?.[0].chatRoomId}
        hideChatModal={hideChatModal}
        userId={adminInfoData?.aid ?? 0}
        stompClient={stompClientRef.current}
        isConnected={isConnected}
        storeId={adminInfoData?.storetbl_id ?? 0}
        isFullScreen={isFullScreen ?? false}
        changeAItoAdminAsyncHandler={adminChangeAItoAdminAsyncHandler}
        leaveChatAsyncHandler={leaveChatAsyncHandler}
        chatMessageList={chatMessageList}
        adminEndChatAsyncHandler={adminEndChatAsyncHandler}
        adminEndChatLoading={adminEndChatLoading}
      />
    </ChatLayout>
  )
}
