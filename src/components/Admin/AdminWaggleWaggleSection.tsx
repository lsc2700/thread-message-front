import React, { useState } from 'react';
import { Thread, User } from '../../types/thread';
import { FaUsers, FaPaperPlane } from 'react-icons/fa';

interface AdminWaggleWaggleSectionProps {
  threads: Thread[];
  currentUser: User;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  onShowEmotionModal?: (threadId: number) => void;
  onShowDetailModal?: (thread: Thread) => void;
  onAddComment?: (threadId: number, content: string, isAnonymous: boolean) => void;
  onCreateThread?: (e?: React.MouseEvent) => void;
}

export const AdminWaggleWaggleSection: React.FC<AdminWaggleWaggleSectionProps> = ({
  threads,
  currentUser,
  formatTime,
  getTopEmotion,
  onShowEmotionModal,
  onShowDetailModal,
  onAddComment,
  onCreateThread
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  // 관리자 와글와글만 필터링
  const adminWaggleThreads = threads.filter(thread => thread.threadType === 'admin_waggle');

  const handleReply = (threadId: number) => {
    setReplyingTo(threadId);
  };

  const handleSubmitReply = (threadId: number) => {
    if (newComment.trim() && onAddComment) {
      onAddComment(threadId, newComment, true); // 익명으로 답변
      setNewComment('');
      setReplyingTo(null);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
              <FaUsers className="text-blue-500 text-lg" />
              <h2 className="text-lg font-bold text-gray-900">수다방</h2>
            </div>
          {onCreateThread && (
            <button
              onClick={onCreateThread}
              className="flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
            >
              <FaPaperPlane className="text-xs" />
              <span>작성</span>
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">관리자들의 익명 수다 공간입니다</p>
      </div>
      
      <div className="pb-32">
        {adminWaggleThreads.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FaUsers className="text-3xl mx-auto mb-3 text-gray-300" />
            <p className="text-sm">아직 게시글이 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {adminWaggleThreads.map((thread) => (
              <div key={thread.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <FaUsers className="text-blue-500 text-sm" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {thread.isAnonymous ? thread.anonymousId || '익명관리자' : thread.author.displayName}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTime(thread.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                            관리자
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-900 leading-relaxed mb-3">
                      {thread.content}
                    </div>

                    {/* 댓글 목록 */}
                    {thread.comments && thread.comments.length > 0 && (
                      <div className="ml-6 border-l-2 border-gray-200 pl-4">
                        {thread.comments.map((comment) => (
                          <div key={comment.id} className="mb-3">
                            <div className="flex items-center space-x-2 mb-1">
                              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                <FaUsers className="text-green-500 text-xs" />
                              </div>
                              <span className="text-xs font-medium text-gray-700">
                                {comment.isAnonymous ? comment.anonymousId || '익명관리자' : comment.author.displayName}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatTime(comment.createdAt)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                              {comment.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 답변 입력 */}
                    {replyingTo === thread.id && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="답변을 입력하세요..."
                          className="w-full h-20 p-2 border border-gray-300 rounded resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <div className="flex justify-end space-x-2 mt-2">
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setNewComment('');
                            }}
                            className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800"
                          >
                            취소
                          </button>
                          <button
                            onClick={() => handleSubmitReply(thread.id)}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                          >
                            답변
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 액션 버튼 */}
                    <div className="flex items-center space-x-2 mt-3">
                      <button
                        onClick={() => handleReply(thread.id)}
                        className="flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
                      >
                        <FaPaperPlane className="text-xs" />
                        <span>답변</span>
                      </button>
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