import React from 'react';
import { Thread } from '../../types/thread';
import { FaBullhorn, FaChevronRight } from 'react-icons/fa';
import { ThreadItem } from '../common/ThreadItem';
import { PreviewThreadItem } from '../common/PreviewThreadItem';

interface AnnouncementSectionProps {
  threads: Thread[];
  currentUser: any;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  onShowEmotionModal?: (threadId: number) => void;
  isPreview?: boolean;
  maxPreviewItems?: number;
  storeId?: number;
}

export const AnnouncementSection: React.FC<AnnouncementSectionProps> = ({
  threads,
  currentUser,
  formatTime,
  getTopEmotion,
  onShowEmotionModal,
  isPreview = false,
  maxPreviewItems = 2,
  storeId
}) => {
  const announcementThreads = threads.filter(thread => 
    thread.isAnnouncement && !thread.isPrivate
  );

  const filteredThreads = storeId 
    ? announcementThreads.filter(thread => thread.author.storeId === storeId)
    : announcementThreads;

  const displayThreads = isPreview ? filteredThreads.slice(0, maxPreviewItems) : filteredThreads;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FaBullhorn className="text-blue-500 text-lg" />
            <h2 className="text-lg font-bold text-gray-900">공지사항</h2>
            <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-medium">
              {filteredThreads.length}
            </span>
          </div>
          <FaChevronRight className="text-gray-400" />
        </div>
      </div>
      <div className={`${isPreview ? 'max-h-48' : 'max-h-96'} overflow-y-auto`}>
        {displayThreads.length > 0 ? (
          displayThreads.map(thread => (
            isPreview ? (
              <PreviewThreadItem 
                key={thread.id} 
                thread={thread} 
                formatTime={formatTime}
              />
            ) : (
              <ThreadItem 
                key={thread.id} 
                thread={thread} 
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={onShowEmotionModal}
              />
            )
          ))
        ) : (
          <div className="p-4 text-center text-gray-500">
            <FaBullhorn className="text-xl mx-auto mb-2 text-gray-300" />
            <p className="text-sm">새로운 공지사항이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}; 