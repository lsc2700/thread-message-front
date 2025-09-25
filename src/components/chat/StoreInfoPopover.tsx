import React from 'react'
import { Button } from '../ui/button'
import { Popover, PopoverTrigger, PopoverContent } from '../ui/popover'
import { useRecoilValue } from 'recoil'
import storeInfoState from '@/recoil/storeInfo/atom'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell
} from '../ui/table'
import StoreLocation from './StoreLocation'

export default function StoreInfoPopover() {
  const { data } = useRecoilValue(storeInfoState)

  const productTimeFormatted = (pminute: number, pcategory: string) => {
    const raw = Number(pminute)
    if (!Number.isFinite(raw)) return '' // 방어

    const isOver = raw < 0
    const m = Math.abs(Math.trunc(raw)) // 소수/문자열 대비
    const days = Math.floor(m / 1440) // 60*24
    const hours = Math.floor((m % 1440) / 60)
    const minutes = m % 60

    let out = ''
    const cat = Number(pcategory)

    if ([3, 5, 7].includes(cat)) {
      if (days) out += `${days}일 `
      if (hours) out += `${hours}시간 `
      if (minutes || !out) out += `${minutes}분` // 전부 0이면 0분 표시
    } else if ([1, 2].includes(cat)) {
      const totalHours = Math.floor(m / 60)
      if (totalHours) out += `${totalHours}시간 `
      if (minutes || !out) out += `${minutes}분`
    } else {
      const totalHours = Math.floor(m / 60)
      if (totalHours) out += `${totalHours}시간 `
      if (minutes || !out) out += `${minutes}분`
    }

    return (isOver ? '초과 ' : '') + out.trim()
  }

  const storeMain = data?.main
  const storeStore = data?.store
  const storeInfos = data?.infos
  const storeProducts = data?.products

  if (
    storeMain.storeid === 0 &&
    storeStore.storetbl_id === 0 &&
    storeInfos.length === 0 &&
    storeProducts.length === 0
  )
    return <></>

  return (
    <ul className='flex gap-1 [&>li>button]:p-2'>
      <li>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' className='bg-gray-50'>
              이용정보
            </Button>
          </PopoverTrigger>
          <PopoverContent className='flex flex-col gap-2.5 w-100 rounded-xl'>
            {storeMain.storewifi.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  wifi
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.storewifi}
                </span>
              </div>
            )}
            {storeMain.storetime.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  운영 시간
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.storetime}
                </span>
              </div>
            )}
            {storeMain.storepark.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  주차 안내
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.storepark}
                </span>
              </div>
            )}
            {storeMain.storeprint.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  프린터
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.storeprint}
                </span>
              </div>
            )}
            {storeMain.studyzone.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  스터디존
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.studyzone}
                </span>
              </div>
            )}
            {storeMain.studyroom.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  스터디룸
                </span>
                <span className='text-sm break-words whitespace-pre-wrap pt-1'>
                  {storeMain.studyroom}
                </span>
              </div>
            )}
            {storeMain.storecome.length > 0 && (
              <div className='flex gap-3 items-start'>
                <span className='bg-gray-100 text-sm text-gray-700 rounded-md px-2 py-1 w-18 text-center'>
                  오시는 법
                </span>
                <span className='text-sm break-words whitespace-pre-wrap flex-1 pt-1'>
                  {storeMain.storecome}
                </span>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </li>
      <li>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' className='bg-gray-50'>
              이용안내
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-[300px] p-4'>
            <Accordion
              type='single'
              collapsible
              className='w-full'
              defaultValue='item-0'>
              {storeInfos?.map((item, index) => (
                <AccordionItem
                  className='last:border-b-0'
                  key={`item-${index}`}
                  value={`item-${index}`}>
                  <AccordionTrigger className='text-sm py-2'>
                    {item.infotitle}
                  </AccordionTrigger>
                  <AccordionContent className='text-sm pb-2'>
                    <p className='text-gray-600'>{item.infotext}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </PopoverContent>
        </Popover>
      </li>
      <li>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' className='bg-gray-50'>
              요금제 정보
            </Button>
          </PopoverTrigger>
          <PopoverContent className='px-6 py-1 w-80 h-72 overflow-y-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>요금제</TableHead>
                  <TableHead>시간</TableHead>
                  <TableHead>가격</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {storeProducts.map((product, index) => (
                  <TableRow key={`product-${index + 1}`}>
                    <TableCell className='font-medium'>
                      {product.pname}
                    </TableCell>
                    <TableCell>
                      {productTimeFormatted(product.pminute, product.pcategory)}
                    </TableCell>
                    <TableCell>
                      {product.pcost.toLocaleString('ko-KR')}원
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </PopoverContent>
        </Popover>
      </li>
      <li>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant='outline' className='bg-gray-50'>
              위치
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            {' '}
            <StoreLocation
              storeName={storeMain.storename}
              storeAddr={
                storeMain.storeaddress.length === 0 ||
                storeMain.storeaddress === '-'
                  ? storeMain.storeaddress
                  : storeMain.storeaddress
              }
              storeTel={storeStore.storetel}
            />
          </PopoverContent>
        </Popover>
      </li>
    </ul>
  )
}
