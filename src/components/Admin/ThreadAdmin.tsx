import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Thread, User } from '../../types/thread';
import { threadsState, currentUserState } from '../../stores/threadStore';
import dayjs from 'dayjs';
import { useRecoilState } from 'recoil';
import { FaUser, FaBell, FaHome, FaUsers, FaEnvelope, FaCheck, FaReply } from 'react-icons/fa';
import { getInquiryThreads } from '../../lib/permissions';
import { RankingModal } from '../common/RankingModal';

interface ThreadAdminProps {
  currentUser: User;
  storeId: number;
  storeName: string;
}

export const ThreadAdmin: React.FC<ThreadAdminProps> = ({
  currentUser,
  storeId,
  storeName
}) => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'pending' | 'responded' | 'resolved'>('pending');
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  const [threads, setThreads] = useRecoilState(threadsState);
  const [, setCurrentUserRecoil] = useRecoilState(currentUserState);

  useEffect(() => {
    setCurrentUserRecoil(currentUser);
    // 매장별 관리자 목업 데이터로 초기화
    const generateAdminMockData = () => {
      const mockThreads: (Thread & { storeName?: string })[] = [
        // 답변 대기 중인 문의
        {
          id: 7,
          content: "안녕하세요! 시설 이용에 대해 문의드립니다. 조용한 공간이 있나요? 시험 준비 중이라 조용한 곳에서 공부하고 싶습니다.",
          author: { id: 5, username: 'sunny_study', displayName: '햇살공부', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(30, 'minute').toISOString(),
          updatedAt: dayjs().subtract(30, 'minute').toISOString(),
          likeCount: 0,
          replyCount: 0,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'user_to_admin',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetUserId: 100,
          targetStoreId: storeId,
          storeName: storeName,
          comments: []
        },
        {
          id: 8,
          content: "안녕하세요! 예약 시스템에 문제가 있어서 문의드립니다. 예약했는데 확인 메일이 안 와서 걱정되네요. 확인 부탁드려요.",
          author: { id: 1, username: 'study_lover', displayName: '공부러버', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(1, 'hour').toISOString(),
          updatedAt: dayjs().subtract(1, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 1,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'user_to_admin',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetUserId: 100,
          targetStoreId: storeId,
          storeName: storeName,
          comments: [
            {
              id: 1,
              content: "안녕하세요! 예약 확인해주셔서 감사합니다. 이제 정상적으로 예약이 완료되었네요. 빠른 답변 감사드려요! 👍",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(30, 'minute').toISOString(),
              updatedAt: dayjs().subtract(30, 'minute').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 9,
          content: "안녕하세요! 주차 공간이 부족해서 문의드립니다. 주말에 방문할 예정인데 주차가 가능한지 확인 부탁드려요.",
          author: { id: 2, username: 'exam_fighter', displayName: '시험전사', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(3, 'hour').toISOString(),
          updatedAt: dayjs().subtract(3, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 1,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'user_to_admin',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetUserId: 100,
          targetStoreId: storeId,
          storeName: storeName,
          comments: [
            {
              id: 2,
              content: "안녕하세요! 주차 관련 문의 감사합니다. 주말에도 지하 1층 주차장을 이용하실 수 있으며, 2시간 무료입니다. 주차 공간이 부족할 경우 근처 공영주차장도 이용 가능합니다. 편리하게 이용하세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(2, 'hour').toISOString(),
              updatedAt: dayjs().subtract(2, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 10,
          content: "안녕하세요! 시설 이용에 대해 문의드립니다. 무료 와이파이 비밀번호가 변경되었나요? 연결이 안 되서 문의드립니다.",
          author: { id: 3, username: 'friendly_student', displayName: '친절한학생', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(4, 'hour').toISOString(),
          updatedAt: dayjs().subtract(4, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 1,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'user_to_admin',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetUserId: 100,
          targetStoreId: storeId,
          storeName: storeName,
          comments: [
            {
              id: 3,
              content: "안녕하세요! 와이파이 관련 문의 감사합니다. 현재 와이파이 비밀번호는 'study2024'입니다. 혹시 연결이 안 되시면 매장 관리자에게 말씀해 주세요. 편리하게 이용하세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(3, 'hour').toISOString(),
              updatedAt: dayjs().subtract(3, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 11,
          content: "안녕하세요! 예약 취소하고 싶은데 어떻게 해야 하나요? 예약한 시간에 갈 수 없게 되었습니다.",
          author: { id: 4, username: 'study_tip_master', displayName: '공부팁마스터', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(6, 'hour').toISOString(),
          updatedAt: dayjs().subtract(6, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 1,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'user_to_admin',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetUserId: 100,
          targetStoreId: storeId,
          storeName: storeName,
          comments: [
            {
              id: 4,
              content: "안녕하세요! 예약 취소 관련 문의 감사합니다. 예약 취소는 앱에서 직접 가능하며, 예약 시간 2시간 전까지는 무료 취소가 가능합니다. 앱 > 예약 > 취소 버튼을 눌러주세요. 추가 문의사항이 있으시면 언제든 연락주세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(5, 'hour').toISOString(),
              updatedAt: dayjs().subtract(5, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        }
      ];
      return mockThreads;
    };
    setThreads(generateAdminMockData());
  }, [currentUser, storeId, setCurrentUserRecoil, setThreads, storeName]);

  const handleAddReply = (threadId: number, content: string) => {
    const newReply = {
      id: Date.now(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likeCount: 0,
      isLiked: false
    };

    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          comments: [...(thread.comments || []), newReply],
          replyCount: (thread.replyCount || 0) + 1
        };
      }
      return thread;
    }));

    setReplyContent('');
    setReplyingTo(null);
  };

  const handleResolveThread = (threadId: number) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          isResolved: true
        };
      }
      return thread;
    }));
  };

  const formatTime = (dateString: string) => {
    const now = dayjs();
    const date = dayjs(dateString);
    const diffMinutes = now.diff(date, 'minute');
    const diffHours = now.diff(date, 'hour');
    const diffDays = now.diff(date, 'day');

    if (diffMinutes < 1) return '방금 전';
    if (diffMinutes < 60) return `${diffMinutes}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    if (diffDays < 7) return `${diffDays}일 전`;
    return date.format('MM/DD');
  };

  // 1:1 문의 필터링
  const inquiryThreads = getInquiryThreads(threads, currentUser, storeId);
  const pendingThreads = inquiryThreads.filter(thread => !thread.comments || thread.comments.length === 0);
  const respondedThreads = inquiryThreads.filter(thread => thread.comments && thread.comments.length > 0 && !thread.isResolved);
  const resolvedThreads = inquiryThreads.filter(thread => thread.isResolved);

  const displayThreads = activeSection === 'pending' ? pendingThreads :
    activeSection === 'responded' ? respondedThreads : resolvedThreads;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <FaUser className="text-white text-sm" />
              </div>
              <div>
                <h1 className="text-base font-bold text-gray-900">{storeName} 관리자</h1>
                <p className="text-xs text-gray-500">1:1 문의 관리</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowRankingModal(true)}
                className="flex items-center space-x-1 px-2 py-1 bg-yellow-500 text-white rounded-full text-xs font-medium hover:bg-yellow-600 transition-colors"
              >
                <span>🏆</span>
                <span>랭킹</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section Badges */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-1">
          <div className="flex space-x-2">
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'pending'
                  ? 'bg-orange-100 text-orange-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('pending')}
            >
              응답 전
              {pendingThreads.length > 0 && (
                <span className="ml-1 bg-orange-500 text-white text-xs px-1 py-0.5 rounded-full">
                  {pendingThreads.length}
                </span>
              )}
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'responded'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('responded')}
            >
              응답 완료
              {respondedThreads.length > 0 && (
                <span className="ml-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded-full">
                  {respondedThreads.length}
                </span>
              )}
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'resolved'
                  ? 'bg-green-100 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('resolved')}
            >
              {resolvedThreads.length > 0 && (
                <span className="ml-1 bg-green-500 text-white text-xs px-1 py-0.5 rounded-full">
                  {resolvedThreads.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto flex-1 flex flex-col">
        <div className="bg-white">
          {displayThreads.length > 0 ? (
            displayThreads.map(thread => (
              <div key={thread.id} className="border-b border-gray-200 p-4">
                {/* 문의 내용 */}
                <div className="mb-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {thread.author.displayName}
                    </span>
                    <span className="text-gray-400 text-xs">·</span>
                    <span className="text-gray-400 text-xs">{formatTime(thread.createdAt)}</span>
                  </div>
                  <div className="text-sm text-gray-900 leading-relaxed">
                    {thread.content}
                  </div>
                </div>

                {/* 답변 내용 (완료된 경우) */}
                {thread.comments && thread.comments.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-medium text-green-700">
                        {thread.comments[0].author.displayName}
                      </span>
                      <span className="text-gray-400 text-xs">·</span>
                      <span className="text-gray-400 text-xs">{formatTime(thread.comments[0].createdAt)}</span>
                      <span className="flex items-center space-x-1 bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs">
                        <FaUser className="text-xs" />
                        <span>관리자 답변</span>
                      </span>
                    </div>
                    <div className="text-sm text-green-900 leading-relaxed">
                      {thread.comments[0].content}
                    </div>
                  </div>
                )}

                {/* 답변 작성 (대기 중인 경우) */}
                {activeSection === 'pending' && (
                  <div className="border-t border-gray-200 pt-3">
                    {replyingTo === thread.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          placeholder="답변을 입력하세요..."
                          className="w-full p-2 border border-gray-300 rounded-lg text-sm resize-none"
                          rows={3}
                        />
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleAddReply(thread.id, replyContent)}
                            disabled={!replyContent.trim()}
                            className="flex items-center space-x-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                          >
                            <FaReply className="text-xs" />
                            <span>답변하기</span>
                          </button>
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyContent('');
                            }}
                            className="px-3 py-1.5 text-gray-500 hover:text-gray-700 text-sm transition-colors"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReplyingTo(thread.id)}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                      >
                        <FaReply className="text-xs" />
                        <span>답변하기</span>
                      </button>
                    )}
                  </div>
                )}

                {/* 조치 완료 버튼 (응답 완료된 경우) */}
                {activeSection === 'responded' && (
                  <div className="border-t border-gray-200 pt-3">
                    <button
                      onClick={() => handleResolveThread(thread.id)}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                    >
                      <FaCheck className="text-xs" />
                      <span>조치 완료</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-6 text-center">
              <FaEnvelope className="text-2xl mx-auto mb-3 text-gray-300" />
              <p className="text-sm text-gray-500 mb-4">
                {activeSection === 'pending' ? '응답 대기 중인 문의가 없습니다' :
                  activeSection === 'responded' ? '응답 완료된 문의가 없습니다' :
                    '조치 완료된 문의가 없습니다'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-1">
        <div className="flex justify-around">
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500"
            onClick={() => navigate('/')}
          >
            <FaHome className="text-lg mb-1" />
            <span className="text-xs">홈</span>
          </button>
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-blue-500"
          >
            <FaUsers className="text-lg mb-1" />
            <span className="text-xs">커뮤니티</span>
          </button>
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500"
          >
            <FaBell className="text-lg mb-1" />
            <span className="text-xs">알림</span>
          </button>
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500"
          >
            <FaUser className="text-lg mb-1" />
            <span className="text-xs">MY</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <RankingModal
        isOpen={showRankingModal}
        onClose={() => setShowRankingModal(false)}
      />
    </div>
  );
};
