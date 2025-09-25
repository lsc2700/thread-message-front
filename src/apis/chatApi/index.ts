import axios, { AxiosRequestConfig } from 'axios'

const axiosConfig: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_API_CHAT_URL,
  headers: {
    'Content-Type': 'application/json; charset=utf-8'
  },
  withCredentials: true
}

const chatInstance = axios.create(axiosConfig)

export default chatInstance