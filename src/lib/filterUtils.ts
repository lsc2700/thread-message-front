// 금지어 목록 (실제 서비스에서는 서버에서 관리)
const PROFANITY_WORDS = [
  '씨발', '개새끼', '병신', '미친', '좆', '시발', '개새기', '병신새끼',
  'fuck', 'shit', 'bitch', 'asshole', 'dick', 'pussy', 'bastard'
];

const ADULT_WORDS = [
  '섹스', '성교', '포르노', '야동', '성인영화', '성인사이트',
  'sex', 'porn', 'adult', 'xxx', 'nude', 'naked'
];

const SPAM_WORDS = [
  '광고', '홍보', '판매', '구매', '거래', '돈', '돈벌이', '수익',
  'advertisement', 'promotion', 'sale', 'buy', 'money', 'profit'
];

// 익명 ID 카운터 (실제로는 서버에서 관리)
let anonymousCounter = 1;

// 익명 ID 생성
export const generateAnonymousId = (): string => {
  return `익명사용자${anonymousCounter++}`;
};

// 텍스트 필터링
export const filterContent = (content: string): { 
  isFiltered: boolean; 
  filteredContent: string; 
  violations: string[] 
} => {
  const violations: string[] = [];
  let filteredContent = content;

  // 비속어 체크
  PROFANITY_WORDS.forEach(word => {
    if (content.toLowerCase().includes(word.toLowerCase())) {
      violations.push('비속어');
      filteredContent = filteredContent.replace(new RegExp(word, 'gi'), '***');
    }
  });

  // 성인물 체크
  ADULT_WORDS.forEach(word => {
    if (content.toLowerCase().includes(word.toLowerCase())) {
      violations.push('성인물');
      filteredContent = filteredContent.replace(new RegExp(word, 'gi'), '***');
    }
  });

  // 스팸 체크
  SPAM_WORDS.forEach(word => {
    if (content.toLowerCase().includes(word.toLowerCase())) {
      violations.push('스팸');
      filteredContent = filteredContent.replace(new RegExp(word, 'gi'), '***');
    }
  });

  return {
    isFiltered: violations.length > 0,
    filteredContent,
    violations: Array.from(new Set(violations)) // 중복 제거
  };
};

// 신고 사유 목록
export const REPORT_REASONS = [
  '비속어/욕설',
  '성인물/음란물',
  '스팸/광고',
  '폭력/혐오',
  '개인정보 노출',
  '저작권 침해',
  '기타'
] as const;

export type ReportReason = typeof REPORT_REASONS[number];

// 신고 처리
export const handleReport = async (threadId: number, reason: ReportReason, description?: string) => {
  try {
    // 실제로는 API 호출
    console.log(`신고 처리: ${threadId}, 사유: ${reason}, 설명: ${description}`);
    return { success: true };
  } catch (error) {
    console.error('신고 처리 실패:', error);
    return { success: false, error };
  }
};

// 카카오톡 공유 (간단한 구현)
export const shareToKakao = (content: string, url?: string) => {
  // 실제 카카오 SDK 연동 시 사용
  const shareText = `${content}\n\n${url || window.location.href}`;
  
  // 모바일에서 카카오톡 앱으로 공유
  if (navigator.share) {
    navigator.share({
      title: '커뮤니티 게시글',
      text: shareText,
      url: url || window.location.href
    });
  } else {
    // 폴백: 클립보드에 복사
    navigator.clipboard.writeText(shareText).then(() => {
      alert('클립보드에 복사되었습니다. 카카오톡에서 붙여넣기 해주세요.');
    });
  }
}; 