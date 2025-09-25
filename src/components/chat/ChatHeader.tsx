import React from 'react'
import { FaComments } from 'react-icons/fa'
import { Button } from '../ui/button'

interface ChatHeaderProps {
  title: string
  subText: string
  onClose: () => void
  isLogin?: boolean
}

export default function ChatHeader({
  title,
  subText,
  onClose,
  isLogin
}: ChatHeaderProps) {
  return (
    <div className='bg-blue-500 text-white p-3 md:p-4 rounded-t-lg flex items-center'>
      <div className='flex items-end'>
        <div className='flex items-center space-x-3'>
          <FaComments className='w-4 h-4 md:w-5 md:h-5' />
          <div>
            <span className='font-semibold text-sm md:text-base'>{title}</span>
            <div className='text-xs opacity-90'>{subText}</div>
          </div>
        </div>

        {isLogin && (
          <Button className='h-6 p-2 text-white shadow-none flex items-center text-gray-100 bg-gray-700 border-none text-xs ml-3'>
            문의 지점 변경
          </Button>
        )}
      </div>

      <Button
        onClick={onClose}
        className='p-0 border-none cursor-pointer text-white hover:text-gray-200 transition-colors ml-auto shadow-none w-8 h-8 [&>svg]:w-6 [&>svg]:h-6 [&>svg]:md:w-10 [&>svg]:md:h-10'
        variant='ghost'
        title='닫기'>
        <svg className='' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
          />
        </svg>
      </Button>
    </div>
  )
}
