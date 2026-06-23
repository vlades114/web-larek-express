import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { MongoServerError } from 'mongodb';
import Product from '../models/product.model';
import asyncHandler from '../utils/async-handler';
import NotFoundError from '../errors/not-found-error';
import ConflictError from '../errors/conflict-error';
import config from '../config';

const UPLOAD_PATH = path.join(__dirname, '..', 'public', config.UPLOAD_PATH);
const UPLOAD_PATH_TEMP = path.join(__dirname, '..', 'public', config.UPLOAD_PATH_TEMP);

const moveFileToPermanent = (fileName: string) => {
  const baseName = path.basename(fileName);
  const tempPath = path.join(UPLOAD_PATH_TEMP, baseName);
  const permPath = path.join(UPLOAD_PATH, baseName);
  if (fs.existsSync(tempPath)) {
    fs.renameSync(tempPath, permPath);
  }
};

export const getProducts = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Product.find();
  res.json({ items, total: items.length });
});

export const createProduct = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await Product.create(req.body);
      if (req.body.image?.fileName) {
        moveFileToPermanent(req.body.image.fileName);
      }
      return res.status(201).json(product);
    } catch (err: unknown) {
      if (err instanceof MongoServerError && err.code === 11000) {
        return next(new ConflictError('Товар с таким названием уже существует'));
      }
      return next(err);
    }
  },
);

export const updateProduct = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { productId } = req.params;
    try {
      const oldProduct = await Product.findById(productId);
      if (!oldProduct) {
        return next(new NotFoundError(`Товар с id ${productId} не найден`));
      }

      const oldImageFileName = oldProduct.image?.fileName;

      const product = await Product.findByIdAndUpdate(
        productId,
        req.body,
        { runValidators: true, new: true },
      );

      if (req.body.image?.fileName) {
        moveFileToPermanent(req.body.image.fileName);

        if (oldImageFileName && oldImageFileName !== req.body.image.fileName) {
          const oldBase = path.basename(oldImageFileName);
          const oldFilePath = path.join(UPLOAD_PATH, oldBase);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }
      }

      return res.json(product);
    } catch (err: unknown) {
      if (err instanceof MongoServerError && err.code === 11000) {
        return next(new ConflictError('Товар с таким названием уже существует'));
      }
      return next(err);
    }
  },
);

export const deleteProduct = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { productId } = req.params;
    try {
      const product = await Product.findByIdAndDelete(productId);
      if (!product) {
        return next(new NotFoundError(`Товар с id ${productId} не найден`));
      }
      return res.json(product);
    } catch (err) {
      return next(err);
    }
  },
);
