import { atom } from 'recoil'
import { ErrorOrYesModalProps, imgTypes } from './types'

const errorOrYesModalState = atom<ErrorOrYesModalProps>({
  key: 'errorOrYesModal',
  default: {
    status: false,
    imgType: imgTypes.ERROR,
    title: '',
    text: '',
    modalBG: true
  }
})

export default errorOrYesModalState
