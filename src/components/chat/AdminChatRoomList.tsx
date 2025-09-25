import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { AdminChatRoom, AdminChatMessage } from '../../types/adminChat';
import { adminChatApi } from '../../apis/chatApi/ChatApiSocket/adminChatApi';

interface AdminChatRoomListProps {
  onRoomSelect: (roomId: string) => void;
}

export interface AdminChatRoomListRef {
  updateRoomWithNewMessage: (roomId: string, lastMessage: Partial<AdminChatMessage>) => void;
}

const AdminChatRoomList = forwardRef<AdminChatRoomListRef, AdminChatRoomListProps>(({
  onRoomSelect
}, ref) => {
  const [rooms, setRooms] = useState<AdminChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 데이터 조회
  useEffect(() => {
    let isMounted = true; // 컴포넌트 마운트 상태 추적

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🚀 [관리자] 데이터 조회 시작');

        // 채팅방 정보 조회 (타임아웃 설정)
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('요청 시간이 초과되었습니다.')), 15000);
        });

        const dataPromise = adminChatApi.getAllChatRoomsWithLastMessage();

        const chatRooms = await Promise.race([dataPromise, timeoutPromise]);

        // 컴포넌트가 언마운트된 경우 상태 업데이트하지 않음
        if (!isMounted) return;

        console.log('📡 [관리자] 조회된 데이터:', {
          chatRooms: chatRooms.length,
          rooms: chatRooms.map(r => ({ id: r.id, createdBy: r.createdBy }))
        });

        if (chatRooms.length === 0) {
          console.log('📭 [관리자] 채팅방이 없음');
          setRooms([]);
          setError(null);
          return;
        }

        const convertedRooms = chatRooms.map(room => {
          try {
            return adminChatApi.convertToAdminChatRoom(room);
          } catch (conversionError) {
            console.error('❌ [관리자] 채팅방 변환 실패:', conversionError, room);
            return null;
          }
        }).filter(room => room !== null) as AdminChatRoom[];

        console.log('🔄 [관리자] 변환된 채팅방:', convertedRooms.length, '개');
        setRooms(convertedRooms);
        setError(null);
      } catch (error) {
        // 컴포넌트가 언마운트된 경우 상태 업데이트하지 않음
        if (!isMounted) return;

        console.error('❌ [관리자] 데이터 조회 실패:', error);

        // 에러 타입에 따른 메시지 설정
        let errorMessage = '데이터를 불러오는데 실패했습니다.';

        if (error instanceof Error) {
          if (error.message.includes('timeout') || error.message.includes('시간이 초과')) {
            errorMessage = '서버 응답 시간이 초과되었습니다. 다시 시도해주세요.';
          } else if (error.message.includes('network') || error.message.includes('NetworkError')) {
            errorMessage = '네트워크 연결을 확인해주세요.';
          } else if (error.message.includes('404')) {
            errorMessage = 'API 엔드포인트를 찾을 수 없습니다.';
          } else if (error.message.includes('500')) {
            errorMessage = '서버 내부 오류가 발생했습니다.';
          }
        }

        setError(errorMessage);
        setRooms([]);
      } finally {
        // 컴포넌트가 언마운트된 경우 상태 업데이트하지 않음
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    // cleanup 함수
    return () => {
      isMounted = false;
    };
  }, []); // 빈 의존성 배열 - 컴포넌트 마운트 시에만 실행

  // WebSocket으로 실시간 업데이트를 위한 함수 추가
  const updateRoomWithNewMessage = (roomId: string, lastMessage: Partial<AdminChatMessage>) => {
    setRooms(prevRooms => {
      return prevRooms.map(room => {
        if (room.id === roomId) {
          const updatedLastMessage: AdminChatMessage = {
            id: lastMessage.id || Date.now().toString(),
            senderId: lastMessage.senderId || '0',
            senderName: lastMessage.senderName || '사용자',
            senderRole: lastMessage.senderRole || 'USER',
            content: lastMessage.content || '',
            timestamp: lastMessage.timestamp || new Date(),
            isRead: false
          };

          return {
            ...room,
            lastMessage: updatedLastMessage,
            unreadCount: room.unreadCount + 1
          };
        }
        return room;
      });
    });
  };

  // 부모 컴포넌트에서 호출할 수 있도록 함수 노출
  useImperativeHandle(ref, () => ({
    updateRoomWithNewMessage
  }));

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString();
  };

  const handleRoomClick = (roomId: string) => {
    console.log('🖱️ [관리자] 채팅방 클릭:', roomId);
    onRoomSelect(roomId);
  };



  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-500 mx-auto"></div>
            <div className="animate-pulse rounded-full h-6 w-6 bg-blue-100 absolute top-3 left-3 mx-auto"></div>
          </div>
          <p className="text-gray-600 text-sm mt-4 font-medium">채팅방 목록 불러오는 중...</p>
          <p className="text-gray-400 text-xs mt-1">잠시만 기다려주세요</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-sm">
          <div className="bg-red-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-gray-900 font-medium mb-2">데이터 로드 실패</h3>
          <p className="text-sm text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center mx-auto"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-3 md:p-4">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h3 className="text-base md:text-lg font-semibold flex items-center">
            <svg className="w-4 h-4 md:w-5 md:h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2a2 2 0 01-2-2v-6a2 2 0 012-2zM7 8h2a2 2 0 012 2v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6a2 2 0 012-2z" />
            </svg>
            관리자 채팅 관리
          </h3>
          <button
            onClick={async () => {
              try {
                console.log('➕ [관리자] 새 채팅방 생성 시도');

                // 버튼 비활성화를 위한 상태 관리 (필요시 추가)
                const confirmed = window.confirm('새로운 AI 채팅방을 생성하시겠습니까?');
                if (!confirmed) return;

                // 새 채팅방 생성 (AI 전용)
                const newRoom = await adminChatApi.createChatRoom({
                  storeId: 101, // 테스트용 상점 ID
                  createdBy: 'ADMIN',
                  aiOnly: true
                });

                console.log('✅ [관리자] 새 채팅방 생성 성공:', newRoom);

                // 새 채팅방을 목록에 추가
                const convertedRoom = adminChatApi.convertToAdminChatRoom(newRoom);
                setRooms(prev => [convertedRoom, ...prev]);

                // 성공 알림
                alert('새 채팅방이 생성되었습니다!');
              } catch (error) {
                console.error('❌ [관리자] 새 채팅방 생성 실패:', error);

                // 에러 메시지 표시
                let errorMsg = '채팅방 생성에 실패했습니다.';
                if (error instanceof Error) {
                  if (error.message.includes('network')) {
                    errorMsg = '네트워크 오류로 채팅방 생성에 실패했습니다.';
                  } else if (error.message.includes('500')) {
                    errorMsg = '서버 오류로 채팅방 생성에 실패했습니다.';
                  }
                }
                alert(errorMsg);
              }
            }}
            className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50"
            title="새 AI 채팅방 생성"
          >
            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        </div>

        {/* 채팅방 목록 */}
        <div>
          {rooms.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-sm">아직 문의가 없습니다.</p>
              <p className="text-xs text-gray-400 mt-1">사용자가 문의를 보내면 여기에 표시됩니다.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {rooms.map(room => (
                <div
                  key={room.id}
                  onClick={() => handleRoomClick(room.id)}
                  className="flex items-center space-x-2 md:space-x-3 p-2 md:p-3 hover:bg-gray-50 rounded-lg cursor-pointer border border-gray-100 transition-colors hover:border-blue-200 hover:shadow-sm"
                >
                  {/* 프로필 이미지 */}
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 md:w-5 md:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>

                  {/* 채팅방 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs md:text-sm font-medium text-gray-900 truncate">
                        {room.participants.find(p => p.role === 'USER')?.name ||
                          room.participants.find(p => p.role !== 'USER')?.name ||
                          '알 수 없음'}
                      </p>
                      {room.unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full px-1 md:px-2 py-1 flex items-center">
                          <svg className="w-2 h-2 md:w-3 md:h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          {room.unreadCount}
                        </span>
                      )}
                    </div>

                    {/* 마지막 메시지 */}
                    {room.lastMessage ? (
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500 truncate flex items-center">
                          <svg className="w-2 h-2 md:w-3 md:h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          <span className="mr-1">{room.lastMessage.senderName}:</span>
                          {room.lastMessage.content}
                        </p>
                        <span className="text-xs text-gray-400 flex items-center">
                          <svg className="w-2 h-2 md:w-3 md:h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {formatTime(room.lastMessage.timestamp)}
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400 italic">
                        아직 메시지가 없습니다.
                      </div>
                    )}

                    {/* 생성 시간 */}
                    <div className="text-xs text-gray-400 mt-1">
                      생성: {formatTime(room.createdAt)}
                    </div>
                  </div>

                  {/* 화살표 아이콘 */}
                  <div className="text-gray-400">
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default AdminChatRoomList;
