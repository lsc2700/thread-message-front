import { IStore } from '@dataTypes/storeListsTypes'
import storeInfoState from '@recoil/storeInfo/atom'
import { useNavigate } from 'react-router-dom'
import { useResetRecoilState, useSetRecoilState } from 'recoil'
import dummyImg from '@assets/img/dummyImg.png'
import { useCommonModal } from '@hooks/commonModal/useCommonModal'
import { resetStoreInfoState } from '@recoil/storeInfo/atom'
import { USER_PATH_INFO } from '@/constants/storeInfoConstants'
import { STOREINFO } from '../key/storeInfoQueryKey'
import { getStoreInfoWithImage } from '@/apis/userApi/store/storeInfo'
import { useQueryClient } from '@tanstack/react-query'
import { IStoreInfoResponse } from '@/types/storeInfoTypes'
import { AxiosError } from 'axios'

interface StoreItemProps {
  list: IStore
  locationBoolean: boolean
}

const StoreItem = ({ list, locationBoolean }: StoreItemProps) => {
  const setStoreInfo = useSetRecoilState(storeInfoState)
  const navigation = useNavigate()
  const { showErrorModal } = useCommonModal()
  const queryClient = useQueryClient()
  const resetStore = useResetRecoilState(resetStoreInfoState)

  const goStoreInfoHandler = async (
    pstore: string,
    addr: string,
    storeName: string
  ) => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: [STOREINFO.STOREINFO, pstore],
        queryFn: () => getStoreInfoWithImage(pstore),
        staleTime: 1000 * 60 * 10,  // 10분
        gcTime: 1000 * 60 * 30    // 30분
      })
      const info = (data ?? {}) as IStoreInfoResponse

      setStoreInfo(info)
      navigation(USER_PATH_INFO.USER_COMMUNITY)
    } catch (e: unknown) {
      if (e instanceof AxiosError) {
        showErrorModal(
          e.response?.data.message ?? '지점 정보 조회 실패',
          e.response?.data.message ??
          '상세 정보를 불러오지 못해 목록 정보를 사용합니다.'
        )
      }

      resetStore()
    }
  }
  const categoryHandler = (scategory: number) => {
    let categoryResult = ''
    switch (scategory) {
      case 0:
        categoryResult = '스터디카페'
        break
      case 1:
        categoryResult = '공유오피스'
        break
      case 2:
        categoryResult = '파티룸'
        break
      case 3:
        categoryResult = '독서실'
        break
      default:
        categoryResult = '스터디카페'
        break
    }
    return categoryResult
  }

  return (
    <section
      className='bg-white border border-gray-200 rounded-xl p-4 flex items-start box-shadow-sm'
      onClick={() =>
        goStoreInfoHandler(list.pstore, list.storeaddr, list.storename)
      }>
      <img
        className={`mr-4 h-24 w-24 rounded-lg object-cover md:h-36 md:w-36 ${list.logo_image ? 'object-contain' : ''}`}
        loading='lazy'
        src={list.image || list.logo_image || dummyImg}
        alt='지점 이미지'
      />
      <div className='flex flex-col'>
        <div className='flex flex-wrap items-center gap-2 mb-1'>
          <div className='text-xs text-gray-400 px-1.5 py-1 rounded-md bg-gray-100'>
            {categoryHandler(list.scategory)}
          </div>
          <div className='flex items-center'>
            {locationBoolean && list.distance && (
              <span className='font-medium text-red-500'>
                {(list.distance / 1000).toFixed(1)}km
              </span>
            )}
          </div>
        </div>
        <h2 className='text-lg font-medium'>{list.storename}</h2>
        <h3 className='text-sm font-normal leading-relaxed text-gray-500'>
          {list.storeaddr}
        </h3>
      </div>
    </section>
  )
}

export default StoreItem
