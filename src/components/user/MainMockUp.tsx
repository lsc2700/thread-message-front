import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt, FaHome, FaUsers, FaBell, FaUser, FaStar } from 'react-icons/fa';


interface Branch {
  id: number;
  name: string;
  category: string;
  distance: string;
  address: string;
  image: string;
  rating?: number;
  isOpen?: boolean;
}

const mockBranches: Branch[] = [
  {
    id: 1,
    name: "르하임 스터디카페 과천점",
    category: "스터디카페",
    distance: "1.0km",
    address: "경기도 과천시 별양상가1로 40 401호 (별양동)",
    image: "https://picsum.photos/80/80?random=1",
    rating: 4.5,
    isOpen: true
  },
  {
    id: 2,
    name: "과천창업지원센터",
    category: "스터디카페",
    distance: "2.2km",
    address: "경기도 과천시 7길 과천대로 65 창업지원센터 B동 126호",
    image: "https://picsum.photos/80/80?random=2",
    rating: 4.2,
    isOpen: true
  },
  {
    id: 3,
    name: "르하임 스터디카페 의왕내손점((주)담에이치와이오)",
    category: "스터디카페",
    distance: "5.2km",
    address: "경기도 안양시 동안구 포일로 84층 401호(평촌동)",
    image: "https://picsum.photos/80/80?random=3",
    rating: 4.0,
    isOpen: false
  },
  {
    id: 4,
    name: "연산만화방",
    category: "스터디카페",
    distance: "5.4km",
    address: "부산시 연제구 고분로 5-13층 (연산동)",
    image: "https://picsum.photos/80/80?random=4",
    rating: 3.8,
    isOpen: true
  }
];

export const MainMockUp: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'location' | 'name'>('location');
  const [selectedLocation, setSelectedLocation] = useState('경기 과천시 중앙동');
  const [activeTab, setActiveTab] = useState<'home' | 'community' | 'notification' | 'my'>('home');

  const filteredBranches = mockBranches.filter(branch =>
    branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    branch.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedBranches = [...filteredBranches].sort((a, b) => {
    if (sortBy === 'location') {
      return parseFloat(a.distance) - parseFloat(b.distance);
    } else {
      return a.name.localeCompare(b.name);
    }
  });

  const handleTabClick = (tab: 'home' | 'community' | 'notification' | 'my') => {
    setActiveTab(tab);
    
    if (tab === 'community') {
      navigate('/threadedmessage/user');
    } else if (tab === 'notification') {
      // 알림 페이지로 이동 (나중에 구현)
      console.log('알림 페이지로 이동');
    } else if (tab === 'my') {
      // MY 페이지로 이동 (나중에 구현)
      console.log('MY 페이지로 이동');
    }
  };

  const BranchCard = ({ branch }: { branch: Branch }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <img 
            src={branch.image} 
            alt={branch.name}
            className="w-16 h-16 rounded-lg object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {branch.category}
                </span>
                <span className="text-red-500 text-sm font-medium">
                  {branch.distance}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 text-sm mb-1">
                {branch.name}
              </h3>
              <p className="text-gray-500 text-xs mb-2">
                {branch.address}
              </p>
              <div className="flex items-center space-x-2">
                {branch.rating && (
                  <div className="flex items-center space-x-1">
                    <FaStar className="text-yellow-400 text-xs" />
                    <span className="text-xs text-gray-600">{branch.rating}</span>
                  </div>
                )}
                <span className={`text-xs px-2 py-1 rounded ${
                  branch.isOpen 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {branch.isOpen ? '영업중' : '영업종료'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-3">
          <h1 className="text-lg font-bold text-center text-gray-900">지점 선택</h1>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white px-4 py-3 border-b border-gray-200">
        {/* Search Bar */}
        <div className="relative mb-3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="찾으시는 지점을 입력해주세요."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Sort and Location */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-4">
            <button
              className={`text-sm font-medium transition-colors ${
                sortBy === 'location' 
                  ? 'text-blue-500 border-b-2 border-blue-500' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setSortBy('location')}
            >
              위치순
            </button>
            <button
              className={`text-sm font-medium transition-colors ${
                sortBy === 'name' 
                  ? 'text-blue-500 border-b-2 border-blue-500' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setSortBy('name')}
            >
              이름순
            </button>
          </div>
          <div className="flex items-center space-x-1 text-sm text-gray-600">
            <FaMapMarkerAlt className="text-gray-400" />
            <span>{selectedLocation}</span>
          </div>
        </div>
      </div>

      {/* Branch List */}
      <div className="px-4 py-3">
        {sortedBranches.length > 0 ? (
          sortedBranches.map(branch => (
            <BranchCard key={branch.id} branch={branch} />
          ))
        ) : (
          <div className="text-center py-8">
            <FaSearch className="text-4xl text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">검색 결과가 없습니다.</p>
          </div>
        )}
      </div>

      {/* Customer Service */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 mt-4">
        <p className="text-center text-sm text-gray-600">
          고객센터 031-276-2604
        </p>
      </div>

      {/* Bottom Tab Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-20">
        <div className="flex justify-around">
          <button
            className={`flex flex-col items-center py-3 px-4 transition-colors ${
              activeTab === 'home' ? 'text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => handleTabClick('home')}
          >
            <FaHome className="text-lg mb-1" />
            <span className="text-xs">홈</span>
          </button>
          <button
            className={`flex flex-col items-center py-3 px-4 transition-colors ${
              activeTab === 'community' ? 'text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => handleTabClick('community')}
          >
            <FaUsers className="text-lg mb-1" />
            <span className="text-xs">커뮤니티</span>
          </button>
          <button
            className={`flex flex-col items-center py-3 px-4 transition-colors ${
              activeTab === 'notification' ? 'text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => handleTabClick('notification')}
          >
            <FaBell className="text-lg mb-1" />
            <span className="text-xs">알림</span>
          </button>
          <button
            className={`flex flex-col items-center py-3 px-4 transition-colors ${
              activeTab === 'my' ? 'text-blue-500' : 'text-gray-500'
            }`}
            onClick={() => handleTabClick('my')}
          >
            <FaUser className="text-lg mb-1" />
            <span className="text-xs">MY</span>
          </button>
        </div>
      </div>
    </div>
  );
};
