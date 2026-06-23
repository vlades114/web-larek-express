import dotenv from 'dotenv';

dotenv.config();

const config = {
  PORT: process.env.PORT,
  DB_ADDRESS: process.env.DB_ADDRESS as string,
  ORIGIN_ALLOW: process.env.ORIGIN_ALLOW,
  UPLOAD_PATH: process.env.UPLOAD_PATH || 'images',
  UPLOAD_PATH_TEMP: process.env.UPLOAD_PATH_TEMP || 'temp',
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: (process.env.NODE_ENV === 'production'
    ? process.env.JWT_SECRET
    : 'dev-secret') as string,
  AUTH_ACCESS_TOKEN_EXPIRY: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
  AUTH_REFRESH_TOKEN_EXPIRY: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
};

export default config;
