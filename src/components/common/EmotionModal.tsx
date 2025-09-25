import React from 'react';
import { EmotionType } from '../../types/thread';
import { EMOTION_CONFIG } from '../../lib/emotionUtils';

interface EmotionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedThreadId: number | null;
  threads: any[];
  onEmotionClick: (threadId: number, emotionType: EmotionType) => void;
}

export const EmotionModal: React.FC<EmotionModalProps> = ({
  isOpen,
  onClose,
  selectedThreadId,
  threads,
  onEmotionClick
}) => {
  // console.log('EmotionModal 렌더링:', { isOpen, selectedThreadId });
  if (!isOpen || !selectedThreadId) {
    // console.log('EmotionModal 조건 불만족:', { isOpen, selectedThreadId });
    return null;
  }

  const thread = threads.find(t => t.id === selectedThreadId);
  const currentUserEmotion = thread?.userEmotions?.[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-80 mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">이 글에 반응하기</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-6">어떤 감정이 드시나요?</p>

        <div className="grid grid-cols-2 gap-3">
          {Object.entries(EMOTION_CONFIG).map(([type, config]) => {
            const emotionType = type as EmotionType;
            const count = thread?.emotionCounts?.[emotionType] || 0;
            const isActive = thread?.userEmotions?.includes(emotionType);

            return (
              <button
                key={emotionType}
                onClick={() => {
                  onEmotionClick(selectedThreadId, emotionType);
                  onClose();
                }}
                className={`flex flex-col items-center p-4 rounded-xl transition-all duration-200 ${isActive
                    ? 'bg-gradient-to-br from-blue-100 to-indigo-100 border-2 border-blue-300 shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent hover:border-gray-200'
                  }`}
              >
                <span className="text-3xl mb-2">{config.icon}</span>
                <span className={`font-medium text-sm ${isActive ? 'text-blue-700' : 'text-gray-700'
                  }`}>
                  {config.label}
                </span>
                {count > 0 && (
                  <span className={`text-xs mt-1 ${isActive ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                    {count}명
                  </span>
                )}
                {isActive && (
                  <div className="mt-2 px-2 py-1 bg-blue-200 text-blue-700 rounded-full text-xs">
                    선택됨
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {currentUserEmotion && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              현재 <strong>{EMOTION_CONFIG[currentUserEmotion as keyof typeof EMOTION_CONFIG].label}</strong>을 선택하셨습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}; 