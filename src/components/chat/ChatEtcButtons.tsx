import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '../ui/dropdown-menu'
import { ICurrentStoreInfo, IStoreInfoResponse } from '@/types/storeInfoTypes'
import { useState } from 'react'
import { AxiosError } from 'axios'
import { STOREINFO } from '../user/key/storeInfoQueryKey'
import { getStoreInfoWithImage } from '@/apis/userApi/store/storeInfo'
import { useQueryClient } from '@tanstack/react-query'
import { useCommonModal } from '@/hooks/commonModal/useCommonModal'
import StoreSearchDialog from './StoreSearchDialog'
import UserSearchDialog from './UserSearchDialog'

interface ChatEtcButtonsProps {
  isAdmin: boolean
  showNewChat: boolean
  isFullScreen: boolean
  changeAItoAdminAsyncHandler?: () => void
  leaveChatAsyncHandler?: () => void
  currentStoreInfo?: ICurrentStoreInfo | null
  onStoreSelect?: (store: ICurrentStoreInfo) => void
  adminEndChatAsyncHandler?: () => void
  adminEndChatLoading?: boolean
  isAiOnly: boolean
}
export default function ChatEtcButtons({
  isAdmin = false,
  showNewChat = false,
  isFullScreen,
  changeAItoAdminAsyncHandler,
  leaveChatAsyncHandler,
  currentStoreInfo,
  onStoreSelect,
  adminEndChatAsyncHandler,
  adminEndChatLoading,
  isAiOnly
}: ChatEtcButtonsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showErrorModal } = useCommonModal()

  const onStoreSelectHandler = async (pstore: string) => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: [STOREINFO.STOREINFO, pstore],
        queryFn: () => getStoreInfoWithImage(pstore),
        staleTime: 1000 * 60 * 10, // 10분
        gcTime: 1000 * 60 * 30 // 30분
      })
      const info = (data ?? {}) as IStoreInfoResponse
      onStoreSelect?.({
        storename: info.data.store.storename,
        storetbl_id: info.data.store.storetbl_id,
        adminList: info.data.admin
      })
      setIsDialogOpen(false)
    } catch (e: unknown) {
      if (e instanceof AxiosError) {
        showErrorModal(
          e.response?.data.message ?? '지점 정보 조회 실패',
          e.response?.data.message ??
            '상세 정보를 불러오지 못해 목록 정보를 사용합니다.'
        )
      }
    }
  }

  if (isFullScreen) {
    return (
      <div className='flex gap-1 w-full justify-end'>
        {showNewChat ? (
          !isAdmin ? (
            <div className='w-full flex gap-2 items-center'>
              <div className='text-sm text-gray-700 p-2 bg-gray-100 rounded-md'>
                {currentStoreInfo?.storename
                  ? currentStoreInfo?.storename
                  : '지점을 선택해주세요'}
              </div>
              <StoreSearchDialog
                isDialogOpen={isDialogOpen}
                setIsDialogOpen={setIsDialogOpen}
                onStoreSelectHandler={onStoreSelectHandler}
              />
            </div>
          ) : (
            <div className='w-full flex gap-2 items-center'>
              <div className='text-sm text-gray-700 p-2 bg-gray-100 rounded-md'>
                {currentStoreInfo?.storename
                  ? currentStoreInfo?.storename
                  : '사용자를 선택해주세요'}
              </div>
              <UserSearchDialog
                isDialogOpen={isDialogOpen}
                setIsDialogOpen={setIsDialogOpen}
                onStoreSelectHandler={onStoreSelectHandler}
              />
            </div>
          )
        ) : (
          <>
            {isAiOnly && (
              <Button
                variant='ghost'
                className='p-2 md:p-3 hover:bg-gray-100 bg-white'
                onClick={changeAItoAdminAsyncHandler}>
                AI상담 중지
              </Button>
            )}
            {isAdmin && adminEndChatAsyncHandler && (
              <Button
                variant='ghost'
                className='p-2 md:p-3 hover:bg-gray-100 bg-white'
                disabled={adminEndChatLoading}
                onClick={adminEndChatAsyncHandler}>
                {adminEndChatLoading ? '상담 종료중' : '상담 종료'}
              </Button>
            )}
            <Button
              variant='ghost'
              className='p-2 md:p-3 hover:bg-gray-100 bg-white'
              onClick={leaveChatAsyncHandler}>
              나가기
            </Button>
          </>
        )}
      </div>
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='p-1 border-none'>
            <Menu className='w-4 h-4 md:w-6 md:h-6 cursor-pointer' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-56' align='start'>
          <DropdownMenuLabel>채팅 메뉴</DropdownMenuLabel>
          <DropdownMenuGroup>
            {isAdmin && adminEndChatAsyncHandler && (
              <DropdownMenuItem onSelect={adminEndChatAsyncHandler}>
                {adminEndChatLoading ? '상담 종료중' : '상담 종료'}
              </DropdownMenuItem>
            )}
            {showNewChat && (
              <DropdownMenuItem onSelect={() => setIsDialogOpen(true)}>
                <StoreSearchDialog
                  isDialogOpen={isDialogOpen}
                  setIsDialogOpen={setIsDialogOpen}
                  onStoreSelectHandler={onStoreSelectHandler}
                />
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={changeAItoAdminAsyncHandler}>
              AI상담 중지
            </DropdownMenuItem>

            <DropdownMenuItem onSelect={leaveChatAsyncHandler}>
              나가기
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
