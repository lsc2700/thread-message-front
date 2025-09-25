import { AdminChatContainer } from '@/components/chat/AdminChatContainer'
import CommonHeader from '@/components/common/CommonHeader'
import React from 'react'

export default function AdminChatFullScreenWrapper() {
  return (
    <>
      <CommonHeader title='1:1 문의' subText='사용자 문의' />
      <AdminChatContainer isFullScreen={true} />
    </>
  )
}
