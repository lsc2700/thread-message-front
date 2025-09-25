import { Thread, User } from '../types/thread';

export interface ThreadPermissions {
  canCreateAnnouncement: boolean;
  canCreatePublicThread: boolean;
  canCreateInquiry: boolean;
  canViewAllInquiries: boolean;
  canReplyToInquiry: boolean;
}

export const getThreadPermissions = (userRole: string, storeId?: number): ThreadPermissions => {
  const isManager = userRole === 'manager';
  const isAdmin = userRole === 'admin';
  const isUser = userRole === 'user';

  return {
    // 공지사항 권한
    canCreateAnnouncement: isManager || isAdmin,
    
    // 와글와글 권한 (모든 사용자 가능)
    canCreatePublicThread: true,
    
    // 1:1문의 권한
    canCreateInquiry: isUser || isManager || isAdmin,
    
    // 문의 조회 권한
    canViewAllInquiries: isManager || isAdmin,
    
    // 문의 답변 권한
    canReplyToInquiry: isManager || isAdmin,
  };
};

export const filterThreadsByStore = (threads: Thread[], storeId?: number): Thread[] => {
  if (!storeId) {
    // 전체 플랫폼인 경우 모든 쓰레드 반환
    return threads;
  }
  
  // 특정 상점인 경우 해당 상점의 쓰레드만 필터링
  return threads.filter(thread => {
    // 공지사항: 해당 상점의 공지사항만
    if (thread.isAnnouncement) {
      return thread.author.storeId === storeId;
    }
    
    // 와글와글: 전체 커뮤니티 (모든 상점 공유)
    if (!thread.isPrivate && !thread.isAnnouncement) {
      return true;
    }
    
    // 1:1문의: 해당 상점과 관련된 문의만
    if (thread.isPrivate) {
      return thread.author.storeId === storeId || thread.targetUserId === storeId;
    }
    
    return false;
  });
};

export const filterInquiriesByUser = (threads: Thread[], currentUser: User): Thread[] => {
  return threads.filter(thread => 
    thread.isPrivate && (
      thread.author.id === currentUser.id || // 내가 작성한 문의
      thread.targetUserId === currentUser.id || // 나에게 온 답변
      (thread.threadType === 'admin_to_user' && thread.targetUserId === currentUser.id) // 관리자가 나에게 보낸 답변
    )
  );
};

export const getAnnouncementThreads = (threads: Thread[], storeId?: number): Thread[] => {
  const announcementThreads = threads.filter(thread => 
    thread.isAnnouncement && !thread.isPrivate
  );
  
  return filterThreadsByStore(announcementThreads, storeId);
};

export const getPublicThreads = (threads: Thread[]): Thread[] => {
  return threads.filter(thread => 
    !thread.isAnnouncement && !thread.isPrivate && thread.threadType === 'public_user'
  );
};

export const getInquiryThreads = (threads: Thread[], currentUser: User, storeId?: number): Thread[] => {
  const inquiryThreads = threads.filter(thread => thread.isPrivate);
  
  if (storeId) {
    // 개별 상점인 경우: 해당 상점과 관련된 문의만
    return inquiryThreads.filter(thread => 
      thread.author.storeId === storeId || thread.targetUserId === storeId
    );
  } else {
    // 전체 플랫폼인 경우: 내가 관련된 문의만
    return filterInquiriesByUser(inquiryThreads, currentUser);
  }
}; 