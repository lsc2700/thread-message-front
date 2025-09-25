import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Thread, User, Comment } from '../../types/thread';
import { threadsState, currentUserState } from '../../stores/threadStore';
import dayjs from 'dayjs';
import { useRecoilState } from 'recoil';
import { FaUser, FaPaperPlane, FaBell, FaHome, FaUsers, FaEnvelope, FaChevronLeft } from 'react-icons/fa';
import { EmotionType } from '../../types/thread';
import { generateAnonymousId } from '../../lib/filterUtils';
import { ThreadItem } from '../common/ThreadItem';
import { CreateThreadModal } from '../common/CreateThreadModal';
import UserInquiryChat from '../userChat/UserInquiryChat';

interface ThreadOnebyOneProps {
  currentUser: User;
  storeId?: number;
  storeName?: string;
}

export const ThreadOnebyOne: React.FC<ThreadOnebyOneProps> = ({
  currentUser,
  storeId,
  storeName
}) => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [threads, setThreads] = useRecoilState(threadsState);
  const [, setCurrentUserRecoil] = useRecoilState(currentUserState);

  // 1:1문의 목업 데이터 생성
  const generateMockData = () => {
    const mockThreads: (Thread & { storeName?: string })[] = [
      // 사용자 → 관리자 문의
      {
        id: 1,
        content: "안녕하세요! 예약 시스템에 문제가 있어서 문의드립니다. 예약했는데 확인 메일이 안 와서 걱정되네요. 확인 부탁드려요.",
        author: { id: 1, username: 'study_lover', displayName: '공부러버', role: 'user', storeId: 1 },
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
        storeName: storeName || '르하임 스터디카페 과천점',
        comments: [
          {
            id: 1,
            content: "안녕하세요! 예약 확인해주셔서 감사합니다. 이제 정상적으로 예약이 완료되었네요. 빠른 답변 감사드려요! 👍",
            author: { id: 100, username: 'admin', displayName: '관리자', role: 'manager', storeId: 1 },
            createdAt: dayjs().subtract(30, 'minute').toISOString(),
            updatedAt: dayjs().subtract(30, 'minute').toISOString(),
            likeCount: 0,
            isLiked: false
          }
        ]
      },
      // 사용자 → 관리자 문의 (답변 대기)
      {
        id: 2,
        content: "안녕하세요! 주차 공간이 부족해서 문의드립니다. 주말에 방문할 예정인데 주차가 가능한지 확인 부탁드려요.",
        author: { id: 2, username: 'exam_fighter', displayName: '시험전사', role: 'user', storeId: 1 },
        createdAt: dayjs().subtract(3, 'hour').toISOString(),
        updatedAt: dayjs().subtract(3, 'hour').toISOString(),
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
        storeName: storeName || '르하임 스터디카페 과천점',
        comments: []
      },
      // 관리자 → 사용자 답변
      {
        id: 3,
        content: "안녕하세요! 주차 관련 문의 감사합니다. 주말에도 주차가 가능하며, 지하 1층에 주차장이 준비되어 있습니다. 편하게 이용하세요!",
        author: { id: 100, username: 'admin', displayName: '관리자', role: 'manager', storeId: 1 },
        createdAt: dayjs().subtract(2, 'hour').toISOString(),
        updatedAt: dayjs().subtract(2, 'hour').toISOString(),
        likeCount: 0,
        replyCount: 0,
        retweetCount: 0,
        isLiked: false,
        isRetweeted: false,
        threadType: 'admin_to_user',
        isAnnouncement: false,
        isPrivate: true,
        isDeleted: false,
        isRead: true,
        targetUserId: 2,
        storeName: storeName || '르하임 스터디카페 과천점',
        comments: []
      }
    ];
    return mockThreads;
  };

  useEffect(() => {
    setCurrentUserRecoil(currentUser);
    setThreads(generateMockData());
  }, [currentUser, storeId, setCurrentUserRecoil, setThreads, generateMockData]);

  const handleCreateThread = (content: string) => {
    const newThread: Thread = {
      id: Date.now(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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
      targetUserId: 100, // 관리자 ID
      storeName: storeName,
      comments: []
    };

    setThreads(prev => [newThread, ...prev]);
  };

  const handleEmotionClick = (threadId: number, emotionType: EmotionType) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        const currentEmotions = thread.userEmotions || [];
        const currentCount = thread.emotionCounts?.[emotionType] || 0;

        if (currentEmotions.includes(emotionType)) {
          return {
            ...thread,
            userEmotions: [],
            emotionCounts: {
              like: thread.emotionCounts?.like || 0,
              funny: thread.emotionCounts?.funny || 0,
              agree: thread.emotionCounts?.agree || 0,
              learn: thread.emotionCounts?.learn || 0,
              thanks: thread.emotionCounts?.thanks || 0,
              [emotionType]: currentCount - 1
            }
          } as Thread;
        } else {
          const previousEmotion = currentEmotions[0];
          const previousCount = previousEmotion ? (thread.emotionCounts?.[previousEmotion] || 0) : 0;

          return {
            ...thread,
            userEmotions: [emotionType],
            emotionCounts: {
              like: thread.emotionCounts?.like || 0,
              funny: thread.emotionCounts?.funny || 0,
              agree: thread.emotionCounts?.agree || 0,
              learn: thread.emotionCounts?.learn || 0,
              thanks: thread.emotionCounts?.thanks || 0,
              [emotionType]: currentCount + 1,
              ...(previousEmotion && { [previousEmotion]: previousCount - 1 })
            }
          } as Thread;
        }
      }
      return thread;
    }));
  };

  const handleAddComment = (threadId: number, content: string, isAnonymous: boolean) => {
    const newComment: Comment = {
      id: Date.now(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likeCount: 0,
      isLiked: false,
      isAnonymous,
      anonymousId: isAnonymous ? generateAnonymousId() : undefined
    };

    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          comments: [...(thread.comments || []), newComment],
          replyCount: (thread.replyCount || 0) + 1
        };
      }
      return thread;
    }));
  };

  const handleCommentEmotionClick = (threadId: number, commentId: number, emotionType: EmotionType) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          comments: thread.comments?.map(comment => {
            if (comment.id === commentId) {
              const currentEmotions = comment.userEmotions || [];
              const currentCount = comment.emotionCounts?.[emotionType] || 0;

              if (currentEmotions.includes(emotionType)) {
                return {
                  ...comment,
                  userEmotions: [],
                  emotionCounts: {
                    like: comment.emotionCounts?.like || 0,
                    funny: comment.emotionCounts?.funny || 0,
                    agree: comment.emotionCounts?.agree || 0,
                    learn: comment.emotionCounts?.learn || 0,
                    thanks: comment.emotionCounts?.thanks || 0,
                    [emotionType]: currentCount - 1
                  }
                };
              } else {
                const previousEmotion = currentEmotions[0];
                const previousCount = previousEmotion ? (comment.emotionCounts?.[previousEmotion] || 0) : 0;

                return {
                  ...comment,
                  userEmotions: [emotionType],
                  emotionCounts: {
                    like: comment.emotionCounts?.like || 0,
                    funny: comment.emotionCounts?.funny || 0,
                    agree: comment.emotionCounts?.agree || 0,
                    learn: comment.emotionCounts?.learn || 0,
                    thanks: comment.emotionCounts?.thanks || 0,
                    [emotionType]: currentCount + 1,
                    ...(previousEmotion && { [previousEmotion]: previousCount - 1 })
                  }
                };
              }
            }
            return comment;
          })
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

  const getTopEmotion = (emotionCounts: { [key: string]: number } | undefined) => {
    if (!emotionCounts) return { icon: '❤️', count: 0 };

    const emotions = Object.entries(emotionCounts);
    if (emotions.length === 0) return { icon: '❤️', count: 0 };

    const topEmotion = emotions.reduce((max, current) =>
      current[1] > max[1] ? current : max
    );

    const emotionIcons = {
      like: '❤️',
      funny: '😂',
      agree: '🤝',
      learn: '📚',
      thanks: '🙏'
    };

    return {
      icon: emotionIcons[topEmotion[0] as keyof typeof emotionIcons] || '❤️',
      count: topEmotion[1]
    };
  };

  // 1:1문의 스레드 필터링 - 사용자와 관리자 간의 문의만 표시
  const inquiryThreads = threads.filter(thread =>
    (thread.threadType === 'user_to_admin' && thread.author.id === currentUser.id) ||
    (thread.threadType === 'admin_to_user' && thread.targetUserId === currentUser.id)
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-32 lg:pb-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate(-1)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <FaChevronLeft className="text-gray-600 text-sm" />
              </button>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <FaEnvelope className="text-white text-sm" />
              </div>
              <div>
                <h1 className="text-base font-bold text-gray-900">1:1 문의</h1>
                <p className="text-xs text-gray-500">
                  {storeName ? `${storeName} 관리자와의 문의` : '관리자와의 문의'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto">
        {inquiryThreads.length > 0 ? (
          <div className="space-y-1 pb-4">
            {inquiryThreads.map(thread => (
              <ThreadItem
                key={thread.id}
                thread={thread}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onEmotionClick={handleEmotionClick}
                onAddComment={handleAddComment}
                onCommentEmotionClick={handleCommentEmotionClick}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FaEnvelope className="text-4xl text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">아직 문의사항이 없습니다.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              문의하기
            </button>
          </div>
        )}
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30">
        <div className="flex justify-around">
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500"
            onClick={() => navigate('/')}
          >
            <FaHome className="text-lg mb-1" />
            <span className="text-xs">홈</span>
          </button>
          <button
            className="flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500"
            onClick={() => navigate('/threadedmessage/user')}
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

      {/* Mobile Floating Action Button */}
      <button
        className="fixed bottom-20 right-6 lg:hidden bg-blue-500 text-white w-14 h-14 rounded-full shadow-lg hover:bg-blue-600 transition-all flex items-center justify-center z-30"
        onClick={() => setShowCreateModal(true)}
      >
        <FaPaperPlane className="text-xl" />
      </button>

      {/* Create Thread Modal */}
      <CreateThreadModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateThread}
        currentUser={currentUser}
        defaultThreadType="user_to_admin"
        showThreadTypeSelector={false}
      />

      {/* 1:1 문의 채팅 컴포넌트 */}
      <UserInquiryChat currentUser={currentUser} />
    </div>
  );
}; 