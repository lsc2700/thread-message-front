import React from 'react'

export default function TypingIndicator() {
  return (
    <div className='flex items-center space-x-1 pt-3 pb-2 px-3 bg-gray-100 rounded-md w-fit'>
      <span className='text-xs pb-1 text-gray-700'>질문 생성중</span>
      <div className='flex items-center space-x-1'>
        <span className='w-2 h-2 bg-gray-400 rounded-full animate-bounce'></span>
        <span className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.2s]'></span>
        <span className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.4s]'></span>
      </div>
    </div>
  )
}
