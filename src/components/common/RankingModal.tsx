import React from 'react';

interface RankingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RankingModal: React.FC<RankingModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-96 max-h-[80vh] overflow-y-auto mx-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-lg">🏆</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">랭킹</h3>
              <p className="text-xs text-gray-500">이번 주 활발한 사용자들</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-6">
          {/* 좋아요왕 */}
          <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-3 border border-red-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">❤️</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">좋아요왕</h4>
                <p className="text-xs text-gray-600">가장 많은 좋아요를 받은 사용자</p>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm border border-yellow-200">
                <div className="flex items-center space-x-3">
                  <span className="text-yellow-500 font-bold text-sm">1</span>
                  <span className="font-semibold text-gray-900 text-sm">공부러버</span>
                  <span className="text-gray-500 text-sm">150점</span>
                </div>
                <span className="text-yellow-500 text-sm">👑</span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-500 font-bold text-sm">2</span>
                  <span className="font-semibold text-gray-900 text-sm">시험전사</span>
                  <span className="text-gray-500 text-sm">120점</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-orange-500 font-bold text-sm">3</span>
                  <span className="font-semibold text-gray-900 text-sm">친절한학생</span>
                  <span className="text-gray-500 text-sm">95점</span>
                </div>
              </div>
            </div>
          </div>

          {/* 신선왕 */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">💡</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">신선왕</h4>
                <p className="text-xs text-gray-600">창의적인 아이디어를 공유한 사용자</p>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm border border-blue-200">
                <div className="flex items-center space-x-3">
                  <span className="text-blue-500 font-bold text-sm">1</span>
                  <span className="font-semibold text-gray-900 text-sm">창의공부</span>
                  <span className="text-gray-500 text-sm">180점</span>
                </div>
                <span className="text-blue-500 text-sm">💡</span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-500 font-bold text-sm">2</span>
                  <span className="font-semibold text-gray-900 text-sm">아이디어맨</span>
                  <span className="text-gray-500 text-sm">145점</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-orange-500 font-bold text-sm">3</span>
                  <span className="font-semibold text-gray-900 text-sm">혁신가</span>
                  <span className="text-gray-500 text-sm">110점</span>
                </div>
              </div>
            </div>
          </div>

          {/* 재미왕 */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 border border-yellow-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">😂</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-sm">재미왕</h4>
                <p className="text-xs text-gray-600">유머러스한 게시글을 작성한 사용자</p>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm border border-yellow-200">
                <div className="flex items-center space-x-3">
                  <span className="text-yellow-500 font-bold text-sm">1</span>
                  <span className="font-semibold text-gray-900 text-sm">웃음사랑</span>
                  <span className="text-gray-500 text-sm">200점</span>
                </div>
                <span className="text-yellow-500 text-sm">😂</span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-500 font-bold text-sm">2</span>
                  <span className="font-semibold text-gray-900 text-sm">유머맨</span>
                  <span className="text-gray-500 text-sm">165점</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-white rounded shadow-sm">
                <div className="flex items-center space-x-3">
                  <span className="text-orange-500 font-bold text-sm">3</span>
                  <span className="font-semibold text-gray-900 text-sm">즐거운학생</span>
                  <span className="text-gray-500 text-sm">130점</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 