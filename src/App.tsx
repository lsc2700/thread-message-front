import React from 'react'
import { Route, Routes, useParams } from 'react-router-dom'
import { ThreadUser } from './components/user/ThreadUser'
import { ThreadStoreUser } from './components/user/ThreadStoreUser'
import { ThreadWagle } from './components/user/ThreadWagle'
import { ThreadOnebyOne } from './components/user/ThreadOnebyOne'
import { AdminThreadUser } from './components/Admin/AdminThreadUser'
import { ThreadMasterAdmin } from './components/MasterAdmin/ThreadMasterAdmin'
import { MainMockUp } from './components/user/MainMockUp'
import AdminChatPage from './pages/AdminChatPage'
import UserInquiryChat from './components/userChat/UserInquiryChat'
import UserSignIn from '@pages/user/UserSignIn'
import StoreList from '@pages/user/StoreList'
import Layout from '@components/common/Layout'
import AdminSignIn from './pages/admin/AdminSignIn'
import UserChatFullScreenWrapper from './pages/user/UserChatFullScreenWrapper'
import AdminChatFullScreenWrapper from './pages/admin/AdminChatFullScreenWrapper'

// 사용자 채팅 래퍼 컴포넌트 (URL 파라미터 처리)
const UserInquiryChatWrapper = () => {
  const { storeId } = useParams()
  const storeIdNum = parseInt(storeId || '1')

  const currentUser = {
    id: 1,
    username: 'testuser',
    displayName: '테스트 사용자',
    role: 'user' as const,
    storeId: storeIdNum
  }

  return <UserInquiryChat currentUser={currentUser} />
}

// 관리자 채팅 래퍼 컴포넌트 (URL 파라미터 처리)
const AdminChatPageWrapper = () => {
  return <AdminChatPage />
}

// 개별 상점 컴포넌트 (URL 파라미터 처리)
const StoreCommunity = () => {
  const { storeId } = useParams()
  const storeIdNum = parseInt(storeId || '1')

  // 매장별 이름 매핑 (실제로는 API에서 가져올 것)
  const getStoreName = (id: number) => {
    const storeNames: { [key: number]: string } = {
      1: '르하임 스터디카페 과천점',
      2: '르하임 스터디카페 강남점',
      3: '르하임 스터디카페 홍대점',
      4: '르하임 스터디카페 부산점',
      5: '르하임 스터디카페 대구점'
    }
    return storeNames[id] || `르하임 스터디카페 ${id}호점`
  }

  return (
    <ThreadStoreUser
      currentUser={{
        id: 1,
        username: 'testuser',
        displayName: '테스트 사용자',
        role: 'user',
        storeId: storeIdNum
      }}
      storeId={storeIdNum}
      storeName={getStoreName(storeIdNum)}
    />
  )
}

function App() {
  return (
    <>
      <Routes>
        {/* 메인 홈 라우팅 - 가장 먼저 배치 */}
        <Route path='/' element={<MainMockUp />} />

        {/* Thread System Routes */}
        <Route
          path='/threadedmessage/user/:userId'
          element={
            <ThreadUser
              currentUser={{
                id: 1,
                username: 'testuser',
                displayName: '테스트 사용자',
                role: 'user',
                storeId: 1
              }}
            />
          }
        />
        <Route
          path='/threadedmessage/admin/:userId'
          element={
            <ThreadUser
              currentUser={{
                id: 2,
                username: 'admin',
                displayName: '매장 관리자',
                role: 'manager',
                storeId: 1
              }}
            />
          }
        />
        <Route
          path='/threadedmessage/wagle'
          element={
            <ThreadWagle
              currentUser={{
                id: 1,
                username: 'testuser',
                displayName: '테스트 사용자',
                role: 'user',
                storeId: 1
              }}
            />
          }
        />
        <Route
          path='/threadedmessage/onebyone'
          element={
            <ThreadOnebyOne
              currentUser={{
                id: 1,
                username: 'testuser',
                displayName: '테스트 사용자',
                role: 'user',
                storeId: 1
              }}
              storeName='르하임 스터디카페 과천점'
            />
          }
        />

        {/* 개별 상점 커뮤니티 라우팅 */}
        <Route
          path='/threadedmessage/store/:storeId'
          element={<StoreCommunity />}
        />

        {/* 통합 관리자 커뮤니티 라우팅 */}
        <Route
          path='/threadedmessage/admin/:storeId'
          element={
            <AdminThreadUser
              currentUser={{
                id: 100,
                username: 'store_admin',
                displayName: '매장관리자',
                role: 'manager',
                storeId: 1
              }}
              storeId={1}
              storeName='르하임 스터디카페 과천점'
            />
          }
        />

        {/* 마스터 관리자 라우팅 */}
        <Route
          path='/threadedmessage/masteradmin'
          element={
            <ThreadMasterAdmin
              currentUser={{
                id: 100,
                username: 'masteradmin',
                displayName: '마스터 관리자',
                role: 'master',
                franchiseId: 1
              }}
            />
          }
        />

        {/* 사용자 채팅 페이지 라우팅 */}
        <Route
          path='/threadedmessage/chat/user/:storeId'
          element={<UserInquiryChatWrapper />}
        />

        {/* 관리자 채팅 페이지 라우팅 (상점별) */}
        <Route
          path='/threadedmessage/chat/admin/:storeId'
          element={<AdminChatPageWrapper />}
        />

        {/* User Routes */}
        <Route path='/user' element={<Layout />}>
          <Route path='signin' element={<UserSignIn />} />
          <Route path='home' element={<StoreList />} />
          <Route path='findpassword' element={<AdminChatPageWrapper />} />
          <Route path='signup' element={<AdminChatPageWrapper />} />
          {/* <Route path='chat' element={<AdminChatPageWrapper />} /> */}
          <Route path='chat' element={<UserChatFullScreenWrapper />} />
          <Route path='my' element={<AdminChatPageWrapper />} />
          <Route
            path='community'
            element={
              <ThreadUser
                currentUser={{
                  id: 1,
                  username: 'testuser',
                  displayName: '테스트 사용자',
                  role: 'user',
                  storeId: 1
                }}
              />
            }
          />
        </Route>

        <Route path='/admin' element={<Layout />}>
          <Route path='signin' element={<AdminSignIn />} />
          <Route path='home' element={<AdminChatPageWrapper />} />
          <Route path='chat' element={<AdminChatFullScreenWrapper />} />
        </Route>

        {/* 404 페이지 - 모든 경로에 매치되지 않을 때 */}
        <Route path='*' element={<MainMockUp />} />
      </Routes>
    </>
  )
}

export default App
