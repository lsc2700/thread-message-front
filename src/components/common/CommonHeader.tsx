import { Button } from '@components/ui/button'
import React from 'react'
import { FaChevronLeft } from 'react-icons/fa'

interface CommonHeaderProps {
  title: string
  subText?: string
  backHandler?: () => void
}

export default function CommonHeader({
  title,
  subText,
  backHandler
}: CommonHeaderProps) {
  return (
    <header className='h-[var(--header-height)] flex items-center border-b border-gray-200'>
      {backHandler && (
        <Button variant='ghost' onClick={backHandler}>
          <FaChevronLeft className='text-gray-600 text-sm' />
        </Button>
      )}
      <div className='absolute left-1/2 -translate-x-1/2 flex flex-col justify-center w-fit items-center text-center'>
        <div className='text-lg font-bold text-gray-900'>{title}</div>
        {subText && (
          <div className='text-sm text-gray-500'>{subText}</div>
        )}
      </div>
    </header>
  )
}
