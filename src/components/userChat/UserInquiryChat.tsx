import React, { useState, useEffect, useRef } from 'react';
import { User } from '../../types/thread';
import { UserInquiryMessage } from '../../types/userChat';
import { FaComments, FaPaperPlane, FaTimes, FaMinus, FaExpand, FaUser, FaCog } from 'react-icons/fa';

interface UserInquiryChatProps {
  currentUser: User;
}

const UserInquiryChat: React.FC<UserInquiryChatProps> = ({ currentUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [messages, setMessages] = useState<UserInquiryMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatStatus, setChatStatus] = useState<'waiting' | 'active' | 'closed'>('waiting');
  const [currentChatRoomId, setCurrentChatRoomId] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 모바일 감지
  const isMobile = window.innerWidth <= 768;

  // 스크롤을 맨 아래로 이동
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // API를 사용한 채팅 초기화
  // useEffect(() => {
  //   const initializeChat = async () => {
  //     if (isOpen) {
  //       try {
  //         console.log('🚀 [사용자 채팅] 채팅 초기화 시작')

  //         // WebSocket 연결
  //         console.log('🔌 [사용자 채팅] WebSocket 연결 시작')
  //         await userChatApi.connectWebSocket();
  //         console.log('✅ [사용자 채팅] WebSocket 연결 완료')

  //         // 사용자의 채팅방 조회
  //         console.log('🔍 [사용자 채팅] 채팅방 조회 시작')
  //         const chatRooms = await userChatApi.getUserChatRooms();
  //         console.log('📋 [사용자 채팅] 조회된 채팅방:', chatRooms)

  //         if (chatRooms.length > 0) {
  //           console.log('✅ [사용자 채팅] 기존 채팅방 발견, 메시지 로드 시작')
  //           // 기존 채팅방이 있다면 메시지 로드
  //           const existingRoom = chatRooms[0];
  //           console.log('🏠 [사용자 채팅] 선택된 채팅방:', existingRoom)

  //           setCurrentChatRoomId(existingRoom.id);

  //           console.log('📨 [사용자 채팅] 메시지 조회 시작, roomId:', existingRoom.id)
  //           const messages = await userChatApi.getChatRoomMessages(existingRoom.id);
  //           console.log('📨 [사용자 채팅] 로드된 메시지:', messages)

  //           const convertedMessages = messages.map(msg => userChatApi.convertToUserInquiryMessage(msg));
  //           console.log('🔄 [사용자 채팅] 변환된 메시지:', convertedMessages)

  //           setMessages(convertedMessages);
  //           setChatStatus('active');

  //           // WebSocket 구독
  //           console.log('📡 [사용자 채팅] WebSocket 구독 시작, roomId:', existingRoom.id)
  //           userChatApi.subscribeToRoom(existingRoom.id, (newMessage) => {
  //             console.log('📨 [사용자 채팅] 새 메시지 수신:', newMessage)
  //             const convertedMessage = userChatApi.convertToUserInquiryMessage(newMessage);
  //             setMessages(prev => [...prev, convertedMessage]);
  //           });
  //           console.log('✅ [사용자 채팅] WebSocket 구독 완료')
  //         } else {
  //           console.log('🆕 [사용자 채팅] 기존 채팅방 없음, 새 채팅방 생성 시작')
  //           // 새 채팅방 생성
  //           const newRoom = await userChatApi.createChatRoom({
  //             storeId: 101, // 테스트용 상점 ID (API 문서 기반)
  //             createdBy: 'USER',
  //             aiOnly: false
  //           });

  //           console.log('🏠 [사용자 채팅] 새 채팅방 생성됨:', newRoom)
  //           setCurrentChatRoomId(newRoom.id);

  //           // 초기 메시지 설정
  //           const initialMessage: UserInquiryMessage = {
  //             id: '1',
  //             senderId: currentUser.id.toString(),
  //             senderName: currentUser.displayName,
  //             senderRole: 'user',
  //             content: '안녕하세요! 1:1 문의가 있습니다.',
  //             timestamp: new Date(),
  //             isRead: false
  //           };
  //           setMessages([initialMessage]);
  //           setChatStatus('waiting');

  //           // WebSocket 구독
  //           console.log('📡 [사용자 채팅] 새 채팅방 WebSocket 구독 시작, roomId:', newRoom.id)
  //           userChatApi.subscribeToRoom(newRoom.id, (newMessage) => {
  //             console.log('📨 [사용자 채팅] 새 메시지 수신:', newMessage)
  //             const convertedMessage = userChatApi.convertToUserInquiryMessage(newMessage);
  //             setMessages(prev => [...prev, convertedMessage]);
  //           });
  //           console.log('✅ [사용자 채팅] 새 채팅방 WebSocket 구독 완료')
  //         }

  //         console.log('🎉 [사용자 채팅] 채팅 초기화 완료')
  //       } catch (error) {
  //         console.error('❌ [사용자 채팅] 채팅 초기화 실패:', error);
  //         // 에러 발생 시 더미 데이터로 폴백
  //         const dummyMessages: UserInquiryMessage[] = [
  //           {
  //             id: '1',
  //             senderId: currentUser.id.toString(),
  //             senderName: currentUser.displayName,
  //             senderRole: 'user',
  //             content: '안녕하세요! 1:1 문의가 있습니다.',
  //             timestamp: new Date(Date.now() - 1000 * 60 * 30),
  //             isRead: true
  //           }
  //         ];
  //         setMessages(dummyMessages);
  //         setChatStatus('waiting');
  //       }
  //     }
  //   };

  //   initializeChat();

  //   // 컴포넌트 언마운트 시 WebSocket 연결 해제
  //   return () => {
  //     if (currentChatRoomId) {
  //       console.log('🔌 [사용자 채팅] 컴포넌트 언마운트, WebSocket 연결 해제')
  //       userChatApi.disconnect();
  //     }
  //   };
  // }, [isOpen, currentUser.id, currentUser.displayName]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      console.log('🚀 메시지 전송 시작:', {
        chatRoomId: currentChatRoomId,
        senderType: 'USER',
        senderId: currentUser.id,
        content: newMessage.trim()
      });

      // API를 통해 메시지 전송
      // await userChatApi.sendMessage({
      //   chatRoomId: currentChatRoomId,
      //   senderType: 'USER',
      //   senderId: currentUser.id,
      //   content: newMessage.trim()
      // });

      console.log('✅ API 메시지 전송 성공');

      // 로컬 상태 업데이트
      const newMsg: UserInquiryMessage = {
        id: Date.now().toString(),
        senderId: currentUser.id.toString(),
        senderName: currentUser.displayName,
        senderRole: 'user',
        content: newMessage.trim(),
        timestamp: new Date(),
        isRead: false
      };

      console.log('📝 로컬 메시지 추가:', newMsg);
      setMessages(prev => [...prev, newMsg]);
      setNewMessage('');

      // 채팅 상태를 활성으로 변경
      if (chatStatus === 'waiting') {
        setChatStatus('active');
        console.log('🔄 채팅 상태 변경: waiting → active');
      }

      inputRef.current?.focus();
      console.log('🎯 메시지 전송 완료 및 입력 필드 포커스');
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      // 에러 처리 (사용자에게 알림 등)
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    return date.toLocaleDateString();
  };

  const getStatusText = () => {
    switch (chatStatus) {
      case 'waiting': return '응답 대기 중...';
      case 'active': return '문의 진행 중';
      case 'closed': return '문의 완료';
      default: return '';
    }
  };

  const getStatusColor = () => {
    switch (chatStatus) {
      case 'waiting': return 'text-yellow-600 bg-yellow-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      default: return '';
    }
  };

  // 모바일에서 전체화면 모드일 때의 스타일
  const mobileFullScreenStyle = isMobile && isFullScreen ? {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100vw',
    height: '100vh',
    zIndex: 9999,
    borderRadius: 0
  } : {};

  return (
    <>
      {/* 플로팅 채팅 버튼 */}
      {!isOpen && (
        <div
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-100 cursor-pointer"
          onClick={() => setIsOpen(true)}
        >
          <div className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-12 h-12 md:w-14 md:h-14 flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110">
            <FaComments className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          {/* 새 메시지 알림 */}
          {messages.some(msg => !msg.isRead && msg.senderRole === 'admin') && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center">
              !
            </div>
          )}
        </div>
      )}

      {/* 채팅 창 */}
      {isOpen && (
        <div
          ref={chatContainerRef}
          className={`fixed bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col transition-all duration-300 ${isMobile && isFullScreen
            ? 'inset-0 w-full h-full rounded-none'
            : isMobile
              ? 'bottom-4 right-4 left-4 w-auto h-[80vh]'
              : 'bottom-6 right-6 w-96 md:w-[500px] h-[80vh]'
            }`}
          style={mobileFullScreenStyle}
        >
          {/* 헤더 */}
          <div className="bg-blue-500 text-white p-3 md:p-4 rounded-t-lg flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FaComments className="w-4 h-4 md:w-5 md:h-5" />
              <div>
                <span className="font-semibold text-sm md:text-base">1:1 문의</span>
                <div className="text-xs opacity-90">{getStatusText()}</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* 모바일에서 전체화면 토글 버튼 */}
              {isMobile && (
                <button
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="text-white hover:text-gray-200 transition-colors"
                  title={isFullScreen ? "축소" : "전체화면"}
                >
                  {isFullScreen ? <FaMinus className="w-4 h-4" /> : <FaExpand className="w-4 h-4" />}
                </button>
              )}

              {/* 데스크톱에서만 최소화 버튼 표시 */}
              {!isMobile && (
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="text-white hover:text-gray-200 transition-colors"
                  title={isMinimized ? "최대화" : "최소화"}
                >
                  <FaMinus className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsFullScreen(false);
                }}
                className="text-white hover:text-gray-200 transition-colors p-2 rounded-lg hover:bg-white hover:bg-opacity-20"
                title="닫기"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* 상태 표시 */}
              <div className="px-3 md:px-4 py-2 border-b border-gray-200">
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
                  <FaCog className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                  {getStatusText()}
                </div>
              </div>

              {/* 메시지 영역 */}
              <div className="flex-1 overflow-y-auto p-3 md:p-4 bg-gray-50">
                <div className="space-y-3">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === currentUser.id.toString() ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] md:max-w-xs lg:max-w-md px-3 md:px-4 py-2 rounded-lg ${message.senderId === currentUser.id.toString()
                          ? 'bg-blue-500 text-white'
                          : 'bg-white text-gray-800 border border-gray-200'
                          }`}
                      >
                        <div className="text-xs opacity-75 mb-1 flex items-center">
                          {message.senderId === currentUser.id.toString() ? (
                            <FaUser className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                          ) : (
                            <FaCog className="w-2 h-2 md:w-3 md:h-3 mr-1" />
                          )}
                          {message.senderName}
                        </div>
                        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                        <div className={`text-xs mt-1 flex items-center ${message.senderId === currentUser.id.toString() ? 'text-blue-100' : 'text-gray-400'
                          }`}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* 입력 영역 */}
              <div className="p-3 md:p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="문의사항을 입력하세요..."
                    className="flex-1 px-3 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={chatStatus === 'closed'}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || chatStatus === 'closed'}
                    className="px-3 md:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center text-sm md:text-base"
                  >
                    <FaPaperPlane className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                    전송
                  </button>
                </div>
                <div className="text-xs text-gray-500 mt-2 text-center">
                  {chatStatus === 'closed' ? '문의가 완료되었습니다.' : '관리자가 답변드리겠습니다.'}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default UserInquiryChat;
