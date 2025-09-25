import React from 'react'
import StoreListsNav from '@components/user/StoreList/StoreListNav'
import CommonHeader from '@components/common/CommonHeader'

const StoreLists = () => {
  return (
    <>
      <CommonHeader title='지점 선택' />
      <StoreListsNav />
    </>
  )
}

export default StoreLists
