import React, { useState } from 'react';
import { Comment, User, EmotionType } from '../../types/thread';
import { FaUser, FaRegComment, FaEyeSlash } from 'react-icons/fa';
import { EMOTION_CONFIG } from '../../lib/emotionUtils';
import dayjs from 'dayjs';

interface CommentSectionProps {
  comments: Comment[];
  currentUser: User;
  onAddComment: (content: string, isAnonymous: boolean) => void;
  onEmotionClick: (commentId: number, emotionType: EmotionType) => void;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
  isPrivate?: boolean; // 1:1 문의 여부
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  comments,
  currentUser,
  onAddComment,
  onEmotionClick,
  formatTime,
  getTopEmotion,
  isExpanded: externalIsExpanded,
  onToggleExpanded,
  isPrivate = false
}) => {
  const [internalIsExpanded, setInternalIsExpanded] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // 외부에서 제어하거나 내부에서 제어
  const isExpanded = externalIsExpanded !== undefined ? externalIsExpanded : internalIsExpanded;
  const setIsExpanded = onToggleExpanded || setInternalIsExpanded;

  const handleSubmitComment = () => {
    if (commentContent.trim()) {
      onAddComment(commentContent.trim(), isAnonymous);
      setCommentContent('');
      setIsAnonymous(false);
      setShowCommentForm(false);
    }
  };

  const CommentItem = ({ comment }: { comment: Comment }) => (
    <div className={`border-t ${isPrivate ? 'border-green-200 bg-green-50' : 'border-gray-100'} py-3 px-2 rounded-lg mx-2 mb-2`}>
      <div className="flex items-start space-x-2">
        <div className={`w-6 h-6 ${isPrivate ? 'bg-green-500' : 'bg-gray-300'} rounded-full flex items-center justify-center flex-shrink-0`}>
          <FaUser className="text-white text-xs" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1 mb-1">
            {!isPrivate ? (
              <>
                <span className={`font-medium text-xs ${isPrivate ? 'text-green-700' : 'text-gray-700'}`}>
                  {comment.isAnonymous ? comment.anonymousId : comment.author.displayName}
                </span>
                {comment.isAnonymous && (
                  <span className="flex items-center space-x-1 bg-gray-100 text-gray-600 px-1 py-0.5 rounded-full text-xs">
                    <FaEyeSlash className="text-xs" />
                    <span>익명</span>
                  </span>
                )}
                <span className="text-gray-400 text-xs">·</span>
                <span className="text-gray-400 text-xs">{formatTime(comment.createdAt)}</span>
              </>
            ) : (
              /* 1:1 문의 답변에서는 시간만 표시 */
              <span className="text-gray-400 text-xs">{formatTime(comment.createdAt)}</span>
            )}
          </div>
          <div className={`text-xs leading-relaxed mb-2 ${isPrivate ? 'text-green-900 font-medium' : 'text-gray-900'}`}>
            {comment.content}
          </div>
          {/* 1:1 문의가 아닌 경우에만 이모티콘 반응 표시 */}
          {!isPrivate && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onEmotionClick(comment.id, 'like')}
                className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-all duration-200 ${comment.userEmotions && comment.userEmotions.length > 0
                    ? 'bg-red-100 hover:bg-red-200 border border-red-200'
                    : 'bg-gray-100 hover:bg-gray-200 border border-gray-200'
                  }`}
              >
                {(() => {
                  const userEmotion = comment.userEmotions && comment.userEmotions.length > 0 ? comment.userEmotions[0] : null;
                  const emotionConfig = userEmotion ? EMOTION_CONFIG[userEmotion as keyof typeof EMOTION_CONFIG] : null;
                  const totalReactions = Object.values(comment.emotionCounts || {}).reduce((sum, count) => sum + count, 0);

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
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`${isPrivate ? 'bg-green-50' : 'bg-gray-50'}`}>
      {/* 댓글 목록 */}
      {isExpanded && (
        <div className="px-3 py-1.5">
          {comments.length > 0 ? (
            <div className="space-y-1">
              {comments.map(comment => (
                <CommentItem key={comment.id} comment={comment} />
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 text-xs">
              아직 댓글이 없습니다.
            </div>
          )}

          {/* 댓글 작성 폼 */}
          <div className="mt-3">
            {showCommentForm ? (
              <div className="space-y-2">
                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="댓글을 입력하세요..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center space-x-1">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="text-blue-500"
                    />
                    <span className="text-xs text-gray-600">익명</span>
                  </label>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowCommentForm(false)}
                      className="text-gray-500 text-xs hover:text-gray-700"
                    >
                      취소
                    </button>
                    <button
                      onClick={handleSubmitComment}
                      disabled={!commentContent.trim()}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${commentContent.trim()
                          ? 'bg-blue-500 text-white hover:bg-blue-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      댓글
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCommentForm(true)}
                className="w-full text-left text-gray-500 text-xs hover:text-gray-700 py-2"
              >
                댓글을 입력하세요...
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}; 