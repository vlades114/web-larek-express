import dotenv from 'dotenv';

dotenv.config();

const config = {
  PORT: process.env.PORT,
  DB_ADDRESS: process.env.DB_ADDRESS as string,
  ORIGIN_ALLOW: process.env.ORIGIN_ALLOW,
  UPLOAD_PATH: process.env.UPLOAD_PATH || 'images',
  UPLOAD_PATH_TEMP: process.env.UPLOAD_PATH_TEMP || 'temp',
};

export default config;
