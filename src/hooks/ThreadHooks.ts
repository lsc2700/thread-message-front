import {
  closeOther,
  closeSumanhui,
  openOther,
  openSumanhui,
  outOther,
  outSumanhui,
  returnOther,
  returnSumanhui
} from '@apis/faceApi/acapay'
import {
  checkAccount,
  checkFaceUserTotalMember,
  checkInByInput,
  exitByInput,
  innerExitByInput,
  innerExitOnePerson,
  openMasterDoor,
  outingByInput,
  outingOnePerson
} from '@apis/faceApi/checkAccount'
import {
  CheckAccountRequestData,
  CheckFaceUserTotalMemberRequestData,
  CheckInByInputRequestData,
  DuplicateUserInfo,
  ExtraFeeInfo,
  InnerApiResponses,
  InnerExitOnePersonRequestData,
  InnerExitRequestData,
  OpenMasterDoorRequestData,
  OutingOnePersonRequestData,
  OutingRequestData
} from '@dataTypes/checkAccountTypes'
import { navActive } from '@dataTypes/loginNavTypes'
import outingReasonModalState from '@recoil/outingReasonModal/atom'
import { useMutation } from '@tanstack/react-query'
import { getStoreHomePathWithStoreType } from '@utils/getStoreHomePath'
import { AxiosError } from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IsMemberRequest, totalMemberSignUpRequest } from '@dataTypes/authTypes'
import {
  checkSMS,
  isUser,
  sendSMSForTotalMember,
  totalMemberSignUp
} from '@apis/userApi/auth/auth'
import { ICheckSMSRequestData } from '@dataTypes/signUpTypes'
import { useRecoilState } from 'recoil'
import { useCommonModal } from './useCommonModal'

interface UseAccountByInputProps {
  siteType: string | undefined
  pstore: string | undefined
  isLowScreen: boolean | undefined
  isInner: boolean
  initInputValue?: () => void
}

export const useAccountByInput = ({
  siteType,
  pstore,
  isLowScreen,
  isInner,
  initInputValue
}: UseAccountByInputProps) => {
  const [, setModalState] = useRecoilState(outingReasonModalState)

  // 중복 유저 모달 데이터
  const [duplicateModalShow, setDuplicateModalShow] = useState(false)
  const [duplicateMemberList, setDuplicateMemberList] = useState<
    DuplicateUserInfo[]
  >([])

  // 통합회원 휴대폰 인증 모달
  const [certificationPhoneModalShow, setCertificationPhoneModalShow] =
    useState(false)
  const [certificationCode, setCertificationCode] = useState('')

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [showExtraFeeSelectPdnumText, setShowExtraFeeSelectPdnumText] =
    useState(false)

  // 추가 요금 모달 데이터
  const [selectPdnumModalShow, setSelectPdnumModalShow] = useState(false)
  const [extraFeeProductList, setExtraFeeProductList] = useState<
    ExtraFeeInfo[]
  >([])
  const [selectedPdnum, setSelectedPdnum] = useState<number | null>(null)
  const goscaSignUpPath = `/kiosk/signup/${siteType}/${pstore}`
  const { showErrorModal, showSuccessModal, showConfirmModal } =
    useCommonModal()
  const navigation = useNavigate()

  const { mutateAsync: checkAccountAsync } = useMutation({
    mutationFn: (data: CheckAccountRequestData) => checkAccount(data)
  })

  const { mutateAsync: checkInByInputAsync } = useMutation({
    mutationFn: (data: CheckInByInputRequestData) => checkInByInput(data)
  })

  const { mutateAsync: exitByInputAsync } = useMutation({
    mutationFn: (data: CheckInByInputRequestData) => exitByInput(data)
  })

  const { mutateAsync: outingByInputAsync } = useMutation({
    mutationFn: (data: OutingRequestData) => outingByInput(data)
  })

  const { mutateAsync: outingOnePersonAsync } = useMutation({
    mutationFn: (data: OutingOnePersonRequestData) => outingOnePerson(data)
  })

  const { mutateAsync: innerExitByInputAsync } = useMutation({
    mutationFn: (data: InnerExitRequestData) => innerExitByInput(data)
  })

  const { mutateAsync: innerExitOnePersonAsync } = useMutation({
    mutationFn: (data: InnerExitOnePersonRequestData) =>
      innerExitOnePerson(data)
  })

  const { mutateAsync: openMasterDoorAsync } = useMutation({
    mutationFn: (data: OpenMasterDoorRequestData) => openMasterDoor(data)
  })

  const { mutateAsync: isUserAsync } = useMutation({
    mutationFn: (data: IsMemberRequest) => isUser(data)
  })

  const { mutateAsync: sendSMSForTotalMemberAsync } = useMutation({
    mutationFn: (phoneValue: string) =>
      sendSMSForTotalMember(
        phoneValue,
        'N',
        'Y',
        getStoreHomePathWithStoreType(siteType),
        pstore
      )
  })

  const { mutateAsync: checkSMSAsync } = useMutation({
    mutationFn: (data: ICheckSMSRequestData) => checkSMS(data)
  })

  const { mutateAsync: totalMemberSignUpAsync } = useMutation({
    mutationFn: (data: totalMemberSignUpRequest) => totalMemberSignUp(data)
  })

  const { mutateAsync: checkFaceUserTotalMemberAsync } = useMutation({
    mutationFn: (data: CheckFaceUserTotalMemberRequestData) =>
      checkFaceUserTotalMember(data)
  })

  const handleMemberClick = (userId: number) => {
    if (userId) {
      setSelectedUserId(userId)
    }
  }

  const showExtraFeeSelectPdnumTextHandler = () => {
    setShowExtraFeeSelectPdnumText(true)
  }

  const hideExtraFeeModal = () => {
    if (duplicateModalShow !== undefined) {
      setDuplicateModalShow(false)
    }
    if (Array.isArray(duplicateMemberList)) {
      setDuplicateMemberList([])
    }
    if (selectedUserId !== undefined) {
      setSelectedUserId(null)
    }
    if (showExtraFeeSelectPdnumText !== undefined) {
      setShowExtraFeeSelectPdnumText(false)
    }
    if (selectPdnumModalShow !== undefined) {
      setSelectPdnumModalShow(false)
    }
    if (Array.isArray(extraFeeProductList)) {
      setExtraFeeProductList([])
    }
    if (initInputValue !== undefined) {
      initInputValue()
    }
  }

  const handlePdnumClick = (pdnum: number) => {
    setSelectedPdnum(pdnum)
  }

  const showSelectPdnumModalShowHandler = (result: InnerApiResponses) => {
    setSelectPdnumModalShow(true)
    const extraFeeData = result.data as ExtraFeeInfo[]
    setExtraFeeProductList(extraFeeData)
    if (extraFeeData && extraFeeData.length > 0) {
      setSelectedPdnum(extraFeeData[0].pdnum)
    }
  }

  const hideCertificationPhoneModal = () => {
    setCertificationPhoneModalShow(false)
  }

  const handleCertificationCodeChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4) // 숫자만 + 4자리 제한
    setCertificationCode(value)
  }

  const sendSMSForTotalMemberHandler = async (phoneValue: string) => {
    const result = await sendSMSForTotalMemberAsync('010' + phoneValue)
    if (!result.rt) {
      showErrorModal('인증번호 발송 실패', '잠시 후 다시 시도해주세요.')
    } else {
      setCertificationPhoneModalShow(true)
    }
  }

  // 통합회원 인증번호 인증 후 회원가입 완료
  const handleCertificationCodeSubmit = async (
    phoneValue: string,
    storetbl_id: number
  ) => {
    const result = await checkSMSAsync({
      uhpno: phoneValue,
      authnum: certificationCode
    })

    if (result.rt) {
      const totalMemberSignUpResponse = await totalMemberSignUpAsync({
        uhpno: phoneValue,
        storetbl_id: storetbl_id
      })

      if (totalMemberSignUpResponse.rt) {
        showSuccessModal(
          '회원가입 완료',
          '회원가입이 완료되었습니다. 로그인 후 이용해주세요.',
          () => {
            setCertificationPhoneModalShow(false)
            initInputValue?.()
          }
        )
      } else {
        showErrorModal(
          '회원가입 실패',
          totalMemberSignUpResponse.msg || '회원가입 중 오류가 발생했습니다.'
        )
      }
    } else {
      showErrorModal('휴대폰 인증 실패', '인증번호를 재확인해주세요.')
    }
  }

  // 안면인식 저장 통합회원 인증번호 인증 후 회원가입 완료
  const handleCertificationCodeSubmitForFaceLiveness = async (
    phoneValue: string,
    storetbl_id: number,
    callback: () => void
  ) => {
    const result = await checkSMSAsync({
      uhpno: phoneValue,
      authnum: certificationCode
    })

    if (result.rt) {
      const totalMemberSignUpResponse = await totalMemberSignUpAsync({
        uhpno: phoneValue,
        storetbl_id: storetbl_id
      })

      if (totalMemberSignUpResponse.rt) {
        showConfirmModal(
          '얼굴 등록하기',
          '[얼굴 등록하기] 버튼을 누르시면 안면인식 얼굴이 저장이 진행됩니다.',
          {
            text: '얼굴 등록하기',
            callback: () => {
              setCertificationPhoneModalShow(false)
              initInputValue?.()
              callback()
            }
          }
        )
      } else {
        showErrorModal(
          '회원가입 실패',
          totalMemberSignUpResponse.msg || '회원가입 중 오류가 발생했습니다.'
        )
      }
    } else {
      showErrorModal('휴대폰 인증 실패', '인증번호를 재확인해주세요.')
    }
  }

  const checkFaceUserTotalMemberHandler = async (
    phoneNumber: string,
    password: string,
    pstore: string | undefined,
    callback: () => void
  ) => {
    const result = await checkFaceUserTotalMemberAsync({
      phoneNumber: '010' + phoneNumber,
      password,
      pstore
    })

    if (result.resultCode === '0000') {
      callback()
    } else if (result.resultCode === '0001') {
      showConfirmModal(
        '회원가입 안내',
        '고스카 통합회원입니다. 휴대폰 인증 후 얼굴 등록이 진행됩니다.',
        {
          text: '인증하기',
          callback: () => {
            sendSMSForTotalMemberHandler(phoneNumber)
          }
        }
      )
    } else {
      showErrorModal('사용자 정보 불일치', result.message)
    }
  }

  // 아카페이 등하원
  const handleSumanOperation = async (
    type: 'enter' | 'exit' | 'out' | 'return',
    pin: string,
    aca_out_reason_id?: number
  ) => {
    try {
      const status =
        type === 'enter'
          ? '입실'
          : type === 'exit'
            ? '퇴실'
            : type === 'out'
              ? '외출'
              : type === 'return'
                ? '복귀'
                : type
      let response
      const baseData = {
        pstore: String(pstore),
        pin: pin
      }
      switch (type) {
        case 'enter':
          if (siteType === 'suman') {
            response = await openSumanhui(baseData)
          } else {
            response = await openOther(baseData)
          }
          break
        case 'exit':
          if (siteType === 'suman') {
            response = await closeSumanhui({
              ...baseData,
              exitYN: 'N'
            })
          } else {
            response = await closeOther({
              ...baseData,
              exitYN: 'N'
            })
          }
          break
        case 'out':
          if (siteType === 'suman') {
            response = await outSumanhui({
              ...baseData,
              exitYN: 'Y'
            })
          } else {
            response = await outOther({
              ...baseData,
              exitYN: 'Y',
              aca_out_reason_id
            })
          }
          break
        case 'return':
          if (siteType === 'suman') {
            response = await returnSumanhui({
              ...baseData,
              exitYN: 'Y'
            })
          } else {
            response = await returnOther(baseData)
          }
          break
      }

      if (response.code === 200) {
        const messages = {
          enter: '입실 성공',
          exit: '퇴실 성공',
          out: '외출 처리 완료',
          return: '복귀 처리 완료'
        }
        showSuccessModal(
          messages[type],
          '처리되었습니다.',
          () => {
            navigation(`/kiosk/cover/${siteType}/${pstore}`)
          },
          3000
        )
      } else {
        showErrorModal(
          `${status} 실패`,
          response.message || '처리 중 오류가 발생했습니다.'
        )
        initInputValue?.()
      }
    } catch (error) {
      console.error(`${status} 처리 중 오류 발생:`, error)
      showErrorModal(
        `${status} 실패`,
        error instanceof AxiosError
          ? error.response?.data?.message
          : '처리 중 오류가 발생했습니다.'
      )
    }
  }

  const numbericDoorHandler = async (
    setPasswordValue: React.Dispatch<React.SetStateAction<string>>,
    setPhoneValue: React.Dispatch<React.SetStateAction<string>>,
    navActive: navActive,
    phoneValue: string,
    passwordValue: string,
    number: string
  ) => {
    if (
      ((!navActive.login && phoneValue.length >= 4) ||
        (navActive.login && phoneValue.length >= 8)) &&
      passwordValue.length === 0 &&
      number === 'delete'
    ) {
      setPhoneValue(phoneValue.slice(0, -1))
    }

    const prevValue = passwordValue + number

    let formattedNumber = prevValue.replace(/[^0-9]/g, '')

    if (number === 'clear') {
      formattedNumber = ''
    } else if (number === 'delete') {
      formattedNumber = formattedNumber.slice(0, -1)
    }

    // 비밀번호 몇자리 받을지
    let maxLength

    if (navActive.login && siteType !== 'megastudy') {
      maxLength = 6
    } else if (
      siteType === 'suman' ||
      siteType === 'academy' ||
      siteType === 'ilchui'
    ) {
      maxLength = navActive.pay ? 8 : 6
    } else if (navActive.master) {
      maxLength = 2
    } else if (!navActive.login && isInner) {
      maxLength = 3
    } else {
      maxLength = 2
    }

    if (formattedNumber.length === maxLength) {
      setPasswordValue(formattedNumber)

      if (
        siteType === 'suman' ||
        siteType === 'academy' ||
        siteType === 'ilchui'
      ) {
        try {
          if (navActive.open) {
            // 등원 처리
            await handleSumanOperation('enter', formattedNumber)
          } else if (navActive.close) {
            // 퇴실 처리
            await handleSumanOperation('exit', formattedNumber)
          } else if (navActive.goingout) {
            // 외출 처리
            setModalState((prev) => ({
              ...prev,
              status: true
            }))
          } else if (navActive.return) {
            // 복귀 처리
            await handleSumanOperation('return', formattedNumber)
          }
        } catch (error) {
          console.error('처리 중 오류 발생:', error)
          showErrorModal('처리 실패', '서버 연결에 문제가 발생했습니다.')
          setPasswordValue('')
        }
      }

      if (navActive.login) {
        // 로그인 시 통합회원 여부 확인
        const isUserResponse = await isUserAsync({
          uhpno: '010' + phoneValue,
          siteType: getStoreHomePathWithStoreType(siteType),
          pstore: pstore || ''
        })

        if (
          isUserResponse.rt &&
          (isUserResponse.count === 1 ||
            (isUserResponse.count === 1 && isUserResponse.is_gosca_user === 1))
        ) {
          const result = await checkAccountAsync({
            siteType: getStoreHomePathWithStoreType(siteType),
            gstore: pstore,
            kioskyn: 'Y',
            loginid: '010' + phoneValue,
            pstore: pstore,
            upwd: formattedNumber
          })

          if (result.rt) {
            const newUrl = `https://apis.gosca.co.kr/storeMain/${siteType}/${pstore}/gauth`

            if (result.code === 'password0') {
              showErrorModal(
                '비밀번호 초기화 상태입니다',
                '다음 로그인시 비밀번호 변경을 해주세요.',
                () => window.location.replace(newUrl)
              )
            } else {
              window.location.replace(newUrl)
            }
          } else {
            showErrorModal(
              '아이디 또는 비밀번호가 일치하지 않습니다.',
              result.msg
            )
            setPasswordValue('')
          }
        } else if (
          isUserResponse.rt &&
          isUserResponse.count === 0 &&
          isUserResponse.is_gosca_user === 1
        ) {
          showConfirmModal(
            '회원가입 안내',
            '고스카 통합회원입니다. 휴대폰 인증 후 회원가입이 완료됩니다.',
            {
              text: '인증하기',
              callback: () => {
                sendSMSForTotalMemberHandler(phoneValue)
              }
            }
          )
        } else {
          showConfirmModal(
            '등록되지않은 회원입니다.',
            '회원가입을 진행해주세요.',
            {
              text: '회원가입',
              callback: () => {
                navigation(goscaSignUpPath)
              }
            }
          )
        }
      } else if (navActive.master) {
        try {
          const result = await openMasterDoorAsync({
            phoneLast4Digits: phoneValue,
            passwordPrefix: formattedNumber,
            pstore: pstore
          })
          if (result.code === 200) {
            showSuccessModal(
              '요청 성공',
              result.message,
              () => {
                navigation(`/kiosk/cover/inner/${siteType}/${pstore}`)
              },
              3000
            )
          } else {
            showErrorModal('관리자 문 열기에 실패했습니다.', result.message)
            setPasswordValue('')
          }
        } catch (error: unknown) {
          console.error('입실 처리 중 오류 발생:', error)
          if (error instanceof AxiosError && error.response?.data) {
            showErrorModal(
              '입실 처리에 실패했습니다.',
              error.response?.data?.message ||
                '서버 연결에 문제가 발생했습니다.'
            )
            setPasswordValue('')
          }
        }
      } else if (navActive.enter) {
        try {
          const result = await checkInByInputAsync({
            phoneLast4Digits: phoneValue,
            passwordPrefix: formattedNumber,
            pstore: pstore
          })

          if (result.code === 200 && result.status === 'OK') {
            showSuccessModal(
              '입실 성공',
              `문이 열립니다.`,
              () => {
                if (isLowScreen) {
                  navigation(`/kiosk/cover/barrier/${siteType}/${pstore}`)
                } else {
                  navigation(`/kiosk/cover/${siteType}/${pstore}`)
                }
              },
              3000
            )
          } else {
            showErrorModal('입실 처리에 실패했습니다.', result.message)
            setPasswordValue('')
          }
        } catch (error: unknown) {
          console.error('입실 처리 중 오류 발생:', error)
          if (error instanceof AxiosError && error.response?.data) {
            showErrorModal(
              '입실 처리에 실패했습니다.',
              error.response?.data?.message ||
                '서버 연결에 문제가 발생했습니다.'
            )
            setPasswordValue('')
          }
        }
      } else if (navActive.exit && !isInner) {
        try {
          const result = await exitByInputAsync({
            pstore: pstore,
            phoneLast4Digits: phoneValue,
            passwordPrefix: formattedNumber
          })

          if (result.code === 200 && result.status === 'OK') {
            showSuccessModal(
              '퇴실 성공',
              `안녕히가세요.`,
              () => {
                if (isLowScreen) {
                  navigation(`/kiosk/cover/barrier/${siteType}/${pstore}`)
                } else {
                  navigation(`/kiosk/cover/${siteType}/${pstore}`)
                }
              },
              3000
            )
          } else {
            showErrorModal('퇴실 처리에 실패했습니다.', result.message)
            setPasswordValue('')
          }
        } catch (error: unknown) {
          console.error('퇴실 처리 중 오류 발생:', error)
          if (error instanceof AxiosError && error.response?.data) {
            showErrorModal(
              '퇴실 처리에 실패했습니다.',
              error.response?.data?.message ||
                '서버 연결에 문제가 발생했습니다.'
            )
            setPasswordValue('')
          }
        }
      } else if (isInner && navActive.exit) {
        // 내부 퇴실
        try {
          const result = await innerExitByInputAsync({
            siteType: getStoreHomePathWithStoreType(siteType),
            kioskyn: 'Y',
            pstore: pstore,
            phoneLast4Digits: phoneValue,
            passwordPrefix: formattedNumber,
            exitYn: 'Y'
          })

          outingHandler(result)
        } catch (error: unknown) {
          console.error('퇴실 처리 중 오류 발생:', error)
          if (error instanceof AxiosError && error.response?.data) {
            showErrorModal(
              '퇴실 처리에 실패했습니다.',
              error.response?.data?.message ||
                '서버 연결에 문제가 발생했습니다.'
            )
            setPasswordValue('')
          }
        }
      } else if (navActive.outing) {
        try {
          const result = await outingByInputAsync({
            siteType: getStoreHomePathWithStoreType(siteType),
            kioskyn: 'Y',
            pstore: pstore,
            phoneLast4Digits: phoneValue,
            passwordPrefix: formattedNumber
          })
          outingHandler(result)
        } catch (error: unknown) {
          console.error('외출 처리 중 오류 발생:', error)
          if (error instanceof AxiosError && error.response?.data) {
            showErrorModal(
              '외출 처리에 실패했습니다.',
              error.response?.data?.message ||
                '서버 연결에 문제가 발생했습니다.'
            )
            setPasswordValue('')
          }
        }
      }
      return
    }

    if (formattedNumber.length > maxLength) {
      return
    }
    setPasswordValue(formattedNumber)
  }

  const outingHandler = async (result: InnerApiResponses) => {
    if (result.resultCode === '0006') {
      // 중복 유저 처리
      setDuplicateModalShow(true)
      setDuplicateMemberList(result.data)
      if (result.data.length > 0) {
        setSelectedUserId(result.data[0].userId)
      }
    } else if (result.resultCode === '0005') {
      // 추가 요금 처리
      setSelectPdnumModalShow(true)
      setExtraFeeProductList(result.data)
      if (result.data.length > 0) {
        setSelectedPdnum(result.data[0].pdnum)
      }
    } else if (result.resultCode === '0000') {
      showSuccessModal(
        '요청 성공',
        result.message,
        () => {
          navigation(`/kiosk/cover/inner/${siteType}/${pstore}`)
        },
        3000
      )
    } else if (result.resultCode === '0007') {
      showErrorModal(
        '퇴실 처리에 실패했습니다.',
        '퇴실 가능한 좌석이 없습니다.'
      )
    } else {
      showErrorModal(
        '외출 처리에 실패했습니다.',
        '서버 연결에 문제가 발생했습니다.'
      )
    }
  }

  return {
    outingOnePersonAsync,
    innerExitOnePersonAsync,
    numbericDoorHandler,
    outingHandler,
    duplicateModalShow,
    duplicateMemberList,
    selectedUserId,
    showExtraFeeSelectPdnumText,
    selectPdnumModalShow,
    extraFeeProductList,
    selectedPdnum,
    handleMemberClick,
    showExtraFeeSelectPdnumTextHandler,
    handlePdnumClick,
    hideExtraFeeModal,
    showSelectPdnumModalShowHandler,
    setExtraFeeProductList,
    setSelectedPdnum,
    openMasterDoorAsync,
    certificationPhoneModalShow,
    hideCertificationPhoneModal,
    handleCertificationCodeChange,
    certificationCode,
    handleCertificationCodeSubmit,
    handleSumanOperation,
    outingByInputAsync,
    isUserAsync,
    sendSMSForTotalMemberHandler,
    handleCertificationCodeSubmitForFaceLiveness,
    checkFaceUserTotalMemberHandler
  }
}
