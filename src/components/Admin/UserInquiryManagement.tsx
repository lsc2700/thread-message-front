import React, { useState, useRef } from 'react';
import { Thread, User, ThreadStatus } from '../../types/thread';
import { FaEnvelope, FaUser, FaClock, FaCheck, FaExclamationTriangle, FaReply, FaMicrophone } from 'react-icons/fa';

interface UserInquiryManagementProps {
  threads: Thread[];
  currentUser: User;
  formatTime: (dateString: string) => string;
  onAddComment: (threadId: number, content: string, isAnonymous: boolean) => void;
  onUpdateThreadStatus: (threadId: number, status: ThreadStatus) => void;
}

export const UserInquiryManagement: React.FC<UserInquiryManagementProps> = ({
  threads,
  formatTime,
  onAddComment,
  onUpdateThreadStatus
}) => {
  const [activeFilter, setActiveFilter] = useState<'new' | 'followup' | 'resolved'>('new');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replyStatus, setReplyStatus] = useState<'resolved' | 'followup' | 'pending'>('resolved');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // 사용자 문의만 필터링
  const userInquiries = threads.filter(thread => thread.threadType === 'user_to_admin');

  // 상태별 필터링
  const getFilteredInquiries = () => {
    switch (activeFilter) {
      case 'new':
        return userInquiries.filter(thread => !thread.status || thread.status === 'pending');
      case 'followup':
        return userInquiries.filter(thread => thread.status === 'followup');
      case 'resolved':
        return userInquiries.filter(thread => thread.status === 'resolved');
      default:
        return userInquiries;
    }
  };

  const handleReply = (threadId: number) => {
    setReplyingTo(threadId);
    setReplyContent('');
  };

  const handleSubmitReply = (threadId: number) => {
    if (replyContent.trim()) {
      onAddComment(threadId, replyContent, false);
      setReplyContent('');
      setReplyingTo(null);
      // 선택된 상태로 변경
      onUpdateThreadStatus(threadId, replyStatus);
      setReplyStatus('resolved'); // 다음 답변을 위해 초기화
    }
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyContent('');
  };

  // 음성인식 초기화
  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'ko-KR';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setReplyContent(prev => prev + transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('음성인식 오류:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  };

  // 음성인식 시작
  const startRecording = () => {
    if (!recognitionRef.current) {
      initSpeechRecognition();
    }
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error('음성인식 시작 실패:', error);
      }
    }
  };

  // 음성인식 중지
  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };



  const getStatusBadge = (status: ThreadStatus | undefined) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center space-x-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
            <FaClock className="text-xs" />
            <span>신규문의</span>
          </span>
        );
      case 'followup':
        return (
          <span className="flex items-center space-x-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
            <FaExclamationTriangle className="text-xs" />
            <span>후속조치필요</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="flex items-center space-x-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
            <FaCheck className="text-xs" />
            <span>조치완료</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center space-x-1 bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs">
            <FaClock className="text-xs" />
            <span>신규문의</span>
          </span>
        );
    }
  };

  const getStatusCount = (status: ThreadStatus | undefined) => {
    switch (status) {
      case 'pending':
        return userInquiries.filter(thread => !thread.status || thread.status === 'pending').length;
      case 'followup':
        return userInquiries.filter(thread => thread.status === 'followup').length;
      case 'resolved':
        return userInquiries.filter(thread => thread.status === 'resolved').length;
      default:
        return userInquiries.filter(thread => !thread.status || thread.status === 'pending').length;
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* 필터 탭 */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-1 px-4 py-2">
          <button
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeFilter === 'new'
                ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                : 'text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100'
            }`}
            onClick={() => setActiveFilter('new')}
          >
            <FaClock className="text-xs" />
            <span>신규문의</span>
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${
              activeFilter === 'new' 
                ? 'bg-blue-200 text-blue-700' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {getStatusCount('pending')}
            </span>
          </button>
          <button
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeFilter === 'followup'
                ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                : 'text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100'
            }`}
            onClick={() => setActiveFilter('followup')}
          >
            <FaExclamationTriangle className="text-xs" />
            <span>후속조치필요</span>
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${
              activeFilter === 'followup' 
                ? 'bg-blue-200 text-blue-700' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {getStatusCount('followup')}
            </span>
          </button>
          <button
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeFilter === 'resolved'
                ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                : 'text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100'
            }`}
            onClick={() => setActiveFilter('resolved')}
          >
            <FaCheck className="text-xs" />
            <span>조치완료</span>
            <span className={`px-1.5 py-0.5 rounded-full text-xs ${
              activeFilter === 'resolved' 
                ? 'bg-blue-200 text-blue-700' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {getStatusCount('resolved')}
            </span>
          </button>
        </div>
      </div>

      {/* 문의 목록 */}
      <div className="pb-32">
        {getFilteredInquiries().length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FaEnvelope className="text-3xl mx-auto mb-3 text-gray-300" />
            <p className="text-sm">
              {activeFilter === 'new' && '신규 문의가 없습니다.'}
              {activeFilter === 'followup' && '후속조치가 필요한 문의가 없습니다.'}
              {activeFilter === 'resolved' && '조치완료된 문의가 없습니다.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {getFilteredInquiries().map((thread) => (
              <div key={thread.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                                         {/* 사용자 정보 */}
                     <div className="flex items-center justify-between mb-2">
                       <div className="flex items-center space-x-2">
                         <div>
                           <div className="flex items-center space-x-2">
                             <span className="text-sm font-medium text-gray-900">
                               {thread.author.displayName}
                             </span>
                             <span className="text-xs text-gray-500">
                               {formatTime(thread.createdAt)}
                             </span>
                           </div>
                           <div className="flex items-center space-x-2 mt-1">
                             <button
                               className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                               onClick={() => handleReply(thread.id)}
                             >
                               고객카드 보기
                             </button>
                           </div>
                         </div>
                       </div>
                       <button
                         onClick={() => handleReply(thread.id)}
                         className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium hover:bg-gray-200 transition-colors"
                       >
                         <FaReply className="text-xs" />
                         <span>답변하기</span>
                       </button>
                     </div>

                    {/* 문의 내용 */}
                    <div className="text-sm text-gray-900 leading-relaxed mb-3">
                      {thread.content}
                    </div>

                                         {/* 답변 목록 */}
                     {thread.comments && thread.comments.length > 0 && (
                       <div className="ml-6 border-l-2 border-gray-200 pl-4">
                         {thread.comments.map((comment) => (
                          <div key={comment.id} className="mb-3">
                            <div className="flex items-center space-x-2 mb-1">
                              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                <FaUser className="text-green-500 text-xs" />
                              </div>
                              <span className="text-xs font-medium text-gray-700">
                                {comment.author.displayName}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatTime(comment.createdAt)}
                              </span>
                            </div>
                            <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                              {comment.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                                         {/* 하단 상태 및 액션 */}
                     <div className="flex items-center justify-between mt-3">
                       <div className="flex items-center space-x-2">
                         {getStatusBadge(thread.status)}
                       </div>
                       <div className="flex items-center space-x-2">
                         <button
                           onClick={() => handleReply(thread.id)}
                           className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium hover:bg-gray-200 transition-colors"
                         >
                           <FaReply className="text-xs" />
                           <span>답변하기</span>
                         </button>
                       </div>
                     </div>

                     {/* 답변 작성 영역 */}
                     {replyingTo === thread.id && (
                       <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                         <div className="flex items-center justify-end mb-3">
                           <div className="flex space-x-2">
                             <button
                               onClick={() => setReplyStatus('pending')}
                               className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                                 replyStatus === 'pending'
                                   ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                                   : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                               }`}
                             >
                               <FaClock className="inline text-xs mr-1" />
                               대기
                             </button>
                             <button
                               onClick={() => setReplyStatus('followup')}
                               className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                                 replyStatus === 'followup'
                                   ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                                   : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                               }`}
                             >
                               <FaExclamationTriangle className="inline text-xs mr-1" />
                               후속조치
                             </button>
                             <button
                               onClick={() => setReplyStatus('resolved')}
                               className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                                 replyStatus === 'resolved'
                                   ? 'bg-blue-100 text-blue-600 border-2 border-blue-200'
                                   : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                               }`}
                             >
                               <FaCheck className="inline text-xs mr-1" />
                               완료
                             </button>
                           </div>
                         </div>
                         <textarea
                           value={replyContent}
                           onChange={(e) => setReplyContent(e.target.value)}
                           placeholder="답변을 입력하세요..."
                           className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                         />
                         <div className="flex justify-between items-center mt-3">
                           <div className="flex flex-col items-center space-y-1">
                             <button
                               onClick={isRecording ? stopRecording : startRecording}
                               className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                                 isRecording 
                                   ? 'bg-red-500 text-white hover:bg-red-600' 
                                   : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                               }`}
                             >
                               <FaMicrophone className={`text-lg ${isRecording ? 'animate-pulse' : ''}`} />
                             </button>
                             <span className="text-xs text-gray-500">음성입력</span>
                           </div>
                           <div className="flex space-x-2">
                             <button
                               onClick={handleCancelReply}
                               className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                             >
                               취소
                             </button>
                             <button
                               onClick={() => handleSubmitReply(thread.id)}
                               className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                             >
                               저장하기
                             </button>
                           </div>
                         </div>
                       </div>
                     )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>


    </div>
  );
}; 