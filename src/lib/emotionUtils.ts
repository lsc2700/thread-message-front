import { EmotionType, BadgeType, Badge, UserStats } from '../types/thread';

// 감정 표현 설정
export const EMOTION_CONFIG = {
  like: { icon: '❤️', label: '좋아요', color: 'text-red-500' },
  funny: { icon: '😂', label: '재밌어요', color: 'text-yellow-500' },
  agree: { icon: '🤝', label: '공감돼요', color: 'text-green-500' },
  learn: { icon: '📚', label: '배워가요', color: 'text-purple-500' },
  thanks: { icon: '🙏', label: '고마워요', color: 'text-pink-500' }
} as const;

// 뱃지 설정
export const BADGE_CONFIG = {
  like_king: { 
    name: '좋아요왕', 
    icon: '👑', 
    description: '가장 많은 좋아요를 받은 사용자',
    color: 'text-yellow-500'
  },
  comment_master: { 
    name: '댓글명장', 
    icon: '🧠', 
    description: '가장 많은 댓글을 작성한 사용자',
    color: 'text-blue-500'
  },
  fresh_king: { 
    name: '신선왕', 
    icon: '🌱', 
    description: '가장 신선한 아이디어를 제시한 사용자',
    color: 'text-green-500'
  },
  funny_king: { 
    name: '재미왕', 
    icon: '🎭', 
    description: '가장 많은 웃음을 선사한 사용자',
    color: 'text-orange-500'
  },
  learning_sharer: { 
    name: '배움공유자', 
    icon: '📚', 
    description: '가장 많은 지식을 공유한 사용자',
    color: 'text-purple-500'
  },
  empathy_king: { 
    name: '공감왕', 
    icon: '💬', 
    description: '가장 많은 공감을 받은 사용자',
    color: 'text-pink-500'
  },
  angel: { 
    name: '천사', 
    icon: '👼', 
    description: '가장 따뜻한 마음을 가진 사용자',
    color: 'text-indigo-500'
  }
} as const;

// 감정 표현 처리
export const handleEmotion = async (threadId: number, emotionType: EmotionType, userId: number) => {
  try {
    // 실제로는 API 호출
    console.log(`감정 표현: ${threadId}, 타입: ${emotionType}, 사용자: ${userId}`);
    return { success: true };
  } catch (error) {
    console.error('감정 표현 처리 실패:', error);
    return { success: false, error };
  }
};

// 뱃지 획득 조건 체크
export const checkBadgeEligibility = (stats: UserStats): Badge[] => {
  const badges: Badge[] = [];
  const now = new Date().toISOString();

  // 좋아요왕 (좋아요 100개 이상)
  if (stats.totalLikes >= 100) {
    badges.push({
      id: 1,
      type: 'like_king',
      name: BADGE_CONFIG.like_king.name,
      description: BADGE_CONFIG.like_king.description,
      icon: BADGE_CONFIG.like_king.icon,
      earnedAt: now,
      level: Math.floor(stats.totalLikes / 100)
    });
  }

  // 댓글명장 (댓글 50개 이상)
  if (stats.totalComments >= 50) {
    badges.push({
      id: 2,
      type: 'comment_master',
      name: BADGE_CONFIG.comment_master.name,
      description: BADGE_CONFIG.comment_master.description,
      icon: BADGE_CONFIG.comment_master.icon,
      earnedAt: now,
      level: Math.floor(stats.totalComments / 50)
    });
  }

  // 신선왕 (배워가요 30개 이상)
  if (stats.totalLearn >= 30) {
    badges.push({
      id: 3,
      type: 'fresh_king',
      name: BADGE_CONFIG.fresh_king.name,
      description: BADGE_CONFIG.fresh_king.description,
      icon: BADGE_CONFIG.fresh_king.icon,
      earnedAt: now,
      level: Math.floor(stats.totalLearn / 30)
    });
  }

  // 재미왕 (재밌어요 50개 이상)
  if (stats.totalFunny >= 50) {
    badges.push({
      id: 4,
      type: 'funny_king',
      name: BADGE_CONFIG.funny_king.name,
      description: BADGE_CONFIG.funny_king.description,
      icon: BADGE_CONFIG.funny_king.icon,
      earnedAt: now,
      level: Math.floor(stats.totalFunny / 50)
    });
  }

  // 배움공유자 (배워가요 받은 것 20개 이상)
  if (stats.totalLearn >= 20) {
    badges.push({
      id: 5,
      type: 'learning_sharer',
      name: BADGE_CONFIG.learning_sharer.name,
      description: BADGE_CONFIG.learning_sharer.description,
      icon: BADGE_CONFIG.learning_sharer.icon,
      earnedAt: now,
      level: Math.floor(stats.totalLearn / 20)
    });
  }

  // 공감왕 (공감돼요 40개 이상)
  if (stats.totalAgree >= 40) {
    badges.push({
      id: 6,
      type: 'empathy_king',
      name: BADGE_CONFIG.empathy_king.name,
      description: BADGE_CONFIG.empathy_king.description,
      icon: BADGE_CONFIG.empathy_king.icon,
      earnedAt: now,
      level: Math.floor(stats.totalAgree / 40)
    });
  }

  // 천사 (고마워요 25개 이상)
  if (stats.totalThanks >= 25) {
    badges.push({
      id: 7,
      type: 'angel',
      name: BADGE_CONFIG.angel.name,
      description: BADGE_CONFIG.angel.description,
      icon: BADGE_CONFIG.angel.icon,
      earnedAt: now,
      level: Math.floor(stats.totalThanks / 25)
    });
  }

  return badges;
};

// 랭킹 계산
export const calculateRankings = (users: { id: number; stats: UserStats; displayName: string }[]) => {
  const rankings = {
    likeRank: users.sort((a, b) => b.stats.totalLikes - a.stats.totalLikes),
    commentRank: users.sort((a, b) => b.stats.totalComments - a.stats.totalComments),
    freshRank: users.sort((a, b) => b.stats.totalLearn - a.stats.totalLearn),
    funnyRank: users.sort((a, b) => b.stats.totalFunny - a.stats.totalFunny),
    learningRank: users.sort((a, b) => b.stats.totalLearn - a.stats.totalLearn),
    empathyRank: users.sort((a, b) => b.stats.totalAgree - a.stats.totalAgree)
  };

  return rankings;
};

// 감정 표현 토글
export const toggleEmotion = (currentEmotions: EmotionType[], emotionType: EmotionType): EmotionType[] => {
  if (currentEmotions.includes(emotionType)) {
    return currentEmotions.filter(e => e !== emotionType);
  } else {
    return [...currentEmotions, emotionType];
  }
}; 