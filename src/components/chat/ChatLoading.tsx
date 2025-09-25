import React from 'react'

export default function ChatLoading() {
  return (
    <div className='flex-1 flex items-center justify-center p-8'>
      <div className='text-center'>
        <div className='relative'>
          <div className='animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-500 mx-auto'></div>
        </div>
        <p className='text-gray-600 text-sm mt-4 font-medium'>
          채팅방 목록 불러오는 중...
        </p>
        <p className='text-gray-400 text-xs mt-1'>잠시만 기다려주세요</p>
      </div>
    </div>
  )
}
