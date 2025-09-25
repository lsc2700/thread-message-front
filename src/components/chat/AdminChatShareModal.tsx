import React from 'react';

interface AdminChatShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
  roomName: string;
}

const AdminChatShareModal: React.FC<AdminChatShareModalProps> = ({
  isOpen,
  onClose,
  roomId,
  roomName
}) => {
  if (!isOpen) return null;

  const chatUrl = `${window.location.origin}/threadedmessage/admin/chat?chat=${roomId}`;

  const shareToKakao = () => {
    if (navigator.share) {
      navigator.share({
        title: '관리자 채팅',
        text: `${roomName} 채팅방에 참여하세요`,
        url: chatUrl
      });
    } else {
      // 카카오톡 딥링크 (실제 구현 시 카카오 API 사용)
      const kakaoUrl = `kakaotalk://chat/room/${roomId}`;
      window.open(kakaoUrl, '_blank');
    }
  };

  const shareToTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(chatUrl)}&text=${encodeURIComponent(`${roomName} 채팅방에 참여하세요`)}`;
    window.open(telegramUrl, '_blank');
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(chatUrl);
      alert('URL이 클립보드에 복사되었습니다!');
    } catch (err) {
      console.error('URL 복사 실패:', err);
    }
  };

  const shareToWhatsApp = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${roomName} 채팅방에 참여하세요: ${chatUrl}`)}`;
    window.open(whatsappUrl, '_blank');
  };

  const shareToLine = () => {
    const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(`${roomName} 채팅방에 참여하세요: ${chatUrl}`)}`;
    window.open(lineUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm md:max-w-md mx-auto">
        <div className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-base md:text-lg font-semibold text-gray-900">채팅방 공유</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="mb-3 md:mb-4">
            <p className="text-xs md:text-sm text-gray-600 mb-2">채팅방: <span className="font-medium">{roomName}</span></p>
            <div className="bg-gray-50 p-2 md:p-3 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">공유 URL</p>
              <p className="text-xs md:text-sm text-gray-700 break-all">{chatUrl}</p>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            <button
              onClick={shareToKakao}
              className="w-full flex items-center space-x-2 md:space-x-3 p-2 md:p-3 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
            >
              <span className="text-xl md:text-2xl">💬</span>
              <span className="font-medium text-gray-900 text-sm md:text-base">카카오톡으로 공유</span>
            </button>

            <button
              onClick={shareToTelegram}
              className="w-full flex items-center space-x-2 md:space-x-3 p-2 md:p-3 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
            >
              <span className="text-xl md:text-2xl">📱</span>
              <span className="font-medium text-gray-900 text-sm md:text-base">텔레그램으로 공유</span>
            </button>

            <button
              onClick={shareToWhatsApp}
              className="w-full flex items-center space-x-2 md:space-x-3 p-2 md:p-3 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
            >
              <span className="text-xl md:text-2xl">📞</span>
              <span className="font-medium text-gray-900 text-sm md:text-base">WhatsApp으로 공유</span>
            </button>

            <button
              onClick={shareToLine}
              className="w-full flex items-center space-x-2 md:space-x-3 p-2 md:p-3 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
            >
              <span className="text-xl md:text-2xl">💚</span>
              <span className="font-medium text-gray-900 text-sm md:text-base">LINE으로 공유</span>
            </button>

            <button
              onClick={copyUrl}
              className="w-full flex items-center space-x-2 md:space-x-3 p-2 md:p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <span className="text-xl md:text-2xl">📋</span>
              <span className="font-medium text-gray-900 text-sm md:text-base">URL 복사</span>
            </button>
          </div>

          <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-3 md:px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm md:text-base"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminChatShareModal; 