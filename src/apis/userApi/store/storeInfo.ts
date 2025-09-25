import { instance } from "..";

export const getStoreInfoWithImage = async (pstore: string | undefined) => {
  if (pstore) {
    const params = { pstore: pstore };
    const response = await instance.get('api/store/info', { params });
    return response.data;
  }
};