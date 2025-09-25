import React from 'react';
import { FaUser, FaRegComment, FaMapMarkerAlt, FaExclamationTriangle, FaEyeSlash, FaTimes } from 'react-icons/fa';
import { Thread } from '../../types/thread';

interface ThreadWithStoreName extends Thread {
  storeName?: string;
}
import { EmotionType } from '../../types/thread';
import { EMOTION_CONFIG } from '../../lib/emotionUtils';

interface ThreadDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  thread: ThreadWithStoreName | null;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  onEmotionClick?: (threadId: number, emotionType: EmotionType) => void;
}

export const ThreadDetailModal: React.FC<ThreadDetailModalProps> = ({
  isOpen,
  onClose,
  thread,
  formatTime,
  getTopEmotion,
  onEmotionClick
}) => {
  if (!isOpen || !thread) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[80vh] overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">게시글 상세</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-1"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        {/* 콘텐츠 */}
        <div className="p-4 overflow-y-auto max-h-[calc(80vh-120px)]">
          <div className="flex space-x-3 mb-4">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <FaUser className="text-white text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-2">
                <span className="font-bold text-gray-900 text-sm">
                  {thread.isAnonymous ? thread.anonymousId : thread.author.displayName}
                </span>
                {thread.isAnonymous && (
                  <span className="flex items-center space-x-1 bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">
                    <FaEyeSlash className="text-xs" />
                    <span>익명</span>
                  </span>
                )}
                <span className="text-gray-500">·</span>
                <span className="text-gray-500 text-xs">{formatTime(thread.createdAt)}</span>
                {thread.isPrivate && thread.storeName && (
                  <>
                    <span className="text-gray-500">·</span>
                    <span className="flex items-center space-x-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                      <FaMapMarkerAlt className="text-xs" />
                      <span>{thread.storeName}</span>
                    </span>
                  </>
                )}
                {thread.isFiltered && (
                  <span className="flex items-center space-x-1 bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">
                    <FaExclamationTriangle className="text-xs" />
                    <span>필터링됨</span>
                  </span>
                )}
              </div>
              <div className="text-gray-900 text-sm leading-relaxed whitespace-pre-line">
                {thread.content}
              </div>
              {thread.images && thread.images.length > 0 && (
                <div className="mt-3">
                  <img
                    src={thread.images[0]}
                    alt="첨부 이미지"
                    className="w-full max-w-md rounded-lg object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 인터랙션 버튼들 */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <button
              onClick={() => onEmotionClick?.(thread.id, 'like')}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs transition-colors"
            >
              {(() => {
                const topEmotion = getTopEmotion(thread.emotionCounts);
                return (
                  <>
                    <span className="text-sm">{topEmotion.icon}</span>
                    <span className="text-xs font-medium">{topEmotion.count}</span>
                  </>
                );
              })()}
            </button>

            <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors">
              <FaRegComment className="text-sm" />
              <span className="text-xs">{thread.replyCount}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 