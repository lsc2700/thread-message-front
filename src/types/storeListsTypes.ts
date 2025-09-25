import { SeparateStoreType } from './userAuthTypes'

export interface IStoreListRequest {
  siteType?: SeparateStoreType //W: 우리끼리, G: 고스카
  lat?: number | string
  lon?: number | string
  // page?: number;
  limit?: number
  searchName?: string
}

export interface IStore {
  distance?: number
  image: string
  isReact: 0 | 1
  is_user_split: 0 | 1 // 지점 회원 분리 여부 (르하임) (0:미분리, 1:분리)
  is_use: 0 | 1 // 지점 사용 여부 (0:미사용, 1:사용)
  logo_image: string
  pstore: string
  scategory: number
  storeaddr: string
  storename: string
  storename_modify: string
  storepark: string
  storeprint: string
}

export interface IStoreListResponse {
  rt: true
  total: number
  data: IStore[]
}

export interface IStoreListsRequest {
  store: string
  lat: number | string
  lon: number | string
  gstore: string
}

export interface IStoreListsResponse {
  rt: boolean
  list: IStore[]
}

export interface IImgae {
  createdtime: string
  image: string
  imagename: string
  imageorder: number
  index: number
  pstore: string
  updatedtime: string
}
export interface IStoreImageResponse {
  rt: boolean
  list: IImgae[]
}

export interface LocationData {
  platform: null | string
  accuracy: null | number
  altitude: null | number
  altitudeAccuracy: null | number
  heading: null | number
  latitude: null | number
  longitude: null | number
  speed: null | number
  timestamp: null | number
  error?: {
    code: number
    message: string
  }
}
