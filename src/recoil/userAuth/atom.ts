import { ILoginStateResponse } from '@dataTypes/userAuthTypes'
import { atom, selector } from 'recoil'
import { recoilPersist } from 'recoil-persist'

const { persistAtom } = recoilPersist()

export const userInfoState = atom<ILoginStateResponse | null>({
  key: 'userInfoState',
  default: null,
  effects_UNSTABLE: [persistAtom]
})

export const isUserLoggedInSelector = selector({
  key: 'isUserLoggedInSelector',
  get: ({ get }) => {
    const userInfo = get(userInfoState)
    return !!userInfo?.rt && !!userInfo?.data
  }
})
