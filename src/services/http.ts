import env from '@/config/env';
import type { AxiosInstance, AxiosResponse } from 'axios';
import axios from 'axios';

const service: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

service.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers!.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => Promise.reject(error),
);

service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;
    if (response.status === 200) return res;
    return Promise.reject(new Error(res.message || 'Error'));
  },
  (error) => {
    const message = error.response?.data?.message || error.message;
    return Promise.reject(new Error(message));
  },
);

export default service;
