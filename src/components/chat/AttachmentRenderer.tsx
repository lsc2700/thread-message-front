import React from 'react'
import { detectAttachmentKind } from '@lib/attachment'
import { AttachmentKind } from '@dataTypes/messageTypes'
import { Download } from 'lucide-react'

type Attachment = {
  url: string
}

export default function AttachmentRenderer({
  item,
  maxWidth = 360,
  isOwner = false
}: {
  item: Attachment
  maxWidth?: number
  isOwner?: boolean
}) {
  if (!item.url) return null

  const kind: AttachmentKind = detectAttachmentKind(item.url)
  const filename = decodeURIComponent(
    new URL(item.url).pathname.split('/').pop() || ''
  )
  console.log('item', item)
  console.log('kind', kind)
  console.log('item.url', item.url)
  console.log('filename', filename)

  const separatedFile = () => {
    switch (kind) {
      case 'image':
        return (
          <a
            href={item.url}
            target='_blank'
            rel='noopener noreferrer'
            title={filename}>
            <img
              src={item.url}
              alt={filename}
              className={`bg-white border border-gray-100 p-4 h-auto rounded-lg ${isOwner ? 'text-white' : 'text-gray-800'}`}
              style={{ maxWidth }}
              loading='lazy'
            />
          </a>
        )

      default: {
        return (
          <a
            href={item.url}
            target='_blank'
            rel='noopener noreferrer'
            download={filename}
            className='block w-full h-auto'>
            <div className='flex items-top justify-between cursor-pointer hover:bg-gray-50 p-2 rounded-lg'>
              <div className={`text-xs text-gray-800 w-[80%]`}>
                <div className='font-medium break-all'>{filename}</div>
                <div className='hover:underline text-blue-500 mt-1'>
                  다운로드
                </div>
              </div>
              <div className='flex items-center justify-center rounded-full bg-gray-100 w-10 h-10'>
                <Download className='w-5 h-5 text-gray-700' />
              </div>
            </div>
          </a>
        )
      }
    }
  }
  return (
    <div
      className={`flex ${isOwner ? 'justify-end' : 'justify-start'} w-full rounded-lg p-2`}>
      {separatedFile()}
    </div>
  )
}
