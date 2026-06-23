import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import path from 'path';
import config from './config';
import productRoutes from './routes/product.routes';
import orderRoutes from './routes/order.routes';
import authRoutes from './routes/auth.routes';
import uploadRoutes from './routes/upload.routes';
import errorHandler from './middlewares/error-handler';
import { requestLogger, errorLogger } from './middlewares/logger';
import limiter from './middlewares/rate-limiter';

const app = express();

app.use(cors({
  origin: config.ORIGIN_ALLOW,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(requestLogger);

app.use(limiter);

app.use(productRoutes);
app.use(orderRoutes);
app.use(authRoutes);
app.use(uploadRoutes);

app.use(errorLogger);
app.use(errorHandler);

async function start() {
  await mongoose.connect(config.DB_ADDRESS);
  console.log('MongoDB connected');

  app.listen(config.PORT, () => {
    console.log(`Server started on port ${config.PORT}`);
  });
}

start().catch(console.error);
