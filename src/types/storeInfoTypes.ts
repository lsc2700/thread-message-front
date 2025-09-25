export interface IStoreImage {
  image: string
  imageorder: number
  imagename: string
}

export interface IStoreMain {
  koreanstorename: string
  popupyn: string
  storecome: string
  studyroom: string
  storename: string
  storetime: string
  storeid: number
  storeinfo: string
  storepark: string
  storeprint: string
  scategory: number
  studyzone: string
  storebottom: string
  popupinfo: string
  littlestorename: string
  englishstorename: string
  pstore: string
  cover_page: string
  storeaddress: string
  storewifi: string
}

/*
  100: 지점 정보
  200: 내 정보 / 201: 이용권 / 202: 쿠폰 / 203: 구매 이력
  300: 좌석
  400: 룸예약
  500: 사물함
  600: 기타 결제 / 601: 특수석 / 602: 기타 이용권 / 603: 환불 상품
*/
export interface IStoreMenu {
  menu_code: number
  menu_custom_name: string
  menu_name: string
  menu_order: number
  storetbl_id: number
}

export interface IStoreInfo {
  storetel: string
  storeceo: string
  pstore: string
  storename: string
  storeaddr: string
  siteType: string
  storetbl_id: number
}

export interface IStoreUseInfo {
  infotext: string
  infoid: number
  maketime: string
  infotitle: string
  pstore: string
  useyn: string
}

export interface IStoreProduct {
  pminute: number
  pcost: number
  pname: string
  pcategory: string
}
export interface IStoreAdmin {
  aid: number
}

export interface IStoreFrontType {
  is_user_split: 0 | 1
  is_use: 0 | 1
  logo_image: string
}

export interface IStoreData {
  admin: IStoreAdmin[]
  frontType: IStoreFrontType[]
  images: IStoreImage[]
  infos: IStoreUseInfo[]
  main: IStoreMain
  menu: IStoreMenu[]
  products: IStoreProduct[]
  store: IStoreInfo
}

export interface IStoreInfoResponse {
  rt: boolean
  data: IStoreData
}

interface storeImg {
  createdtime: string
  image?: string
  imagename: string
  imageorder: number
  index: number
  pstore: string
  updatedtime?: string
  storeimagement?: string
}

export interface IStoreImageResponse {
  rt: boolean
  list: storeImg[]
}

interface guideList {
  infoid: number
  infotext: string
  infotitle: string
  maketime: string
  pstore: string
  useyn: string
}

export interface IStoreGuideListResponse {
  rt: boolean
  list: guideList[]
}

interface productList {
  class: number
  pcategory: string
  pcost: number
  pid: number
  prdname: string
  pusecheck: string
  roompid: string
  tname: string
  usetype: string
  validityn: string
}

export interface IProductListResponse {
  rt: boolean
  list: productList[]
}
export interface IStudyRoomMyReservaitonResponse {
  rt: boolean
  yyyymmdd: string
  mileageexptime: string
  pstore: string
  list: myRoomItem[]
}

export interface myRoomItem {
  smid: number
  maketime: string
  payshowyn: string
  classnumber: string
  adminSetTime: string
  limitedquantity: number
  pid: number
  rangetime: string
  teachersNumber: string
  cuseyn: string
  studymoney: number
  lastsendyn: string
  uid: number
  pusecheck: string
  couponyn: string
  pstore: string
  selectday: string
  studyid: number
  payid: string
  ptime: number
  pcategory: string
  maxmember: string
  class: number
  pcost: number
  pname: string
  plusyn: string
  presendcnt: number
  emid: number
  intervaltime: string
  productInfo: string
  pminute: number
  catchtime: string
  cerastatus: string
  yyyymmdd: string
  studymember: number
  validity: number
  tensendyn: string
  limitedtimestart: string
  plusmoney: string
  usetype: string[]
  limitedtimeend: string
}

export interface IReservedData {
  smid: number
  uid: string
  yyyymmdd: string
  pname: string
  current_member: number
  pid: number
  startTime: string
  rangetime: string
  endTime: string
  emid: number
  maxmember: string
  cuseyn: string
}

export interface ICurrentStoreInfo {
  storename: string
  storetbl_id: number
  adminList: IStoreAdmin[]
}
