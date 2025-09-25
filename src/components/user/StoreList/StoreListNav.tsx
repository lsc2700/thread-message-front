import React, { ChangeEvent, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { LocationData } from '@dataTypes/storeListsTypes'
import axios from 'axios'
import { debounce } from 'lodash'
import { useStoreList } from '@hooks/user/useStoreList'
import StoreItem from '@components/user/StoreList/StoreItem'
import { useInView } from 'react-intersection-observer'
import SearchStoreListInput from '@components/user/StoreList/SearchStoreListInput'
import Loading from '@components/common/LoadingSpinner'
import { isMobile } from '@lib/isMobile'
import Cookies from 'js-cookie'
import distanceImg from '@assets/icon/distance_icon.png'

const StoreListNav = () => {
  const { search } = useParams()
  const { ref, inView } = useInView()
  const [navActive, setNavActive] = useState({ name: false, distance: true })
  const [geoLocation, setGeoLocation] = useState(false)
  const [currentLocation, setCurrentLocation] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [locationData, setLocationData] = useState<LocationData>({
    platform: null,
    accuracy: null,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    latitude: null,
    longitude: null,
    speed: null,
    timestamp: null
  })

  const separateSearch = () => {
    let updatedSearch = search?.includes('르하임')
      ? '르하임 스터디카페'
      : search
    switch (search) {
      case '르하임':
        updatedSearch = '르하임 스터디카페'
        break
      case '앤딩':
        // updatedSearch = '고스카';
        updatedSearch = '앤딩스터디카페'
        break
      default:
        updatedSearch = search
    }

    if (updatedSearch && updatedSearch.length > 0) {
      return updatedSearch + ' ' + searchInput
    }

    if (searchInput.length > 0) {
      return searchInput
    }

    return undefined
  }

  useEffect(() => {
    const cookieOptionsProd = {
      domain: '.gosca.co.kr',
      path: '/',
      secure: true,
      sameSite: 'none' as const
    }

    const cookieOptionsDev = {
      path: '/'
    }

    if (search && search.length > 0) {
      if (process.env.NODE_ENV === 'production') {
        Cookies.remove('searchGroup', cookieOptionsProd)
        Cookies.set('searchGroup', search, cookieOptionsProd)
      } else {
        Cookies.remove('searchGroup', cookieOptionsDev)
        Cookies.set('searchGroup', search, cookieOptionsDev)
      }
    } else {
      if (process.env.NODE_ENV === 'production') {
        Cookies.remove('searchGroup', cookieOptionsProd)
      } else {
        Cookies.remove('searchGroup', cookieOptionsDev)
      }
    }
  }, [])

  const {
    totalStoreList,
    getStoreListLoading,
    getStoreListFetching,
    isError,
    refetch,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage
  } = useStoreList({
    siteType: 'G',
    lat:
      navActive.distance && locationData.latitude
        ? locationData.latitude
        : undefined,
    lon:
      navActive.distance && locationData.longitude
        ? locationData.longitude
        : undefined,
    limit: 10,
    searchName: separateSearch()
  })

  const navActiveHandler = (nav: string) => {
    setNavActive((prevNavActive) => ({
      ...prevNavActive,
      [nav]: true,
      name: nav === 'name',
      distance: nav === 'distance'
    }))

    if (nav === 'name') {
      setGeoLocation(false)
    } else {
      setGeoLocation(true)
    }
  }

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development' && isMobile() === 'mobile') {
      window.addEventListener('message', onMessageEvent, { capture: true })
      return () => window.removeEventListener('message', onMessageEvent)
    }
  }, [])

  useEffect(() => {
    // 로딩이 완료되면 React Native에 메시지를 보냄
    const postMessageToReactNative = () => {
      if (window.ReactNativeWebView && isMobile()) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify({ type: 'loaded' })
        )
      }
    }

    // DOM이 완전히 로드되었을 때 메시지 전송
    postMessageToReactNative()
  }, []) // 빈 의존성 배열을 넣어 첫 렌더링 시에만 실행

  const askForCoords = () => {
    navigator.geolocation.getCurrentPosition(handleGeoSuccess, handleGeoError)
  }

  useEffect(() => {
    if (isMobile() === 'pc') {
      setLoading(true)
      askForCoords()
    }
  }, [])

  const handleGeoSuccess = (position: any) => {
    setLocationData(position.coords)
    setGeoLocation(true)
    mapApi(position.coords).finally(() => {
      setLoading(false)
    })
    setNavActive({ name: false, distance: true })
    // setLoading(false);
  }

  const handleGeoError = () => {
    setLocationData((prevState) => ({
      ...prevState,
      latitude: 0,
      longitude: 0
    }))
    setGeoLocation(false)
    setNavActive({ name: true, distance: false })
    setLoading(false) // Stop loading if there's an error
  }

  const onMessageEvent = (e: any) => {
    e.stopPropagation()
    // 받은 데이터를 LocationData 타입으로 변환
    if (isMobile() === 'mobile') {
      const data = JSON.parse(e.data) as LocationData
      // if (data.platform && data.platform.toLowerCase() === 'ios') {
      if (data.error?.code === 1) {
        setLocationData((prevState) => ({
          ...prevState,
          latitude: 0,
          longitude: 0
        }))
        setGeoLocation(false)
        setNavActive({ name: true, distance: false })
        setLoading(false)
        refetch()
      } else {
        if (
          data &&
          typeof data.latitude === 'number' &&
          typeof data.longitude === 'number'
        ) {
          setLocationData(data)
          setGeoLocation(true)
          mapApi(data)
          setNavActive({ name: false, distance: true })
          setLoading(false)
        } else {
          console.error(`Invalid location data received data: ${data}`)
        }
      }
      // }
    }
  }

  useEffect(() => {
    if (inView) {
      fetchNextPage()
    }
  }, [inView])

  const searchHandler = debounce((event: ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value)
  }, 500)

  const mapApi = async (position: LocationData) => {
    const x = position.longitude?.toFixed(7)
    const y = position.latitude?.toFixed(7)
    try {
      const response = await axios
        .get(
          `https://dapi.kakao.com/v2/local/geo/coord2address.json?input_coord=WGS84&x=${x}&y=${y}`,
          {
            headers: {
              Authorization: 'KakaoAK b6e6a57bb7ee3067e29d57e9a8fe91ba'
            }
          }
        )
        .then((res) => {
          const location = res.data.documents[0]
          const si = location.address.region_1depth_name
          const gu = location.address.region_2depth_name
          const dong = location.address.region_3depth_name
          setCurrentLocation(`${si} ${gu} ${dong}`)
        })
    } catch (error: any) {
      console.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  if (loading || getStoreListLoading) {
    return (
      <div className='mt-4 mx-12 md:mx-[20%] h-full flex-1 flex justify-center items-center'>
        <Loading />
      </div>
    )
  }

  return (
    <div className='mt-4 mx-12 md:mx-[20%] h-full'>
      <SearchStoreListInput searchHandler={searchHandler} />

      <nav className='flex justify-between items-center mb-2'>
        <div className='flex space-x-3 items-center'>
          <button
            onClick={() => navActiveHandler('distance')}
            className={`py-1 px-1 inline-flex items-center border-b-2 text-base font-medium ${
              navActive.distance
                ? 'border-main-900 text-main-900'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}>
            위치순
          </button>
          <button
            onClick={() => navActiveHandler('name')}
            className={`py-1 px-1 inline-flex items-center border-b-2 text-base font-medium ${
              navActive.name
                ? 'border-main-900 text-main-900'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}>
            이름순
          </button>
        </div>
        <div className='flex items-center'>
          {currentLocation.length > 0 && (
            <>
              <img
                className='w-4 h-auto mr-1'
                src={distanceImg}
                alt='distance_icon'
              />
              <span className='text-sm text-gray-600'>{currentLocation}</span>
            </>
          )}
        </div>
      </nav>

      {totalStoreList?.length === 0 && searchInput.length > 0 ? (
        <div className='text-center text-sm text-gray-500'>
          검색 결과가 없습니다.
        </div>
      ) : totalStoreList?.length === 0 && !isFetchingNextPage ? (
        <Loading />
      ) : (
        <div className='flex-1 overflow-auto flex flex-col gap-3'>
          {totalStoreList.map((list) => (
            <StoreItem
              key={list.pstore}
              list={list}
              locationBoolean={geoLocation}
            />
          ))}
          {isFetchingNextPage || getStoreListFetching || getStoreListLoading ? (
            <Loading />
          ) : (
            <div ref={ref} className='h-8 w-full'></div>
          )}
        </div>
      )}
    </div>
  )
}

export default StoreListNav
