import React from 'react'

interface ChatErrorProps {
  refetch: () => void
  text: string
  buttonText: string
}

function ChatError({ refetch, text, buttonText }: ChatErrorProps) {
  return (
    <div className='flex-1 flex items-center justify-center p-8'>
        <div className='text-center max-w-sm'>
          <div className='bg-red-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4'>
            <svg
              className='w-8 h-8 text-red-500'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
              />
            </svg>
          </div>
          <h3 className='text-gray-900 font-medium mb-2'>{text ?? '데이터 로드 실패'}</h3>
          <button
            onClick={refetch}
            className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center mx-auto'>
            <svg
              className='w-4 h-4 mr-2'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
              />
            </svg>
            {buttonText ?? '다시 시도'}
          </button>
        </div>
      </div>
  )
}

export default ChatError