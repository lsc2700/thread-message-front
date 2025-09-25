import React, { useState } from 'react';
import { FaUser, FaImage, FaSmile, FaEyeSlash, FaEye } from 'react-icons/fa';
import { ThreadType } from '../../types/thread';
import { filterContent, generateAnonymousId } from '../../lib/filterUtils';

interface CreateThreadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (content: string, threadType: ThreadType, isAnonymous: boolean) => void;
  currentUser: { displayName: string };
  defaultThreadType?: ThreadType;
  showThreadTypeSelector?: boolean;
}

export const CreateThreadModal: React.FC<CreateThreadModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currentUser,
  defaultThreadType = 'public_user',
  showThreadTypeSelector = false
}) => {
  const [content, setContent] = useState('');
  const [threadType, setThreadType] = useState<ThreadType>(defaultThreadType);
  const [isAnonymous, setIsAnonymous] = useState(true); // 기본값을 익명으로 변경

  const handleSubmit = () => {
    if (!content.trim()) return;

    // 내용 필터링
    const { isFiltered, filteredContent, violations } = filterContent(content.trim());

    if (isFiltered) {
      alert(`부적절한 내용이 감지되었습니다: ${violations.join(', ')}\n\n필터링된 내용으로 게시됩니다.`);
    }

    onSubmit(filteredContent, threadType, isAnonymous);
    setContent('');
    setIsAnonymous(true);
    onClose();
  };

  const handleCancel = () => {
    setContent('');
    setIsAnonymous(true);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            {defaultThreadType === 'user_to_admin' ? '1:1 문의 작성' : '새 글 작성'}
          </h3>
          <button
            onClick={handleCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="flex space-x-3 mb-4">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
            <FaUser className="text-white text-sm" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="font-medium text-gray-900">
                {isAnonymous ? '익명' : currentUser.displayName}
              </span>
              <button
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-colors ${isAnonymous
                    ? 'bg-gray-100 text-gray-700'
                    : 'text-gray-500 hover:bg-gray-50'
                  }`}
              >
                {isAnonymous ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                <span>{isAnonymous ? '익명' : '공개'}</span>
              </button>
            </div>
            {showThreadTypeSelector && (
              <div className="flex space-x-2">
                <button
                  onClick={() => setThreadType('public_user')}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${threadType === 'public_user'
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  와글와글
                </button>
                <button
                  onClick={() => setThreadType('public_admin')}
                  className={`px-3 py-1 rounded-full text-xs transition-colors ${threadType === 'public_admin'
                      ? 'bg-orange-100 text-orange-600'
                      : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  공지사항
                </button>
              </div>
            )}
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={defaultThreadType === 'user_to_admin' ? "문의사항을 입력해주세요..." : "무슨 일이 일어나고 있나요?"}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={4}
          autoFocus
        />

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-2">
            <button className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors">
              <FaImage className="text-lg" />
            </button>
            <button className="text-blue-500 hover:bg-blue-50 p-2 rounded-full transition-colors">
              <FaSmile className="text-lg" />
            </button>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium"
            >
              취소
            </button>
            <button
              onClick={handleSubmit}
              disabled={!content.trim()}
              className={`px-6 py-2 rounded-full font-medium transition-colors ${content.trim()
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
            >
              저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 