import { useRecoilState } from 'recoil'
import { useMutation, useQuery } from '@tanstack/react-query'
import { signInRequest, signInResponse } from '@/types/adminAuthTypes'
import {
  getAdminLoginStatus,
  adminSignIn,
  adminSignOut
} from '@/apis/adminiApi/auth/auth'
import { useCommonModal } from '@/hooks/commonModal/useCommonModal'
import { useNavigate } from 'react-router-dom'
import { adminInfoState } from '@/recoil/adminAuth/atom'

export const useAdminLogin = () => {
  const [loginStatus, setLoginStatus] = useRecoilState(adminInfoState)
  const { showErrorModal } = useCommonModal()
  const navigation = useNavigate()

  const { mutateAsync: signInAsync } = useMutation({
    mutationFn: (data: signInRequest) => adminSignIn(data),
    onSuccess: (data: signInResponse) => {
      if (data.rt) {
        setLoginStatus(data)
        navigation(`/admin/home`)
      } else {
        showErrorModal(
          '로그인 실패',
          '휴대폰 번호 또는 비밀번호를 확인해주세요.'
        )
      }
    }
  })

  const { mutateAsync: signOutAsync, isPending: isSigningOut } = useMutation({
    mutationFn: () => adminSignOut(),
    onSuccess: () => {
      // 로그아웃 성공 시 로컬 상태만 초기화
      resetLoginStatus()
      navigation('/admin/login')
    },
    onError: (error) => {
      console.error('로그아웃 API 오류:', error)
      // API 오류가 발생해도 로컬 상태는 초기화하고 로그인 페이지로 이동
      resetLoginStatus()
      navigation('/admin/login')
      // 사용자에게는 조용히 처리 (로그아웃은 보통 성공으로 간주)
    }
  })

  const resetLoginStatus = () => {
    setLoginStatus({
      rt: false,
      aid: 0,
      apstore: '',
      data: {
        aid: 0,
        uname: '',
        uhpno: '',
        uadmincheck: '1',
        authority: 'S',
        siteType: 'G',
        pstore: '',
        storetbl_id: 0,
        gstore: '',
        useyn: 'N',
        smssendyn: 'N'
      }
    })
  }

  const { refetch: refetchAdminInfo } = useQuery<signInResponse | null>({
    queryKey: ['loginCheckStatus'],
    queryFn: async () => {
      try {
        const response = await getAdminLoginStatus()
        const data =
          'rt' in response && 'data' in response
            ? response
            : { rt: false, aid: 0, apstore: '', data: null }
        setLoginStatus(data)
        return data
      } catch (error) {
        console.error('Failed to fetch user info:', error)
        const data = { rt: false, aid: 0, apstore: '', data: null }
        setLoginStatus(data)
        return data
      }
    },
    enabled: false,
    initialData: { rt: false, aid: 0, apstore: '', data: null }
  })

  const logoutHandler = async () => {
    try {
      await signOutAsync()
    } catch (error) {
      // 에러가 발생해도 로그아웃 처리
      console.error('로그아웃 처리 중 오류:', error)
      resetLoginStatus()
      navigation('/admin/login')
    }
  }

  return {
    loginStatus,
    logoutHandler,
    signInAsync,
    refetchAdminInfo,
    resetLoginStatus,
    isSigningOut
  }
}
