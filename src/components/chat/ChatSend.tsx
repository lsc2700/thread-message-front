import React, { useRef, useState } from 'react'
import {
  getPresignedUrl,
  uploadFileToS3,
  recordFileUpload
} from '@apis/chatApi/fileUpload'
import AdminChatShareModal from './AdminChatShareModal'

interface ChatSendProps {
  newMessage: string
  setNewMessage: React.Dispatch<React.SetStateAction<string>>
  handleSendMessage: (imageUrl?: string) => void
  chatRoomId?: string
  userId: number
  isFullScreen: boolean
  isFirstMessage: boolean
}

export default function ChatSend({
  newMessage,
  setNewMessage,
  handleSendMessage,
  chatRoomId,
  userId,
  isFullScreen,
  isFirstMessage
}: ChatSendProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      console.error('handleFileChange file error.')
      return
    }
    if (!chatRoomId) {
      console.error('handleFileChange roomId error.')
      return
    }

    try {
      setIsUploading(true)

      const presignedUrlResponse = await getPresignedUrl([
        {
          chatRoomId,
          userId,
          filename: file.name,
          contentType: file.type
        }
      ])

      if (presignedUrlResponse.length === 0) {
        throw new Error('Failed to get presigned URL')
      }

      const { presignedUrl, s3Key, requiredHeaders } = presignedUrlResponse[0]

      // 2. Upload file to S3
      try {
        await uploadFileToS3(
          file,
          presignedUrl,
          requiredHeaders['Content-Type']
        )
      } catch (error) {
        console.error('S3 upload error:', error)
        throw new Error('Failed to upload file to S3')
      }

      // 3. Record the upload
      const recordResponse = await recordFileUpload([
        {
          chatRoomId,
          userId,
          filename: file.name,
          contentType: file.type,
          s3Key
        }
      ])

      if (recordResponse && recordResponse.length > 0) {
        // 이미지 URL 생성
        const imageUrl = `${import.meta.env.VITE_API_S3_IMAGE_URL}/${recordResponse[0].s3Key}`
        // 이미지 URL을 메시지로 설정하고 전송
        handleSendMessage(imageUrl)
      }

      // Clear the input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Failed to upload file:', error)
      alert('파일 업로드에 실패했습니다.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <>
      <div className='p-3 border-t border-gray-200 bg-white flex items-center w-full gap-2'>
        {isFullScreen && (
          <button
            onClick={() => setShowShareModal(true)}
            className='p-1.5 text-blue-600 hover:text-blue-800 cursor-pointer rounded-lg transition-colors flex items-center text-sm md:text-base'
            title='채팅방 공유'>
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
              />
            </svg>
          </button>
        )}

        <input
          type='file'
          // accept='.jpg,.jpeg,.png,.gif,.mp4,.mp3,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar'
          className='hidden'
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || isFirstMessage}
          className={`text-gray-400 cursor-pointer bg-gray-100 rounded-lg p-2 hover:bg-gray-200 hover:text-gray-500 transition-colors ${
            isUploading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          title='이미지 업로드'>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            className='h-6 w-6'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 4v16m8-8H4'
            />
          </svg>
        </button>
        <input
          type='text'
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          disabled={isFirstMessage}
          placeholder={
            !isFirstMessage ? '메시지를 입력하세요.' : '답변 생성중 입니다.'
          }
          className='flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSendMessage()
            }
          }}
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!newMessage.trim() || isFirstMessage}
          className='px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium'>
          전송
        </button>
      </div>

      {isFullScreen && (
        <AdminChatShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          roomId={chatRoomId ?? crypto.randomUUID()}
          roomName='채팅방'
        />
      )}
    </>
  )
}
