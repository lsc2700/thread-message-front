import React, { useState, useEffect, useCallback } from 'react';
import { ThreadType, User } from '../../types/thread';
import { threadsState } from '../../stores/threadStore';
import dayjs from 'dayjs';
import { useRecoilState } from 'recoil';
import { FaRegComment, FaRegHeart, FaRetweet, FaShare, FaPaperPlane, FaImage, FaSmile, FaCog } from 'react-icons/fa';

interface ThreadMasterAdminProps {
  currentUser: User;
}

export const ThreadMasterAdmin: React.FC<ThreadMasterAdminProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'notices' | 'franchise' | 'users' | 'policies'>('notices');
  const [content, setContent] = useState('');
  const [targetFranchiseId, setTargetFranchiseId] = useState<number | null>(null);
  const [targetStoreId, setTargetStoreId] = useState<number | null>(null);
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [isComposing, setIsComposing] = useState(false);

  const [threads, setThreads] = useRecoilState(threadsState);

  const filteredThreads = threads.filter(thread => {
    switch (activeTab) {
      case 'notices':
        return thread.threadType === 'master_notice' && thread.isAnnouncement;
      case 'franchise':
        return thread.threadType === 'admin_to_franchise' || thread.threadType === 'franchise_to_admin';
      case 'users':
        return thread.threadType === 'admin_to_user' || thread.threadType === 'user_to_admin';
      case 'policies':
        return thread.threadType === 'master_notice' && !thread.isAnnouncement;
      default:
        return true;
    }
  });

  // const loadThreads = useCallback(async () => {
  //   try {
  //     const filter: Record<string, string | boolean | string[]> = {};
  //     switch (activeTab) {
  //       case 'notices':
  //         filter.threadType = 'master_notice';
  //         filter.isAnnouncement = true;
  //         break;
  //       case 'franchise':
  //         filter.threadType = ['admin_to_franchise', 'franchise_to_admin'];
  //         break;
  //       case 'users':
  //         filter.threadType = ['admin_to_user', 'user_to_admin'];
  //         break;
  //       case 'policies':
  //         filter.threadType = 'master_notice';
  //         filter.isAnnouncement = false;
  //         break;
  //     }

  //     const response = await threadApi.getThreads(undefined, 20, filter);
  //     setThreads(response.threads);
  //   } catch (error) {
  //     console.error('Failed to load threads:', error);
  //   }
  // }, [activeTab, setThreads]);

  // useEffect(() => {
  //   loadThreads();
  // }, [loadThreads]);

  // const handleCreateThread = async () => {
  //   if (!content.trim()) return;

  //   try {
  //     const newThread = await threadApi.createThread({
  //       content,
  //       threadType: 'master_notice' as ThreadType,
  //       isAnnouncement,
  //       targetFranchiseId: targetFranchiseId || undefined,
  //       targetStoreId: targetStoreId || undefined
  //     });

  //     setThreads(prev => [newThread, ...prev]);
  //     setContent('');
  //     setTargetFranchiseId(null);
  //     setTargetStoreId(null);
  //     setIsAnnouncement(false);
  //     setIsComposing(false);
  //   } catch (error) {
  //     console.error('Failed to create thread:', error);
  //   }
  // };

  const formatTime = (dateString: string) => {
    return dayjs(dateString).format('MM/DD HH:mm');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <FaCog className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">마스터 관리자</h1>
                <p className="text-sm text-gray-500">안녕하세요, {currentUser.displayName}님!</p>
              </div>
            </div>
            <button
              onClick={() => setIsComposing(true)}
              className="bg-purple-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-purple-600 transition-colors"
            >
              새 공지
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex space-x-6 overflow-x-auto">
            <button
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'notices'
                  ? 'border-purple-500 text-purple-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveTab('notices')}
            >
              공지사항
            </button>
            <button
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'franchise'
                  ? 'border-purple-500 text-purple-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveTab('franchise')}
            >
              프랜차이즈 관리
            </button>
            <button
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'users'
                  ? 'border-purple-500 text-purple-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveTab('users')}
            >
              사용자 문의
            </button>
            <button
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${activeTab === 'policies'
                  ? 'border-purple-500 text-purple-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveTab('policies')}
            >
              정책 관리
            </button>
          </div>
        </div>
      </div>

      {/* Compose Thread (Facebook/Twitter style) */}
      {isComposing && (
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-2xl mx-auto px-4 py-4">
            <div className="flex space-x-3">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <FaCog className="text-white text-sm" />
              </div>
              <div className="flex-1">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="새로운 공지사항을 작성하세요..."
                  className="w-full border-none resize-none text-lg placeholder-gray-500 focus:outline-none focus:ring-0"
                  rows={3}
                  autoFocus
                />
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-4">
                    <button className="text-purple-500 hover:bg-purple-50 p-2 rounded-full transition-colors">
                      <FaImage className="text-lg" />
                    </button>
                    <button className="text-purple-500 hover:bg-purple-50 p-2 rounded-full transition-colors">
                      <FaSmile className="text-lg" />
                    </button>
                    <label className="flex items-center space-x-2 text-purple-500 hover:bg-purple-50 p-2 rounded-full transition-colors cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnnouncement}
                        onChange={(e) => setIsAnnouncement(e.target.checked)}
                        className="rounded"
                      />
                      <span className="text-sm">공지사항</span>
                    </label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setIsComposing(false)}
                      className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium"
                    >
                      취소
                    </button>
                    <button
                      // onClick={handleCreateThread}
                      disabled={!content.trim()}
                      className={`px-6 py-2 rounded-full font-medium transition-colors ${content.trim()
                          ? 'bg-purple-500 text-white hover:bg-purple-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      공지하기
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Thread List */}
      <div className="max-w-2xl mx-auto">
        {filteredThreads.map(thread => (
          <div key={thread.id} className="bg-white border-b border-gray-200 hover:bg-gray-50 transition-colors">
            <div className="px-4 py-4">
              <div className="flex space-x-3">
                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <FaCog className="text-white text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-bold text-gray-900">{thread.author.displayName}</span>
                    {thread.isAnnouncement && (
                      <>
                        <span className="text-gray-500">·</span>
                        <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded-full text-xs font-medium">
                          공지사항
                        </span>
                      </>
                    )}
                    <span className="text-gray-500">·</span>
                    <span className="text-gray-500 text-sm">{formatTime(thread.createdAt)}</span>
                  </div>
                  <div className="text-gray-900 text-base leading-relaxed mb-3">
                    {thread.content}
                  </div>
                  <div className="flex items-center justify-between max-w-md">
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-blue-50">
                        <FaRegComment className="text-lg" />
                      </div>
                      <span className="text-sm">댓글</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-green-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-green-50">
                        <FaRetweet className="text-lg" />
                      </div>
                      <span className="text-sm">리트윗</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-red-50">
                        <FaRegHeart className="text-lg" />
                      </div>
                      <span className="text-sm">좋아요</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors group">
                      <div className="p-2 rounded-full group-hover:bg-blue-50">
                        <FaShare className="text-lg" />
                      </div>
                      <span className="text-sm">공유</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Floating Action Button */}
      <button
        className="fixed bottom-6 right-6 md:hidden bg-purple-500 text-white w-14 h-14 rounded-full shadow-lg hover:bg-purple-600 transition-all flex items-center justify-center"
        onClick={() => setIsComposing(true)}
      >
        <FaPaperPlane className="text-xl" />
      </button>

      {/* AdminChatWrapper 추가 */}
      {/* <AdminChatWrapper
        currentUserId={currentUser.id.toString()}
        currentUserName={currentUser.displayName}
        currentUserRole="master_admin"
      /> */}
    </div>
  );
};
