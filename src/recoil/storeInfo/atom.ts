import { atom, selector } from 'recoil'
import { recoilPersist } from 'recoil-persist'
import { IStoreInfoResponse } from '@/types/storeInfoTypes'

const { persistAtom } = recoilPersist()

const defaultStoreInfo: IStoreInfoResponse = {
  rt: false,
  data: {
    admin: [],
    frontType: [],
    images: [],
    main: {
      koreanstorename: '',
      popupyn: '',
      storecome: '',
      studyroom: '',
      storename: '',
      storetime: '',
      storeid: 0,
      storeinfo: '',
      storepark: '',
      storeprint: '',
      scategory: 0,
      studyzone: '',
      storebottom: '',
      popupinfo: '',
      littlestorename: '',
      englishstorename: '',
      pstore: '',
      cover_page: '',
      storeaddress: '',
      storewifi: ''
    },
    menu: [],
    store: {
      storetel: '',
      storeceo: '',
      pstore: '',
      storename: '',
      storeaddr: '',
      siteType: '',
      storetbl_id: 0
    },
    infos: [],
    products: []
  }
}

const storeInfoState = atom<IStoreInfoResponse>({
  key: 'storeInfoState',
  default: defaultStoreInfo,
  effects_UNSTABLE: [persistAtom]
})

export const resetStoreInfoState = selector<void>({
  key: 'resetStoreInfoState',
  get: () => {},
  set: ({ set }) => {
    set(storeInfoState, defaultStoreInfo)
  }
})

export default storeInfoState
