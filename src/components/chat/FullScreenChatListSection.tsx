import React from 'react'
import { Button } from '../ui/button'
import { ChatListItem } from './ChatListItem'
import StoreInfoPopover from './StoreInfoPopover'
import { ChatRoomItem } from '@/types/chatTypes'

interface FullScreenChatListSectionProps {
  currentChatRoomList: ChatRoomItem[] | undefined
  selectRoomHandler: (roomId: string) => void
  showNewChatHandler: () => void
  roomId: string | undefined
  isAdmin: boolean
}

export default function FullScreenChatListSection({
  currentChatRoomList,
  selectRoomHandler,
  showNewChatHandler,
  roomId,
  isAdmin
}: FullScreenChatListSectionProps) {
  return (
    <div className='w-96 h-inherit bg-white border-r border-gray-200 flex flex-col'>
      <div className='flex-1 overflow-y-auto flex flex-col gap-2 p-3 md:p-4'>
        {currentChatRoomList && currentChatRoomList.length > 0 ? (
          <>
            {!isAdmin && <StoreInfoPopover />}

            {currentChatRoomList &&
              currentChatRoomList.length > 0 &&
              currentChatRoomList?.map((item) => (
                <div key={item.chatRoomId}>
                  <ChatListItem
                    room={item}
                    handleRoomClick={() => selectRoomHandler(item.chatRoomId)}
                    roomId={roomId ?? undefined}
                  />
                </div>
              ))}
          </>
        ) : (
          <div className='text-sm text-center text-gray-500'>문의내역이 없습니다.</div>
        )}

        <Button
          className='text-blue-500 text-sm bg-white border-1 border-blue-300 py-2 rounded-md'
          onClick={() => showNewChatHandler()}>
          새 문의하기
        </Button>
      </div>
    </div>
  )
}
