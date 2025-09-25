import React from 'react'

interface ChatLayoutProps {
  children: React.ReactNode
  isFullScreen: boolean
}

export default function ChatLayout({
  children,
  isFullScreen
}: ChatLayoutProps) {
  return (
    <div
      className={[
        // 공통
        'bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col transition-all duration-300',
        // 위치
        isFullScreen ? 'static' : 'fixed',
        // z-index
        isFullScreen ? 'z-[2]' : 'z-[9999]',
        // 크기/위치 반응형
        isFullScreen
          ? 'flex flex-row static shadow-none border-none w-full md:w-full h-[calc(100vh-(var(--header-height)+var(--bottom-nav-height)))]'
          : 'w-[95vw] h-[80vh] bottom-2 left-1/2 -translate-x-1/2 md:w-[500px] md:bottom-6 md:right-6 md:left-auto md:translate-x-0'
      ].join(' ')}>
      {children}
    </div>
  )
}
