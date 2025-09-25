import { instance } from '../index';
import { IStoreListRequest, IStoreListResponse } from '@dataTypes/storeListsTypes';

export const storeList = async (
  data: IStoreListRequest,
  pageParam: number,
): Promise<IStoreListResponse> => {
  const params: Record<string, any> = {};

  // 조건에 따라 params에 값을 추가
  params.page = pageParam;
  if (data.siteType) params.siteType = data.siteType;
  if (data.lat) params.lat = data.lat;
  if (data.lon) params.lon = data.lon;
  if (data.limit) params.limit = data.limit;
  if (data.searchName) params.searchName = data.searchName;

  const response = await instance.get('/api/store', { params });
  return response.data;
};

export const storeImages = async () => {
  const response = await instance.get('/oapi/allstoreimginit');
  return response.data;
};
