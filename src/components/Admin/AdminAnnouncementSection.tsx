import React from 'react';
import { Thread } from '../../types/thread';
import { FaBullhorn } from 'react-icons/fa';

interface AdminAnnouncementSectionProps {
  threads: Thread[];
  formatTime: (dateString: string) => string;
}

export const AdminAnnouncementSection: React.FC<AdminAnnouncementSectionProps> = ({
  threads,
  formatTime
}) => {
  // 관리자 공지사항만 필터링
  const announcementThreads = threads.filter(thread => 
    thread.threadType === 'middle_announcement' || 
    thread.threadType === 'master_announcement'
  );

  return (
    <div className="bg-white min-h-screen">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <FaBullhorn className="text-blue-500 text-lg" />
          <h2 className="text-lg font-bold text-gray-900">관리자 공지사항</h2>
        </div>
        <p className="text-xs text-gray-500 mt-1">중간관리자와 마스터관리자의 공지사항을 확인하세요</p>
      </div>
      
      <div className="pb-32">
        {announcementThreads.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FaBullhorn className="text-3xl mx-auto mb-3 text-gray-300" />
            <p className="text-sm">공지사항이 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {announcementThreads.map((thread) => (
              <div key={thread.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <FaBullhorn className="text-blue-500 text-sm" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {thread.author.displayName}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTime(thread.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                            {thread.threadType === 'middle_announcement' ? '중간관리자' : '마스터관리자'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-900 leading-relaxed">
                      {thread.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}; 