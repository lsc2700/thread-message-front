// hooks/useModal.ts
import { useSetRecoilState } from 'recoil'
import errorOrYesModalState from '@recoil/commonModal/atom'
import {
  ButtonOption,
  ErrorOrYesModalProps,
  imgTypes
} from '@recoil/commonModal/types'

let timeoutId: NodeJS.Timeout | null = null

export const useCommonModal = () => {
  const setErrorOrYesModal = useSetRecoilState(errorOrYesModalState)

  const clearExistingTimeout = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  const showModal = ({
    title,
    text,
    modalBG = false,
    imgType = imgTypes.ERROR,
    yesCallBack
  }: ErrorOrYesModalProps) => {
    clearExistingTimeout()

    setErrorOrYesModal({
      status: true,
      imgType,
      title,
      text,
      modalBG,
      yesCallBack
    })
  }

  const showErrorModal = (
    title: string,
    text?: string,
    yesCallBack?: () => void,
    autoCloseTime?: number
  ) => {
    showModal({
      status: true,
      title,
      text,
      imgType: imgTypes.ERROR,
      modalBG: true,
      yesCallBack
    })

    if (yesCallBack && autoCloseTime) {
      timeoutId = setTimeout(() => {
        yesCallBack()

        hideModal()
      }, autoCloseTime)
    }
  }

  const showSuccessModal = (
    title: string,
    text?: string,
    yesCallBack?: () => void,
    autoCloseTime?: number
  ) => {
    showModal({
      status: true,
      title,
      text,
      imgType: imgTypes.YES,
      modalBG: true,
      yesCallBack
    })

    if (yesCallBack && autoCloseTime) {
      timeoutId = setTimeout(() => {
        yesCallBack()

        hideModal()
      }, autoCloseTime)
    }
  }

  const showConfirmModal = (
    title: string,
    text: string,
    topButton: ButtonOption,
    bottomButton?: ButtonOption,
    yesCallBack?: () => void,
    autoCloseTime?: number
  ) => {
    clearExistingTimeout()

    setErrorOrYesModal((prev) => ({
      ...prev,
      title,
      text,
      imgType: imgTypes.CONFIRM,
      status: true,
      topButton,
      bottomButton,
      yesCallBack
    }))

    if (yesCallBack && autoCloseTime) {
      timeoutId = setTimeout(() => {
        yesCallBack()

        hideModal()
      }, autoCloseTime)
    }
  }

  const hideModal = () => {
    clearExistingTimeout()

    setErrorOrYesModal((prev) => ({
      ...prev,
      status: false,
      yesCallBack: undefined
    }))
  }

  return {
    showModal,
    showErrorModal,
    showSuccessModal,
    hideModal,
    showConfirmModal
  }
}
