import React from 'react'
import { FaHome, FaUsers, FaBell, FaUser } from 'react-icons/fa'
import { useNavigate, useLocation } from 'react-router-dom'
import { ADMIN_PATH_INFO, USER_PATH_INFO } from '@/constants/storeInfoConstants'

export default function BottomNavigation() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pathname } = location

  const getNavItemClass = (path: string) => {
    const isActive = pathname === path
    return `flex flex-col items-center cursor-pointer py-3 px-4 transition-colors ${
      isActive ? 'text-blue-500' : 'text-gray-500 hover:text-blue-500'
    }`
  }

  if (pathname.includes('admin')) {
    return (
      <div
        className='fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-2'
        style={{ height: 'var(--bottom-nav-height)' }}>
        <div className='flex justify-around'>
          <button
            className={getNavItemClass(ADMIN_PATH_INFO.ADMIN_HOME)}
            onClick={() => navigate(ADMIN_PATH_INFO.ADMIN_HOME)}>
            <FaHome className='text-lg mb-1' />
            <span className='text-xs'>홈</span>
          </button>
          <button
            className={getNavItemClass(ADMIN_PATH_INFO.ADMIN_CHAT)}
            onClick={() => navigate(ADMIN_PATH_INFO.ADMIN_CHAT)}>
            <FaBell className='text-lg mb-1' />
            <span className='text-xs'>알림</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className='fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-2'
      style={{ height: 'var(--bottom-nav-height)' }}>
      <div className='flex justify-around'>
        <button
          className={getNavItemClass(USER_PATH_INFO.USER_HOME)}
          onClick={() => navigate(USER_PATH_INFO.USER_HOME)}>
          <FaHome className='text-lg mb-1' />
          <span className='text-xs'>홈</span>
        </button>
        <button
          className={getNavItemClass(USER_PATH_INFO.USER_COMMUNITY)}
          onClick={() => navigate(USER_PATH_INFO.USER_COMMUNITY)}>
          <FaUsers className='text-lg mb-1' />
          <span className='text-xs'>커뮤니티</span>
        </button>
        <button
          className={getNavItemClass(USER_PATH_INFO.USER_CHAT)}
          onClick={() => navigate(USER_PATH_INFO.USER_CHAT)}>
          <FaBell className='text-lg mb-1' />
          <span className='text-xs'>알림</span>
        </button>
        <button
          className={getNavItemClass(USER_PATH_INFO.USER_MY)}
          onClick={() => navigate(USER_PATH_INFO.USER_MY)}>
          <FaUser className='text-lg mb-1' />
          <span className='text-xs'>MY</span>
        </button>
      </div>
    </div>
  )
}
