import React, { ChangeEvent, useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import Loading from '../common/LoadingSpinner'
import { useInView } from 'react-intersection-observer'
import { useStoreList } from '@hooks/user/useStoreList'
import { debounce } from 'lodash'

interface StoreSearchDialogProps {
  isDialogOpen: boolean
  setIsDialogOpen: (open: boolean) => void
  onStoreSelectHandler: (pstore: string) => void
}

export default function StoreSearchDialog({
  isDialogOpen,
  setIsDialogOpen,
  onStoreSelectHandler
}: StoreSearchDialogProps) {
  const [searchInput, setSearchInput] = useState('')
  const { ref, inView } = useInView()

  const {
    totalStoreList,
    getStoreListLoading,
    getStoreListFetching,
    fetchNextPage,
    isFetchingNextPage
  } = useStoreList({
    siteType: 'G',
    limit: 10,
    searchName: searchInput
  })

  const searchHandler = debounce((event: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value)
  }, 500)

  useEffect(() => {
    if (inView) {
      fetchNextPage()
    }
  }, [inView])

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant='ghost'
          className='p-2 md:p-3 hover:bg-gray-100 bg-white'>
          지점 변경
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px] min-h-[80vh] max-h-[80vh] overflow-hidden flex flex-col'>
        <DialogHeader>
          <DialogTitle>지점 검색</DialogTitle>
        </DialogHeader>

        <div className=''>
          <input
            type='text'
            placeholder='지점명을 입력해주세요'
            onChange={searchHandler}
            className='w-full p-2 border rounded-md'
          />
        </div>

        <div className='flex-1 overflow-auto'>
          {getStoreListLoading ? (
            <div className='flex justify-center items-center h-full'>
              <Loading />
            </div>
          ) : totalStoreList?.length === 0 ? (
            <div className='text-center text-sm text-gray-500 p-4'>
              검색 결과가 없습니다.
            </div>
          ) : (
            <div className='flex flex-col gap-2'>
              {totalStoreList.map((list) => (
                <Button
                  variant='ghost'
                  key={list.pstore}
                  onClick={() => {
                    onStoreSelectHandler(list.pstore)
                  }}
                  className='cursor-pointer flex justify-start text-left h-12 px-2'>
                  <div className='flex flex-col'>
                    <h2 className='text-sm font-medium'>{list.storename}</h2>
                    <h3 className='text-xs font-normal leading-relaxed text-gray-500'>
                      {list.storeaddr}
                    </h3>
                  </div>
                </Button>
              ))}
              {isFetchingNextPage || getStoreListFetching ? (
                <Loading />
              ) : (
                <div ref={ref} className='h-8 w-full'></div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
