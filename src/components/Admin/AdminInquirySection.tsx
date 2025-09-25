import React from 'react';
import { Thread, User } from '../../types/thread';
import { FaEnvelope, FaChevronRight, FaPaperPlane } from 'react-icons/fa';
import { ThreadItem } from '../common/ThreadItem';
import { PreviewThreadItem } from '../common/PreviewThreadItem';

interface AdminInquirySectionProps {
  threads: Thread[];
  currentUser: User;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  onShowEmotionModal?: (threadId: number) => void;
  onShowDetailModal?: (thread: Thread & { storeName?: string }) => void;
  isPreview?: boolean;
  maxPreviewItems?: number;
  storeId?: number;
  onCreateInquiry?: (e?: React.MouseEvent) => void;
}

export const AdminInquirySection: React.FC<AdminInquirySectionProps> = ({
  threads,
  currentUser,
  formatTime,
  getTopEmotion,
  onShowEmotionModal,
  onShowDetailModal,
  isPreview = false,
  maxPreviewItems = 2,
  storeId,
  onCreateInquiry
}) => {
  const adminInquiryThreads = threads.filter(thread => 
    thread.threadType === 'admin_to_master' && thread.isPrivate
  );

  const filteredThreads = storeId 
    ? adminInquiryThreads.filter(thread => thread.author.storeId === storeId)
    : adminInquiryThreads;

  const displayThreads = isPreview ? filteredThreads.slice(0, maxPreviewItems) : filteredThreads;

  return (
    <div className="bg-white">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FaEnvelope className="text-blue-500 text-lg" />
            <h2 className="text-lg font-bold text-gray-900">1:1 문의</h2>
          </div>
          <div className="flex items-center space-x-2">
            {onCreateInquiry && (
              <button
                onClick={onCreateInquiry}
                className="flex items-center space-x-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
              >
                <FaPaperPlane className="text-xs" />
                <span>작성</span>
              </button>
            )}
            <FaChevronRight className="text-gray-400" />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-1">중간관리자&마스터관리자에게 문의합니다</p>
      </div>
      <div className={`${isPreview ? 'max-h-48' : 'min-h-screen pb-32'} overflow-y-auto`}>
        {displayThreads.length > 0 ? (
          <div className="space-y-1 pb-4">
            {displayThreads.map(thread => (
              isPreview ? (
                <div 
                  key={thread.id}
                  onClick={() => onShowDetailModal?.(thread)}
                  className="cursor-pointer"
                >
                  <PreviewThreadItem 
                    thread={thread} 
                    formatTime={formatTime}
                  />
                </div>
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
            ))}
          </div>
        ) : (
          <div className="p-6 text-center">
            <FaEnvelope className="text-2xl mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-500 mb-4">새로운 문의가 없습니다</p>
            <button className="bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-blue-600 transition-colors">
              문의하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}; 