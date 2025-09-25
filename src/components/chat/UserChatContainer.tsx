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
import { userInfoState } from '@/recoil/userAuth/atom'
import { USER_PATH_INFO } from '@/constants/storeInfoConstants'
import storeInfoState from '@/recoil/storeInfo'
import { ICurrentStoreInfo } from '@/types/storeInfoTypes'
import useUserLogin from '@/hooks/user/useUserLogin'
import ChatLayout from './ChatLayout'
import FullScreenChatListSection from './FullScreenChatListSection'
import { useCommonModal } from '@/hooks/commonModal/useCommonModal'
import {
  ChatMessage,
  ChatRoomItem,
  ReceiveChatMessageResponse,
  UpdatedChatRoom
} from '@/types/chatTypes'
import { useUserChat } from '@/hooks/useUserChat'

interface UserChatContainerProps {
  isFullScreen?: boolean
}
export function UserChatContainer({ isFullScreen }: UserChatContainerProps) {
  const queryClient = useQueryClient()
  const stompClientRef = useRef<Client | null>(null)
  const navigate = useNavigate()
  const { uid } = useRecoilValue(userInfoState)?.data ?? { uid: 0 }
  const { data: storeInfoData } = useRecoilValue(storeInfoState)
  const [roomId, setRoomId] = useState<string | undefined>(undefined)
  const [currentStoreInfo, setCurrentStoreInfo] =
    useState<ICurrentStoreInfo | null>(null)
  const [showNewChat, setShowNewChat] = useState(false)
  const [isOpen, setIsOpen] = useState(isFullScreen ? true : false)
  const [isConnected, setIsConnected] = useState(false)
  const [currentChatRoomList, setCurrentChatRoomList] = useState<
    ChatRoomItem[] | undefined
  >(undefined)
  const [chatMessageList, setChatMessageList] = useState<ChatMessage[]>([])
  const { refetchUserInfo } = useUserLogin()
  const { showErrorModal } = useCommonModal()
  const sendNewChatMessage = useRef(false)
  const [selectedChatRoom, setSelectedChatRoom] = useState<UpdatedChatRoom | ChatRoomItem | undefined>(undefined)
  
  const {
    totalChatRoomData,
    totalChatRoomLoading,
    totalChatRoomError,
    totalChatRoomRefetch,
    userChangeAItoAdminAsync,
    leaveChatAsync,
    chatMessageData
  } = useUserChat(roomId ?? currentChatRoomList?.[0]?.chatRoomId ?? undefined)

  useEffect(() => {
    setCurrentChatRoomList(totalChatRoomData)
  }, [totalChatRoomData])

  useEffect(() => {
    refetchUserInfo()
  }, [])

  useEffect(() => {
    setCurrentStoreInfo({
      storename: storeInfoData.store.storename,
      storetbl_id: storeInfoData.store.storetbl_id,
      adminList: storeInfoData.admin
    })
  }, [storeInfoData.store])

  // 웹소켓 연결 설정
  useEffect(() => {
    if (!uid || uid === 0) return

    // const url = import.meta.env.VITE_API_CHAT_WEBSOCKET_URL + `?userId=${uid}`
    const url = import.meta.env.VITE_API_CHAT_WEBSOCKET_URL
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
  }, [uid, navigator.onLine])

  useEffect(() => {
    if (!stompClientRef.current || !isConnected || !totalChatRoomData) return

    // 방 업데이트 이벤트 구독
    const subscription = stompClientRef.current.subscribe(
      '/user/queue/room-updates',
      (message) => {
        const updatedRoom = JSON.parse(message.body) as UpdatedChatRoom
        console.log('room-updates 방 업데이트:', updatedRoom)

        if (sendNewChatMessage.current) {
          setSelectedChatRoom(updatedRoom)
          setCurrentChatRoomList(() => {
            const currentList = totalChatRoomData // 초기 데이터는 totalChatRoomData 사용

            const existingRoomIndex = currentList.findIndex(
              (room: ChatRoomItem) => room.chatRoomId === updatedRoom.chatRoomId
            )

            if (existingRoomIndex >= 0) {
              const newList = [...currentList]
              newList[existingRoomIndex] = updatedRoom
              return newList
            } else {
              return [...currentList, updatedRoom]
            }
          })

          stompClientRef.current?.publish({
            destination: `/gosca/chat/enter-room`,
            body: JSON.stringify({
              chatRoomId: updatedRoom.chatRoomId,
              agentIds: currentStoreInfo?.adminList.map((admin) => admin.aid)
            })
          })
          setShowNewChat(false)
          setRoomId(updatedRoom.chatRoomId)
          sendNewChatMessage.current = false
        } else if (updatedRoom.preview && updatedRoom.preview.length > 0) {
          setSelectedChatRoom(updatedRoom)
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
  }, [stompClientRef.current, isConnected, totalChatRoomData, currentStoreInfo])
  console.log('currentChatRoomList:', currentChatRoomList)

  useEffect(() => {
    if (
      !stompClientRef.current ||
      !isConnected ||
      (!roomId && !currentChatRoomList?.[0]?.chatRoomId)
    )
      return

    // 채팅방 메시지 구독
    const messageSubscription = stompClientRef.current.subscribe(
      `/gosca/topic/room/${roomId ?? currentChatRoomList?.[0]?.chatRoomId}`,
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
  console.log('selectedChatRoom:', selectedChatRoom)

  useEffect(() => {
    if (chatMessageData && chatMessageData.length > 0) {
      setChatMessageList(chatMessageData)
    }
  }, [chatMessageData])

  const hideChatModal = () => {
    setRoomId(undefined)
    // 채팅방 닫을 때 api 호출해서 채팅방 목록 초기화
    queryClient.invalidateQueries({
      queryKey: [chatQueryKey.USER_TOTAL_CHAT_ROOM]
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

  const storeSelectHandler = (data: ICurrentStoreInfo) => {
    setCurrentStoreInfo(data)
  }

  const userChangeAItoAdminAsyncHandler = async () => {
    if (!roomId && !currentChatRoomList?.[0]?.chatRoomId) {
      showErrorModal(
        '채팅방이 선택되지 않았습니다.',
        '잠시후 다시 시도해주세요'
      )
      return
    }

    await userChangeAItoAdminAsync({
      roomId: roomId ?? currentChatRoomList?.[0]?.chatRoomId ?? ''
    })
    queryClient.invalidateQueries({
      queryKey: [chatQueryKey.USER_TOTAL_CHAT_ROOM]
    })
  }

  const leaveChatAsyncHandler = async () => {
    if (!roomId && !currentChatRoomList?.[0]?.chatRoomId) {
      showErrorModal(
        '채팅방이 선택되지 않았습니다.',
        '잠시후 다시 시도해주세요'
      )
      return
    }

    await leaveChatAsync(roomId ?? currentChatRoomList?.[0]?.chatRoomId ?? '')
    const deleteRoomId = roomId ?? currentChatRoomList?.[0]?.chatRoomId

    setCurrentChatRoomList(
      currentChatRoomList?.filter((item) => item.chatRoomId !== deleteRoomId)
    )
    setRoomId(undefined)
  }

  const showNewChatHandler = () => {
    setShowNewChat(true)
    setRoomId(undefined)
  }

  const selectRoomHandler = (roomId: string) => {
    setRoomId(roomId)
    setShowNewChat(false)
    setSelectedChatRoom(currentChatRoomList?.find((item) => item.chatRoomId === roomId))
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

  if (!uid || uid === 0) {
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
          refetch={() => navigate(USER_PATH_INFO.USER_SIGNIN)}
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
            subText={`새로운 문의 - ${currentStoreInfo?.storename}`}
            onClose={hideChatModal}
          />
        ) : (
          <FullScreenChatListSection
            currentChatRoomList={currentChatRoomList}
            selectRoomHandler={selectRoomHandler}
            showNewChatHandler={showNewChatHandler}
            roomId={undefined}
            isAdmin={false}
          />
        )}
        <NewChat
          showNewChat={showNewChat}
          closeNewChat={() => setShowNewChat(false)}
          userId={uid}
          stompClient={stompClientRef.current}
          isConnected={isConnected}
          storeId={currentStoreInfo?.storetbl_id ?? 0}
          isFullScreen={isFullScreen ?? false}
          currentStoreInfo={currentStoreInfo}
          onStoreSelect={storeSelectHandler}
          sendNewChatMessage={sendNewChatMessage}
          isAdmin={false}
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
            subText={`문의 진행 중 - ${currentStoreInfo?.storename}`}
            onClose={hideChatModal}
          />
        ) : (
          <FullScreenChatListSection
            currentChatRoomList={currentChatRoomList}
            selectRoomHandler={selectRoomHandler}
            showNewChatHandler={showNewChatHandler}
            roomId={roomId ?? currentChatRoomList?.[0]?.chatRoomId}
            isAdmin={false}
          />
        )}
        <ChatList
          isAdmin={false}
          roomId={roomId ?? currentChatRoomList?.[0]?.chatRoomId}
          initChatRoomId={initChatRoomId}
          hideChatModal={hideChatModal}
          userId={uid}
          stompClient={stompClientRef.current}
          isConnected={isConnected}
          storeId={currentStoreInfo?.storetbl_id ?? 0}
          isFullScreen={isFullScreen ?? false}
          changeAItoAdminAsyncHandler={userChangeAItoAdminAsyncHandler}
          leaveChatAsyncHandler={leaveChatAsyncHandler}
          chatMessageList={chatMessageList}
          selectedChatRoom={selectedChatRoom ?? currentChatRoomList?.[0]}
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
          subText={`최근 문의내역 - ${currentStoreInfo?.storename}`}
          onClose={hideChatModal}
        />
      ) : (
        <FullScreenChatListSection
          currentChatRoomList={currentChatRoomList}
          selectRoomHandler={selectRoomHandler}
          showNewChatHandler={showNewChatHandler}
          roomId={roomId ?? currentChatRoomList?.[0]?.chatRoomId}
          isAdmin={false}
        />
      )}
      <ChatList
        isAdmin={false}
        roomId={roomId ?? currentChatRoomList?.[0]?.chatRoomId}
        hideChatModal={hideChatModal}
        userId={uid}
        stompClient={stompClientRef.current}
        isConnected={isConnected}
        storeId={currentStoreInfo?.storetbl_id ?? 0}
        isFullScreen={isFullScreen ?? false}
        changeAItoAdminAsyncHandler={userChangeAItoAdminAsyncHandler}
        leaveChatAsyncHandler={leaveChatAsyncHandler}
        chatMessageList={chatMessageList}
        selectedChatRoom={selectedChatRoom ?? currentChatRoomList?.[0]}
      />
    </ChatLayout>
  )
}
