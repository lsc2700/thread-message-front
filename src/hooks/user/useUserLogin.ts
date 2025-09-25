import { USER_PATH_INFO } from '@/constants/storeInfoConstants'
import { getUserAuth, loginCheck, logout } from '@apis/userApi/auth/auth'
import { userInfoQueryKey } from '@components/user/key/authQueryKey'
import {
  ILoginCheck,
  ILoginCheckRequest,
  ILoginStateResponse
} from '@dataTypes/userAuthTypes'
import { useCommonModal } from '@hooks/commonModal/useCommonModal'
import { userInfoState } from '@recoil/userAuth/atom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRecoilState } from 'recoil'

const useUserLogin = () => {
  const [falsePassword, setFalsePassword] = useState(false)
  const [userInfoResponse, setUserInfoResponse] = useRecoilState(userInfoState)
  const { showErrorModal } = useCommonModal()
  const navigation = useNavigate()

  const {
    isLoading: isLoadingUserInfo,
    isError: isErrorUserInfo,
    refetch: refetchUserInfo
  } = useQuery<ILoginStateResponse | null>({
    queryKey: [userInfoQueryKey.GET_USER_INFO],
    queryFn: async () => {
      try {
        const response = await getUserAuth()
        const data =
          'rt' in response && 'data' in response
            ? response
            : { rt: false, data: null }
        setUserInfoResponse(data)
        return data
      } catch (error) {
        console.error('Failed to fetch user info:', error)
        const data = { rt: false, data: null }
        setUserInfoResponse(data)
        return data
      }
    },
    enabled: false,
    initialData: { rt: false, data: null }
  })

  const { mutateAsync: logoutAsync } = useMutation({
    mutationFn: () => logout(),
    onSuccess: () => {
      setUserInfoResponse({ rt: false, data: null })
    }
  })

  const { mutateAsync: loginAsync, isPending: isLoadingLogin } = useMutation({
    mutationFn: (data: ILoginCheckRequest) => loginCheck(data),
    onSuccess: (result: ILoginCheck) => {
      const userHomePath = USER_PATH_INFO.USER_COMMUNITY
      if (result.rt && result.code === 'password0') {
        showErrorModal(
          '비밀번호 초기화 상태입니다',
          '다음 로그인시 비밀번호 변경을 해주세요.',
          () => navigation(userHomePath)
        )

        refetchUserInfo()
      } else if (result.rt) {
        navigation(userHomePath)
        refetchUserInfo()
      } else if (!result.rt) {
        if (result.code === 'storeSiteTypeNotMatch') {
          logoutAsync()
        } else {
          setFalsePassword(true)
        }
      } else {
        setFalsePassword(true)
      }
    },
    onError: () => {
      showErrorModal('로그인 실패', '다시 시도해주세요')
    }
  })

  return {
    userInfoResponse,
    isLoadingUserInfo,
    isErrorUserInfo,
    // isLoggedIn,
    logoutAsync,
    loginAsync,
    isLoadingLogin,
    falsePassword,
    refetchUserInfo
  }
}

export default useUserLogin
