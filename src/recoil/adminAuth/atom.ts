import { signInResponse } from '@/types/adminAuthTypes'
import { atom, selector } from 'recoil'
import { recoilPersist } from 'recoil-persist'

const { persistAtom } = recoilPersist()

export const adminInfoState = atom<signInResponse | null>({
  key: 'adminInfoState',
  default: null,
  effects_UNSTABLE: [persistAtom]
})

export const isAdminLoggedInSelector = selector({
  key: 'isAdminLoggedInSelector',
  get: ({ get }) => {
    const adminInfo = get(adminInfoState)
    return !!adminInfo?.rt && !!adminInfo?.data
  }
})
