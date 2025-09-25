import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Thread } from '../../types/thread';
import { FaUser, FaChevronRight, FaFire, FaPaperPlane } from 'react-icons/fa';
import { ThreadItem } from '../common/ThreadItem';
import { PreviewThreadItem } from '../common/PreviewThreadItem';

interface WaggleWaggleSectionProps {
  threads: Thread[];
  currentUser: any;
  formatTime: (dateString: string) => string;
  getTopEmotion: (emotionCounts: { [key: string]: number } | undefined) => { icon: string; count: number };
  onShowEmotionModal?: (threadId: number) => void;
  onShowDetailModal?: (thread: Thread & { storeName?: string }) => void;
  onAddComment?: (threadId: number, content: string, isAnonymous: boolean) => void;
  onCommentEmotionClick?: (threadId: number, commentId: number, emotionType: any) => void;
  isPreview?: boolean;
  maxPreviewItems?: number;
  isHomePreview?: boolean;
  onCreateThread?: (e?: React.MouseEvent) => void;
}

export const WaggleWaggleSection: React.FC<WaggleWaggleSectionProps> = ({
  threads,
  currentUser,
  formatTime,
  getTopEmotion,
  onShowEmotionModal,
  onShowDetailModal,
  onAddComment,
  onCommentEmotionClick,
  isPreview = false,
  maxPreviewItems = 3,
  isHomePreview = false,
  onCreateThread
}) => {
  const [showRanking, setShowRanking] = useState(true);
  const [displayedThreads, setDisplayedThreads] = useState<Thread[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'my' | 'hot_today' | 'hot_week' | 'hot_month'>('all');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const publicThreads = threads.filter(thread => 
    !thread.isAnnouncement && !thread.isPrivate && thread.threadType === 'public_user'
  );
  
  // 미리보기용으로 제한된 스레드
  const previewThreads = isPreview ? publicThreads.slice(0, maxPreviewItems) : publicThreads;

  // 핫와글 점수 계산 함수
  const calculateHotScore = (thread: Thread) => {
    const now = new Date();
    const threadDate = new Date(thread.createdAt);
    const timeDiff = now.getTime() - threadDate.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    
    // 좋아요, 댓글, 리트윗 가중치
    const likeWeight = 1;
    const commentWeight = 2;
    const retweetWeight = 3;
    
    // 시간 가중치 (최근일수록 높은 점수)
    const timeWeight = Math.max(0.1, 1 - (hoursDiff / 168)); // 1주일 기준
    
    const score = (
      (thread.likeCount || 0) * likeWeight +
      (thread.replyCount || 0) * commentWeight +
      (thread.retweetCount || 0) * retweetWeight
    ) * timeWeight;
    
    return score;
  };

  // 필터링된 스레드
  const getFilteredThreads = () => {
    switch (filterType) {
      case 'my':
        return publicThreads.filter(thread => thread.author.id === currentUser.id);
      case 'hot_today':
        return publicThreads
          .filter(thread => {
            const threadDate = new Date(thread.createdAt);
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            return threadDate >= today;
          })
          .sort((a, b) => calculateHotScore(b) - calculateHotScore(a))
          .slice(0, 50); // 상위 50개만
      case 'hot_week':
        return publicThreads
          .filter(thread => {
            const threadDate = new Date(thread.createdAt);
            const now = new Date();
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return threadDate >= weekAgo;
          })
          .sort((a, b) => calculateHotScore(b) - calculateHotScore(a))
          .slice(0, 50); // 상위 50개만
      case 'hot_month':
        return publicThreads
          .filter(thread => {
            const threadDate = new Date(thread.createdAt);
            const now = new Date();
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return threadDate >= monthAgo;
          })
          .sort((a, b) => calculateHotScore(b) - calculateHotScore(a))
          .slice(0, 50); // 상위 50개만
      default:
        return publicThreads;
    }
  };

  const filteredThreads = getFilteredThreads();

  const ITEMS_PER_PAGE = 10;

  // 초기 데이터 로드
  useEffect(() => {
    if (isPreview) {
      setDisplayedThreads(publicThreads.slice(0, 3));
    } else {
      setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
      setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
      setPage(1); // 필터 변경 시 페이지 리셋
    }
  }, [filterType, threads, isPreview]);

  // 무한스크롤 로드
  const loadMoreThreads = useCallback(() => {
    if (loading || !hasMore || isPreview) return;
    
    setLoading(true);
    
    // 시뮬레이션된 로딩 지연
    setTimeout(() => {
      const currentFilteredThreads = getFilteredThreads();
      const nextPage = page + 1;
      const startIndex = (nextPage - 1) * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;
      const newThreads = currentFilteredThreads.slice(startIndex, endIndex);
      
      if (newThreads.length > 0) {
        setDisplayedThreads(prev => [...prev, ...newThreads]);
        setPage(nextPage);
        setHasMore(endIndex < currentFilteredThreads.length);
      } else {
        setHasMore(false);
      }
      
      setLoading(false);
    }, 500);
  }, [loading, hasMore, isPreview, page, filterType, threads]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer || isPreview) return;

    const handleScroll = () => {
      const scrollTop = scrollContainer.scrollTop;
      const scrollHeight = scrollContainer.scrollHeight;
      const clientHeight = scrollContainer.clientHeight;
      
      setShowRanking(scrollTop < 50); // 50px 이상 스크롤하면 랭킹 숨김
      
      // 무한스크롤: 스크롤이 하단에 가까워지면 더 많은 데이터 로드
      if (scrollTop + clientHeight >= scrollHeight - 100 && hasMore && !loading) {
        loadMoreThreads();
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [isPreview, hasMore, loading, loadMoreThreads]);

  return (
    <div className="bg-white border-b border-gray-200 h-full flex flex-col">
      {/* 와글와글 헤더 */}
      <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FaUser className="text-blue-500 text-lg" />
              <h2 className="text-lg font-bold text-gray-900">와글와글</h2>
              <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-medium">
                {publicThreads.length}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {isPreview && onCreateThread && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateThread();
                  }}
                  className="flex items-center space-x-1 px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
                >
                  <FaPaperPlane className="text-xs" />
                  <span>작성</span>
                </button>
              )}
              <FaChevronRight className="text-gray-400" />
            </div>
          </div>
        <p className="text-xs text-gray-500 mt-1">전체 커뮤니티와 소통하세요!</p>
      </div>
      
      {!isPreview && showRanking && (
        /* 간결한 분야별 랭킹 캐러셀 */
        <div className="p-3 border-b border-gray-200 transition-all duration-300">
          <div className="relative overflow-hidden">
            <div className="flex space-x-3 animate-scroll">
              {/* 좋아요왕 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-blue-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">👑</span>
                  <span className="text-xs font-medium text-gray-900">좋아요왕</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">오늘 공부...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">시험전사</span>
                    <span className="text-xs text-gray-500">🔥 오늘 시험...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">오늘 친구가...</span>
                  </div>
                </div>
              </div>

              {/* 신선왕 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-blue-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">🌱</span>
                  <span className="text-xs font-medium text-gray-900">신선왕</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">햇살공부</span>
                    <span className="text-xs text-gray-500">오늘 날씨가...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">새로운 공부...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">오늘 처음으로...</span>
                  </div>
                </div>
              </div>

              {/* 재미왕 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-purple-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">🎭</span>
                  <span className="text-xs font-medium text-gray-900">재미왕</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-purple-100 text-purple-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">시험전사</span>
                    <span className="text-xs text-gray-500">🔥 오늘 시험...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">오늘 공부하면서...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">오늘 친구들과...</span>
                  </div>
                </div>
              </div>

              {/* 배움공유자 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-blue-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">📚</span>
                  <span className="text-xs font-medium text-gray-900">배움공유자</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">공부팁마스터</span>
                    <span className="text-xs text-gray-500">수학 공부할 때...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">영어 단어 외우는...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">과학 실험할 때...</span>
                  </div>
                </div>
              </div>

              {/* 공감왕 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-pink-50 to-rose-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-pink-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">💬</span>
                  <span className="text-xs font-medium text-gray-900">공감왕</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-pink-100 text-pink-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">시험 전날 긴장...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">공부하다가 지칠...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">햇살공부</span>
                    <span className="text-xs text-gray-500">날씨가 좋아서...</span>
                  </div>
                </div>
              </div>

              {/* 천사 */}
              <div className="flex-shrink-0 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg p-1.5 shadow-sm min-w-[180px] border border-emerald-200">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-xs">👼</span>
                  <span className="text-xs font-medium text-gray-900">천사</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded">1등</span>
                    <span className="text-xs text-gray-700">친절한학생</span>
                    <span className="text-xs text-gray-500">어려운 친구가...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-gray-100 text-gray-800 px-1 py-0.5 rounded">2등</span>
                    <span className="text-xs text-gray-700">공부러버</span>
                    <span className="text-xs text-gray-500">오늘 친구가 힘들어...</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded">3등</span>
                    <span className="text-xs text-gray-700">햇살공부</span>
                    <span className="text-xs text-gray-500">새로운 친구가...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 필터 버튼 */}
      {!isPreview && (
        <div className="px-3 py-2 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            {/* 핫와글 필터 그룹 */}
            <div className="flex items-center space-x-1">
              <div className="flex items-center space-x-1 mr-2">
                <span className="text-blue-500 text-sm">🔥</span>
                <span className="text-xs font-medium text-blue-600">핫와글</span>
              </div>
              <button
                onClick={() => {
                  setFilterType('all');
                  setPage(1);
                  setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
                  setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
                }}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterType === 'all'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                실시간
              </button>
              <button
                onClick={() => {
                  setFilterType('hot_today');
                  setPage(1);
                  setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
                  setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
                }}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterType === 'hot_today'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                오늘
              </button>
              <button
                onClick={() => {
                  setFilterType('hot_week');
                  setPage(1);
                  setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
                  setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
                }}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterType === 'hot_week'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                이번주
              </button>
              <button
                onClick={() => {
                  setFilterType('hot_month');
                  setPage(1);
                  setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
                  setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
                }}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterType === 'hot_month'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                이번달
              </button>
            </div>
            
            {/* 내 글 필터 */}
            <button
              onClick={() => {
                setFilterType('my');
                setPage(1);
                setDisplayedThreads(filteredThreads.slice(0, ITEMS_PER_PAGE));
                setHasMore(filteredThreads.length > ITEMS_PER_PAGE);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filterType === 'my'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              내 글
            </button>
          </div>
        </div>
      )}

      <div 
        ref={scrollContainerRef}
        className={`${isPreview ? 'max-h-64' : 'flex-1'} overflow-y-auto`}
      >
        {(isPreview ? previewThreads : displayedThreads).length > 0 ? (
          <div className="space-y-1 pb-4">
            {(isPreview ? previewThreads : displayedThreads).map((thread: Thread) => (
              isPreview ? (
                <PreviewThreadItem 
                  key={thread.id} 
                  thread={thread} 
                  formatTime={formatTime}
                  isHomePreview={isHomePreview}
                />
              ) : (
                <ThreadItem 
                  key={thread.id} 
                  thread={thread} 
                  currentUser={currentUser}
                  formatTime={formatTime}
                  getTopEmotion={getTopEmotion}
                  onShowEmotionModal={(threadId) => {
                    console.log('WaggleWaggleSection에서 onShowEmotionModal 호출됨:', threadId);
                    console.log('onShowEmotionModal 함수:', onShowEmotionModal);
                    onShowEmotionModal?.(threadId);
                  }}
                  onShowDetailModal={onShowDetailModal}
                  onAddComment={onAddComment}
                  onCommentEmotionClick={onCommentEmotionClick}
                />
              )
            ))}
          </div>
        ) : (
          <div className="p-4 text-center text-gray-500">
            <FaUser className="text-xl mx-auto mb-2 text-gray-300" />
            <p className="text-sm">
              {isPreview && '새로운 와글와글이 없습니다'}
              {!isPreview && filterType === 'my' && '내가 쓴 글이 없습니다'}
              {!isPreview && filterType === 'hot_today' && '오늘 핫와글이 없습니다'}
              {!isPreview && filterType === 'hot_week' && '이번주 핫와글이 없습니다'}
              {!isPreview && filterType === 'hot_month' && '이번달 핫와글이 없습니다'}
              {!isPreview && filterType === 'all' && '새로운 게시글이 없습니다'}
            </p>
            {isPreview && (
              <p className="text-xs text-gray-400 mt-1">첫 번째 와글와글을 작성해보세요!</p>
            )}
            {!isPreview && filterType === 'my' && (
              <p className="text-xs text-gray-400 mt-1">첫 번째 글을 작성해보세요!</p>
            )}
            {!isPreview && (filterType === 'hot_week' || filterType === 'hot_month') && (
              <p className="text-xs text-gray-400 mt-1">좋아요와 댓글이 많은 글이 여기에 표시됩니다</p>
            )}
          </div>
        )}
        
        {/* 로딩 인디케이터 */}
        {loading && (
          <div className="p-4 text-center">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <p className="text-sm text-gray-500 mt-2">더 많은 게시글을 불러오는 중...</p>
          </div>
        )}
        
        {/* 더 이상 로드할 데이터가 없을 때 */}
        {!hasMore && displayedThreads.length > 0 && !isPreview && (
          <div className="p-4 text-center text-gray-500">
            <p className="text-sm">모든 게시글을 불러왔습니다</p>
          </div>
        )}
      </div>
      
      {/* 홈 화면에서만 작성하기 버튼 표시 */}
      {isPreview && onCreateThread && (
        <div className="flex justify-end mt-2">
          <button
            onClick={onCreateThread}
            className="flex items-center space-x-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
          >
            <FaPaperPlane className="text-xs" />
            <span>작성하기</span>
          </button>
        </div>
      )}
    </div>
  );
}; 