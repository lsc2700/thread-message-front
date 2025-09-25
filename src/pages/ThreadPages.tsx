import React, { useEffect } from 'react'
import { getDualVanInfo } from '@apis/faceApi/dualVan'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Loading from '@components/common/Loading'
import { useCommonModal } from '@hooks/useCommonModal'
import cafeImage from '@assets/img/dual_van_cafe_cover_img.png'
import goscaImage from '@assets/img/dual_van_gosca_cover_img.png'
import DualVanItem from '@components/kioskCover/DualVanItem'
import Cookies from 'js-cookie'

const DualVanKioskCover = () => {
  const { siteType, pstore } = useParams()
  const navigation = useNavigate()
  const { showErrorModal } = useCommonModal()

  // 쿠키설정해서 idleTimer 경로 설정해야함
  const { data: dualVanInfo, isLoading: isDualVanInfoLoading } = useQuery({
    queryKey: ['dualVanInfo', pstore],
    queryFn: async () => {
      try {
        const response = await getDualVanInfo(pstore)
        if (!response) {
          showErrorModal(
            '듀얼벤 지점 조회 오류',
            '해당 지점은 듀얼벤 기능이 지원되지 않는 지점입니다. 잠시 후 커버페이지로 이동합니다.',
            () => {
              navigation(`/kiosk/cover/${siteType}/${pstore}`)
            },
            3000
          )
          Cookies.remove('dualKiosk', { domain: 'gauth.gosca.co.kr' })
          Cookies.remove('dualPay', { domain: 'gauth.gosca.co.kr' })
          console.error('API 호출 오류: 204 error')
          return null
        }
        return response
      } catch (err) {
        showErrorModal(
          '듀얼벤 지점 조회 오류',
          '해당 지점은 듀얼벤 기능이 지원되지 않는 지점입니다. 잠시 후 커버페이지로 이동합니다.',
          () => {
            navigation(`/kiosk/cover/${siteType}/${pstore}`)
          },
          3000
        )
        Cookies.remove('dualKiosk', { domain: 'gauth.gosca.co.kr' })
        Cookies.remove('dualPay', { domain: 'gauth.gosca.co.kr' })
        console.error('API 호출 오류:', err)
        return null
      }
    },
    retry: false
  })

  useEffect(() => {
    if (dualVanInfo) {
      try {
        // dualKiosk 듀얼키오스크 사용 여부
        // dualPay 결제 사용 여부
        Cookies.remove('dualKiosk', { domain: 'gauth.gosca.co.kr' })
        Cookies.remove('dualPay', { domain: 'gauth.gosca.co.kr' })

        // 새로운 쿠키 설정
        Cookies.set('dualKiosk', 'true', {
          domain: '.gosca.co.kr', // 최상위 도메인으로 설정
          path: '/',
          secure: true,
          sameSite: 'none'
        })

        Cookies.set('dualPay', dualVanInfo.dualPay ? 'true' : 'false', {
          domain: '.gosca.co.kr', // 최상위 도메인으로 설정
          path: '/',
          secure: true,
          sameSite: 'none'
        })
      } catch (error) {
        console.error('Error setting userDevice cookie:', error)
      }
    }
  }, [dualVanInfo])

  const separateUrlAndImage = (type: 'GOSCA' | 'CAFE' | undefined) => {
    if (!type) return ''

    if (type === 'GOSCA') {
      return goscaImage
    }
    return cafeImage
  }

  const redirectHandler = (
    type: 'GOSCA' | 'CAFE' | undefined,
    storeName: string
  ) => {
    if (!type || !storeName) return

    if (type === 'GOSCA') {
      navigation(`/kiosk/cover/${siteType}/${storeName}`)
    } else {
      window.location.href = `https://apis.gosca.co.kr/cafe/cover/${siteType}/${storeName}`
    }
  }

  if (isDualVanInfoLoading) return <Loading />

  return (
    <div id='dualVan_cover_container'>
      <DualVanItem
        dualVanType={dualVanInfo?.storeType1 || undefined}
        backgroundImage={separateUrlAndImage(dualVanInfo?.storeType1)}
        storeAlias={dualVanInfo?.storeAlias1 || ''}
        redirectHandler={redirectHandler}
        storeName={dualVanInfo?.storeName1 || ''}
      />
      <DualVanItem
        dualVanType={dualVanInfo?.storeType2 || undefined}
        backgroundImage={separateUrlAndImage(dualVanInfo?.storeType2)}
        storeAlias={dualVanInfo?.storeAlias2 || ''}
        redirectHandler={redirectHandler}
        storeName={dualVanInfo?.storeName2 || ''}
      />
    </div>
  )
}

export default DualVanKioskCover
