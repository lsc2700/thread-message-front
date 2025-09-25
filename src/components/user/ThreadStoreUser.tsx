import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Thread, ThreadType, User } from '../../types/thread';
import { threadsState, currentUserState } from '../../stores/threadStore';
import dayjs from 'dayjs';
import { useRecoilState } from 'recoil';
import { FaUser, FaPaperPlane, FaBell, FaHome, FaUsers } from 'react-icons/fa';
import { EmotionType } from '../../types/thread';
import { generateAnonymousId } from '../../lib/filterUtils';
import { AnnouncementSection } from '../sections/AnnouncementSection';
import { WaggleWaggleSection } from '../sections/WaggleWaggleSection';
import { InquirySection } from '../sections/InquirySection';
import { EmotionModal } from '../common/EmotionModal';
import { RankingModal } from '../common/RankingModal';
import { CreateThreadModal } from '../common/CreateThreadModal';
import { ThreadDetailModal } from '../common/ThreadDetailModal';
import UserInquiryChat from '../userChat/UserInquiryChat';

interface ThreadStoreUserProps {
  currentUser: User;
  storeId: number;
  storeName: string;
}

export const ThreadStoreUser: React.FC<ThreadStoreUserProps> = ({
  currentUser,
  storeId,
  storeName
}) => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'home' | 'announcements' | 'public' | 'private'>('home');
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [showEmotionModal, setShowEmotionModal] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalType, setCreateModalType] = useState<ThreadType>('public_user');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedThread, setSelectedThread] = useState<Thread & { storeName?: string } | null>(null);

  const [threads, setThreads] = useRecoilState(threadsState);
  const [, setCurrentUserRecoil] = useRecoilState(currentUserState);

  useEffect(() => {
    setCurrentUserRecoil(currentUser);
    // 매장별 목업 데이터로 초기화
    const generateStoreMockData = () => {
      const mockThreads: (Thread & { storeName?: string })[] = [
        // 매장별 공지사항 (storeId 기반)
        {
          id: 1,
          content: `${storeName} 운영시간 변경 안내\n\n평일: 09:00-22:00\n주말: 10:00-18:00\n\n더 나은 서비스를 위해 운영시간을 조정했습니다.`,
          author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
          createdAt: dayjs().subtract(2, 'hour').toISOString(),
          updatedAt: dayjs().subtract(2, 'hour').toISOString(),
          likeCount: 15,
          replyCount: 3,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'public_admin',
          isAnnouncement: true,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName
        },
        {
          id: 2,
          content: `${storeName} 시설 이용 안내\n\n- 무료 와이파이: store_wifi\n- 주차: 지하 1층 (2시간 무료)\n- 음료: 자판기 이용 가능\n\n편리하게 이용하세요!`,
          author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
          createdAt: dayjs().subtract(1, 'day').toISOString(),
          updatedAt: dayjs().subtract(1, 'day').toISOString(),
          likeCount: 8,
          replyCount: 1,
          retweetCount: 0,
          isLiked: true,
          isRetweeted: false,
          threadType: 'public_admin',
          isAnnouncement: true,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName
        },
        // 매장별 1:1 문의 (storeId 기반)
        {
          id: 3,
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
              content: "안녕하세요! 예약 확인해주셔서 감사합니다. 예약 시스템을 확인해보니 정상적으로 예약이 완료되었습니다. 확인 메일이 스팸함에 들어있을 수 있으니 확인해보세요. 추가 문의사항이 있으시면 언제든 연락주세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(30, 'minute').toISOString(),
              updatedAt: dayjs().subtract(30, 'minute').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 5,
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
          id: 6,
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
        },
        {
          id: 4,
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
        // 와글와글 미리보기용 데이터 추가
        {
          id: 7,
          content: "오늘 공부 너무 재밌었어요! 😊 특히 수학 문제 풀 때 머리가 맑아지는 느낌이었어요. 다들 어떤 과목 공부하고 계신가요? 저는 요즘 수학과 영어를 병행해서 공부하고 있는데, 수학은 문제 풀 때마다 새로운 깨달음이 있어서 정말 재미있어요. 영어는 단어 외우기가 조금 힘들지만, 문법을 이해하면서 하니까 점점 쉬워지는 것 같아요. 여러분도 공부할 때 특별히 재미있게 느끼는 과목이나 공부 방법이 있나요?",
          author: { id: 1, username: 'study_lover', displayName: '공부러버', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(1, 'hour').toISOString(),
          updatedAt: dayjs().subtract(1, 'hour').toISOString(),
          likeCount: 8,
          replyCount: 5,
          retweetCount: 2,
          isLiked: false,
          isRetweeted: false,
          threadType: 'public_user',
          isAnnouncement: false,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          emotionCounts: {
            like: 8,
            funny: 2,
            agree: 3,
            learn: 1,
            thanks: 0
          },
          userEmotions: []
        },
        {
          id: 8,
          content: "오늘 시험 끝났어요! 🔥 정말 긴장했는데 생각보다 잘 봤어요. 다들 시험 잘 보셨나요?",
          author: { id: 2, username: 'exam_fighter', displayName: '시험전사', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(2, 'hour').toISOString(),
          updatedAt: dayjs().subtract(2, 'hour').toISOString(),
          likeCount: 15,
          replyCount: 8,
          retweetCount: 3,
          isLiked: true,
          isRetweeted: false,
          threadType: 'public_user',
          isAnnouncement: false,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          emotionCounts: {
            like: 15,
            funny: 5,
            agree: 8,
            learn: 2,
            thanks: 1
          },
          userEmotions: ['like']
        },
        {
          id: 9,
          content: "오늘 카페에서 만난 분들 정말 친절하셨어요! 😊 공부하다가 지칠 때마다 서로 격려해주시고, 좋은 공부 팁도 많이 알려주셨어요. 이런 분위기에서 공부하니까 정말 좋네요!",
          author: { id: 3, username: 'friendly_student', displayName: '친절한학생', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(4, 'hour').toISOString(),
          updatedAt: dayjs().subtract(4, 'hour').toISOString(),
          likeCount: 12,
          replyCount: 6,
          retweetCount: 1,
          isLiked: false,
          isRetweeted: false,
          threadType: 'public_user',
          isAnnouncement: false,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          emotionCounts: {
            like: 12,
            funny: 1,
            agree: 10,
            learn: 3,
            thanks: 5
          },
          userEmotions: []
        }
      ];
      return mockThreads;
    };
    setThreads(generateStoreMockData());
  }, [currentUser, storeId, setCurrentUserRecoil, setThreads, storeName]);

  const handleCreateThread = (content: string, threadType: ThreadType, isAnonymous: boolean) => {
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
      threadType,
      isAnnouncement: threadType === 'public_admin',
      isPrivate: false,
      isDeleted: false,
      isRead: false,
      isAnonymous,
      anonymousId: isAnonymous ? generateAnonymousId() : undefined,
      emotionCounts: {
        like: 0,
        funny: 0,
        agree: 0,
        learn: 0,
        thanks: 0
      },
      userEmotions: []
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
    const newComment = {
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

  // 각 섹션별 스레드 필터링

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-1.5">
          <div className="flex items-center justify-end">
            <button
              onClick={() => setShowRankingModal(true)}
              className="flex items-center space-x-1 px-2 py-1 bg-blue-500 text-white rounded-full text-xs font-medium hover:bg-blue-600 transition-colors"
            >
              <span>🏆</span>
              <span>랭킹</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Badges */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-1">
          <div className="flex space-x-2">
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'home'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('home')}
            >
              홈
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'private'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('private')}
            >
              1:1문의
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'announcements'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('announcements')}
            >
              공지사항
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'public'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('public')}
            >
              와글와글
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto flex-1 flex flex-col pb-32 lg:pb-0">
        {/* 홈 화면 - 모든 섹션 미리보기 */}
        {activeSection === 'home' && (
          <div className="lg:hidden">


            {/* 1:1 문의 섹션 */}
            <div
              className="cursor-pointer"
              onClick={() => setActiveSection('private')}
            >
              <InquirySection
                threads={threads}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={(threadId) => {
                  setSelectedThreadId(threadId);
                  setShowEmotionModal(true);
                }}
                onShowDetailModal={undefined}
                isPreview={true}
                storeId={storeId}
                maxPreviewItems={1}
                onCreateInquiry={(e) => {
                  e?.stopPropagation();
                  setCreateModalType('user_to_admin');
                  setShowCreateModal(true);
                }}
              />
            </div>

            {/* 공지사항 섹션 */}
            <div
              className="cursor-pointer"
              onClick={() => setActiveSection('announcements')}
            >
              <AnnouncementSection
                threads={threads}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={undefined}
                isPreview={true}
                storeId={storeId}
                maxPreviewItems={1}
              />
            </div>

            {/* 와글와글 섹션 */}
            <div
              className="cursor-pointer"
              onClick={() => setActiveSection('public')}
            >
              <WaggleWaggleSection
                threads={threads}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={undefined}
                onAddComment={handleAddComment}
                onCommentEmotionClick={handleCommentEmotionClick}
                isPreview={true}
                maxPreviewItems={2}
                isHomePreview={true}
                onCreateThread={(e) => {
                  e?.stopPropagation();
                  setCreateModalType('public_user');
                  setShowCreateModal(true);
                }}
              />
            </div>
          </div>
        )}

        {/* 공지사항 탭 */}
        {activeSection === 'announcements' && (
          <AnnouncementSection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={(threadId) => {
              setSelectedThreadId(threadId);
              setShowEmotionModal(true);
            }}
            storeId={storeId}
          />
        )}

        {/* 와글와글 탭 */}
        {activeSection === 'public' && (
          <div className="flex-1 overflow-hidden">
            {/* 매장별 와글와글 안내 */}
            <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
              <div className="flex items-center space-x-2">
                <span className="text-blue-500 text-sm">💬</span>
                <span className="text-xs text-blue-700">
                  전체 커뮤니티와 소통하세요! 모든 매장의 이용자들과 함께 이야기를 나눌 수 있습니다.
                </span>
              </div>
            </div>
            <WaggleWaggleSection
              threads={threads}
              currentUser={currentUser}
              formatTime={formatTime}
              getTopEmotion={getTopEmotion}
              onShowEmotionModal={(threadId) => {
                setSelectedThreadId(threadId);
                setShowEmotionModal(true);
              }}
              onShowDetailModal={(thread) => {
                setSelectedThread(thread);
                setShowDetailModal(true);
              }}
              onAddComment={handleAddComment}
              onCommentEmotionClick={handleCommentEmotionClick}
            />
          </div>
        )}

        {/* 1:1 문의 탭 */}
        {activeSection === 'private' && (
          <InquirySection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={(threadId) => {
              setSelectedThreadId(threadId);
              setShowEmotionModal(true);
            }}
            onShowDetailModal={(thread) => {
              setSelectedThread(thread);
              setShowDetailModal(true);
            }}
            storeId={storeId}
          />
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

      {/* Mobile Floating Action Button - 1:1 문의만 표시 */}

      {activeSection === 'private' && (
        <button
          className="fixed bottom-20 right-6 lg:hidden bg-blue-600 text-white w-16 h-16 rounded-full shadow-lg hover:bg-blue-700 transition-all flex flex-col items-center justify-center z-30"
          onClick={() => {
            setShowCreateModal(true);
            // 1:1 문의 작성용으로 설정
            setCreateModalType('user_to_admin');
          }}
        >
          <FaPaperPlane className="text-lg mb-1" />
          <span className="text-xs font-medium">작성하기</span>
        </button>
      )}

      {/* Modals */}
      <EmotionModal
        isOpen={showEmotionModal}
        onClose={() => {
          setShowEmotionModal(false);
          setSelectedThreadId(null);
        }}
        selectedThreadId={selectedThreadId}
        threads={threads}
        onEmotionClick={handleEmotionClick}
      />

      <RankingModal
        isOpen={showRankingModal}
        onClose={() => setShowRankingModal(false)}
      />

      <CreateThreadModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateThread}
        currentUser={currentUser}
        defaultThreadType={createModalType}
        showThreadTypeSelector={false}
      />

      <ThreadDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedThread(null);
        }}
        thread={selectedThread}
        formatTime={formatTime}
        getTopEmotion={getTopEmotion}
        onEmotionClick={handleEmotionClick}
      />

      {/* 1:1 문의 채팅 컴포넌트 */}
      <UserInquiryChat currentUser={currentUser} />
    </div>
  );
};
