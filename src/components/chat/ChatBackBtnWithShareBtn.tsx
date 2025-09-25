import React, { useState } from 'react'
import AdminChatShareModal from './AdminChatShareModal'

interface ChatBackBtnWithShareBtnProps {
  currentRoomId?: string
  backHandler: () => void
}

export default function ChatBackBtnWithShareBtn({ currentRoomId, backHandler }: ChatBackBtnWithShareBtnProps) {
  const [showShareModal, setShowShareModal] = useState(false)

  return (
    <>
      <div className='p-3 md:p-4 border-t border-gray-200'>
        <div className='flex space-x-2'>
          <button
            onClick={backHandler}
            className='flex-1 px-3 md:px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center text-sm md:text-base'>
            <svg
              className='w-3 h-3 md:w-4 md:h-4 mr-2'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M10 19l-7-7m0 0l7-7m-7 7h18'
              />
            </svg>
            채팅방 목록으로
          </button>
          <button
            onClick={() => setShowShareModal(true)}
            className='px-3 md:px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors flex items-center text-sm md:text-base'
            title='채팅방 공유'>
            <svg
              className='w-3 h-3 md:w-4 md:h-4'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
              />
            </svg>
          </button>
        </div>
      </div>

      <AdminChatShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        roomId={currentRoomId ?? crypto.randomUUID()}
        roomName='채팅방'
      />
    </>
  )
}
