/**
 * Axios 实例配置
 */

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';
import type { ApiResponse, ApiError } from './types';

// 创建 axios 实例
const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
http.interceptors.request.use(
  (config) => {
    // TODO: 添加 token
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, message, data } = response.data;

    if (code === 0 || code === 200) {
      return data;
    }

    // 业务错误
    toast.error(message || '请求失败');
    return Promise.reject({ code, message } as ApiError);
  },
  (error: AxiosError<ApiResponse>) => {
    // 网络错误或超时
    const message = error.response?.data?.message || error.message || '网络错误';
    toast.error(message);
    return Promise.reject({
      code: error.response?.status || -1,
      message,
    } as ApiError);
  }
);

export default http;
