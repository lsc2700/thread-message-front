import { ChatRoomItem } from '@dataTypes/chatTypes'
import formatTime from '@lib/chatFormattedTime'
import React from 'react'

interface ChatListItemProps {
  room: ChatRoomItem
  handleRoomClick: (roomId: string) => void
  roomId: string | undefined
}

export function ChatListItem({
  room,
  handleRoomClick,
  roomId
}: ChatListItemProps) {
  return (
    <div
      onClick={() => handleRoomClick(room.chatRoomId)}
      className={`flex items-center py-2 hover:bg-gray-50 rounded-lg cursor-pointer border border-gray-100 transition-colors hover:border-blue-200 hover:shadow-sm ${roomId === room.chatRoomId ? 'border-1 bg-primary-100 border-primary-500' : ''}`}>
      {/* 프로필 이미지 */}
      <div className='w-8 h-8 mx-2.5 md:w-10 md:h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0'>
        <svg
          className='w-4 h-4 md:w-5 md:h-5 text-blue-600'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
          />
        </svg>
      </div>

      {/* 채팅방 정보 */}
      <div className='flex-1 min-w-0'>
        {/* min-w-0 추가로 flex-child에서 텍스트가 넘치지 않도록 함 */}
        <div className='flex items-end justify-between mb-0.5'>
          <p className='text-md md:text-sm font-medium text-gray-700 truncate max-w-[70%]'>
            {/* max-w 추가 */}
            {room.roomName}
          </p>
          {room.unreadCount > 0 && roomId !== room.chatRoomId && (
            <span className='bg-red-500 text-white text-xs rounded-full w-5 h-5 rounded-full justify-center items-center flex flex-shrink-0'>
              {/* flex-shrink-0 추가 */}
              {room.unreadCount}
            </span>
          )}
        </div>
        {/* 마지막 메시지 */}
        {room.preview ? (
          <div className='flex items-end justify-between gap-2'>
            {/* gap 추가 */}
            <p className='text-sm text-gray-600 truncate max-w-[100%]'>
              {room.preview}
            </p>

            {/* max-w 추가 */}
            <span className='text-xs text-gray-400 flex-shrink-0'>
              {formatTime(room.lastMessageAt)}
            </span>
          </div>
        ) : (
          <div className='text-xs text-gray-400 italic truncate'>
            아직 메시지가 없습니다.
          </div>
        )}
      </div>

      {/* 화살표 아이콘 */}
      <div className='text-gray-400 mx-2'>
        <svg
          className='w-4 h-4 md:w-5 md:h-5'
          fill='none'
          stroke='currentColor'
          viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M9 5l7 7-7 7'
          />
        </svg>
      </div>
    </div>
  )
}
