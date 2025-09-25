import axios, { AxiosRequestConfig } from 'axios'

const axiosConfig: AxiosRequestConfig = {
  baseURL: `${import.meta.env.VITE_API_REACT_ADMIN_URL}`,
  headers: {
    'Content-Type': 'application/json; charset=utf-8'
  },
  withCredentials: true
}

export const instance = axios.create(axiosConfig)
