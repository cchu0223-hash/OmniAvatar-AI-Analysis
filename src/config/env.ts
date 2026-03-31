const env = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  APP_BASEPATH: import.meta.env.VITE_APP_BASEPATH || './',
} as const;

export default env;
