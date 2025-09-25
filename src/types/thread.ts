export type UserRole = 'user' | 'manager' | 'franchise' | 'master' | 'admin' | 'middle';

export interface User {
  id: number;
  username: string;
  displayName: string;
  avatar?: string;
  role: UserRole;
  storeId?: number; // 소속 매장 ID
  franchiseId?: number; // 소속 프랜차이즈 ID
  badges?: Badge[]; // 획득한 뱃지들
  stats?: UserStats; // 사용자 통계
}

// 감정 표현 타입
export type EmotionType = 'like' | 'funny' | 'agree' | 'learn' | 'thanks';

// 감정 표현 인터페이스
export interface Emotion {
  id: number;
  threadId: number;
  userId: number;
  emotionType: EmotionType;
  createdAt: string;
}

// 뱃지 타입
export type BadgeType = 
  | 'like_king' // 좋아요왕 👑
  | 'comment_master' // 댓글명장 🧠
  | 'fresh_king' // 신선왕 🌱
  | 'funny_king' // 재미왕 🎭
  | 'learning_sharer' // 배움공유자 📚
  | 'empathy_king' // 공감왕 💬
  | 'angel'; // 천사 👼

// 뱃지 인터페이스
export interface Badge {
  id: number;
  type: BadgeType;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
  level: number; // 1, 2, 3 등급
}

// 사용자 통계
export interface UserStats {
  totalLikes: number;
  totalFunny: number;
  totalAgree: number;
  totalLearn: number;
  totalThanks: number;
  totalComments: number;
  totalThreads: number;
  totalEmotionsReceived: number;
  ranking: {
    likeRank: number;
    commentRank: number;
    freshRank: number;
    funnyRank: number;
    learningRank: number;
    empathyRank: number;
  };
}

export type ThreadType =
  | 'user_to_admin' // 사용자 → 관리자 (1:1)
  | 'admin_to_user' // 관리자 → 사용자 (1:1)
  | 'public_user' // 사용자용 공개 게시판
  | 'public_admin' // 관리자용 공개 게시판
  | 'franchise_to_admin' // 중간관리자 → 관리자
  | 'admin_to_franchise' // 관리자 → 중간관리자
  | 'master_notice' // 마스터관리자 정책 공지
  | 'admin_to_master' // 관리자 → 마스터관리자 (1:1)
  | 'middle_announcement' // 중간관리자 공지사항
  | 'master_announcement' // 마스터관리자 공지사항
  | 'admin_waggle'; // 관리자와글와글

export type ThreadStatus = 'pending' | 'followup' | 'resolved';

export interface Comment {
  id: number;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  isLiked: boolean;
  isAnonymous?: boolean;
  anonymousId?: string;
  emotionCounts?: {
    like: number;
    funny: number;
    agree: number;
    learn: number;
    thanks: number;
  };
  userEmotions?: EmotionType[];
}

export interface Thread {
  id: number;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  replyCount: number;
  retweetCount: number;
  isLiked: boolean;
  isRetweeted: boolean;
  threadType: ThreadType;
  parentId?: number; // 리트윗용
  replyToId?: number; // 답글용
  replies?: Thread[];
  images?: string[]; // Added for image support
  isDeleted: boolean;
  isPrivate: boolean; // 1:1 대화 여부
  isAnnouncement: boolean; // 공지사항 여부
  targetUserId?: number; // 1:1 대화 대상
  targetStoreId?: number; // 특정 매장 대상
  targetFranchiseId?: number; // 특정 프랜차이즈 대상
  isRead: boolean; // 읽음 여부
  isAnonymous?: boolean; // 익명 게시 여부
  anonymousId?: string; // 익명 사용자 ID (예: "익명사용자1")
  isFiltered?: boolean; // 필터링된 게시글 여부
  isReported?: boolean; // 신고된 게시글 여부
  reportCount?: number; // 신고 횟수
  isResolved?: boolean; // 조치 완료 여부 (1:1 문의용)
  status?: ThreadStatus; // 문의 상태 (신규/후속조치필요/조치완료)
  emotions?: Emotion[]; // 감정 표현들
  emotionCounts?: {
    like: number;
    funny: number;
    agree: number;
    learn: number;
    thanks: number;
  };
  userEmotions?: EmotionType[]; // 현재 사용자가 표현한 감정들
  comments?: Comment[]; // 댓글들
  storeName?: string; // 매장 이름 (1:1 문의용)
}

export interface CreateThreadRequest {
  content: string;
  threadType: ThreadType;
  parentId?: number;
  replyToId?: number;
  images?: File[];
  isPrivate?: boolean;
  isAnnouncement?: boolean;
  targetUserId?: number;
  targetStoreId?: number;
  targetFranchiseId?: number;
  isAnonymous?: boolean; // 익명 게시 여부
}

export interface ThreadResponse {
  threads: Thread[];
  hasMore: boolean;
  nextCursor?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ThreadFilter {
  threadType?: ThreadType;
  isPrivate?: boolean;
  isAnnouncement?: boolean;
  targetUserId?: number;
  targetStoreId?: number;
  targetFranchiseId?: number;
  isRead?: boolean;
  isAnonymous?: boolean;
}

// 필터링 관련 타입
export interface FilterWord {
  id: number;
  word: string;
  category: 'profanity' | 'adult' | 'spam' | 'other';
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Report {
  id: number;
  threadId: number;
  reporterId: number;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: number;
}

export interface ReportRequest {
  threadId: number;
  reason: string;
  description?: string;
}

// 랭킹 관련 타입
export interface Ranking {
  type: BadgeType;
  users: {
    userId: number;
    displayName: string;
    avatar?: string;
    score: number;
    rank: number;
    badge?: Badge;
  }[];
}

export interface RankingResponse {
  rankings: Ranking[];
} 