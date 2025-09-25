import { UserChatContainer } from '@/components/chat/UserChatContainer'
import CommonHeader from '@/components/common/CommonHeader'
import React from 'react'

export default function UserChatFullScreenWrapper() {
  return (
    <>
      <CommonHeader title='1:1 문의' subText='관리자와의 문의' />
      <UserChatContainer isFullScreen={true} />
    </>
  )
}
