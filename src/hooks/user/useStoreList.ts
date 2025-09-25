import { storeList } from '@apis/userApi/store/storeList'
import { STOREINFO } from '@components/user/key/storeInfoQueryKey'
import {
  IStore,
  IStoreListRequest,
  IStoreListResponse
} from '@dataTypes/storeListsTypes'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

export const useStoreList = (requestParams: IStoreListRequest) => {
  const [totalStoreList, setTotalStoreList] = useState<IStore[]>([])

  // 1) onSuccess 제거하고 data를 받아서 useEffect로 병합
  const {
    data, // ← 추가
    isLoading: getStoreListLoading,
    isFetching: getStoreListFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  } = useInfiniteQuery<IStoreListResponse>({
    queryKey: [STOREINFO.STORELIST, requestParams],
    // 2) initialPageParam 추가 (v5 필수)
    initialPageParam: 1,
    queryFn: ({ pageParam }) => storeList(requestParams, pageParam as number),
    getNextPageParam: (lastPage, allPages) => {
      const nextPage = allPages.length + 1
      return lastPage?.data.length === 0 || lastPage?.data.length < 10
        ? undefined
        : nextPage
    },
    retry: 0
  })

  // 3) onSuccess 대체: data 변경 시 totalStoreList 갱신
  useEffect(() => {
    if (!data) return
    const merged = data.pages.flatMap((page) => page.data)
    setTotalStoreList(merged)
  }, [data])

  return {
    totalStoreList,
    getStoreListLoading,
    getStoreListFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  }
}
