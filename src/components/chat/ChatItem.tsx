import React from 'react'
import { ChatMessage, ChatRoomCreatedBy } from '@dataTypes/chatTypes'
import formatTime from '@lib/chatFormattedTime'

interface ChatItemProps {
  message: ChatMessage
  userId: number
  isAdmin: boolean
}

function ChatItem({ message, userId, isAdmin }: ChatItemProps) {
  const separatedSender = (senderType: ChatRoomCreatedBy) => {
    if (userId === message.senderId) {
      return 'me'
    }

    if (senderType === 'AI') {
      return 'ai'
    }

    if (senderType === 'USER') {
      return 'user'
    }

    if (
      senderType === 'ADMIN' ||
      senderType === 'GROUP_ADMIN' ||
      senderType === 'MASTER'
    ) {
      return 'admin'
    }

    return 'normal'
  }

  return (
    <div
      className={`flex ${userId === message.senderId || (isAdmin && separatedSender(message.senderType) === 'ai') ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] md:max-w-xs lg:max-w-md px-3 md:px-4 py-2 rounded-lg h-auto ${
          userId === message.senderId
            ? 'bg-blue-500 text-white'
            : 'bg-white text-gray-800 border border-gray-100'
        }`}>
        <div className='flex items-center opacity-75 mb-1'>
          {userId === message.senderId ? (
            <svg
              className='w-3 h-3 mr-0.5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
          ) : (
            <svg
              className={`w-3 h-3 mr-0.5 ${separatedSender(message.senderType) === 'ai' && 'text-blue-500'} ${separatedSender(message.senderType) === 'me' && 'text-blue-500'} ${separatedSender(message.senderType) === 'admin' && 'text-green-500'}`}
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
          )}

          {separatedSender(message.senderType) === 'ai' && (
            <span className='ml-1 text-xs font-bold text-blue-500'>AI</span>
          )}
          {separatedSender(message.senderType) === 'me' && (
            <span className='ml-1 text-xs'>나</span>
          )}
          {separatedSender(message.senderType) === 'user' && (
            <span className='ml-1 text-xs'>사용자-{message.senderId}</span>
          )}
          {separatedSender(message.senderType) === 'admin' && (
            <span className='ml-1 text-xs font-bold text-green-500'>
              관리자-{message.senderId}
            </span>
          )}
        </div>

        <div className='text-sm whitespace-pre-wrap break-words overflow-wrap-anywhere'>
          {message.content}
        </div>

        <div
          className={`text-xs mt-1 flex items-center ${
            userId === message.senderId ? 'text-blue-100' : 'text-gray-400'
          }`}>
          <svg
            className='w-2 h-2 md:w-3 md:h-3 mr-1'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
            />
          </svg>
          {formatTime(new Date(message.createdAt))}
        </div>
      </div>
    </div>
  )
}

export default ChatItem
