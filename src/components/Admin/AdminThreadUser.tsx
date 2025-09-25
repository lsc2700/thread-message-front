import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Thread, ThreadType, User, ThreadStatus } from '../../types/thread';
import { threadsState, currentUserState } from '../../stores/threadStore';
import dayjs from 'dayjs';
import { useRecoilState } from 'recoil';
import { FaUser, FaPaperPlane, FaHome } from 'react-icons/fa';
import { EmotionType } from '../../types/thread';
import { generateAnonymousId } from '../../lib/filterUtils';
import { AdminInquirySection } from './AdminInquirySection';
import { AdminAnnouncementSection } from './AdminAnnouncementSection';
import { AdminWaggleWaggleSection } from './AdminWaggleWaggleSection';
import { UserInquiryManagement } from './UserInquiryManagement';
import { EmotionModal } from '../common/EmotionModal';
import { RankingModal } from '../common/RankingModal';
import { CreateThreadModal } from '../common/CreateThreadModal';
import { ThreadDetailModal } from '../common/ThreadDetailModal';
import { AdminChatModal } from '@/components/chat/AdminChatModal';

interface AdminThreadUserProps {
  currentUser: User;
  storeId: number;
  storeName: string;
}

export const AdminThreadUser: React.FC<AdminThreadUserProps> = ({
  currentUser,
  storeId,
  storeName
}) => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'home' | 'inquiries' | 'announcements' | 'admin_waggle' | 'user_inquiries'>('home');
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [showEmotionModal, setShowEmotionModal] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createModalType, setCreateModalType] = useState<ThreadType>('admin_to_master');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedThread, setSelectedThread] = useState<Thread & { storeName?: string } | null>(null);

  const [threads, setThreads] = useRecoilState(threadsState);
  const [, setCurrentUserRecoil] = useRecoilState(currentUserState);

  useEffect(() => {
    setCurrentUserRecoil(currentUser);
    // 관리자용 목업 데이터로 초기화
    const generateAdminMockData = () => {
      const mockThreads: (Thread & { storeName?: string })[] = [
        // 관리자 → 중간관리자&마스터관리자 1:1 문의
        {
          id: 101,
          content: "시스템 오류 문의드립니다. 예약 시스템에서 간헐적으로 예약이 취소되는 현상이 발생하고 있습니다. 확인 부탁드립니다.",
          author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
          createdAt: dayjs().subtract(2, 'hour').toISOString(),
          updatedAt: dayjs().subtract(2, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 1,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'admin_to_master',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName,
          comments: [
            {
              id: 201,
              content: "안녕하세요! 예약 시스템 오류 문의 감사합니다. 현재 개발팀에서 해당 이슈를 확인 중이며, 24시간 내에 수정 예정입니다. 임시로 수동 예약 처리를 도와드릴 수 있습니다.",
              author: { id: 1000, username: 'master_admin', displayName: '시스템관리자', role: 'master', storeId: 0 },
              createdAt: dayjs().subtract(1, 'hour').toISOString(),
              updatedAt: dayjs().subtract(1, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 102,
          content: "AS 접수 문의드립니다. 카페 내 와이파이 공유기가 작동하지 않아서 교체가 필요합니다. 언제 방문 가능한지 알려주세요.",
          author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
          createdAt: dayjs().subtract(4, 'hour').toISOString(),
          updatedAt: dayjs().subtract(4, 'hour').toISOString(),
          likeCount: 0,
          replyCount: 0,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'admin_to_master',
          isAnnouncement: false,
          isPrivate: true,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName,
          comments: []
        },
        // 사용자 문의 (user_to_admin) - 신규문의
        {
          id: 10,
          content: "안녕하세요! 예약 시스템에 문제가 있어서 문의드립니다. 예약했는데 확인 메일이 안 와서 걱정되네요. 확인 부탁드려요.",
          author: { id: 1, username: 'study_lover', displayName: '공부러버', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(1, 'hour').toISOString(),
          updatedAt: dayjs().subtract(1, 'hour').toISOString(),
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
          status: 'pending'
        },
        {
          id: 11,
          content: "안녕하세요! 시설 이용에 대해 문의드립니다. 무료 와이파이 비밀번호가 변경되었나요? 연결이 안 되서 문의드립니다.",
          author: { id: 3, username: 'friendly_student', displayName: '친절한학생', role: 'user', storeId: storeId },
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
          targetStoreId: storeId,
          storeName: storeName,
          status: 'pending'
        },
        // 사용자 문의 - 후속조치필요
        {
          id: 12,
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
          status: 'followup',
          comments: [
            {
              id: 1,
              content: "안녕하세요! 예약 취소 관련 문의 감사합니다. 예약 취소는 앱에서 직접 가능하며, 예약 시간 2시간 전까지는 무료 취소가 가능합니다. 앱 > 예약 > 취소 버튼을 눌러주세요.",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(5, 'hour').toISOString(),
              updatedAt: dayjs().subtract(5, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 13,
          content: "안녕하세요! 주차 공간이 부족해서 문의드립니다. 주말에 방문할 예정인데 주차가 가능한지 확인 부탁드려요.",
          author: { id: 2, username: 'exam_fighter', displayName: '시험전사', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(8, 'hour').toISOString(),
          updatedAt: dayjs().subtract(8, 'hour').toISOString(),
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
          status: 'followup',
          comments: [
            {
              id: 2,
              content: "안녕하세요! 주차 관련 문의 감사합니다. 주말에도 지하 1층 주차장을 이용하실 수 있으며, 2시간 무료입니다. 주차 공간이 부족할 경우 근처 공영주차장도 이용 가능합니다.",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(7, 'hour').toISOString(),
              updatedAt: dayjs().subtract(7, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        // 사용자 문의 - 조치완료
        {
          id: 14,
          content: "안녕하세요! 시설 이용에 대해 문의드립니다. 무료 와이파이 비밀번호가 변경되었나요? 연결이 안 되서 문의드립니다.",
          author: { id: 5, username: 'tech_savvy', displayName: '테크세비', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(1, 'day').toISOString(),
          updatedAt: dayjs().subtract(1, 'day').toISOString(),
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
          status: 'resolved',
          comments: [
            {
              id: 3,
              content: "안녕하세요! 와이파이 관련 문의 감사합니다. 현재 와이파이 비밀번호는 'study2024'입니다. 혹시 연결이 안 되시면 매장 관리자에게 말씀해 주세요. 편리하게 이용하세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(23, 'hour').toISOString(),
              updatedAt: dayjs().subtract(23, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        {
          id: 15,
          content: "안녕하세요! 예약 시스템에 문제가 있어서 문의드립니다. 예약했는데 확인 메일이 안 와서 걱정되네요. 확인 부탁드려요.",
          author: { id: 6, username: 'booking_master', displayName: '예약마스터', role: 'user', storeId: storeId },
          createdAt: dayjs().subtract(2, 'day').toISOString(),
          updatedAt: dayjs().subtract(2, 'day').toISOString(),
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
          status: 'resolved',
          comments: [
            {
              id: 4,
              content: "안녕하세요! 예약 확인해주셔서 감사합니다. 예약 시스템을 확인해보니 정상적으로 예약이 완료되었습니다. 확인 메일이 스팸함에 들어있을 수 있으니 확인해보세요. 추가 문의사항이 있으시면 언제든 연락주세요!",
              author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
              createdAt: dayjs().subtract(47, 'hour').toISOString(),
              updatedAt: dayjs().subtract(47, 'hour').toISOString(),
              likeCount: 0,
              isLiked: false
            }
          ]
        },
        // 중간관리자 공지사항
        {
          id: 201,
          content: "중간관리자 공지사항\n\n담당 매장 운영시간 변경 안내\n- 평일: 09:00-22:00\n- 주말: 10:00-18:00\n\n더 나은 서비스를 위해 운영시간을 조정했습니다.",
          author: { id: 500, username: 'middle_admin', displayName: '중간관리자', role: 'middle', storeId: 0 },
          createdAt: dayjs().subtract(1, 'day').toISOString(),
          updatedAt: dayjs().subtract(1, 'day').toISOString(),
          likeCount: 5,
          replyCount: 2,
          retweetCount: 0,
          isLiked: false,
          isRetweeted: false,
          threadType: 'middle_announcement',
          isAnnouncement: true,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName
        },
        // 마스터관리자 공지사항
        {
          id: 202,
          content: "시스템 업데이트 안내\n\nv2.1.0 업데이트가 적용되었습니다.\n- 예약 시스템 성능 개선\n- 결제 시스템 보안 강화\n- UI/UX 개선\n\n새로운 기능을 확인해보세요!",
          author: { id: 1000, username: 'master_admin', displayName: '시스템관리자', role: 'master', storeId: 0 },
          createdAt: dayjs().subtract(3, 'day').toISOString(),
          updatedAt: dayjs().subtract(3, 'day').toISOString(),
          likeCount: 12,
          replyCount: 5,
          retweetCount: 0,
          isLiked: true,
          isRetweeted: false,
          threadType: 'master_announcement',
          isAnnouncement: true,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          targetStoreId: storeId,
          storeName: storeName
        },
        // 관리자와글와글
        {
          id: 301,
          content: "다들 매장 운영하시느라 고생 많으시죠! 😊 오늘도 힘내서 일하시는 분들 응원합니다. 혹시 운영 팁이나 꿀팁 있으시면 공유해주세요!",
          author: { id: 100, username: 'store_admin', displayName: '매장관리자', role: 'manager', storeId: storeId },
          createdAt: dayjs().subtract(2, 'hour').toISOString(),
          updatedAt: dayjs().subtract(2, 'hour').toISOString(),
          likeCount: 8,
          replyCount: 3,
          retweetCount: 1,
          isLiked: false,
          isRetweeted: false,
          threadType: 'admin_waggle',
          isAnnouncement: false,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          isAnonymous: true,
          anonymousId: generateAnonymousId(),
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
          id: 302,
          content: "오늘 손님이 정말 많았어요! 🔥 예약도 다 찼고, 매출도 좋았습니다. 다들 이런 날이 많았으면 좋겠네요. 힘내세요!",
          author: { id: 101, username: 'store_admin2', displayName: '매장관리자2', role: 'manager', storeId: 2 },
          createdAt: dayjs().subtract(4, 'hour').toISOString(),
          updatedAt: dayjs().subtract(4, 'hour').toISOString(),
          likeCount: 15,
          replyCount: 6,
          retweetCount: 2,
          isLiked: true,
          isRetweeted: false,
          threadType: 'admin_waggle',
          isAnnouncement: false,
          isPrivate: false,
          isDeleted: false,
          isRead: false,
          isAnonymous: true,
          anonymousId: generateAnonymousId(),
          emotionCounts: {
            like: 15,
            funny: 5,
            agree: 8,
            learn: 2,
            thanks: 1
          },
          userEmotions: ['like']
        }
      ];
      return mockThreads;
    };
    setThreads(generateAdminMockData());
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
      isAnnouncement: threadType === 'middle_announcement' || threadType === 'master_announcement',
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
        // 사용자 문의인 경우, 사용자가 답글을 달면 신규문의로 상태 변경
        const isUserInquiry = thread.threadType === 'user_to_admin';
        const isUserReply = !isAnonymous && currentUser.role === 'user';

        let newStatus = thread.status;
        if (isUserInquiry && isUserReply) {
          newStatus = 'pending'; // 사용자가 답글을 달면 신규문의로 변경
        }

        return {
          ...thread,
          comments: [...(thread.comments || []), newComment],
          replyCount: (thread.replyCount || 0) + 1,
          status: newStatus
        };
      }
      return thread;
    }));
  };

  const handleUpdateThreadStatus = (threadId: number, status: ThreadStatus) => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          status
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

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(-1)}
                className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <FaHome className="text-gray-600 text-sm" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <FaUser className="text-white text-sm" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-gray-900">{storeName} 관리자</h1>
                  <p className="text-xs text-gray-500">관리자 커뮤니티</p>
                </div>
              </div>
            </div>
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
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'user_inquiries'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('user_inquiries')}
            >
              사용자문의
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'inquiries'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('inquiries')}
            >
              관리자문의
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
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${activeSection === 'admin_waggle'
                ? 'bg-blue-100 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
              onClick={() => setActiveSection('admin_waggle')}
            >
              수다방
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
              onClick={() => setActiveSection('inquiries')}
            >
              <AdminInquirySection
                threads={threads}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={undefined}
                onShowDetailModal={undefined}
                isPreview={true}
                storeId={storeId}
                maxPreviewItems={1}
                onCreateInquiry={(e) => {
                  e?.stopPropagation();
                  setCreateModalType('admin_to_master');
                  setShowCreateModal(true);
                }}
              />
            </div>

            {/* 공지사항 섹션 */}
            <div
              className="cursor-pointer"
              onClick={() => setActiveSection('announcements')}
            >
              <AdminAnnouncementSection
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

            {/* 관리자와글와글 섹션 */}
            <div
              className="cursor-pointer"
              onClick={() => setActiveSection('admin_waggle')}
            >
              <AdminWaggleWaggleSection
                threads={threads}
                currentUser={currentUser}
                formatTime={formatTime}
                getTopEmotion={getTopEmotion}
                onShowEmotionModal={undefined}
                onAddComment={handleAddComment}
                isPreview={true}
                maxPreviewItems={2}
                onCreateThread={(e?: React.MouseEvent) => {
                  e?.stopPropagation();
                  setCreateModalType('admin_waggle');
                  setShowCreateModal(true);
                }}
              />
            </div>
          </div>
        )}

        {/* 1:1 문의 탭 */}
        {activeSection === 'inquiries' && (
          <AdminInquirySection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={(threadId: number) => {
              setSelectedThreadId(threadId);
              setShowEmotionModal(true);
            }}
            onShowDetailModal={(thread: Thread) => {
              setSelectedThread(thread);
              setShowDetailModal(true);
            }}
            storeId={storeId}
            onCreateInquiry={() => {
              setCreateModalType('admin_to_master');
              setShowCreateModal(true);
            }}
          />
        )}

        {/* 공지사항 탭 */}
        {activeSection === 'announcements' && (
          <AdminAnnouncementSection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={(threadId: number) => {
              setSelectedThreadId(threadId);
              setShowEmotionModal(true);
            }}
            storeId={storeId}
          />
        )}

        {/* 사용자 1:1 문의 관리 탭 */}
        {activeSection === 'user_inquiries' && (
          <UserInquiryManagement
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            onAddComment={handleAddComment}
            onUpdateThreadStatus={handleUpdateThreadStatus}
          />
        )}

        {/* 관리자와글와글 탭 */}
        {activeSection === 'admin_waggle' && (
          <AdminWaggleWaggleSection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={(threadId: number) => {
              setSelectedThreadId(threadId);
              setShowEmotionModal(true);
            }}
            onShowDetailModal={(thread: Thread) => {
              setSelectedThread(thread);
              setShowDetailModal(true);
            }}
            onAddComment={handleAddComment}
            onCreateThread={(e?: React.MouseEvent) => {
              e?.stopPropagation();
              setCreateModalType('admin_waggle');
              setShowCreateModal(true);
            }}
          />
        )}
      </div>



      {/* Mobile Floating Action Button - 1:1 문의만 표시 */}
      {activeSection === 'inquiries' && (
        <button
          className="fixed bottom-20 right-6 lg:hidden bg-blue-600 text-white w-16 h-16 rounded-full shadow-lg hover:bg-blue-700 transition-all flex flex-col items-center justify-center z-30"
          onClick={() => {
            setShowCreateModal(true);
            setCreateModalType('admin_to_master');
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

      <AdminChatModal />
    </div>
  );
};
