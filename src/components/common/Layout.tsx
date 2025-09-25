import React from 'react'
import { Outlet } from 'react-router-dom'
import BottomNavigation from './BottomNavigation'

export default function Layout() {
  return (
    <main className='min-h-screen bg-gray-50 flex flex-col'>
      <div className='flex-1 flex flex-col max-h-[calc(100vh-var(--bottom-nav-height))] min-h-[calc(var(--bottom-nav-height))]'>
        <Outlet />
      </div>
      <BottomNavigation />
    </main>
  )
}
