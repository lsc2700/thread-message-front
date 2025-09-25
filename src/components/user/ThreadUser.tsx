import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Thread, ThreadType, User } from '../../types/thread'
import {
  threadsState,
  currentUserState,
  loadingState
} from '../../stores/threadStore'
import dayjs from 'dayjs'
import { useRecoilState } from 'recoil'
import {
  FaUser,
  FaPaperPlane,
  FaBell,
  FaHome,
  FaUsers,
  FaBullhorn,
  FaChevronRight,
  FaImage,
  FaSmile,
  FaEyeSlash,
  FaEnvelope
} from 'react-icons/fa'
import { EmotionType } from '../../types/thread'
import {
  getThreadPermissions,
  getAnnouncementThreads,
  getPublicThreads,
  getInquiryThreads
} from '../../lib/permissions'
import { filterContent, generateAnonymousId } from '../../lib/filterUtils'
import { AnnouncementSection } from '../sections/AnnouncementSection'
import { WaggleWaggleSection } from '../sections/WaggleWaggleSection'
import { InquirySection } from '../sections/InquirySection'
import { EmotionModal } from '../common/EmotionModal'
import { RankingModal } from '../common/RankingModal'
import { CreateThreadModal } from '../common/CreateThreadModal'
import { ThreadDetailModal } from '../common/ThreadDetailModal'
import { UserChatContainer } from '../chat/UserChatContainer'

interface ThreadUserProps {
  currentUser: User
}

export const ThreadUser: React.FC<ThreadUserProps> = ({ currentUser }) => {
  const navigate = useNavigate()
  const [selectedThreadType, setSelectedThreadType] =
    useState<ThreadType>('public_user')
  const [content, setContent] = useState('')
  const [targetUserId, setTargetUserId] = useState<number | null>(null)
  const [isComposing, setIsComposing] = useState(false)
  const [activeSection, setActiveSection] = useState<
    'home' | 'announcements' | 'public' | 'private'
  >('home')
  const [isAnonymous, setIsAnonymous] = useState(false)

  const [showRankingModal, setShowRankingModal] = useState(false)
  const [showEmotionModal, setShowEmotionModal] = useState(false)
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedThread, setSelectedThread] = useState<
    (Thread & { storeName?: string }) | null
  >(null)

  const [threads, setThreads] = useRecoilState(threadsState)
  const [currentUserRecoil, setCurrentUserRecoil] =
    useRecoilState(currentUserState)
  const [loading, setLoading] = useRecoilState(loadingState)

  // 풍부한 목업 데이터 생성
  const generateMockData = () => {
    const mockThreads: (Thread & { storeName?: string })[] = [
      // 공지사항
      {
        id: 1,
        content:
          '🎉 새로운 스터디카페 이용 안내 🎉\n\n안녕하세요! 오늘부터 새로운 스터디카페가 오픈했습니다. 더 넓은 공간과 최신 시설로 여러분을 기다리고 있어요!',
        author: {
          id: 100,
          username: 'admin',
          displayName: '관리자',
          role: 'manager',
          storeId: 1
        },
        createdAt: dayjs().subtract(2, 'hour').toISOString(),
        updatedAt: dayjs().subtract(2, 'hour').toISOString(),
        likeCount: 45,
        replyCount: 12,
        retweetCount: 8,
        isLiked: false,
        isRetweeted: false,
        threadType: 'public_admin',
        isAnnouncement: true,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      {
        id: 2,
        content:
          '📢 운영시간 변경 안내\n\n월-금: 08:00-22:00\n토-일: 09:00-21:00\n\n더 나은 서비스를 위해 운영시간을 조정했습니다.',
        author: {
          id: 100,
          username: 'admin',
          displayName: '관리자',
          role: 'manager',
          storeId: 1
        },
        createdAt: dayjs().subtract(1, 'day').toISOString(),
        updatedAt: dayjs().subtract(1, 'day').toISOString(),
        likeCount: 23,
        replyCount: 5,
        retweetCount: 3,
        isLiked: true,
        isRetweeted: false,
        threadType: 'public_admin',
        isAnnouncement: true,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      {
        id: 3,
        content:
          '🔥 이벤트: 이번 주 주말 특별 할인! 🔥\n\n토요일, 일요일 방문하시는 분들께 20% 할인 혜택을 드립니다!',
        author: {
          id: 100,
          username: 'admin',
          displayName: '관리자',
          role: 'manager',
          storeId: 1
        },
        createdAt: dayjs().subtract(3, 'day').toISOString(),
        updatedAt: dayjs().subtract(3, 'day').toISOString(),
        likeCount: 67,
        replyCount: 18,
        retweetCount: 15,
        isLiked: false,
        isRetweeted: true,
        threadType: 'public_admin',
        isAnnouncement: true,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      // 와글와글 (공개 게시판)
      {
        id: 4,
        content:
          '오늘 공부 너무 재밌었어요! 😊 특히 수학 문제 풀 때 머리가 맑아지는 느낌이었어요. 다들 어떤 과목 공부하고 계신가요? 저는 요즘 수학과 영어를 병행해서 공부하고 있는데, 수학은 문제 풀 때마다 새로운 깨달음이 있어서 정말 재미있어요. 영어는 단어 외우기가 조금 힘들지만, 문법을 이해하면서 하니까 점점 쉬워지는 것 같아요. 여러분도 공부할 때 특별히 재미있게 느끼는 과목이나 공부 방법이 있나요?',
        author: {
          id: 1,
          username: 'study_lover',
          displayName: '공부러버',
          role: 'user',
          storeId: 1,
          badges: [
            {
              id: 1,
              type: 'like_king',
              name: '좋아요왕',
              description: '가장 많은 좋아요를 받은 사용자',
              icon: '👑',
              earnedAt: new Date().toISOString(),
              level: 2
            }
          ],
          stats: {
            totalLikes: 150,
            totalFunny: 30,
            totalAgree: 45,
            totalLearn: 25,
            totalThanks: 20,
            totalComments: 60,
            totalThreads: 15,
            totalEmotionsReceived: 270,
            ranking: {
              likeRank: 1,
              commentRank: 2,
              freshRank: 3,
              funnyRank: 4,
              learningRank: 2,
              empathyRank: 1
            }
          }
        },
        createdAt: dayjs().subtract(30, 'minute').toISOString(),
        updatedAt: dayjs().subtract(30, 'minute').toISOString(),
        likeCount: 12,
        replyCount: 8,
        retweetCount: 2,
        isLiked: true,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false,
        images: ['https://picsum.photos/300/200?random=1'],
        emotionCounts: {
          like: 8,
          funny: 3,
          agree: 5,
          learn: 2,
          thanks: 1
        },
        userEmotions: ['like', 'funny'],
        comments: [
          {
            id: 1,
            content:
              '저는 영어 공부하고 있어요! 토익 준비 중인데 정말 어려워요 😅',
            author: {
              id: 2,
              username: 'exam_fighter',
              displayName: '시험전사',
              role: 'user',
              storeId: 1
            },
            createdAt: dayjs().subtract(25, 'minute').toISOString(),
            updatedAt: dayjs().subtract(25, 'minute').toISOString(),
            likeCount: 2,
            isLiked: false,
            emotionCounts: { like: 2, funny: 0, agree: 0, learn: 0, thanks: 0 }
          },
          {
            id: 2,
            content:
              '수학 정말 재미있죠! 저도 오늘 미적분 공부했는데 머리가 아파요 😂',
            author: {
              id: 3,
              username: 'friendly_student',
              displayName: '친절한학생',
              role: 'user',
              storeId: 1
            },
            createdAt: dayjs().subtract(15, 'minute').toISOString(),
            updatedAt: dayjs().subtract(15, 'minute').toISOString(),
            likeCount: 3,
            isLiked: true,
            emotionCounts: { like: 3, funny: 1, agree: 0, learn: 0, thanks: 0 },
            userEmotions: ['like']
          }
        ]
      },
      {
        id: 5,
        content:
          '🔥 오늘 시험 끝났어요! 🔥\n\n드디어 어려운 시험 끝! 다들 수고하셨습니다 💪\n\n이제 좀 쉬고 다음 목표로 가야겠어요. 다들 힘내세요!',
        author: {
          id: 2,
          username: 'exam_fighter',
          displayName: '시험전사',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(2, 'hour').toISOString(),
        updatedAt: dayjs().subtract(2, 'hour').toISOString(),
        likeCount: 34,
        replyCount: 15,
        retweetCount: 7,
        isLiked: false,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      {
        id: 6,
        content:
          '오늘 카페에서 만난 분들 정말 친절하셨어요! 🤗\n\n혼자 공부하기 부담스러웠는데, 다들 서로 도와주시고 좋은 분위기 만들어주셔서 감사했어요.',
        author: {
          id: 3,
          username: 'friendly_student',
          displayName: '친절한학생',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(4, 'hour').toISOString(),
        updatedAt: dayjs().subtract(4, 'hour').toISOString(),
        likeCount: 28,
        replyCount: 6,
        retweetCount: 3,
        isLiked: true,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      {
        id: 7,
        content:
          '📚 오늘의 공부 팁!\n\n새로운 공부법을 시도해봤는데 정말 효과적이었어요:\n1. 25분 집중 + 5분 휴식\n2. 핵심 내용 요약하기\n3. 복습은 다음날 아침에\n\n다들 어떤 공부법 쓰시나요?',
        author: {
          id: 4,
          username: 'study_tip_master',
          displayName: '공부팁마스터',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(6, 'hour').toISOString(),
        updatedAt: dayjs().subtract(6, 'hour').toISOString(),
        likeCount: 56,
        replyCount: 22,
        retweetCount: 12,
        isLiked: false,
        isRetweeted: true,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false
      },
      {
        id: 8,
        content:
          '오늘 날씨가 너무 좋아서 창가 자리에서 공부했는데, 기분이 너무 좋았어요! ☀️\n\n햇살 받으면서 공부하는 거 정말 최고예요.',
        author: {
          id: 5,
          username: 'sunny_study',
          displayName: '햇살공부',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(8, 'hour').toISOString(),
        updatedAt: dayjs().subtract(8, 'hour').toISOString(),
        likeCount: 19,
        replyCount: 4,
        retweetCount: 1,
        isLiked: true,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false,
        images: ['https://picsum.photos/300/200?random=2']
      },
      // 익명 게시글
      {
        id: 13,
        content:
          '오늘 시험 결과가 나왔는데 생각보다 잘 나왔어요! 😊\n\n열심히 공부한 보람이 있었네요. 다들 수고하셨습니다!',
        author: {
          id: 999,
          username: 'anonymous',
          displayName: '익명사용자1',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(1, 'hour').toISOString(),
        updatedAt: dayjs().subtract(1, 'hour').toISOString(),
        likeCount: 8,
        replyCount: 3,
        retweetCount: 1,
        isLiked: false,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false,
        isAnonymous: true,
        anonymousId: '익명사용자1'
      },
      // 필터링된 게시글 (비속어 포함)
      {
        id: 14,
        content:
          '오늘 *** 때문에 너무 화나네요. *** 같은 상황이었어요. 그래도 *** 하면서 버텼어요.',
        author: {
          id: 6,
          username: 'angry_student',
          displayName: '화난학생',
          role: 'user',
          storeId: 1
        },
        createdAt: dayjs().subtract(30, 'minute').toISOString(),
        updatedAt: dayjs().subtract(30, 'minute').toISOString(),
        likeCount: 2,
        replyCount: 1,
        retweetCount: 0,
        isLiked: false,
        isRetweeted: false,
        threadType: 'public_user',
        isAnnouncement: false,
        isPrivate: false,
        isDeleted: false,
        isRead: false,
        isFiltered: true,
        isReported: true,
        reportCount: 3
      },
      // 1:1 문의
      {
        id: 9,
        content:
          '안녕하세요! 예약 시스템에 문제가 있어서 문의드립니다. 예약했는데 확인 메일이 안 와서 걱정되네요. 확인 부탁드려요.',
        author: {
          id: 1,
          username: 'study_lover',
          displayName: '공부러버',
          role: 'user',
          storeId: 1
        },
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
        storeName: '르하임 스터디카페 과천점'
      },
      {
        id: 10,
        content:
          '안녕하세요! 예약 확인해주셔서 감사합니다. 이제 정상적으로 예약이 완료되었네요. 빠른 답변 감사드려요! 👍',
        author: {
          id: 100,
          username: 'admin',
          displayName: '관리자',
          role: 'manager',
          storeId: 1
        },
        createdAt: dayjs().subtract(30, 'minute').toISOString(),
        updatedAt: dayjs().subtract(30, 'minute').toISOString(),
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
        targetUserId: 1,
        storeName: '르하임 스터디카페 과천점'
      },
      {
        id: 11,
        content:
          '안녕하세요! 주차 공간이 부족해서 문의드립니다. 주말에 방문할 예정인데 주차가 가능한지 확인 부탁드려요.',
        author: {
          id: 2,
          username: 'exam_fighter',
          displayName: '시험전사',
          role: 'user',
          storeId: 2
        },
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
        storeName: '과천창업지원센터'
      },
      {
        id: 12,
        content:
          '안녕하세요! 주차 관련 문의 감사합니다. 주말에도 주차가 가능하며, 지하 1층에 주차장이 준비되어 있습니다. 편하게 이용하세요!',
        author: {
          id: 100,
          username: 'admin',
          displayName: '관리자',
          role: 'manager',
          storeId: 2
        },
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
        storeName: '과천창업지원센터'
      }
    ]
    return mockThreads
  }

  useEffect(() => {
    setCurrentUserRecoil(currentUser)
    // 목업 데이터로 초기화
    setThreads(generateMockData())
  }, [currentUser])

  // const loadThreads = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await threadApi.getThreads();
  //     setThreads(response.threads);
  //   } catch (error) {
  //     console.error('Failed to load threads:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleCreateThread = (
    content: string,
    threadType: ThreadType,
    isAnonymous: boolean
  ) => {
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
    }

    setThreads((prev) => [newThread, ...prev])
  }

  const handleLike = (threadId: number) => {
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              isLiked: !thread.isLiked,
              likeCount: thread.isLiked
                ? thread.likeCount - 1
                : thread.likeCount + 1
            }
          : thread
      )
    )
  }

  const handleRetweet = (threadId: number) => {
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              isRetweeted: !thread.isRetweeted,
              retweetCount: thread.isRetweeted
                ? thread.retweetCount - 1
                : thread.retweetCount + 1
            }
          : thread
      )
    )
  }

  const handleEmotionClick = (threadId: number, emotionType: EmotionType) => {
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id === threadId) {
          const currentEmotions = thread.userEmotions || []
          const currentCount = thread.emotionCounts?.[emotionType] || 0

          // 이미 선택된 감정이면 제거 (토글)
          if (currentEmotions.includes(emotionType)) {
            return {
              ...thread,
              userEmotions: [], // 선택 해제
              emotionCounts: {
                like: thread.emotionCounts?.like || 0,
                funny: thread.emotionCounts?.funny || 0,
                agree: thread.emotionCounts?.agree || 0,
                learn: thread.emotionCounts?.learn || 0,
                thanks: thread.emotionCounts?.thanks || 0,
                [emotionType]: currentCount - 1
              }
            } as Thread
          } else {
            // 새로운 감정 선택 시 기존 선택 제거하고 새 감정 추가
            const previousEmotion = currentEmotions[0]
            const previousCount = previousEmotion
              ? thread.emotionCounts?.[previousEmotion] || 0
              : 0

            return {
              ...thread,
              userEmotions: [emotionType], // 새 감정 선택
              emotionCounts: {
                like: thread.emotionCounts?.like || 0,
                funny: thread.emotionCounts?.funny || 0,
                agree: thread.emotionCounts?.agree || 0,
                learn: thread.emotionCounts?.learn || 0,
                thanks: thread.emotionCounts?.thanks || 0,
                [emotionType]: currentCount + 1,
                ...(previousEmotion && { [previousEmotion]: previousCount - 1 })
              }
            } as Thread
          }
        }
        return thread
      })
    )
  }

  const handleAddComment = (
    threadId: number,
    content: string,
    isAnonymous: boolean
  ) => {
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
    }

    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id === threadId) {
          return {
            ...thread,
            comments: [...(thread.comments || []), newComment],
            replyCount: (thread.replyCount || 0) + 1
          }
        }
        return thread
      })
    )
  }

  const handleCommentEmotionClick = (
    threadId: number,
    commentId: number,
    emotionType: EmotionType
  ) => {
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id === threadId) {
          return {
            ...thread,
            comments: thread.comments?.map((comment) => {
              if (comment.id === commentId) {
                const currentEmotions = comment.userEmotions || []
                const currentCount = comment.emotionCounts?.[emotionType] || 0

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
                  }
                } else {
                  const previousEmotion = currentEmotions[0]
                  const previousCount = previousEmotion
                    ? comment.emotionCounts?.[previousEmotion] || 0
                    : 0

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
                      ...(previousEmotion && {
                        [previousEmotion]: previousCount - 1
                      })
                    }
                  }
                }
              }
              return comment
            })
          }
        }
        return thread
      })
    )
  }

  const formatTime = (dateString: string) => {
    const now = dayjs()
    const date = dayjs(dateString)
    const diffMinutes = now.diff(date, 'minute')
    const diffHours = now.diff(date, 'hour')
    const diffDays = now.diff(date, 'day')

    if (diffMinutes < 1) return '방금 전'
    if (diffMinutes < 60) return `${diffMinutes}분 전`
    if (diffHours < 24) return `${diffHours}시간 전`
    if (diffDays < 7) return `${diffDays}일 전`
    return date.format('MM/DD')
  }

  // 가장 많은 이모티콘을 반환하는 함수
  const getTopEmotion = (
    emotionCounts: { [key: string]: number } | undefined
  ) => {
    if (!emotionCounts) return { icon: '❤️', count: 0 }

    const emotions = Object.entries(emotionCounts)
    if (emotions.length === 0) return { icon: '❤️', count: 0 }

    const topEmotion = emotions.reduce((max, current) =>
      current[1] > max[1] ? current : max
    )

    const emotionIcons = {
      like: '❤️',
      funny: '😂',
      agree: '🤝',
      learn: '📚',
      thanks: '🙏'
    }

    return {
      icon: emotionIcons[topEmotion[0] as keyof typeof emotionIcons] || '❤️',
      count: topEmotion[1]
    }
  }

  // 각 섹션별 스레드 필터링
  const announcementThreads = getAnnouncementThreads(threads)
  const publicThreads = getPublicThreads(threads)
  const privateThreads = getInquiryThreads(threads, currentUser)

  return (
    <div className='min-h-screen bg-gray-50 pb-20 lg:pb-0'>
      {/* Header */}
      <div className='sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm'>
        <div className='max-w-7xl mx-auto px-4 py-1.5'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center space-x-2'>
              <div className='w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center'>
                <FaUser className='text-white text-sm' />
              </div>
              <div>
                <h1 className='text-base font-bold text-gray-900'>커뮤니티</h1>
                <p className='text-xs text-gray-500'>
                  안녕하세요, {currentUser.displayName}님!
                </p>
              </div>
            </div>
            <div className='flex items-center space-x-2'>
              <button
                onClick={() => setShowRankingModal(true)}
                className='flex items-center space-x-1 px-2 py-1 bg-yellow-500 text-white rounded-full text-xs font-medium hover:bg-yellow-600 transition-colors'>
                <span>🏆</span>
                <span>랭킹</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section Badges */}
      <div className='bg-white border-b border-gray-200'>
        <div className='max-w-7xl mx-auto px-4 py-1'>
          <div className='flex space-x-2'>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                activeSection === 'home'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveSection('home')}>
              홈
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                activeSection === 'announcements'
                  ? 'bg-orange-100 text-orange-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveSection('announcements')}>
              공지사항
              {announcementThreads.length > 0 && (
                <span className='ml-1 bg-orange-500 text-white text-xs px-1 py-0.5 rounded-full'>
                  {announcementThreads.length}
                </span>
              )}
            </button>

            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                activeSection === 'public'
                  ? 'bg-blue-100 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveSection('public')}>
              와글와글
              {publicThreads.length > 0 && (
                <span className='ml-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded-full'>
                  {publicThreads.length}
                </span>
              )}
            </button>
            <button
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                activeSection === 'private'
                  ? 'bg-green-100 text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveSection('private')}>
              1:1문의
              {privateThreads.length > 0 && (
                <span className='ml-1 bg-green-500 text-white text-xs px-1 py-0.5 rounded-full'>
                  {privateThreads.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Compose Thread */}
      {isComposing && (
        <div className='bg-white border-b border-gray-200'>
          <div className='max-w-7xl mx-auto px-4 py-4'>
            <div className='flex space-x-3'>
              <div className='w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0'>
                <FaUser className='text-white text-sm' />
              </div>
              <div className='flex-1'>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder='무슨 일이 일어나고 있나요?'
                  className='w-full border-none resize-none text-lg placeholder-gray-500 focus:outline-none focus:ring-0'
                  rows={3}
                  autoFocus
                />
                <div className='flex items-center justify-between pt-3 border-t border-gray-100'>
                  <div className='flex items-center space-x-4'>
                    <button className='text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors'>
                      <FaImage className='text-lg' />
                    </button>
                    <button className='text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors'>
                      <FaSmile className='text-lg' />
                    </button>
                    <button
                      className={`flex items-center space-x-1 px-3 py-1 rounded-full transition-colors ${
                        isAnonymous
                          ? 'bg-gray-100 text-gray-700'
                          : 'text-gray-500 hover:bg-gray-50'
                      }`}
                      onClick={() => setIsAnonymous(!isAnonymous)}>
                      <FaEyeSlash className='text-sm' />
                      <span className='text-xs'>익명</span>
                    </button>
                  </div>
                  <div className='flex items-center space-x-3'>
                    <button
                      onClick={() => {
                        setIsComposing(false)
                        setIsAnonymous(false)
                        setContent('')
                      }}
                      className='px-4 py-2 text-gray-500 hover:text-gray-700 font-medium'>
                      취소
                    </button>
                    <button
                      onClick={() =>
                        handleCreateThread(
                          content,
                          selectedThreadType,
                          isAnonymous
                        )
                      }
                      disabled={!content.trim()}
                      className={`px-6 py-2 rounded-full font-medium transition-colors ${
                        content.trim()
                          ? 'bg-blue-500 text-white hover:bg-blue-600'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}>
                      쓰레드
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <EmotionModal
        isOpen={showEmotionModal}
        onClose={() => {
          setShowEmotionModal(false)
          setSelectedThreadId(null)
        }}
        selectedThreadId={selectedThreadId}
        threads={threads}
        onEmotionClick={handleEmotionClick}
      />

      <RankingModal
        isOpen={showRankingModal}
        onClose={() => setShowRankingModal(false)}
      />

      {/* Content Area */}
      <div className='max-w-7xl mx-auto flex-1 flex flex-col'>
        {/* 홈 화면 - 모든 섹션 미리보기 */}
        {activeSection === 'home' && (
          <div className='lg:hidden'>
            <AnnouncementSection
              threads={threads}
              currentUser={currentUser}
              formatTime={formatTime}
              getTopEmotion={getTopEmotion}
              onShowEmotionModal={setSelectedThreadId}
              isPreview={true}
            />
            <WaggleWaggleSection
              threads={threads}
              currentUser={currentUser}
              formatTime={formatTime}
              getTopEmotion={getTopEmotion}
              onShowEmotionModal={setSelectedThreadId}
              onShowDetailModal={(thread) => {
                setSelectedThread(thread)
                setShowDetailModal(true)
              }}
              onAddComment={handleAddComment}
              onCommentEmotionClick={handleCommentEmotionClick}
              isPreview={true}
            />
            <InquirySection
              threads={threads}
              currentUser={currentUser}
              formatTime={formatTime}
              getTopEmotion={getTopEmotion}
              onShowEmotionModal={setSelectedThreadId}
              isPreview={true}
            />
          </div>
        )}

        {/* 공지사항 탭 */}
        {activeSection === 'announcements' && (
          <AnnouncementSection
            threads={threads}
            currentUser={currentUser}
            formatTime={formatTime}
            getTopEmotion={getTopEmotion}
            onShowEmotionModal={setSelectedThreadId}
          />
        )}

        {/* 와글와글 탭 */}
        {activeSection === 'public' && (
          <div className='flex-1 overflow-hidden'>
            <WaggleWaggleSection
              threads={threads}
              currentUser={currentUser}
              formatTime={formatTime}
              getTopEmotion={getTopEmotion}
              onShowEmotionModal={setSelectedThreadId}
              onShowDetailModal={(thread) => {
                setSelectedThread(thread)
                setShowDetailModal(true)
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
            onShowEmotionModal={setSelectedThreadId}
          />
        )}

        {/* Desktop: 3분할 대시보드 레이아웃 */}
        <div className='hidden lg:grid lg:grid-cols-3 gap-4 p-4'>
          {/* 공지사항 섹션 */}
          <div className='bg-white rounded-lg shadow-sm border border-gray-200'>
            <div className='p-4 border-b border-gray-200'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-2'>
                  <FaBullhorn className='text-orange-500 text-lg' />
                  <h2 className='text-lg font-bold text-gray-900'>공지사항</h2>
                  <span className='bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-medium'>
                    {announcementThreads.length}
                  </span>
                </div>
                <FaChevronRight className='text-gray-400' />
              </div>
            </div>
            <div className='h-96 overflow-y-auto'>
              {announcementThreads.length > 0 ? (
                announcementThreads.slice(0, 3).map((thread) => (
                  <div
                    key={thread.id}
                    className='px-4 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors'>
                    <div className='flex items-center space-x-2'>
                      <div className='w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0'>
                        <FaUser className='text-white text-xs' />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center space-x-2 mb-1'>
                          <span className='font-medium text-gray-900 text-xs'>
                            {thread.author.displayName}
                          </span>
                          <span className='text-gray-400'>·</span>
                          <span className='text-gray-400 text-xs'>
                            {formatTime(thread.createdAt)}
                          </span>
                        </div>
                        <div className='text-gray-700 text-xs leading-relaxed line-clamp-1'>
                          {thread.content.substring(0, 30)}...
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className='p-4 text-center text-gray-500'>
                  <FaBullhorn className='text-2xl mx-auto mb-2 text-gray-300' />
                  <p className='text-sm'>새로운 공지사항이 없습니다</p>
                </div>
              )}
            </div>
          </div>

          {/* 와글와글 섹션 */}
          <div className='bg-white rounded-lg shadow-sm border border-gray-200'>
            <div className='p-4 border-b border-gray-200'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-2'>
                  <FaUser className='text-blue-500 text-lg' />
                  <h2 className='text-lg font-bold text-gray-900'>와글와글</h2>
                  <span className='bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-medium'>
                    {publicThreads.length}
                  </span>
                </div>
                <FaChevronRight className='text-gray-400' />
              </div>
            </div>
            <div className='h-96 overflow-y-auto'>
              {publicThreads.length > 0 ? (
                publicThreads.slice(0, 3).map((thread) => (
                  <div
                    key={thread.id}
                    className='px-4 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors'>
                    <div className='flex items-center space-x-2'>
                      <div className='w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0'>
                        <FaUser className='text-white text-xs' />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center space-x-2 mb-1'>
                          <span className='font-medium text-gray-900 text-xs'>
                            {thread.author.displayName}
                          </span>
                          <span className='text-gray-400'>·</span>
                          <span className='text-gray-400 text-xs'>
                            {formatTime(thread.createdAt)}
                          </span>
                        </div>
                        <div className='text-gray-700 text-xs leading-relaxed line-clamp-1'>
                          {thread.content.substring(0, 30)}...
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className='p-4 text-center text-gray-500'>
                  <FaUser className='text-2xl mx-auto mb-2 text-gray-300' />
                  <p className='text-sm'>새로운 게시글이 없습니다</p>
                </div>
              )}
            </div>
          </div>

          {/* 1:1 문의 섹션 */}
          <div className='bg-white rounded-lg shadow-sm border border-gray-200'>
            <div className='p-4 border-b border-gray-200'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-2'>
                  <FaEnvelope className='text-green-500 text-lg' />
                  <h2 className='text-lg font-bold text-gray-900'>1:1 문의</h2>
                  <span className='bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs font-medium'>
                    {privateThreads.length}
                  </span>
                </div>
                <FaChevronRight className='text-gray-400' />
              </div>
              <p className='text-xs text-gray-500 mt-1'>
                나만 볼 수 있는 비공개 문의입니다
              </p>
            </div>
            <div className='h-96 overflow-y-auto'>
              {privateThreads.length > 0 ? (
                privateThreads.slice(0, 3).map((thread) => (
                  <div
                    key={thread.id}
                    className='px-4 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors'>
                    <div className='flex items-center space-x-2'>
                      <div className='w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0'>
                        <FaUser className='text-white text-xs' />
                      </div>
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center space-x-2 mb-1'>
                          <span className='font-medium text-gray-900 text-xs'>
                            {thread.author.displayName}
                          </span>
                          <span className='text-gray-400'>·</span>
                          <span className='text-gray-400 text-xs'>
                            {formatTime(thread.createdAt)}
                          </span>
                        </div>
                        <div className='text-gray-700 text-xs leading-relaxed line-clamp-1'>
                          {thread.content.substring(0, 30)}...
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className='p-4 text-center text-gray-500'>
                  <FaEnvelope className='text-2xl mx-auto mb-2 text-gray-300' />
                  <div className='text-sm'>새로운 문의가 없습니다</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <div className='lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-1'>
        <div className='flex justify-around'>
          <button
            className='flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500'
            onClick={() => navigate('/')}>
            <FaHome className='text-lg mb-1' />
            <span className='text-xs'>홈</span>
          </button>
          <button className='flex flex-col items-center py-3 px-4 transition-colors text-blue-500'>
            <FaUsers className='text-lg mb-1' />
            <span className='text-xs'>커뮤니티</span>
          </button>
          <button className='flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500'>
            <FaBell className='text-lg mb-1' />
            <span className='text-xs'>알림</span>
          </button>
          <button className='flex flex-col items-center py-3 px-4 transition-colors text-gray-500 hover:text-blue-500'>
            <FaUser className='text-lg mb-1' />
            <span className='text-xs'>MY</span>
          </button>
        </div>
      </div>

      {/* Mobile Floating Action Button */}
      <button
        className='fixed bottom-20 right-6 lg:hidden bg-blue-500 text-white w-14 h-14 rounded-full shadow-lg hover:bg-blue-600 transition-all flex items-center justify-center'
        onClick={() => setShowCreateModal(true)}>
        <FaPaperPlane className='text-xl' />
      </button>

      {/* Modals */}
      <EmotionModal
        isOpen={showEmotionModal}
        onClose={() => {
          setShowEmotionModal(false)
          setSelectedThreadId(null)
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
        defaultThreadType='public_user'
        showThreadTypeSelector={false}
      />

      <ThreadDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false)
          setSelectedThread(null)
        }}
        thread={selectedThread}
        formatTime={formatTime}
        getTopEmotion={getTopEmotion}
        onEmotionClick={handleEmotionClick}
      />

      {/* 1:1 문의 채팅 컴포넌트 */}
      {/* <UserInquiryChat currentUser={currentUser} /> */}

      <UserChatContainer isFullScreen={false} isAdmin={false} />
    </div>
  )
}
