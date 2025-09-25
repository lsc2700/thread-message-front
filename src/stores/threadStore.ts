import { atom, selector } from 'recoil';
import { Thread, User, ThreadFilter } from '../types/thread';

// Atoms
export const threadsState = atom<Thread[]>({
  key: 'threadsState',
  default: []
});

export const currentUserState = atom<User | null>({
  key: 'currentUserState',
  default: null
});

export const loadingState = atom<boolean>({
  key: 'loadingState',
  default: false
});

export const hasMoreState = atom<boolean>({
  key: 'hasMoreState',
  default: true
});

export const nextCursorState = atom<number | undefined>({
  key: 'nextCursorState',
  default: undefined
});

export const activeFilterState = atom<ThreadFilter | null>({
  key: 'activeFilterState',
  default: null
});

// Selectors
export const filteredThreadsSelector = selector<Thread[]>({
  key: 'filteredThreadsSelector',
  get: ({ get }) => {
    const threads = get(threadsState);
    const activeFilter = get(activeFilterState);
    
    if (!activeFilter) return threads;
    
    return threads.filter(thread => {
      if (activeFilter.threadType && thread.threadType !== activeFilter.threadType) return false;
      if (activeFilter.isPrivate !== undefined && thread.isPrivate !== activeFilter.isPrivate) return false;
      if (activeFilter.isAnnouncement !== undefined && thread.isAnnouncement !== activeFilter.isAnnouncement) return false;
      if (activeFilter.targetUserId && thread.targetUserId !== activeFilter.targetUserId) return false;
      if (activeFilter.targetStoreId && thread.targetStoreId !== activeFilter.targetStoreId) return false;
      if (activeFilter.targetFranchiseId && thread.targetFranchiseId !== activeFilter.targetFranchiseId) return false;
      if (activeFilter.isRead !== undefined && thread.isRead !== activeFilter.isRead) return false;
      
      return true;
    });
  }
});

export const threadStatsSelector = selector({
  key: 'threadStatsSelector',
  get: ({ get }) => {
    const threads = get(threadsState);
    const currentUser = get(currentUserState);
    
    if (!currentUser) return { totalThreads: 0, unreadCount: 0, privateCount: 0, announcementCount: 0 };
    
    const userThreads = threads.filter(thread => 
      thread.author.id === currentUser.id || thread.targetUserId === currentUser.id
    );
    
    return {
      totalThreads: userThreads.length,
      unreadCount: userThreads.filter(thread => !thread.isRead).length,
      privateCount: userThreads.filter(thread => thread.isPrivate).length,
      announcementCount: userThreads.filter(thread => thread.isAnnouncement).length
    };
  }
}); 