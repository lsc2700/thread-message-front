import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Thread, Comment, User } from '../../types/thread';
import { FaUser, FaRegComment, FaMapMarkerAlt, FaExclamationTriangle, FaEyeSlash, FaCheck, FaClock } from 'react-icons/fa';
import { EmotionType } from '../../types/thread';
import { EMOTION_CONFIG } from '../../lib/emotionUtils';
import { CommentSection } from './CommentSection';

interface ThreadItemProps {
  thread: Thread & { storeName?: string };
  currentUser: User;
  onEmotionClick?: (threadId: number, emotionType: EmotionType) => void;
  onShowEmotionModal?: (threadId: number) => void;
  onShowDetailModal?: (thread: Thread & { storeName?: string }) => void;
  onAddComment?: (threadId: number, content: string, isAnonymous: boolean) => void;
  onCommentEmotionClick?: (threadId: number, commentId: number, emotionType: EmotionType) => void;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
}

export const ThreadItem: React.FC<ThreadItemProps> = ({
  thread,
  currentUser,
  onEmotionClick,
  onShowEmotionModal,
  onShowDetailModal,
  onAddComment,
  onCommentEmotionClick,
  formatTime,
  getTopEmotion
}) => {
  // currentUser가 undefined일 때를 대비한 안전한 처리
  const safeCurrentUser = currentUser || { id: 0, displayName: '사용자' };
  const [isCommentExpanded, setIsCommentExpanded] = useState(false);
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentRefNoImage = useRef<HTMLDivElement>(null);

  // 1:1 문의에서 관리자 답변이 있으면 자동으로 펼치기
  const shouldAutoExpandComments = thread.isPrivate &&
    (thread.threadType === 'user_to_admin' || thread.threadType === 'admin_to_user') &&
    thread.comments && thread.comments.length > 0;

  useEffect(() => {
    if (shouldAutoExpandComments) {
      setIsCommentExpanded(true);
    }
  }, [shouldAutoExpandComments]);

  // 150자 기준으로 펼쳐보기 버튼 표시 여부 결정
  const shouldShowExpandButton = thread.content.length > 150;

  return (
    <div className={`bg-white border-b border-gray-300 hover:bg-gray-50 transition-colors ${thread.isFiltered ? 'opacity-75' : ''}`}>
      <div className="px-3 py-1.5">
        {/* 게시글 내용과 이미지를 함께 표시 */}
        <div className="mb-2">
          {thread.images && thread.images.length > 0 ? (
            <div className="flex space-x-2">
              {/* 이미지 (왼쪽) */}
              <div className="flex-shrink-0">
                <img
                  src={thread.images[0]}
                  alt="첨부 이미지"
                  className="rounded-lg object-cover w-12 h-12"
                />
              </div>
              {/* 텍스트 내용 (오른쪽) */}
              <div className="flex-1 min-w-0">
                <div
                  ref={contentRef}
                  className="text-gray-900 font-medium text-xs leading-tight whitespace-pre-line overflow-hidden"
                >
                  {isContentExpanded ? thread.content : thread.content.slice(0, 150)}
                  {!isContentExpanded && thread.content.length > 150 && '...'}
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
              </div>
            </div>
          ) : (
            /* 이미지가 없는 경우 */
            <div>
              <div
                ref={contentRefNoImage}
                className="text-gray-900 font-medium text-xs leading-tight whitespace-pre-line overflow-hidden"
              >
                {isContentExpanded ? thread.content : thread.content.slice(0, 150)}
                {!isContentExpanded && thread.content.length > 150 && '...'}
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
            </div>
          )}
        </div>

        {/* 인터랙션 요소들을 한 줄에 배치 */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center space-x-2">
            {/* 1:1 문의가 아닌 경우에만 이모티콘과 기타 정보 표시 */}
            {!thread.isPrivate ? (
              <>
                {/* 이모티콘 반응 - 직관적인 하트 시스템 */}
                <button
                  onClick={() => {
                    console.log('이모티콘 버튼 클릭됨:', thread.id);
                    console.log('onShowEmotionModal 함수:', onShowEmotionModal);
                    onShowEmotionModal?.(thread.id);
                  }}
                  className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-all duration-200 ${thread.userEmotions && thread.userEmotions.length > 0
                      ? 'bg-red-100 hover:bg-red-200 border border-red-200'
                      : 'bg-gray-100 hover:bg-gray-200 border border-gray-200'
                    }`}
                >
                  {(() => {
                    const userEmotion = thread.userEmotions && thread.userEmotions.length > 0 ? thread.userEmotions[0] : null;
                    const emotionConfig = userEmotion ? EMOTION_CONFIG[userEmotion as keyof typeof EMOTION_CONFIG] : null;
                    const totalReactions = Object.values(thread.emotionCounts || {}).reduce((sum, count) => sum + count, 0);

                    return (
                      <>
                        <span className="text-sm">
                          {userEmotion && emotionConfig ? emotionConfig.icon : '🤍'}
                        </span>
                        <span className="text-xs font-medium text-gray-700">
                          {totalReactions > 0 ? totalReactions : ''}
                        </span>
                        {userEmotion && (
                          <span className="text-xs text-gray-500">선택됨</span>
                        )}
                      </>
                    );
                  })()}
                </button>

                {/* 구분선 */}
                <span className="text-gray-200 text-xs">|</span>

                {/* 닉네임 */}
                <div className="flex items-center space-x-1">
                  <span className={`text-xs ${thread.author.id === safeCurrentUser.id
                      ? 'text-blue-600 font-bold'
                      : 'text-gray-400'
                    }`}>
                    {thread.isAnonymous ? thread.anonymousId : thread.author.displayName}
                  </span>
                  {thread.author.id === safeCurrentUser.id && (
                    <span className="text-xs text-blue-600">(나)</span>
                  )}
                  {thread.isAnonymous && (
                    <span className="text-xs text-gray-500">(익명)</span>
                  )}
                </div>

                {/* 구분선 */}
                <span className="text-gray-200 text-xs">|</span>

                {/* 작성시간 */}
                <span className="text-gray-300 text-xs">{formatTime(thread.createdAt)}</span>

                {/* 구분선 */}
                <span className="text-gray-200 text-xs">|</span>

                {/* 댓글 */}
                <button
                  onClick={() => setIsCommentExpanded(!isCommentExpanded)}
                  className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <FaRegComment className="text-xs" />
                  <span className="text-xs">{thread.replyCount}</span>
                </button>
              </>
            ) : (
              /* 1:1 문의에서는 시간만 표시 */
              <>
                {/* 작성시간 */}
                <span className="text-gray-400 text-xs">{formatTime(thread.createdAt)}</span>
              </>
            )}
          </div>
        </div>

        {/* 댓글 섹션 */}
        {onAddComment && onCommentEmotionClick && (
          <CommentSection
            comments={thread.comments || []}
            currentUser={safeCurrentUser}
            onAddComment={(content, isAnonymous) => onAddComment(thread.id, content, isAnonymous)}
            onEmotionClick={(commentId, emotionType) => onCommentEmotionClick(thread.id, commentId, emotionType)}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            isExpanded={isCommentExpanded}
            onToggleExpanded={() => setIsCommentExpanded(!isCommentExpanded)}
            isPrivate={thread.isPrivate}
          />
        )}

        {/* 1:1 문의에서 답변 내용 미리보기 */}
        {thread.isPrivate && thread.comments && thread.comments.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2 mb-2">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm font-medium text-blue-700">
                {thread.comments[0].author.displayName}
              </span>
              <span className="text-gray-400 text-xs">·</span>
              <span className="text-gray-400 text-xs">{formatTime(thread.comments[0].createdAt)}</span>
            </div>
            <div className="text-sm text-blue-900 leading-relaxed whitespace-pre-line max-h-32 overflow-y-auto">
              {thread.comments[0].content.length > 200
                ? `${thread.comments[0].content.substring(0, 200)}...`
                : thread.comments[0].content
              }
            </div>
            {thread.comments[0].content.length > 200 && (
              <button
                onClick={() => setIsCommentExpanded(!isCommentExpanded)}
                className="text-blue-600 text-xs mt-2 hover:text-blue-700 transition-colors font-medium"
              >
                전체 답변 보기
              </button>
            )}
          </div>
        )}

        {/* 추가 정보 (필요시) */}
        <div className="flex items-center space-x-2 mt-1">
          {thread.isFiltered && (
            <span className="flex items-center space-x-1 bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">
              <FaExclamationTriangle className="text-xs" />
              <span>필터링됨</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}; 