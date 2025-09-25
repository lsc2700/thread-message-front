import React, { useState } from 'react';
import { Thread } from '../../types/thread';
import { FaMapMarkerAlt } from 'react-icons/fa';

interface PreviewThreadItemProps {
  thread: Thread & { storeName?: string };
  formatTime: (dateString: string) => string;
  isHomePreview?: boolean;
}

export const PreviewThreadItem: React.FC<PreviewThreadItemProps> = ({ 
  thread, 
  formatTime,
  isHomePreview = false
}) => {
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const shouldShowExpandButton = thread.content.length > (isHomePreview ? 50 : 150);
  
  return (
    <div className="bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <div className="px-4 py-2">
        <div className="flex items-center space-x-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              {thread.isPrivate && thread.threadType === 'user_to_admin' ? (
                <>
                  <span className="text-gray-400 text-xs">{formatTime(thread.createdAt)}</span>
                  <span className="text-gray-400">·</span>
                  {!thread.comments || thread.comments.length === 0 ? (
                    <span className="flex items-center space-x-1 bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full text-xs">
                      <span>응답 전</span>
                    </span>
                  ) : thread.isResolved ? (
                    <span className="flex items-center space-x-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-xs">
                      <span>조치 완료</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full text-xs">
                      <span>응답 완료 {thread.comments?.length || 0}</span>
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="font-medium text-gray-900 text-xs">{thread.author.displayName}</span>
                  <span className="text-gray-400">·</span>
                  <span className="text-gray-400 text-xs">{formatTime(thread.createdAt)}</span>
                </>
              )}
              {thread.isPrivate && thread.threadType !== 'user_to_admin' && thread.storeName && (
                <>
                  <span className="text-gray-400">·</span>
                  <span className="flex items-center space-x-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-xs">
                    <FaMapMarkerAlt className="text-xs" />
                    <span className="truncate">{thread.storeName}</span>
                  </span>
                </>
              )}
            </div>
            <div className={`text-gray-700 text-xs leading-relaxed ${isHomePreview ? 'line-clamp-1' : ''}`}>
              {isContentExpanded ? thread.content : thread.content.slice(0, isHomePreview ? 50 : 150)}
              {!isContentExpanded && thread.content.length > (isHomePreview ? 50 : 150) && '...'}
            </div>
            {shouldShowExpandButton && (
              <div className="flex items-center justify-end mt-1">
                <button 
                  onClick={() => setIsContentExpanded(!isContentExpanded)}
                  className="text-blue-500 text-xs hover:text-blue-600 transition-colors"
                >
                  {isContentExpanded ? '접기' : '펼쳐보기'}
                </button>
              </div>
            )}
            {thread.images && thread.images.length > 0 && (
              <div className="mt-1">
                <img 
                  src={thread.images[0]} 
                  alt="첨부 이미지"
                  className="w-16 h-16 rounded object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 