import React, { useEffect, useState } from 'react'
import goscaLogo from '@assets/logo/gosca_logo.png'
import mobileIcon from '@assets/icon/mobile_icon.png'
import passwordIcon from '@assets/icon/password_icon.png'
import { useNavigate } from 'react-router-dom'
import { useRecoilValue } from 'recoil'
import useUserLogin from '@/hooks/user/useUserLogin'
import { isUserLoggedInSelector } from '@recoil/userAuth/atom'
import { debounce } from 'lodash'
import storeInfoState from '@recoil/storeInfo'
import { USER_PATH_INFO } from '@constants/storeInfoConstants'

const UserSignIn = () => {
  const navigate = useNavigate()
  const [phoneInputVal, setPhoneInputVal] = useState<string | number>('')
  const [passwordInputVal, setPasswordInputVal] = useState<string | number>('')
  const isLoggedIn = useRecoilValue(isUserLoggedInSelector)
  const { loginAsync, isLoadingLogin, falsePassword } = useUserLogin()
  const { data: storeInfoData } = useRecoilValue(storeInfoState)

  const findPasswordPathHandler = () => {
    const goFindPasswordPath = USER_PATH_INFO.USER_FINDPASSWORD
    navigate(goFindPasswordPath)
  }

  //뒤로가기 했을 때 로그인 체크
  useEffect(() => {
    if (isLoggedIn) {
      navigate(USER_PATH_INFO.USER_HOME)
    }
  }, [])

  const phoneInputHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const sanitizedValue = value.replace(/\D/g, '').slice(0, 11)
    setPhoneInputVal(sanitizedValue)
  }

  const passwordInputHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const sanitizedValue = value.replace(/\D/g, '').slice(0, 11)
    setPasswordInputVal(sanitizedValue)
  }

  const enterKeyUpLoginSubmit = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      loginSeparate()
    }
  }

  const loginSeparate = debounce(() => {
    if (isLoadingLogin) {
      return
    }

    loginSubmit()
  }, 300)

  const loginSubmit = async () => {
    await loginAsync({
      siteType: 'G',
      gstore: '',
      kioskyn: 'N',
      loginid: phoneInputVal,
      pstore: '',
      upwd: passwordInputVal
    })
  }

  const signUpHandler = () => {
    navigate(USER_PATH_INFO.USER_SIGNUP)
  }

  const logoHandler = () => {
    // if (logo_image && logo_image.length > 0) {
    //   return logo_image
    // }
    return goscaLogo
  }

  return (
    <div className='w-[80%] md:w-[50%] xl:w-[30%] md:p-8 md:border md:border-gray-100 md:rounded-lg flex flex-col items-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-fit'>
      <img className='md:w-[40%] w-1/2' src={logoHandler()} alt='로고' />

      <form className='w-full mt-6'>
        <div className='mb-2 relative'>
          <label className='absolute w-6 top-[50%] -translate-y-1/2 left-4'>
            <img src={mobileIcon} alt='핸드폰 번호' />
          </label>
          <input
            value={phoneInputVal}
            type='text'
            maxLength={11}
            autoFocus={true}
            className='py-3 pl-12 text-lg w-full rounded-lg border border-gray-300 focus:border-gray-200 focus:shadow-none placeholder:text-gray-400 placeholder:font-light'
            placeholder='휴대폰번호(-없이 입력해주세요.)'
            onChange={phoneInputHandler}
          />
        </div>

        <div className='relative'>
          <label className='absolute w-6 top-[50%] -translate-y-1/2 left-4'>
            <img src={passwordIcon} alt='비밀번호' />
          </label>
          <input
            className='py-3 pl-12 text-lg w-full rounded-lg border border-gray-300 focus:border-gray-200 focus:shadow-none placeholder:text-gray-400 placeholder:font-light'
            type='password'
            aria-describedby='passwordHelpBlock'
            placeholder='비밀번호(숫자 6자리를 입력해주세요.)'
            maxLength={6}
            value={passwordInputVal}
            onChange={passwordInputHandler}
            onKeyUp={enterKeyUpLoginSubmit}
          />
        </div>

        <div className='h-12 flex items-center justify-center'>
          {falsePassword ? (
            <div className='text-red-500 text-center flex flex-col'>
              <p>휴대폰 번호 또는 비밀번호를 잘못 입력했습니다.</p>
            </div>
          ) : isLoadingLogin ? (
            <div className='text-gray-700 text-center text-base'>
              로그인 중입니다.
            </div>
          ) : null}
        </div>

        <div className='flex flex-col'>
          <button
            className='py-3 text-white text-lg border-1 border-blue-600 bg-blue-600 mb-1.5 focus:shadow-none rounded-lg'
            type='button'
            disabled={isLoadingLogin}
            onClick={loginSeparate}>
            로그인
          </button>
          <button
            className='py-3 text-lg border border-blue-600 bg-white text-blue-600 focus:shadow-none rounded-lg'
            type='button'
            onClick={signUpHandler}>
            회원가입
          </button>

          <div
            onClick={findPasswordPathHandler}
            className='text-md mt-7 mx-auto w-fit text-center text-blue-600 border-b border-blue-600 cursor-pointer'>
            비밀번호 찾기
          </div>
        </div>
      </form>
    </div>
  )
}

export default UserSignIn
